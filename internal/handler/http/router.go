package http

import (
	"work-order/internal/platform/middleware"
	"work-order/internal/repository/postgres"
	"work-order/internal/service"

	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"
)

func SetupRouter(
	jwtSecret string,
	userRepo *postgres.UserRepository,
	woService *service.WorkOrderService,
	assetService *service.AssetService,
	inventoryService *service.InventoryService,
	employeeService *service.EmployeeService,
	auditRepo *postgres.AuditRepository,
) *gin.Engine {
	r := gin.New()

	// Global Middleware Chain
	r.Use(gin.Recovery())
	r.Use(gin.Logger())
	r.Use(middleware.SecurityHeadersMiddleware())
	r.Use(middleware.CORSMiddleware())

	// Rate Limiter: max 100 requests per minute per IP
	limiter := middleware.NewIPRateLimiter(rate.Limit(100.0/60.0), 20)
	r.Use(middleware.RateLimiterMiddleware(limiter))

	// Health Check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "UP",
			"service": "Work Order Enterprise API",
			"version": "1.0.0",
		})
	})

	// Handlers
	authHandler := NewAuthHandler(userRepo, jwtSecret)
	woHandler := NewWorkOrderHandler(woService)

	// Public Auth Routes
	api := r.Group("/api/v1")
	{
		api.POST("/auth/login", authHandler.Login)
	}

	// Protected Routes (Requires JWT Token)
	protected := api.Group("")
	protected.Use(middleware.JWTAuthMiddleware(jwtSecret))
	{
		protected.GET("/auth/me", authHandler.GetMe)

		// Work Order Routes (Multi-Role Access)
		woGroup := protected.Group("/work-orders")
		{
			woGroup.GET("", woHandler.ListWorkOrders)
			woGroup.GET("/:id", woHandler.GetWorkOrderByID)
			woGroup.POST("", woHandler.CreateWorkOrder)
			
			// Manager / Supervisor Actions
			woGroup.POST("/:id/approve", middleware.RequireRole("MAINTENANCE_MANAGER"), woHandler.ApproveWorkOrder)
			woGroup.POST("/:id/assign", middleware.RequireRole("MAINTENANCE_MANAGER", "SUPERVISOR"), woHandler.AssignTechnician)
			woGroup.POST("/:id/close", middleware.RequireRole("MAINTENANCE_MANAGER", "ACCOUNTING_MANAGER"), woHandler.CloseWorkOrder)
			woGroup.POST("/:id/cancel", middleware.RequireRole("MAINTENANCE_MANAGER", "SUPERVISOR", "REQUESTER"), woHandler.CancelWorkOrder)

			// Inspection & Technician Actions
			woGroup.POST("/:id/inspection-readings", middleware.RequireRole("TECHNICIAN", "INSPECTOR"), woHandler.SubmitInspectionReadings)
			woGroup.POST("/:id/start", middleware.RequireRole("TECHNICIAN"), woHandler.StartWorkOrder)
			woGroup.POST("/:id/pause", middleware.RequireRole("TECHNICIAN"), woHandler.PauseWorkOrder)
			woGroup.POST("/:id/fail", middleware.RequireRole("TECHNICIAN"), woHandler.FailWorkOrder)
			woGroup.POST("/:id/complete", middleware.RequireRole("TECHNICIAN"), woHandler.CompleteWorkOrder)
		}
	}

	return r
}
