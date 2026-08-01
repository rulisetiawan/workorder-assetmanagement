package postgres

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"work-order/internal/domain"

	"github.com/google/uuid"
)

type WorkOrderRepository struct {
	db *sql.DB
}

func NewWorkOrderRepository(db *sql.DB) *WorkOrderRepository {
	return &WorkOrderRepository{db: db}
}

func (r *WorkOrderRepository) Create(ctx context.Context, wo *domain.WorkOrder) error {
	query := `
		INSERT INTO work_orders (
			id, ticket_number, title, description, asset_id, parent_inspection_id, location_id, cost_center_id,
			requester_user_id, assigned_technician_id, cost_type, priority, status, target_response_date,
			target_resolution_date, is_sla_breached, scheduled_start, photo_before_url, created_at, updated_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8,
			$9, $10, $11, $12, $13, $14,
			$15, $16, $17, $18, $19, $20
		)
	`
	if wo.ID == uuid.Nil {
		wo.ID = uuid.New()
	}
	if wo.TicketNumber == "" {
		wo.TicketNumber = fmt.Sprintf("WO-%s-%s", time.Now().Format("200601"), wo.ID.String()[:8])
	}

	_, err := r.db.ExecContext(ctx, query,
		wo.ID, wo.TicketNumber, wo.Title, wo.Description, wo.AssetID, wo.ParentInspectionID, wo.LocationID, wo.CostCenterID,
		wo.RequesterUserID, wo.AssignedTechnicianID, wo.CostType, wo.Priority, wo.Status, wo.TargetResponseDate,
		wo.TargetResolutionDate, wo.IsSLABreached, wo.ScheduledStart, wo.PhotoBeforeURL, wo.CreatedAt, wo.UpdatedAt,
	)
	return err
}

func (r *WorkOrderRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.WorkOrder, error) {
	query := `
		SELECT 
			w.id, w.ticket_number, w.title, COALESCE(w.description, ''), w.asset_id, COALESCE(a.name, ''), COALESCE(a.asset_tag, ''),
			w.parent_inspection_id, w.location_id, COALESCE(l.code, ''), w.cost_center_id, w.requester_user_id, COALESCE(u.username, ''),
			w.assigned_technician_id, COALESCE(e.full_name, ''), w.cost_type, w.priority, w.status, w.target_response_date,
			w.target_resolution_date, w.is_sla_breached, w.scheduled_start, w.actual_start, w.actual_end, w.active_duration_seconds,
			w.labor_cost, w.parts_cost, w.total_cost, COALESCE(w.photo_before_url, ''), COALESCE(w.photo_after_url, ''),
			COALESCE(w.cancellation_reason, ''), COALESCE(w.failure_analysis_report, ''), w.created_at, w.updated_at
		FROM work_orders w
		LEFT JOIN master_assets a ON w.asset_id = a.id
		LEFT JOIN master_locations l ON w.location_id = l.id
		LEFT JOIN master_users u ON w.requester_user_id = u.id
		LEFT JOIN master_employees e ON w.assigned_technician_id = e.id
		WHERE w.id = $1
	`
	wo := &domain.WorkOrder{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&wo.ID, &wo.TicketNumber, &wo.Title, &wo.Description, &wo.AssetID, &wo.AssetName, &wo.AssetTag,
		&wo.ParentInspectionID, &wo.LocationID, &wo.LocationCode, &wo.CostCenterID, &wo.RequesterUserID, &wo.RequesterName,
		&wo.AssignedTechnicianID, &wo.TechnicianName, &wo.CostType, &wo.Priority, &wo.Status, &wo.TargetResponseDate,
		&wo.TargetResolutionDate, &wo.IsSLABreached, &wo.ScheduledStart, &wo.ActualStart, &wo.ActualEnd, &wo.ActiveDurationSeconds,
		&wo.LaborCost, &wo.PartsCost, &wo.TotalCost, &wo.PhotoBeforeURL, &wo.PhotoAfterURL,
		&wo.CancellationReason, &wo.FailureAnalysisReport, &wo.CreatedAt, &wo.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}

	// Fetch Parts Sub-table
	parts, err := r.GetWorkOrderParts(ctx, id)
	if err == nil {
		wo.Parts = parts
	}

	// Fetch Checklists Sub-table
	checklists, err := r.GetWorkOrderChecklists(ctx, id)
	if err == nil {
		wo.Checklists = checklists
	}

	// Fetch Signatures Sub-table
	signatures, err := r.GetWorkOrderSignatures(ctx, id)
	if err == nil {
		wo.Signatures = signatures
	}

	return wo, nil
}

