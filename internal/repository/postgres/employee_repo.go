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

type EmployeeRepository struct {
	db *sql.DB
}

func NewEmployeeRepository(db *sql.DB) *EmployeeRepository {
	return &EmployeeRepository{db: db}
}

func (r *EmployeeRepository) Create(ctx context.Context, emp *domain.Employee) error {
	query := `
		INSERT INTO master_employees (id, user_id, employee_code, full_name, department_id, role, skill_category, hourly_rate, phone_number, email, status, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
	`
	if emp.ID == uuid.Nil {
		emp.ID = uuid.New()
	}
	_, err := r.db.ExecContext(ctx, query,
		emp.ID, emp.UserID, emp.EmployeeCode, emp.FullName, emp.DepartmentID, emp.Role, emp.SkillCategory, emp.HourlyRate, emp.PhoneNumber, emp.Email, emp.Status, emp.CreatedAt, emp.UpdatedAt,
	)
	return err
}

func (r *EmployeeRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Employee, error) {
	query := `
		SELECT e.id, e.user_id, e.employee_code, e.full_name, e.department_id, COALESCE(cc.name, ''), e.role, COALESCE(e.skill_category, ''), e.hourly_rate, COALESCE(e.phone_number, ''), e.email, e.status, e.created_at, e.updated_at
		FROM master_employees e
		LEFT JOIN master_cost_centers cc ON e.department_id = cc.id
		WHERE e.id = $1
	`
	emp := &domain.Employee{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&emp.ID, &emp.UserID, &emp.EmployeeCode, &emp.FullName, &emp.DepartmentID, &emp.DepartmentName, &emp.Role, &emp.SkillCategory, &emp.HourlyRate, &emp.PhoneNumber, &emp.Email, &emp.Status, &emp.CreatedAt, &emp.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return emp, nil
}

func (r *EmployeeRepository) ListPaginated(ctx context.Context, search string, role string, status string, page int, limit int) (domain.PaginatedResult[domain.Employee], error) {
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
		whereClauses = append(whereClauses, fmt.Sprintf("(e.employee_code ILIKE $%d OR e.full_name ILIKE $%d OR e.email ILIKE $%d)", argCount, argCount, argCount))
		args = append(args, "%"+strings.TrimSpace(search)+"%")
		argCount++
	}
	if strings.TrimSpace(role) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("e.role = $%d", argCount))
		args = append(args, strings.TrimSpace(role))
		argCount++
	}
	if strings.TrimSpace(status) != "" {
		whereClauses = append(whereClauses, fmt.Sprintf("e.status = $%d", argCount))
		args = append(args, strings.TrimSpace(status))
		argCount++
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}

	countQuery := fmt.Sprintf("SELECT COUNT(*) FROM master_employees e %s", whereSQL)
	var totalItems int64
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&totalItems)
	if err != nil {
		return domain.PaginatedResult[domain.Employee]{}, err
	}

	query := fmt.Sprintf(`
		SELECT e.id, e.user_id, e.employee_code, e.full_name, e.department_id, COALESCE(cc.name, ''), e.role, COALESCE(e.skill_category, ''), e.hourly_rate, COALESCE(e.phone_number, ''), e.email, e.status, e.created_at, e.updated_at
		FROM master_employees e
		LEFT JOIN master_cost_centers cc ON e.department_id = cc.id
		%s
		ORDER BY e.created_at DESC
		LIMIT $%d OFFSET $%d
	`, whereSQL, argCount, argCount+1)

	args = append(args, limit, offset)
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return domain.PaginatedResult[domain.Employee]{}, err
	}
	defer rows.Close()

	var employees []domain.Employee
	for rows.Next() {
		var emp domain.Employee
		if err := rows.Scan(
			&emp.ID, &emp.UserID, &emp.EmployeeCode, &emp.FullName, &emp.DepartmentID, &emp.DepartmentName, &emp.Role, &emp.SkillCategory, &emp.HourlyRate, &emp.PhoneNumber, &emp.Email, &emp.Status, &emp.CreatedAt, &emp.UpdatedAt,
		); err != nil {
			return domain.PaginatedResult[domain.Employee]{}, err
		}
		employees = append(employees, emp)
	}

	return domain.NewPaginatedResult(employees, totalItems, page, limit), nil
}
