package main

import (
	"context"
	"fmt"
	"log"

	"work-order/internal/handler/http"
	"work-order/internal/kafka"
	"work-order/internal/kafka/handlers"
	"work-order/internal/repository/postgres"
	"work-order/internal/service"
)

func main() {
	jwtSecret := "enterprise-workorder-super-secret-jwt-key-2026"

	// 1. Initialize PostgreSQL DB
	dbCfg := postgres.DBConfig{
		Host:     "localhost",
		Port:     5432,
		User:     "postgres",
		Password: "postgrespassword",
		DBName:   "workorder_db",
		SSLMode:  "disable",
	}

	db, err := postgres.NewDB(dbCfg)
	if err != nil {
		log.Fatalf("❌ Database connection error: %v", err)
	}
	defer db.Close()

	// 2. Initialize Repositories
	userRepo := postgres.NewUserRepository(db)
	empRepo := postgres.NewEmployeeRepository(db)
	locationRepo := postgres.NewLocationRepository(db)
	assetRepo := postgres.NewAssetRepository(db)
	inventoryRepo := postgres.NewInventoryRepository(db)
	woRepo := postgres.NewWorkOrderRepository(db)
	auditRepo := postgres.NewAuditRepository(db)
	_ = locationRepo

	// 3. Initialize Kafka Producer
	producer := kafka.NewProducer(kafka.ProducerConfig{
		Brokers: []string{"localhost:19092"},
	})
	defer producer.Close()

	// 4. Initialize Services
	empService := service.NewEmployeeService(empRepo)
	inventoryService := service.NewInventoryService(inventoryRepo, producer)
	assetService := service.NewAssetService(assetRepo, producer)
	woService := service.NewWorkOrderService(woRepo, empRepo, inventoryRepo, assetRepo, producer)

	// 5. Initialize Background Kafka Consumer Workers
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	notifHandler := handlers.NewNotificationHandler()
	notifConsumer := kafka.NewConsumerGroup(kafka.ConsumerGroupConfig{
		Brokers: []string{"localhost:19092"},
		Topic:   "work-order-events",
		GroupID: "notification-workers",
	})
	notifConsumer.Start(ctx, notifHandler.HandleWorkOrderEvent)

	inventoryHandler := handlers.NewInventoryHandler(inventoryRepo)
	inventoryConsumer := kafka.NewConsumerGroup(kafka.ConsumerGroupConfig{
		Brokers: []string{"localhost:19092"},
		Topic:   "inventory-events",
		GroupID: "inventory-stock-workers",
	})
	inventoryConsumer.Start(ctx, inventoryHandler.HandleInventoryEvent)

	auditHandler := handlers.NewAuditHandler(auditRepo)
	auditConsumer := kafka.NewConsumerGroup(kafka.ConsumerGroupConfig{
		Brokers: []string{"localhost:19092"},
		Topic:   "audit-log-events",
		GroupID: "audit-logger-workers",
	})
	auditConsumer.Start(ctx, auditHandler.HandleAuditEvent)

	// 6. Setup Gin Router & HTTP Endpoints
	router := http.SetupRouter(
		jwtSecret,
		userRepo,
		woService,
		assetService,
		inventoryService,
		empService,
		auditRepo,
	)

	port := 8080
	log.Printf("🚀 [Backend API] Work Order Enterprise Server running on http://localhost:%d", port)
	if err := router.Run(fmt.Sprintf(":%d", port)); err != nil {
		log.Fatalf("❌ API Server failed to run: %v", err)
	}
}
