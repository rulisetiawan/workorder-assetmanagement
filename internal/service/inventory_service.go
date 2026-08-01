package service

import (
	"context"
	"fmt"
	"time"

	"work-order/internal/domain"
	"work-order/internal/kafka"
	"work-order/internal/repository/postgres"

	"github.com/google/uuid"
)

type InventoryService struct {
	partRepo *postgres.InventoryRepository
	producer *kafka.Producer
}

func NewInventoryService(partRepo *postgres.InventoryRepository, producer *kafka.Producer) *InventoryService {
	return &InventoryService{
		partRepo: partRepo,
		producer: producer,
	}
}

func (s *InventoryService) CreatePart(ctx context.Context, dto domain.CreatePartDTO) (*domain.Part, error) {
	part := &domain.Part{
		ID:              uuid.New(),
		SKU:             dto.SKU,
		Name:            dto.Name,
		CategoryID:      dto.CategoryID,
		Unit:            dto.Unit,
		UnitPrice:       dto.UnitPrice,
		CurrentStock:    dto.CurrentStock,
		MinReorderLevel: dto.MinReorderLevel,
		MaxStockLevel:   dto.MaxStockLevel,
		BinLocation:     dto.BinLocation,
		CreatedAt:       time.Now(),
		UpdatedAt:       time.Now(),
	}

	if err := s.partRepo.Create(ctx, part); err != nil {
		return nil, fmt.Errorf("failed to create spare part: %w", err)
	}

	return part, nil
}

func (s *InventoryService) GetPartByID(ctx context.Context, id uuid.UUID) (*domain.Part, error) {
	return s.partRepo.GetByID(ctx, id)
}

func (s *InventoryService) ListParts(ctx context.Context, search string, categoryID string, lowStockOnly bool, page int, limit int) (domain.PaginatedResult[domain.Part], error) {
	return s.partRepo.ListPaginated(ctx, search, categoryID, lowStockOnly, page, limit)
}
