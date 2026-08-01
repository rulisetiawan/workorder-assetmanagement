package domain

import (
	"time"

	"github.com/google/uuid"
)

type WorkOrderCostType string

const (
	CostTypeOpEx WorkOrderCostType = "OPEX" // Maintenance Expense
	CostTypeCapEx WorkOrderCostType = "CAPEX" // Capitalized Asset Value
)

type WorkOrderPriority string

const (
	PriorityLow       WorkOrderPriority = "LOW"
	PriorityMedium    WorkOrderPriority = "MEDIUM"
	PriorityHigh      WorkOrderPriority = "HIGH"
	PriorityEmergency WorkOrderPriority = "EMERGENCY"
)

type WorkOrderStatus string

const (
	StatusRequested  WorkOrderStatus = "REQUESTED"
	StatusApproved   WorkOrderStatus = "APPROVED"
	StatusAssigned   WorkOrderStatus = "ASSIGNED"
	StatusInProgress WorkOrderStatus = "IN_PROGRESS"
	StatusPaused     WorkOrderStatus = "PAUSED"
	StatusReassigned WorkOrderStatus = "REASSIGNED"
	StatusOnHold     WorkOrderStatus = "ON_HOLD"
	StatusCompleted  WorkOrderStatus = "COMPLETED"
	StatusClosed     WorkOrderStatus = "CLOSED"
	StatusCancelled  WorkOrderStatus = "CANCELLED"
	StatusFailed     WorkOrderStatus = "FAILED"
)

type CheckType string

const (
	CheckTypePassFail       CheckType = "PASS_FAIL"
	CheckTypeNumericRange   CheckType = "NUMERIC_RANGE"
	CheckTypeConditionScore CheckType = "CONDITION_SCORE"
)

type WorkOrder struct {
	ID                    uuid.UUID         `json:"id"`
	TicketNumber          string            `json:"ticket_number"`
	Title                 string            `json:"title"`
	Description           string            `json:"description,omitempty"`
	
	// Target Asset & Location (AssetID is NULLABLE for Non-Asset WOs)
	AssetID               *uuid.UUID        `json:"asset_id,omitempty"`
	AssetName             string            `json:"asset_name,omitempty"`
	AssetTag              string            `json:"asset_tag,omitempty"`
	ParentInspectionID    *uuid.UUID        `json:"parent_inspection_id,omitempty"`
	LocationID            *uuid.UUID        `json:"location_id,omitempty"`
	LocationCode          string            `json:"location_code,omitempty"`
	CostCenterID          *uuid.UUID        `json:"cost_center_id,omitempty"`
	RequesterUserID       uuid.UUID         `json:"requester_user_id"`
	RequesterName         string            `json:"requester_name,omitempty"`
	AssignedTechnicianID  *uuid.UUID        `json:"assigned_technician_id,omitempty"`
	TechnicianName        string            `json:"technician_name,omitempty"`
	
	// Classification & Status
	CostType              WorkOrderCostType `json:"cost_type"`
	Priority              WorkOrderPriority `json:"priority"`
	Status                WorkOrderStatus   `json:"status"`
	
	// SLA & Timestamps
	TargetResponseDate    *time.Time        `json:"target_response_date,omitempty"`
	TargetResolutionDate  *time.Time        `json:"target_resolution_date,omitempty"`
	IsSLABreached         bool              `json:"is_sla_breached"`
	
	ScheduledStart        *time.Time        `json:"scheduled_start,omitempty"`
	ActualStart           *time.Time        `json:"actual_start,omitempty"`
	ActualEnd             *time.Time        `json:"actual_end,omitempty"`
	ActiveDurationSeconds int               `json:"active_duration_seconds"`
	
	// Financial Costs Accumulation
	LaborCost             float64           `json:"labor_cost"`
	PartsCost             float64           `json:"parts_cost"`
	TotalCost             float64           `json:"total_cost"` // LaborCost + PartsCost
	
	// Attachments & Notes
	PhotoBeforeURL        string            `json:"photo_before_url,omitempty"`
	PhotoAfterURL         string            `json:"photo_after_url,omitempty"`
	CancellationReason    string            `json:"cancellation_reason,omitempty"`
	FailureAnalysisReport string            `json:"failure_analysis_report,omitempty"`
	
	// Slice details for JSON
	Parts                 []WorkOrderPart     `json:"parts,omitempty"`
	Checklists            []WorkOrderChecklist `json:"checklists,omitempty"`
	Signatures            []WorkOrderSignature `json:"signatures,omitempty"`
	
	CreatedAt             time.Time         `json:"created_at"`
	UpdatedAt             time.Time         `json:"updated_at"`
}

