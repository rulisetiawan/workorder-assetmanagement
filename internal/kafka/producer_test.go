package kafka_test

import (
	"testing"
	"time"

	"work-order/internal/domain"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
)

func TestEventPayloadSerialization(t *testing.T) {
	woID := uuid.New()
	userID := uuid.New()

	payload := domain.WorkOrderEventPayload{
		BaseEvent: domain.BaseEvent{
			EventID:   uuid.New(),
			EventType: domain.EventWorkOrderRequested,
			Timestamp: time.Now(),
			Producer:  "work-order-backend",
		},
		WorkOrderID:  woID,
		TicketNumber: "WO-2026-07-0001",
		Title:        "Repair AC Server Room",
		Priority:     domain.PriorityHigh,
		ToStatus:     domain.StatusRequested,
		ActorID:      userID,
	}

	bytes, err := domain.MarshalEvent(payload)
	assert.NoError(t, err)
	assert.NotEmpty(t, bytes)
	assert.Contains(t, string(bytes), "WO-2026-07-0001")
	assert.Contains(t, string(bytes), "workorder.requested")
}
