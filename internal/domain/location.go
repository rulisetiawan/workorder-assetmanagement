package domain

import (
	"time"

	"github.com/google/uuid"
)

type Location struct {
	ID               uuid.UUID  `json:"id"`
	Code             string     `json:"code"`
	SiteName         string     `json:"site_name"`     // e.g. Pabrik Jakarta
	BuildingName     string     `json:"building_name"` // e.g. Gedung A Produksi
	FloorLevel       string     `json:"floor_level,omitempty"`
	RoomZone         string     `json:"room_zone,omitempty"`
	ParentLocationID *uuid.UUID `json:"parent_location_id,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type CostCenter struct {
	ID            uuid.UUID  `json:"id"`
	Code          string     `json:"code"`
	Name          string     `json:"name"`
	Description   string     `json:"description,omitempty"`
	ManagerUserID *uuid.UUID `json:"manager_user_id,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}
