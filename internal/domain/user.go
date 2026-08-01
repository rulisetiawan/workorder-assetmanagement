package domain

import (
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

type UserRole string

const (
	RoleSuperAdmin         UserRole = "SUPER_ADMIN"
	RoleAccountingManager  UserRole = "ACCOUNTING_MANAGER"
	RoleMaintenanceManager UserRole = "MAINTENANCE_MANAGER"
	RoleTechnician         UserRole = "TECHNICIAN"
	RoleStorekeeper        UserRole = "STOREKEEPER"
	RoleRequester          UserRole = "REQUESTER"
)

type User struct {
	ID           uuid.UUID  `json:"id"`
	Username     string     `json:"username"`
	Email        string     `json:"email"`
	PasswordHash string     `json:"-"`
	Role         UserRole   `json:"role"`
	IsActive     bool       `json:"is_active"`
	LastLoginAt  *time.Time `json:"last_login_at,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type LoginDTO struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type AuthResponseDTO struct {
	AccessToken string `json:"access_token"`
	ExpiresIn   int64  `json:"expires_in"` // Seconds
	User        User   `json:"user"`
}

type UserClaims struct {
	UserID   uuid.UUID `json:"user_id"`
	Username string    `json:"username"`
	Email    string    `json:"email"`
	Role     UserRole  `json:"role"`
	jwt.RegisteredClaims
}
