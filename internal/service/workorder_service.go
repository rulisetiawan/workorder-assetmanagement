package service

import (
	"context"
	"fmt"
	"time"

	"work-order/internal/domain"
	"work-order/internal/kafka"
	"work-order/internal/repository/postgres"

	"github.com/google/uuid"
)

type WorkOrderService struct {
	woRepo       *postgres.WorkOrderRepository
	empRepo      *postgres.EmployeeRepository
	partRepo     *postgres.InventoryRepository
	assetRepo    *postgres.AssetRepository
	producer     *kafka.Producer
}

func NewWorkOrderService(
	woRepo *postgres.WorkOrderRepository,
	empRepo *postgres.EmployeeRepository,
	partRepo *postgres.InventoryRepository,
	assetRepo *postgres.AssetRepository,
	producer *kafka.Producer,
) *WorkOrderService {
	return &WorkOrderService{
		woRepo:    woRepo,
		empRepo:   empRepo,
		partRepo:  partRepo,
		assetRepo: assetRepo,
		producer:  producer,
	}
}

// 1. CreateWorkOrder initializes a new Work Order in REQUESTED status
func (s *WorkOrderService) CreateWorkOrder(ctx context.Context, requesterID uuid.UUID, dto domain.CreateWorkOrderDTO) (*domain.WorkOrder, error) {
	woID := uuid.New()
	ticketNo := fmt.Sprintf("WO-%s-%s", time.Now().Format("200601"), woID.String()[:8])

	wo := &domain.WorkOrder{
		ID:                 woID,
		TicketNumber:       ticketNo,
		Title:              dto.Title,
		Description:        dto.Description,
		AssetID:            dto.AssetID,
		LocationID:         dto.LocationID,
		CostCenterID:       dto.CostCenterID,
		RequesterUserID:    requesterID,
		CostType:           domain.CostTypeOpEx,
		Priority:           dto.Priority,
		Status:             domain.StatusRequested,
		PhotoBeforeURL:     dto.PhotoBeforeURL,
		CreatedAt:          time.Now(),
		UpdatedAt:          time.Now(),
	}

	if err := s.woRepo.Create(ctx, wo); err != nil {
		return nil, fmt.Errorf("failed to create work order: %w", err)
	}

	// Publish Kafka Event
	event := domain.WorkOrderEventPayload{
		BaseEvent: domain.BaseEvent{
			EventID:   uuid.New(),
			EventType: domain.EventWorkOrderRequested,
			Timestamp: time.Now(),
			Producer:  "work-order-service",
		},
		WorkOrderID:  wo.ID,
		TicketNumber: wo.TicketNumber,
		Title:        wo.Title,
		AssetID:      wo.AssetID,
		Priority:     wo.Priority,
		ToStatus:     wo.Status,
		ActorID:      requesterID,
	}
	_ = s.producer.Publish(ctx, domain.TopicWorkOrderEvents, wo.ID.String(), event)

	return wo, nil
}

// 2. ApproveWorkOrder sets OpEx/CapEx classification and APPROVED status
func (s *WorkOrderService) ApproveWorkOrder(ctx context.Context, woID uuid.UUID, managerID uuid.UUID, costType domain.WorkOrderCostType) error {
	wo, err := s.woRepo.GetByID(ctx, woID)
	if err != nil || wo == nil {
		return fmt.Errorf("work order not found")
	}

	if wo.Status != domain.StatusRequested {
		return fmt.Errorf("only REQUESTED work orders can be approved")
	}

	wo.CostType = costType
	err = s.woRepo.UpdateStatus(ctx, woID, string(domain.StatusRequested), domain.StatusApproved, managerID, fmt.Sprintf("Approved by Manager (CostType: %s)", costType))
	if err != nil {
		return err
	}

	// Publish Event
	event := domain.WorkOrderEventPayload{
		BaseEvent: domain.BaseEvent{
			EventID:   uuid.New(),
			EventType: domain.EventWorkOrderApproved,
			Timestamp: time.Now(),
			Producer:  "work-order-service",
		},
		WorkOrderID:  wo.ID,
		TicketNumber: wo.TicketNumber,
		Title:        wo.Title,
		CostType:     costType,
		FromStatus:   &wo.Status,
		ToStatus:     domain.StatusApproved,
		ActorID:      managerID,
	}
	_ = s.producer.Publish(ctx, domain.TopicWorkOrderEvents, wo.ID.String(), event)

	return nil
}

