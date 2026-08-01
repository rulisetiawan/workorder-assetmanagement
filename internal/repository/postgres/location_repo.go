package postgres

import (
	"context"
	"database/sql"
	"errors"

	"work-order/internal/domain"

	"github.com/google/uuid"
)

type LocationRepository struct {
	db *sql.DB
}

func NewLocationRepository(db *sql.DB) *LocationRepository {
	return &LocationRepository{db: db}
}

func (r *LocationRepository) Create(ctx context.Context, loc *domain.Location) error {
	query := `
		INSERT INTO master_locations (id, code, parent_location_id, site, building, floor, room_zone, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
	`
	if loc.ID == uuid.Nil {
		loc.ID = uuid.New()
	}
	_, err := r.db.ExecContext(ctx, query,
		loc.ID, loc.Code, loc.ParentLocationID, loc.SiteName, loc.BuildingName, loc.FloorLevel, loc.RoomZone, loc.CreatedAt, loc.UpdatedAt,
	)
	return err
}

func (r *LocationRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Location, error) {
	query := `
		SELECT id, code, parent_location_id, site, building, floor, room_zone, created_at, updated_at
		FROM master_locations
		WHERE id = $1
	`
	loc := &domain.Location{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&loc.ID, &loc.Code, &loc.ParentLocationID, &loc.SiteName, &loc.BuildingName, &loc.FloorLevel, &loc.RoomZone, &loc.CreatedAt, &loc.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return loc, nil
}
