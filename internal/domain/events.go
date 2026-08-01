package domain

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

const (
	TopicWorkOrderEvents = "work-order-events"
	TopicInventoryEvents = "inventory-events"
	TopicAssetEvents     = "asset-events"
	TopicAuditLogEvents  = "audit-log-events"
)

type EventType string

const (
	EventWorkOrderRequested     EventType = "workorder.requested"
	EventWorkOrderApproved      EventType = "workorder.approved"
	EventWorkOrderAssigned      EventType = "workorder.assigned"
	EventWorkOrderStarted       EventType = "workorder.started"
	EventWorkOrderCompleted     EventType = "workorder.completed"
	EventWorkOrderClosed        EventType = "workorder.closed"
	EventWorkOrderFailed        EventType = "workorder.failed"
	EventWorkOrderSLABreached   EventType = "workorder.sla_breached"
	
	EventInventoryPartsConsumed EventType = "inventory.parts_consumed"
	EventInventoryLowStockAlert EventType = "inventory.low_stock_warning"
	
	EventAssetDepreciated       EventType = "asset.depreciated"
	EventAssetDowntimeStarted   EventType = "asset.downtime_started"
	EventAssetDowntimeEnded     EventType = "asset.downtime_ended"
	EventAssetRelocated         EventType = "asset.relocated"
	
	EventAuditLogEmitted        EventType = "audit.log_emitted"
)

type BaseEvent struct {
	EventID   uuid.UUID `json:"event_id"`
	EventType EventType `json:"event_type"`
	Timestamp time.Time `json:"timestamp"`
	Producer  string    `json:"producer"`
}

type WorkOrderEventPayload struct {
	BaseEvent
	WorkOrderID   uuid.UUID       `json:"work_order_id"`
	TicketNumber  string          `json:"ticket_number"`
	Title         string          `json:"title"`
	AssetID       *uuid.UUID      `json:"asset_id,omitempty"`
	TechnicianID  *uuid.UUID      `json:"technician_id,omitempty"`
	CostType      WorkOrderCostType `json:"cost_type"`
	Priority      WorkOrderPriority `json:"priority"`
	FromStatus    *WorkOrderStatus `json:"from_status,omitempty"`
	ToStatus      WorkOrderStatus `json:"to_status"`
	TotalCost     float64         `json:"total_cost"`
	ActorID       uuid.UUID       `json:"actor_id"`
}

type InventoryPartsConsumedEventPayload struct {
	BaseEvent
	WorkOrderID  uuid.UUID `json:"work_order_id"`
	PartID       uuid.UUID `json:"part_id"`
	PartSKU      string    `json:"part_sku"`
	PartName     string    `json:"part_name"`
	QuantityUsed int       `json:"quantity_used"`
	UnitPrice    float64   `json:"unit_price"`
	TotalPrice   float64   `json:"total_price"`
	NewStock     int       `json:"new_stock"`
}

type AssetDepreciatedEventPayload struct {
	BaseEvent
	AssetID                 uuid.UUID `json:"asset_id"`
	AssetTag                string    `json:"asset_tag"`
	PeriodDate              time.Time `json:"period_date"`
	DepreciationAmount      float64   `json:"depreciation_amount"`
	AccumulatedDepreciation float64   `json:"accumulated_depreciation"`
	RemainingBookValue      float64   `json:"remaining_book_value"`
}

type AuditLogEventPayload struct {
	BaseEvent
	AuditLog AuditLog `json:"audit_log"`
}

func MarshalEvent(payload interface{}) ([]byte, error) {
	return json.Marshal(payload)
}