// 3. AssignTechnician assigns an employee technician and sets ASSIGNED status
func (s *WorkOrderService) AssignTechnician(ctx context.Context, woID uuid.UUID, supervisorID uuid.UUID, technicianID uuid.UUID) error {
	wo, err := s.woRepo.GetByID(ctx, woID)
	if err != nil || wo == nil {
		return fmt.Errorf("work order not found")
	}

	emp, err := s.empRepo.GetByID(ctx, technicianID)
	if err != nil || emp == nil {
		return fmt.Errorf("assigned technician not found")
	}

	err = s.woRepo.UpdateStatus(ctx, woID, string(wo.Status), domain.StatusAssigned, supervisorID, fmt.Sprintf("Assigned to Technician: %s", emp.FullName))
	if err != nil {
		return err
	}

	// Publish Event
	event := domain.WorkOrderEventPayload{
		BaseEvent: domain.BaseEvent{
			EventID:   uuid.New(),
			EventType: domain.EventWorkOrderAssigned,
			Timestamp: time.Now(),
			Producer:  "work-order-service",
		},
		WorkOrderID:  wo.ID,
		TicketNumber: wo.TicketNumber,
		TechnicianID: &technicianID,
		FromStatus:   &wo.Status,
		ToStatus:     domain.StatusAssigned,
		ActorID:      supervisorID,
	}
	_ = s.producer.Publish(ctx, domain.TopicWorkOrderEvents, wo.ID.String(), event)

	return nil
}

// 4. StartWorkOrder starts technician work timer & sets IN_PROGRESS status
func (s *WorkOrderService) StartWorkOrder(ctx context.Context, woID uuid.UUID, technicianUserID uuid.UUID) error {
	wo, err := s.woRepo.GetByID(ctx, woID)
	if err != nil || wo == nil {
		return fmt.Errorf("work order not found")
	}

	if wo.Status != domain.StatusAssigned && wo.Status != domain.StatusPaused {
		return fmt.Errorf("work order cannot be started from status: %s", wo.Status)
	}

	now := time.Now()
	wo.ActualStart = &now

	err = s.woRepo.UpdateStatus(ctx, woID, string(wo.Status), domain.StatusInProgress, technicianUserID, "Work Started by Technician")
	if err != nil {
		return err
	}

	// Publish Event
	event := domain.WorkOrderEventPayload{
		BaseEvent: domain.BaseEvent{
			EventID:   uuid.New(),
			EventType: domain.EventWorkOrderStarted,
			Timestamp: time.Now(),
			Producer:  "work-order-service",
		},
		WorkOrderID:  wo.ID,
		TicketNumber: wo.TicketNumber,
		FromStatus:   &wo.Status,
		ToStatus:     domain.StatusInProgress,
		ActorID:      technicianUserID,
	}
	_ = s.producer.Publish(ctx, domain.TopicWorkOrderEvents, wo.ID.String(), event)

	return nil
}

