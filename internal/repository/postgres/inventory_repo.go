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

type InventoryRepository struct {
	db *sql.DB
}

func NewInventoryRepository(db *sql.DB) *InventoryRepository {
	return &InventoryRepository{db: db}
}

func (r *InventoryRepository) Create(ctx context.Context, part *domain.Part) error {
	query := `
		INSERT INTO master_parts (id, sku, name, category_id, unit, unit_price, current_stock, min_reorder_level, max_stock_level, bin_location, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
	`
	if part.ID == uuid.Nil {
		part.ID = uuid.New()
	}
	_, err := r.db.ExecContext(ctx, query,
		part.ID, part.SKU, part.Name, part.CategoryID, part.Unit, part.UnitPrice, part.CurrentStock, part.MinReorderLevel, part.MaxStockLevel, part.BinLocation, part.CreatedAt, part.UpdatedAt,
	)
	return err
}

func (r *InventoryRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Part, error) {
	query := `
		SELECT p.id, p.sku, p.name, p.category_id, COALESCE(c.name, ''), p.unit, p.unit_price, p.current_stock, p.min_reorder_level, p.max_stock_level, COALESCE(p.bin_location, ''), p.created_at, p.updated_at
		FROM master_parts p
		LEFT JOIN master_part_categories c ON p.category_id = c.id
		WHERE p.id = $1
	`
	p := &domain.Part{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&p.ID, &p.SKU, &p.Name, &p.CategoryID, &p.CategoryName, &p.Unit, &p.UnitPrice, &p.CurrentStock, &p.MinReorderLevel, &p.MaxStockLevel, &p.BinLocation, &p.CreatedAt, &p.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	p.IsLowStock = p.CurrentStock <= p.MinReorderLevel
	return p, nil
}

func (r *InventoryRepository) DeductStock(ctx context.Context, partID uuid.UUID, qty int) (int, error) {
	query := `
		UPDATE master_parts
		SET current_stock = current_stock - $1, updated_at = NOW()
		WHERE id = $2 AND current_stock >= $1
		RETURNING current_stock
	`
	var newStock int
	err := r.db.QueryRowContext(ctx, query, qty, partID).Scan(&newStock)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return 0, fmt.Errorf("insufficient stock or part not found")
		}
		return 0, err
	}
	return newStock, nil
}

func (r *InventoryRepository) ListPaginated(ctx context.Context, search string, categoryID string, lowStockOnly bool, page int, limit int) (domain.PaginatedResult[domain.Part], error) {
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
		whereClauses = append(whereClauses, fmt.Sprintf("(p.sku ILIKE $%d OR p.name ILIKE $%d)", argCount, argCount))
		args = append(args, "%"+strings.TrimSpace(search)+"%")
		argCount++
	}
	if strings.TrimSpace(categoryID) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("p.category_id = $%d", argCount))
		args = append(args, strings.TrimSpace(categoryID))
		argCount++
	}
	if lowStockOnly {
		whereClauses = append(whereClauses, "p.current_stock <= p.min_reorder_level")
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}

	countQuery := fmt.Sprintf("SELECT COUNT(*) FROM master_parts p %s", whereSQL)
	var totalItems int64
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&totalItems)
	if err != nil {
		return domain.PaginatedResult[domain.Part]{}, err
	}

	query := fmt.Sprintf(`
		SELECT p.id, p.sku, p.name, p.category_id, COALESCE(c.name, ''), p.unit, p.unit_price, p.current_stock, p.min_reorder_level, p.max_stock_level, COALESCE(p.bin_location, ''), p.created_at, p.updated_at
		FROM master_parts p
		LEFT JOIN master_part_categories c ON p.category_id = c.id
		%s
		ORDER BY p.name ASC
		LIMIT $%d OFFSET $%d
	`, whereSQL, argCount, argCount+1)

	args = append(args, limit, offset)
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return domain.PaginatedResult[domain.Part]{}, err
	}
	defer rows.Close()

	var parts []domain.Part
	for rows.Next() {
		var p domain.Part
		if err := rows.Scan(
			&p.ID, &p.SKU, &p.Name, &p.CategoryID, &p.CategoryName, &p.Unit, &p.UnitPrice, &p.CurrentStock, &p.MinReorderLevel, &p.MaxStockLevel, &p.BinLocation, &p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			return domain.PaginatedResult[domain.Part]{}, err
		}
		p.IsLowStock = p.CurrentStock <= p.MinReorderLevel
		parts = append(parts, p)
	}

	return domain.NewPaginatedResult(parts, totalItems, page, limit), nil
}
