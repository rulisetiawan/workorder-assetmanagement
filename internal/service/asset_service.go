package service

import (
	"context"
	"fmt"
	"math"
	"time"

	"work-order/internal/domain"
	"work-order/internal/kafka"
	"work-order/internal/repository/postgres"

	"github.com/google/uuid"
)

type AssetService struct {
	assetRepo *postgres.AssetRepository
	producer  *kafka.Producer
}

func NewAssetService(assetRepo *postgres.AssetRepository, producer *kafka.Producer) *AssetService {
	return &AssetService{
		assetRepo: assetRepo,
		producer:  producer,
	}
}

func (s *AssetService) CreateAsset(ctx context.Context, dto domain.CreateAssetDTO) (*domain.Asset, error) {
	bookValue := dto.AcquisitionCost
	asset := &domain.Asset{
		ID:                      uuid.New(),
		ParentAssetID:           dto.ParentAssetID,
		AssetTag:                dto.AssetTag,
		Name:                    dto.Name,
		SerialNumber:            dto.SerialNumber,
		ModelNumber:             dto.ModelNumber,
		CategoryID:              dto.CategoryID,
		LocationID:              dto.LocationID,
		CostCenterID:            dto.CostCenterID,
		VendorID:                dto.VendorID,
		AssetStage:              dto.AssetStage,
		Status:                  domain.AssetStatusOperational,
		IsComponent:             dto.IsComponent,
		AcquisitionDate:         dto.AcquisitionDate,
		AcquisitionCost:         dto.AcquisitionCost,
		ResidualValue:           dto.ResidualValue,
		UsefulLifeMonths:        dto.UsefulLifeMonths,
		DepreciationMethod:      dto.DepreciationMethod,
		AccumulatedDepreciation: 0.00,
		CurrentBookValue:        bookValue,
		CreatedAt:               time.Now(),
		UpdatedAt:               time.Now(),
	}

	if err := s.assetRepo.Create(ctx, asset); err != nil {
		return nil, fmt.Errorf("failed to create asset: %w", err)
	}

	return asset, nil
}

func (s *AssetService) GetAssetByID(ctx context.Context, id uuid.UUID) (*domain.Asset, error) {
	return s.assetRepo.GetByID(ctx, id)
}

func (s *AssetService) ListAssets(ctx context.Context, search string, categoryID string, stage string, status string, page int, limit int) (domain.PaginatedResult[domain.Asset], error) {
	return s.assetRepo.ListPaginated(ctx, search, categoryID, stage, status, page, limit)
}

// CalculateMonthlyDepreciation calculates monthly depreciation based on PSAK 16 / IAS 16 rules
func (s *AssetService) CalculateMonthlyDepreciation(asset *domain.Asset) float64 {
	// Pre-Assets (CIP) are NOT depreciated!
	if asset.AssetStage == domain.StagePreAsset || asset.AssetStage == domain.StageDisposed {
		return 0.00
	}
	if asset.UsefulLifeMonths <= 0 || asset.CurrentBookValue <= asset.ResidualValue {
		return 0.00
	}

	depreciableBase := asset.AcquisitionCost - asset.ResidualValue

	switch asset.DepreciationMethod {
	case domain.DepreciationStraightLine:
		// Straight-Line: Equal depreciation per month
		monthlyDeprec := depreciableBase / float64(asset.UsefulLifeMonths)
		return math.Round(monthlyDeprec*100) / 100

	case domain.DepreciationDecliningBalance:
		// Declining-Balance (Double Declining): Higher in early months
		annualRate := (2.0 / (float64(asset.UsefulLifeMonths) / 12.0))
		monthlyRate := annualRate / 12.0
		monthlyDeprec := asset.CurrentBookValue * monthlyRate
		return math.Round(monthlyDeprec*100) / 100

	default:
		monthlyDeprec := depreciableBase / float64(asset.UsefulLifeMonths)
		return math.Round(monthlyDeprec*100) / 100
	}
}

// CalculateDisposalGainLoss calculates Gain/Loss on Disposal when selling/scrapping an asset
// Gain/Loss = SalePrice - CurrentBookValue
func (s *AssetService) CalculateDisposalGainLoss(asset *domain.Asset, salePrice float64) (gainLoss float64, isGain bool) {
	gainLoss = salePrice - asset.CurrentBookValue
	return gainLoss, gainLoss >= 0
}