func (r *WorkOrderRepository) GetWorkOrderParts(ctx context.Context, woID uuid.UUID) ([]domain.WorkOrderPart, error) {
	query := `
		SELECT wp.id, wp.work_order_id, wp.part_id, COALESCE(p.sku, ''), COALESCE(p.name, ''), wp.quantity_used, wp.unit_price, wp.total_price, wp.issued_by_user_id, wp.created_at
		FROM work_order_parts wp
		LEFT JOIN master_parts p ON wp.part_id = p.id
		WHERE wp.work_order_id = $1
		ORDER BY wp.created_at ASC
	`
	rows, err := r.db.QueryContext(ctx, query, woID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var parts []domain.WorkOrderPart
	for rows.Next() {
		var p domain.WorkOrderPart
		if err := rows.Scan(&p.ID, &p.WorkOrderID, &p.PartID, &p.PartSKU, &p.PartName, &p.QuantityUsed, &p.UnitPrice, &p.TotalPrice, &p.IssuedByUserID, &p.CreatedAt); err != nil {
			return nil, err
		}
		parts = append(parts, p)
	}
	return parts, nil
}

func (r *WorkOrderRepository) GetWorkOrderChecklists(ctx context.Context, woID uuid.UUID) ([]domain.WorkOrderChecklist, error) {
	query := `
		SELECT id, work_order_id, step_number, step_name, check_type, is_passed, numeric_value, COALESCE(unit_of_measure, ''), min_threshold, max_threshold, is_out_of_spec, condition_score, COALESCE(inspector_notes, ''), completed_at, created_at
		FROM work_order_checklists
		WHERE work_order_id = $1
		ORDER BY step_number ASC
	`
	rows, err := r.db.QueryContext(ctx, query, woID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []domain.WorkOrderChecklist
	for rows.Next() {
		var c domain.WorkOrderChecklist
		if err := rows.Scan(&c.ID, &c.WorkOrderID, &c.StepNumber, &c.StepName, &c.CheckType, &c.IsPassed, &c.NumericValue, &c.UnitOfMeasure, &c.MinThreshold, &c.MaxThreshold, &c.IsOutOfSpec, &c.ConditionScore, &c.InspectorNotes, &c.CompletedAt, &c.CreatedAt); err != nil {
			return nil, err
		}
		list = append(list, c)
	}
	return list, nil
}

func (r *WorkOrderRepository) GetWorkOrderSignatures(ctx context.Context, woID uuid.UUID) ([]domain.WorkOrderSignature, error) {
	query := `
		SELECT s.id, s.work_order_id, s.signer_user_id, COALESCE(u.username, ''), s.signer_role, s.signature_data, s.signed_at
		FROM work_order_signatures s
		LEFT JOIN master_users u ON s.signer_user_id = u.id
		WHERE s.work_order_id = $1
		ORDER BY s.signed_at ASC
	`
	rows, err := r.db.QueryContext(ctx, query, woID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var sigs []domain.WorkOrderSignature
	for rows.Next() {
		var s domain.WorkOrderSignature
		if err := rows.Scan(&s.ID, &s.WorkOrderID, &s.SignerUserID, &s.SignerName, &s.SignerRole, &s.SignatureData, &s.SignedAt); err != nil {
			return nil, err
		}
		sigs = append(sigs, s)
	}
	return sigs, nil
}

func (r *WorkOrderRepository) ListPaginated(ctx context.Context, search string, status string, priority string, category string, technicianID string, page int, limit int) (domain.PaginatedResult[domain.WorkOrder], error) {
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
		whereClauses = append(whereClauses, fmt.Sprintf("(w.ticket_number ILIKE $%d OR w.title ILIKE $%d)", argCount, argCount))
		args = append(args, "%"+strings.TrimSpace(search)+"%")
		argCount++
	}
	if strings.TrimSpace(status) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("w.status = $%d", argCount))
		args = append(args, strings.TrimSpace(status))
		argCount++
	}
	if strings.TrimSpace(priority) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("w.priority = $%d", argCount))
		args = append(args, strings.TrimSpace(priority))
		argCount++
	}
	if strings.TrimSpace(technicianID) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("w.assigned_technician_id = $%d", argCount))
		args = append(args, strings.TrimSpace(technicianID))
		argCount++
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}

	countQuery := fmt.Sprintf("SELECT COUNT(*) FROM work_orders w %s", whereSQL)
	var totalItems int64
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&totalItems)
	if err != nil {
		return domain.PaginatedResult[domain.WorkOrder]{}, err
	}

	query := fmt.Sprintf(`
		SELECT 
			w.id, w.ticket_number, w.title, COALESCE(w.description, ''), w.asset_id, COALESCE(a.name, ''), COALESCE(a.asset_tag, ''),
			w.parent_inspection_id, w.location_id, COALESCE(l.code, ''), w.cost_center_id, w.requester_user_id, COALESCE(u.username, ''),
			w.assigned_technician_id, COALESCE(e.full_name, ''), w.cost_type, w.priority, w.status, w.target_response_date,
			w.target_resolution_date, w.is_sla_breached, w.scheduled_start, w.actual_start, w.actual_end, w.active_duration_seconds,
			w.labor_cost, w.parts_cost, w.total_cost, COALESCE(w.photo_before_url, ''), COALESCE(w.photo_after_url, ''),
			COALESCE(w.cancellation_reason, ''), COALESCE(w.failure_analysis_report, ''), w.created_at, w.updated_at
		FROM work_orders w
		LEFT JOIN master_assets a ON w.asset_id = a.id
		LEFT JOIN master_locations l ON w.location_id = l.id
		LEFT JOIN master_users u ON w.requester_user_id = u.id
		LEFT JOIN master_employees e ON w.assigned_technician_id = e.id
		%s
		ORDER BY w.created_at DESC
		LIMIT $%d OFFSET $%d
	`, whereSQL, argCount, argCount+1)

	args = append(args, limit, offset)
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return domain.PaginatedResult[domain.WorkOrder]{}, err
	}
	defer rows.Close()

	var list []domain.WorkOrder
	for rows.Next() {
		var wo domain.WorkOrder
		if err := rows.Scan(
			&wo.ID, &wo.TicketNumber, &wo.Title, &wo.Description, &wo.AssetID, &wo.AssetName, &wo.AssetTag,
			&wo.ParentInspectionID, &wo.LocationID, &wo.LocationCode, &wo.CostCenterID, &wo.RequesterUserID, &wo.RequesterName,
			&wo.AssignedTechnicianID, &wo.TechnicianName, &wo.CostType, &wo.Priority, &wo.Status, &wo.TargetResponseDate,
			&wo.TargetResolutionDate, &wo.IsSLABreached, &wo.ScheduledStart, &wo.ActualStart, &wo.ActualEnd, &wo.ActiveDurationSeconds,
			&wo.LaborCost, &wo.PartsCost, &wo.TotalCost, &wo.PhotoBeforeURL, &wo.PhotoAfterURL,
			&wo.CancellationReason, &wo.FailureAnalysisReport, &wo.CreatedAt, &wo.UpdatedAt,
		); err != nil {
			return domain.PaginatedResult[domain.WorkOrder]{}, err
		}
		list = append(list, wo)
	}

	return domain.NewPaginatedResult(list, totalItems, page, limit), nil
}

func (r *WorkOrderRepository) UpdateStatus(ctx context.Context, id uuid.UUID, fromStatus string, toStatus domain.WorkOrderStatus, changedByUserID uuid.UUID, notes string) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Update Header Status
	updateSQL := `UPDATE work_orders SET status = $1, updated_at = NOW() WHERE id = $2`
	if _, err := tx.ExecContext(ctx, updateSQL, toStatus, id); err != nil {
		return err
	}

	// Insert Status History Log
	historySQL := `
		INSERT INTO work_order_status_history (id, work_order_id, from_status, to_status, changed_by_user_id, notes, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, NOW())
	`
	if _, err := tx.ExecContext(ctx, historySQL, uuid.New(), id, fromStatus, toStatus, changedByUserID, notes); err != nil {
		return err
	}

	return tx.Commit()
}
