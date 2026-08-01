package service

import (
	"context"
	"fmt"
	"time"

	"work-order/internal/domain"
	"work-order/internal/repository/postgres"

	"github.com/google/uuid"
)

type EmployeeService struct {
	empRepo *postgres.EmployeeRepository
}

func NewEmployeeService(empRepo *postgres.EmployeeRepository) *EmployeeService {
	return &EmployeeService{empRepo: empRepo}
}

func (s *EmployeeService) CreateEmployee(ctx context.Context, dto domain.CreateEmployeeDTO) (*domain.Employee, error) {
	emp := &domain.Employee{
		ID:            uuid.New(),
		UserID:        dto.UserID,
		EmployeeCode:  dto.EmployeeCode,
		FullName:      dto.FullName,
		DepartmentID:  dto.DepartmentID,
		Role:          dto.Role,
		SkillCategory: dto.SkillCategory,
		HourlyRate:    dto.HourlyRate,
		PhoneNumber:   dto.PhoneNumber,
		Email:         dto.Email,
		Status:        domain.EmployeeStatusActive,
		CreatedAt:     time.Now(),
		UpdatedAt:     time.Now(),
	}

	if err := s.empRepo.Create(ctx, emp); err != nil {
		return nil, fmt.Errorf("failed to create employee: %w", err)
	}

	return emp, nil
}

func (s *EmployeeService) GetEmployeeByID(ctx context.Context, id uuid.UUID) (*domain.Employee, error) {
	return s.empRepo.GetByID(ctx, id)
}

func (s *EmployeeService) ListEmployees(ctx context.Context, search string, role string, status string, page int, limit int) (domain.PaginatedResult[domain.Employee], error) {
	return s.empRepo.ListPaginated(ctx, search, role, status, page, limit)
}
