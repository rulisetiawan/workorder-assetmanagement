package middleware_test

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"work-order/internal/domain"
	"work-order/internal/platform/middleware"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
)

func TestJWTAuthMiddleware(t *testing.T) {
	gin.SetMode(gin.TestMode)
	secret := "test-jwt-secret-key"

	r := gin.New()
	r.Use(middleware.JWTAuthMiddleware(secret))
	r.GET("/protected", func(c *gin.Context) {
		val, _ := c.Get(middleware.ContextUserClaimsKey)
		claims := val.(*domain.UserClaims)
		c.JSON(http.StatusOK, gin.H{"username": claims.Username, "role": claims.Role})
	})

	t.Run("Missing Authorization Header should return 401", func(t *testing.T) {
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/protected", nil)
		r.ServeHTTP(w, req)

		assert.Equal(t, http.StatusUnauthorized, w.Code)
	})

	t.Run("Valid Token should return 200 with User Claims", func(t *testing.T) {
		userID := uuid.New()
		claims := &domain.UserClaims{
			UserID:   userID,
			Username: "technician1",
			Email:    "tech@example.com",
			Role:     domain.RoleTechnician,
			RegisteredClaims: jwt.RegisteredClaims{
				ExpiresAt: jwt.NewNumericDate(time.Now().Add(1 * time.Hour)),
				Issuer:    "test",
			},
		}

		token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
		tokenString, _ := token.SignedString([]byte(secret))

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/protected", nil)
		req.Header.Set("Authorization", "Bearer "+tokenString)
		r.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
		assert.Contains(t, w.Body.String(), "technician1")
	})
}
