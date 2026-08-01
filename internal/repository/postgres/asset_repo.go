package postgres

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"work-order/internal/domain"

	"github.com/google/uuid"
)

type AssetRepository struct {
	db *sql.DB
}

func NewAssetRepository(db *sql.DB) *AssetRepository {
	return &AssetRepository{db: db}
}

func (r *AssetRepository) Create(ctx context.Context, asset *domain.Asset) error {
	query := `
		INSERT INTO master_assets (
			id, parent_asset_id, asset_tag, name, serial_number, model_number, category_id, location_id, cost_center_id, vendor_id,
			asset_stage, status, is_component, acquisition_date, acquisition_cost, residual_value, useful_life_months, depreciation_method,
			accumulated_depreciation, current_book_value, warranty_expiry_date, last_calibration_date, next_calibration_date, created_at, updated_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
			$11, $12, $13, $14, $15, $16, $17, $18,
			$19, $20, $21, $22, $23, $24, $25
		)
	`
	if asset.ID == uuid.Nil {
		asset.ID = uuid.New()
	}
	if asset.CurrentBookValue == 0 && asset.AcquisitionCost > 0 {
		asset.CurrentBookValue = asset.AcquisitionCost
	}

	_, err := r.db.ExecContext(ctx, query,
		asset.ID, asset.ParentAssetID, asset.AssetTag, asset.Name, asset.SerialNumber, asset.ModelNumber, asset.CategoryID, asset.LocationID, asset.CostCenterID, asset.VendorID,
		asset.AssetStage, asset.Status, asset.IsComponent, asset.AcquisitionDate, asset.AcquisitionCost, asset.ResidualValue, asset.UsefulLifeMonths, asset.DepreciationMethod,
		asset.AccumulatedDepreciation, asset.CurrentBookValue, asset.WarrantyExpiryDate, asset.LastCalibrationDate, asset.NextCalibrationDate, asset.CreatedAt, asset.UpdatedAt,
	)
	return err
}

func (r *AssetRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Asset, error) {
	query := `
		SELECT 
			a.id, a.parent_asset_id, a.asset_tag, a.name, COALESCE(a.serial_number, ''), COALESCE(a.model_number, ''),
			a.category_id, COALESCE(ac.name, ''), a.location_id, COALESCE(l.code, ''), a.cost_center_id, a.vendor_id,
			a.asset_stage, a.status, a.is_component, a.acquisition_date, a.acquisition_cost, a.residual_value,
			a.useful_life_months, a.depreciation_method, a.accumulated_depreciation, a.current_book_value,
			a.warranty_expiry_date, a.last_calibration_date, a.next_calibration_date, a.created_at, a.updated_at
		FROM master_assets a
		LEFT JOIN master_asset_categories ac ON a.category_id = ac.id
		LEFT JOIN master_locations l ON a.location_id = l.id
		WHERE a.id = $1
	`
	asset := &domain.Asset{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&asset.ID, &asset.ParentAssetID, &asset.AssetTag, &asset.Name, &asset.SerialNumber, &asset.ModelNumber,
		&asset.CategoryID, &asset.CategoryName, &asset.LocationID, &asset.LocationCode, &asset.CostCenterID, &asset.VendorID,
		&asset.AssetStage, &asset.Status, &asset.IsComponent, &asset.AcquisitionDate, &asset.AcquisitionCost, &asset.ResidualValue,
		&asset.UsefulLifeMonths, &asset.DepreciationMethod, &asset.AccumulatedDepreciation, &asset.CurrentBookValue,
		&asset.WarrantyExpiryDate, &asset.LastCalibrationDate, &asset.NextCalibrationDate, &asset.CreatedAt, &asset.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}

	// Fetch Sub-Components (Child Assets)
	subComponents, err := r.GetSubComponents(ctx, id)
	if err == nil {
		asset.SubComponents = subComponents
	}

	return asset, nil
}

