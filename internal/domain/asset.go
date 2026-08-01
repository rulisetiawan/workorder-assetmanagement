package domain

import (
	"time"

	"github.com/google/uuid"
)

type AssetStage string

const (
	StagePreAsset   AssetStage = "PRE_ASSET"   // Candidate under installation, NO depreciation
	StageFixedAsset AssetStage = "FIXED_ASSET" // Active operational asset, WITH depreciation
	StageDisposed   AssetStage = "DISPOSED"    // Scrapped/Sold asset
)

type AssetStatus string

const (
	AssetStatusOperational      AssetStatus = "OPERATIONAL"
	AssetStatusUnderMaintenance AssetStatus = "UNDER_MAINTENANCE"
	AssetStatusStandby          AssetStatus = "STANDBY"
	AssetStatusImpaired         AssetStatus = "IMPAIRED"
	AssetStatusDisposed         AssetStatus = "DISPOSED"
)

type DepreciationMethod string

const (
	DepreciationStraightLine     DepreciationMethod = "STRAIGHT_LINE"
	DepreciationDecliningBalance DepreciationMethod = "DECLINING_BALANCE"
	DepreciationUnitsOfProd      DepreciationMethod = "UNITS_OF_PRODUCTION"
)

type AssetCategory struct {
	ID                         uuid.UUID          `json:"id"`
	Code                       string             `json:"code"`
	Name                       string             `json:"name"`
	CategoryType               string             `json:"category_type"` // MACHINERY, FACILITY, IT_INFRASTRUCTURE, FLEET_VEHICLE, GENERAL_SERVICE, SAFETY_HSE
	DefaultUsefulLifeMonths    int                `json:"default_useful_life_months"`
	DefaultDepreciationMethod  DepreciationMethod `json:"default_depreciation_method"`
	CreatedAt                  time.Time          `json:"created_at"`
	UpdatedAt                  time.Time          `json:"updated_at"`
}

type Asset struct {
	ID                      uuid.UUID          `json:"id"`
	ParentAssetID           *uuid.UUID         `json:"parent_asset_id,omitempty"` // Parent-Child Hierarchy
	AssetTag                string             `json:"asset_tag"`                 // QR Code Tag
	Name                    string             `json:"name"`
	SerialNumber            string             `json:"serial_number,omitempty"`
	ModelNumber             string             `json:"model_number,omitempty"`
	CategoryID              uuid.UUID          `json:"category_id"`
	CategoryName            string             `json:"category_name,omitempty"`
	LocationID              *uuid.UUID         `json:"location_id,omitempty"`
	LocationCode            string             `json:"location_code,omitempty"`
	CostCenterID            *uuid.UUID         `json:"cost_center_id,omitempty"`
	VendorID                *uuid.UUID         `json:"vendor_id,omitempty"`
	
	// Operational Lifecycle
	AssetStage              AssetStage         `json:"asset_stage"`
	Status                  AssetStatus        `json:"status"`
	IsComponent             bool               `json:"is_component"`
	
	// Accounting & Financial Fields
	AcquisitionDate         *time.Time         `json:"acquisition_date,omitempty"`
	AcquisitionCost         float64            `json:"acquisition_cost"`          // Historical Cost
	ResidualValue           float64            `json:"residual_value"`            // Salvage Value
	UsefulLifeMonths        int                `json:"useful_life_months"`
	DepreciationMethod      DepreciationMethod `json:"depreciation_method"`
	AccumulatedDepreciation float64            `json:"accumulated_depreciation"`
	CurrentBookValue        float64            `json:"current_book_value"`        // AcquisitionCost - AccumulatedDeprecation
	
	// Calibration & Warranty
	WarrantyExpiryDate      *time.Time         `json:"warranty_expiry_date,omitempty"`
	LastCalibrationDate     *time.Time         `json:"last_calibration_date,omitempty"`
	NextCalibrationDate     *time.Time         `json:"next_calibration_date,omitempty"`
	
	// Sub-components slice for JSON Tree View
	SubComponents           []Asset            `json:"sub_components,omitempty"`
	
	CreatedAt               time.Time          `json:"created_at"`
	UpdatedAt               time.Time          `json:"updated_at"`
}

type AssetDepreciation struct {
	ID                      uuid.UUID `json:"id"`
	AssetID                 uuid.UUID `json:"asset_id"`
	PeriodDate              time.Time `json:"period_date"`
	DepreciationAmount      float64   `json:"depreciation_amount"`
	AccumulatedDepreciation float64   `json:"accumulated_depreciation"`
	RemainingBookValue      float64   `json:"remaining_book_value"`
	CreatedAt               time.Time `json:"created_at"`
}

type AssetLocationHistory struct {
	ID                   uuid.UUID  `json:"id"`
	AssetID              uuid.UUID  `json:"asset_id"`
	FromLocationID       *uuid.UUID `json:"from_location_id,omitempty"`
	ToLocationID         uuid.UUID  `json:"to_location_id"`
	TransferredByUserID  uuid.UUID  `json:"transferred_by_user_id"`
	Notes                string     `json:"notes,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
}

type CreateAssetDTO struct {
	ParentAssetID      *uuid.UUID         `json:"parent_asset_id,omitempty"`
	AssetTag           string             `json:"asset_tag" binding:"required"`
	Name               string             `json:"name" binding:"required"`
	SerialNumber       string             `json:"serial_number"`
	ModelNumber        string             `json:"model_number"`
	CategoryID         uuid.UUID          `json:"category_id" binding:"required"`
	LocationID         *uuid.UUID         `json:"location_id,omitempty"`
	CostCenterID       *uuid.UUID         `json:"cost_center_id,omitempty"`
	VendorID           *uuid.UUID         `json:"vendor_id,omitempty"`
	AssetStage         AssetStage         `json:"asset_stage" binding:"required"`
	IsComponent        bool               `json:"is_component"`
	AcquisitionDate    *time.Time         `json:"acquisition_date,omitempty"`
	AcquisitionCost    float64            `json:"acquisition_cost" binding:"gte=0"`
	ResidualValue      float64            `json:"residual_value" binding:"gte=0"`
	UsefulLifeMonths   int                `json:"useful_life_months" binding:"gt=0"`
	DepreciationMethod DepreciationMethod `json:"depreciation_method" binding:"required"`
}
