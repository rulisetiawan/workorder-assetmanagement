package domain

import (
	"time"

	"github.com/google/uuid"
)

type PartCategory struct {
	ID          uuid.UUID `json:"id"`
	Name        string    `json:"name"`
	Description string    `json:"description,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

type Part struct {
	ID              uuid.UUID  `json:"id"`
	SKU             string     `json:"sku"`
	Name            string     `json:"name"`
	CategoryID      *uuid.UUID `json:"category_id,omitempty"`
	CategoryName    string     `json:"category_name,omitempty"`
	Unit            string     `json:"unit"`
	UnitPrice       float64    `json:"unit_price"`
	CurrentStock    int        `json:"current_stock"`
	MinReorderLevel int        `json:"min_reorder_level"`
	MaxStockLevel   int        `json:"max_stock_level"`
	BinLocation     string     `json:"bin_location,omitempty"`
	IsLowStock      bool       `json:"is_low_stock"` // Helper flag for UI alert
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type CreatePartDTO struct {
	SKU             string     `json:"sku" binding:"required"`
	Name            string     `json:"name" binding:"required"`
	CategoryID      *uuid.UUID `json:"category_id,omitempty"`
	Unit            string     `json:"unit" binding:"required"`
	UnitPrice       float64    `json:"unit_price" binding:"gte=0"`
	CurrentStock    int        `json:"current_stock" binding:"gte=0"`
	MinReorderLevel int        `json:"min_reorder_level" binding:"gte=0"`
	MaxStockLevel   int        `json:"max_stock_level" binding:"gt=0"`
	BinLocation     string     `json:"bin_location"`
}
