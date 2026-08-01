package domain

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type AuditLog struct {
	ID         uuid.UUID       `json:"id"`
	Timestamp  time.Time       `json:"timestamp"`
	ActorID    uuid.UUID       `json:"actor_id"`
	ActorName  string          `json:"actor_name"`
	ActorRole  string          `json:"actor_role"`
	IPAddress  string          `json:"ip_address"`
	UserAgent  string          `json:"user_agent,omitempty"`
	Action     string          `json:"action"`      // WORK_ORDER_CREATED, ASSET_DEPRECIATED, etc.
	EntityType string          `json:"entity_type"` // WORK_ORDER, ASSET, INVENTORY, EMPLOYEE, AUTH
	EntityID   uuid.UUID       `json:"entity_id"`
	OldValues  json.RawMessage `json:"old_values,omitempty"`
	NewValues  json.RawMessage `json:"new_values,omitempty"`
	Status     string          `json:"status"` // SUCCESS, FAILED, UNAUTHORIZED
	Metadata   json.RawMessage `json:"metadata,omitempty"`
}