type WorkOrderPart struct {
	ID             uuid.UUID `json:"id"`
	WorkOrderID    uuid.UUID `json:"work_order_id"`
	PartID         uuid.UUID `json:"part_id"`
	PartSKU        string    `json:"part_sku,omitempty"`
	PartName       string    `json:"part_name,omitempty"`
	QuantityUsed   int       `json:"quantity_used"`
	UnitPrice      float64   `json:"unit_price"`
	TotalPrice     float64   `json:"total_price"` // QuantityUsed * UnitPrice
	IssuedByUserID *uuid.UUID`json:"issued_by_user_id,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
}

type WorkOrderChecklist struct {
	ID             uuid.UUID `json:"id"`
	WorkOrderID    uuid.UUID `json:"work_order_id"`
	StepNumber     int       `json:"step_number"`
	StepName       string    `json:"step_name"`
	CheckType      CheckType `json:"check_type"`
	
	// Readings
	IsPassed       *bool     `json:"is_passed,omitempty"`
	NumericValue   *float64  `json:"numeric_value,omitempty"`
	UnitOfMeasure  string    `json:"unit_of_measure,omitempty"`
	MinThreshold   *float64  `json:"min_threshold,omitempty"`
	MaxThreshold   *float64  `json:"max_threshold,omitempty"`
	IsOutOfSpec    bool      `json:"is_out_of_spec"`
	ConditionScore *int      `json:"condition_score,omitempty"`
	
	InspectorNotes string    `json:"inspector_notes,omitempty"`
	CompletedAt    *time.Time`json:"completed_at,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
}

type WorkOrderSignature struct {
	ID            uuid.UUID `json:"id"`
	WorkOrderID   uuid.UUID `json:"work_order_id"`
	SignerUserID  uuid.UUID `json:"signer_user_id"`
	SignerName    string    `json:"signer_name,omitempty"`
	SignerRole    string    `json:"signer_role"` // MANAGER, REQUESTER, TECHNICIAN
	SignatureData string    `json:"signature_data"`
	SignedAt      time.Time `json:"signed_at"`
}

type WorkOrderStatusHistory struct {
	ID               uuid.UUID `json:"id"`
	WorkOrderID      uuid.UUID `json:"work_order_id"`
	FromStatus       *string   `json:"from_status,omitempty"`
	ToStatus         string    `json:"to_status"`
	ChangedByUserID  uuid.UUID `json:"changed_by_user_id"`
	ChangedByName    string    `json:"changed_by_name,omitempty"`
	Notes            string    `json:"notes,omitempty"`
	CreatedAt        time.Time `json:"created_at"`
}

type CreateWorkOrderDTO struct {
	Title          string            `json:"title" binding:"required"`
	Description    string            `json:"description"`
	AssetID        *uuid.UUID        `json:"asset_id,omitempty"`
	LocationID     *uuid.UUID        `json:"location_id,omitempty"`
	CostCenterID   *uuid.UUID        `json:"cost_center_id,omitempty"`
	Priority       WorkOrderPriority `json:"priority" binding:"required"`
	PhotoBeforeURL string            `json:"photo_before_url"`
}

type UpdateWorkOrderStatusDTO struct {
	Status             WorkOrderStatus `json:"status" binding:"required"`
	Notes              string          `json:"notes"`
	CancellationReason string          `json:"cancellation_reason"`
	FailureReport      string          `json:"failure_report"`
}