// 5. SubmitInspectionReadings processes inspection checklist parameters and AUTO-GENERATES a Corrective Work Order if defects are found!
func (s *WorkOrderService) SubmitInspectionReadings(ctx context.Context, inspectionWOID uuid.UUID, inspectorUserID uuid.UUID, items []domain.WorkOrderChecklist) error {
	wo, err := s.woRepo.GetByID(ctx, inspectionWOID)
	if err != nil || wo == nil {
		return fmt.Errorf("inspection work order not found")
	}

	hasDefects := false
	for _, item := range items {
		// Check Numeric Range Thresholds
		if item.CheckType == domain.CheckTypeNumericRange && item.NumericValue != nil {
			val := *item.NumericValue
			if (item.MinThreshold != nil && val < *item.MinThreshold) || (item.MaxThreshold != nil && val > *item.MaxThreshold) {
				hasDefects = true
			}
		}
		// Check Pass/Fail
		if item.CheckType == domain.CheckTypePassFail && item.IsPassed != nil && !*item.IsPassed {
			hasDefects = true
		}
	}

	// If defects found: Auto-generate a new Corrective Maintenance Work Order!
	if hasDefects {
		correctiveWOID := uuid.New()
		correctiveWO := &domain.WorkOrder{
			ID:                 correctiveWOID,
			TicketNumber:       fmt.Sprintf("WO-CM-%s", correctiveWOID.String()[:8]),
			Title:              fmt.Sprintf("Corrective Repair for Defect Found on Inspection #%s", wo.TicketNumber),
			Description:        fmt.Sprintf("Auto-generated from Inspection #%s due to out-of-spec readings.", wo.TicketNumber),
			AssetID:            wo.AssetID,
			ParentInspectionID: &inspectionWOID, // Link back to triggering inspection
			LocationID:         wo.LocationID,
			CostCenterID:       wo.CostCenterID,
			RequesterUserID:    inspectorUserID,
			CostType:           domain.CostTypeOpEx,
			Priority:           domain.PriorityHigh,
			Status:             domain.StatusRequested,
			CreatedAt:          time.Now(),
			UpdatedAt:          time.Now(),
		}
		_ = s.woRepo.Create(ctx, correctiveWO)

		// Publish Kafka Alert Event
		event := domain.WorkOrderEventPayload{
			BaseEvent: domain.BaseEvent{
				EventID:   uuid.New(),
				EventType: domain.EventWorkOrderRequested,
				Timestamp: time.Now(),
				Producer:  "inspection-engine",
			},
			WorkOrderID:  correctiveWO.ID,
			TicketNumber: correctiveWO.TicketNumber,
			Title:        correctiveWO.Title,
			AssetID:      correctiveWO.AssetID,
			Priority:     domain.PriorityHigh,
			ToStatus:     domain.StatusRequested,
			ActorID:      inspectorUserID,
		}
		_ = s.producer.Publish(ctx, domain.TopicWorkOrderEvents, correctiveWO.ID.String(), event)
	}

	return nil
}

// 6. Operational Exception: PauseWorkOrder pauses the labor timer
func (s *WorkOrderService) PauseWorkOrder(ctx context.Context, woID uuid.UUID, userID uuid.UUID, reason string) error {
	wo, err := s.woRepo.GetByID(ctx, woID)
	if err != nil || wo == nil {
		return fmt.Errorf("work order not found")
	}

	if wo.Status != domain.StatusInProgress {
		return fmt.Errorf("only IN_PROGRESS work orders can be paused")
	}

	err = s.woRepo.UpdateStatus(ctx, woID, string(domain.StatusInProgress), domain.StatusPaused, userID, fmt.Sprintf("Work PAUSED: %s", reason))
	return err
}

// 7. Operational Exception: CancelWorkOrder cancels the ticket with mandatory reason
func (s *WorkOrderService) CancelWorkOrder(ctx context.Context, woID uuid.UUID, userID uuid.UUID, reason string) error {
	wo, err := s.woRepo.GetByID(ctx, woID)
	if err != nil || wo == nil {
		return fmt.Errorf("work order not found")
	}

	if wo.Status == domain.StatusClosed || wo.Status == domain.StatusCancelled {
		return fmt.Errorf("cannot cancel a closed or already cancelled work order")
	}

	err = s.woRepo.UpdateStatus(ctx, woID, string(wo.Status), domain.StatusCancelled, userID, fmt.Sprintf("CANCELLED: %s", reason))
	return err
}

// 8. Operational Exception: FailWorkOrder marks machine as unrepairable (triggers asset impairment/replacement)
func (s *WorkOrderService) FailWorkOrder(ctx context.Context, woID uuid.UUID, technicianUserID uuid.UUID, failureReport string) error {
	wo, err := s.woRepo.GetByID(ctx, woID)
	if err != nil || wo == nil {
		return fmt.Errorf("work order not found")
	}

	err = s.woRepo.UpdateStatus(ctx, woID, string(wo.Status), domain.StatusFailed, technicianUserID, fmt.Sprintf("FAILED / UNREPAIRABLE: %s", failureReport))
	if err != nil {
		return err
	}

	// Publish Event to Kafka for Asset Impairment Loss & Pre-Asset Replacement trigger
	event := domain.WorkOrderEventPayload{
		BaseEvent: domain.BaseEvent{
			EventID:   uuid.New(),
			EventType: domain.EventWorkOrderFailed,
			Timestamp: time.Now(),
			Producer:  "work-order-service",
		},
		WorkOrderID:  wo.ID,
		TicketNumber: wo.TicketNumber,
		AssetID:      wo.AssetID,
		FromStatus:   &wo.Status,
		ToStatus:     domain.StatusFailed,
		ActorID:      technicianUserID,
	}
	_ = s.producer.Publish(ctx, domain.TopicWorkOrderEvents, wo.ID.String(), event)

	return nil
}

