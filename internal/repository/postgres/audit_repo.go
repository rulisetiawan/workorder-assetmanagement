package postgres

import (
	"context"
	"database/sql"
	"fmt"
	"strings"

	"work-order/internal/domain"

	"github.com/google/uuid"
)

type AuditRepository struct {
	db *sql.DB
}

func NewAuditRepository(db *sql.DB) *AuditRepository {
	return &AuditRepository{db: db}
}

func (r *AuditRepository) Insert(ctx context.Context, log *domain.AuditLog) error {
	query := `
		INSERT INTO audit_logs (id, timestamp, actor_id, actor_name, actor_role, ip_address, user_agent, action, entity_type, entity_id, old_values, new_values, status, metadata)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
	`
	if log.ID == uuid.Nil {
		log.ID = uuid.New()
	}
	_, err := r.db.ExecContext(ctx, query,
		log.ID, log.Timestamp, log.ActorID, log.ActorName, log.ActorRole, log.IPAddress, log.UserAgent, log.Action, log.EntityType, log.EntityID, log.OldValues, log.NewValues, log.Status, log.Metadata,
	)
	return err
}

func (r *AuditRepository) ListPaginated(ctx context.Context, actorID string, action string, entityType string, page int, limit int) (domain.PaginatedResult[domain.AuditLog], error) {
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

	if strings.TrimSpace(actorID) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("actor_id = $%d", argCount))
		args = append(args, strings.TrimSpace(actorID))
		argCount++
	}
	if strings.TrimSpace(action) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("action = $%d", argCount))
		args = append(args, strings.TrimSpace(action))
		argCount++
	}
	if strings.TrimSpace(entityType) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("entity_type = $%d", argCount))
		args = append(args, strings.TrimSpace(entityType))
		argCount++
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}

	countQuery := fmt.Sprintf("SELECT COUNT(*) FROM audit_logs %s", whereSQL)
	var totalItems int64
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&totalItems)
	if err != nil {
		return domain.PaginatedResult[domain.AuditLog]{}, err
	}

	query := fmt.Sprintf(`
		SELECT id, timestamp, actor_id, actor_name, actor_role, ip_address, COALESCE(user_agent, ''), action, entity_type, entity_id, old_values, new_values, status, metadata
		FROM audit_logs
		%s
		ORDER BY timestamp DESC
		LIMIT $%d OFFSET $%d
	`, whereSQL, argCount, argCount+1)

	args = append(args, limit, offset)
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return domain.PaginatedResult[domain.AuditLog]{}, err
	}
	defer rows.Close()

	var logs []domain.AuditLog
	for rows.Next() {
		var l domain.AuditLog
		if err := rows.Scan(
			&l.ID, &l.Timestamp, &l.ActorID, &l.ActorName, &l.ActorRole, &l.IPAddress, &l.UserAgent, &l.Action, &l.EntityType, &l.EntityID, &l.OldValues, &l.NewValues, &l.Status, &l.Metadata,
		); err != nil {
			return domain.PaginatedResult[domain.AuditLog]{}, err
		}
		logs = append(logs, l)
	}

	return domain.NewPaginatedResult(logs, totalItems, page, limit), nil
}
