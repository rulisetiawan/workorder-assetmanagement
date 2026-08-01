package domain

import (
	"time"

	"github.com/google/uuid"
)

type EmployeeStatus string

const (
	EmployeeStatusActive   EmployeeStatus = "ACTIVE"
	EmployeeStatusOnLeave  EmployeeStatus = "ON_LEAVE"
	EmployeeStatusResigned EmployeeStatus = "RESIGNED"
)

type Employee struct {
	ID            uuid.UUID      `json:"id"`
	UserID        *uuid.UUID     `json:"user_id,omitempty"`
	EmployeeCode  string         `json:"employee_code"`
	FullName      string         `json:"full_name"`
	DepartmentID  *uuid.UUID     `json:"department_id,omitempty"`
	DepartmentName string        `json:"department_name,omitempty"`
	Role          UserRole       `json:"role"`
	SkillCategory string         `json:"skill_category,omitempty"` // Electrical, Mechanical, HVAC, IT, General
	HourlyRate    float64        `json:"hourly_rate"`              // Cost per hour for WO Labor calculation
	PhoneNumber   string         `json:"phone_number,omitempty"`
	Email         string         `json:"email"`
	Status        EmployeeStatus `json:"status"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
}

type CreateEmployeeDTO struct {
	UserID        *uuid.UUID `json:"user_id,omitempty"`
	EmployeeCode  string     `json:"employee_code" binding:"required"`
	FullName      string     `json:"full_name" binding:"required"`
	DepartmentID  *uuid.UUID `json:"department_id,omitempty"`
	Role          UserRole   `json:"role" binding:"required"`
	SkillCategory string     `json:"skill_category"`
	HourlyRate    float64    `json:"hourly_rate" binding:"gte=0"`
	PhoneNumber   string     `json:"phone_number"`
	Email         string     `json:"email" binding:"required,email"`
}