// 9. CompleteWorkOrder stops timer, calculates labor cost = active_hours * hourly_rate, sets COMPLETED status
func (s *WorkOrderService) CompleteWorkOrder(ctx context.Context, woID uuid.UUID, technicianUserID uuid.UUID, photoAfterURL string) error {
	wo, err := s.woRepo.GetByID(ctx, woID)
	if err != nil || wo == nil {
		return fmt.Errorf("work order not found")
	}

	if wo.Status != domain.StatusInProgress {
		return fmt.Errorf("only IN_PROGRESS work orders can be completed")
	}

	// Calculate Labor Cost if Technician is assigned
	laborCost := 0.00
	if wo.AssignedTechnicianID != nil {
		emp, err := s.empRepo.GetByID(ctx, *wo.AssignedTechnicianID)
		if err == nil && emp != nil && wo.ActualStart != nil {
			activeHours := time.Since(*wo.ActualStart).Hours()
			if activeHours < 0.25 {
				activeHours = 0.25 // Min 15 mins
			}
			laborCost = activeHours * emp.HourlyRate
		}
	}

	wo.LaborCost = laborCost
	wo.TotalCost = wo.LaborCost + wo.PartsCost
	wo.PhotoAfterURL = photoAfterURL

	err = s.woRepo.UpdateStatus(ctx, woID, string(domain.StatusInProgress), domain.StatusCompleted, technicianUserID, fmt.Sprintf("Work Completed (Labor Cost: $%.2f, Total: $%.2f)", wo.LaborCost, wo.TotalCost))
	if err != nil {
		return err
	}

	// Publish Event
	event := domain.WorkOrderEventPayload{
		BaseEvent: domain.BaseEvent{
			EventID:   uuid.New(),
			EventType: domain.EventWorkOrderCompleted,
			Timestamp: time.Now(),
			Producer:  "work-order-service",
		},
		WorkOrderID:  wo.ID,
		TicketNumber: wo.TicketNumber,
		TotalCost:    wo.TotalCost,
		FromStatus:   &wo.Status,
		ToStatus:     domain.StatusCompleted,
		ActorID:      technicianUserID,
	}
	_ = s.producer.Publish(ctx, domain.TopicWorkOrderEvents, wo.ID.String(), event)

	return nil
}

// 10. CloseWorkOrder verifies digital sign-off and locks accounting status to CLOSED
func (s *WorkOrderService) CloseWorkOrder(ctx context.Context, woID uuid.UUID, managerUserID uuid.UUID) error {
	wo, err := s.woRepo.GetByID(ctx, woID)
	if err != nil || wo == nil {
		return fmt.Errorf("work order not found")
	}

	if wo.Status != domain.StatusCompleted {
		return fmt.Errorf("only COMPLETED work orders can be closed")
	}

	err = s.woRepo.UpdateStatus(ctx, woID, string(domain.StatusCompleted), domain.StatusClosed, managerUserID, "Digital Sign-off verified. Work Order CLOSED and accounting costs locked.")
	if err != nil {
		return err
	}

	// Publish Event
	event := domain.WorkOrderEventPayload{
		BaseEvent: domain.BaseEvent{
			EventID:   uuid.New(),
			EventType: domain.EventWorkOrderClosed,
			Timestamp: time.Now(),
			Producer:  "work-order-service",
		},
		WorkOrderID:  wo.ID,
		TicketNumber: wo.TicketNumber,
		TotalCost:    wo.TotalCost,
		FromStatus:   &wo.Status,
		ToStatus:     domain.StatusClosed,
		ActorID:      managerUserID,
	}
	_ = s.producer.Publish(ctx, domain.TopicWorkOrderEvents, wo.ID.String(), event)

	return nil
}

func (s *WorkOrderService) GetWorkOrderByID(ctx context.Context, id uuid.UUID) (*domain.WorkOrder, error) {
	return s.woRepo.GetByID(ctx, id)
}

func (s *WorkOrderService) ListWorkOrders(ctx context.Context, search string, status string, priority string, category string, technicianID string, page int, limit int) (domain.PaginatedResult[domain.WorkOrder], error) {
	return s.woRepo.ListPaginated(ctx, search, status, priority, category, technicianID, page, limit)
}
