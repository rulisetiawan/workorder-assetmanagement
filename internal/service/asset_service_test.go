package service_test

import (
	"testing"

	"work-order/internal/domain"
	"work-order/internal/service"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
)

func TestAssetService_CalculateMonthlyDepreciation(t *testing.T) {
	svc := service.NewAssetService(nil, nil)

	t.Run("Straight-Line Depreciation Calculation", func(t *testing.T) {
		asset := &domain.Asset{
			ID:                 uuid.New(),
			AssetStage:         domain.StageFixedAsset,
			AcquisitionCost:    12000.00, // $12,000
			ResidualValue:      0.00,     // $0 salvage value
			UsefulLifeMonths:   60,       // 5 years = 60 months
			DepreciationMethod: domain.DepreciationStraightLine,
			CurrentBookValue:   12000.00,
		}

		monthlyDeprec := svc.CalculateMonthlyDepreciation(asset)
		// $12,000 / 60 months = $200.00 / month
		assert.Equal(t, 200.00, monthlyDeprec)
	})

	t.Run("Pre-Asset Stage should NOT depreciate", func(t *testing.T) {
		asset := &domain.Asset{
			ID:                 uuid.New(),
			AssetStage:         domain.StagePreAsset, // Under installation
			AcquisitionCost:    50000.00,
			ResidualValue:      5000.00,
			UsefulLifeMonths:   120,
			DepreciationMethod: domain.DepreciationStraightLine,
			CurrentBookValue:   50000.00,
		}

		monthlyDeprec := svc.CalculateMonthlyDepreciation(asset)
		assert.Equal(t, 0.00, monthlyDeprec)
	})

	t.Run("Disposal Gain/Loss Calculator", func(t *testing.T) {
		asset := &domain.Asset{
			ID:               uuid.New(),
			CurrentBookValue: 8000.00, // Book value = $8,000
		}

		// Sold for $10,000 -> Gain of $2,000
		gainLoss, isGain := svc.CalculateDisposalGainLoss(asset, 10000.00)
		assert.Equal(t, 2000.00, gainLoss)
		assert.True(t, isGain)

		// Scrapped for $5,000 -> Loss of -$3,000
		gainLossLoss, isGainLoss := svc.CalculateDisposalGainLoss(asset, 5000.00)
		assert.Equal(t, -3000.00, gainLossLoss)
		assert.False(t, isGainLoss)
	})
}