func (r *AssetRepository) GetSubComponents(ctx context.Context, parentID uuid.UUID) ([]domain.Asset, error) {
	query := `
		SELECT 
			a.id, a.parent_asset_id, a.asset_tag, a.name, COALESCE(a.serial_number, ''), COALESCE(a.model_number, ''),
			a.category_id, COALESCE(ac.name, ''), a.location_id, COALESCE(l.code, ''), a.cost_center_id, a.vendor_id,
			a.asset_stage, a.status, a.is_component, a.acquisition_date, a.acquisition_cost, a.residual_value,
			a.useful_life_months, a.depreciation_method, a.accumulated_depreciation, a.current_book_value,
			a.warranty_expiry_date, a.last_calibration_date, a.next_calibration_date, a.created_at, a.updated_at
		FROM master_assets a
		LEFT JOIN master_asset_categories ac ON a.category_id = ac.id
		LEFT JOIN master_locations l ON a.location_id = l.id
		WHERE a.parent_asset_id = $1
		ORDER BY a.name ASC
	`
	rows, err := r.db.QueryContext(ctx, query, parentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.Asset
	for rows.Next() {
		var sub domain.Asset
		if err := rows.Scan(
			&sub.ID, &sub.ParentAssetID, &sub.AssetTag, &sub.Name, &sub.SerialNumber, &sub.ModelNumber,
			&sub.CategoryID, &sub.CategoryName, &sub.LocationID, &sub.LocationCode, &sub.CostCenterID, &sub.VendorID,
			&sub.AssetStage, &sub.Status, &sub.IsComponent, &sub.AcquisitionDate, &sub.AcquisitionCost, &sub.ResidualValue,
			&sub.UsefulLifeMonths, &sub.DepreciationMethod, &sub.AccumulatedDepreciation, &sub.CurrentBookValue,
			&sub.WarrantyExpiryDate, &sub.LastCalibrationDate, &sub.NextCalibrationDate, &sub.CreatedAt, &sub.UpdatedAt,
		); err != nil {
			return nil, err
		}
		list = append(list, sub)
	}
	return list, nil
}

func (r *AssetRepository) ListPaginated(ctx context.Context, search string, categoryID string, stage string, status string, page int, limit int) (domain.PaginatedResult[domain.Asset], error) {
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}
	offset := (page - 1) * limit

	var whereClauses []string
	var args []interface{}
	argCount := 1

	if strings.TrimSpace(search) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("(a.asset_tag ILIKE $%d OR a.name ILIKE $%d OR a.serial_number ILIKE $%d)", argCount, argCount, argCount))
		args = append(args, "%"+strings.TrimSpace(search)+"%")
		argCount++
	}
	if strings.TrimSpace(categoryID) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("a.category_id = $%d", argCount))
		args = append(args, strings.TrimSpace(categoryID))
		argCount++
	}
	if strings.TrimSpace(stage) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("a.asset_stage = $%d", argCount))
		args = append(args, strings.TrimSpace(stage))
		argCount++
	}
	if strings.TrimSpace(status) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("a.status = $%d", argCount))
		args = append(args, strings.TrimSpace(status))
		argCount++
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}

	countQuery := fmt.Sprintf("SELECT COUNT(*) FROM master_assets a %s", whereSQL)
	var totalItems int64
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&totalItems)
	if err != nil {
		return domain.PaginatedResult[domain.Asset]{}, err
	}

	query := fmt.Sprintf(`
		SELECT 
			a.id, a.parent_asset_id, a.asset_tag, a.name, COALESCE(a.serial_number, ''), COALESCE(a.model_number, ''),
			a.category_id, COALESCE(ac.name, ''), a.location_id, COALESCE(l.code, ''), a.cost_center_id, a.vendor_id,
			a.asset_stage, a.status, a.is_component, a.acquisition_date, a.acquisition_cost, a.residual_value,
			a.useful_life_months, a.depreciation_method, a.accumulated_depreciation, a.current_book_value,
			a.warranty_expiry_date, a.last_calibration_date, a.next_calibration_date, a.created_at, a.updated_at
		FROM master_assets a
		LEFT JOIN master_asset_categories ac ON a.category_id = ac.id
		LEFT JOIN master_locations l ON a.location_id = l.id
		%s
		ORDER BY a.created_at DESC
		LIMIT $%d OFFSET $%d
	`, whereSQL, argCount, argCount+1)

	args = append(args, limit, offset)
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return domain.PaginatedResult[domain.Asset]{}, err
	}
	defer rows.Close()

	var assets []domain.Asset
	for rows.Next() {
		var a domain.Asset
		if err := rows.Scan(
			&a.ID, &a.ParentAssetID, &a.AssetTag, &a.Name, &a.SerialNumber, &a.ModelNumber,
			&a.CategoryID, &a.CategoryName, &a.LocationID, &a.LocationCode, &a.CostCenterID, &a.VendorID,
			&a.AssetStage, &a.Status, &a.IsComponent, &a.AcquisitionDate, &a.AcquisitionCost, &a.ResidualValue,
			&a.UsefulLifeMonths, &a.DepreciationMethod, &a.AccumulatedDepreciation, &a.CurrentBookValue,
			&a.WarrantyExpiryDate, &a.LastCalibrationDate, &a.NextCalibrationDate, &a.CreatedAt, &a.UpdatedAt,
		); err != nil {
			return domain.PaginatedResult[domain.Asset]{}, err
		}
		assets = append(assets, a)
	}

	return domain.NewPaginatedResult(assets, totalItems, page, limit), nil
}
