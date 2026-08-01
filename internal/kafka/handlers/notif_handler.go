package handlers

import (
	"context"
	"encoding/json"
	"log"

	"work-order/internal/domain"

	"github.com/segmentio/kafka-go"
)

type NotificationHandler struct{}

func NewNotificationHandler() *NotificationHandler {
	return &NotificationHandler{}
}

func (h *NotificationHandler) HandleWorkOrderEvent(ctx context.Context, msg kafka.Message) error {
	var payload domain.WorkOrderEventPayload
	if err := json.Unmarshal(msg.Value, &payload); err != nil {
		log.Printf("Error unmarshaling WorkOrderEventPayload: %v", err)
		return err
	}

	switch payload.EventType {
	case domain.EventWorkOrderRequested:
		log.Printf("🔔 [Notification Worker] NEW WORK ORDER REQUESTED: Ticket #%s (Title: '%s'). Notifying Maintenance Managers!", payload.TicketNumber, payload.Title)
	case domain.EventWorkOrderAssigned:
		log.Printf("🔔 [Notification Worker] WORK ORDER ASSIGNED: Ticket #%s assigned to Technician ID %s. Sending Push Alert!", payload.TicketNumber, payload.TechnicianID)
	case domain.EventWorkOrderSLABreached:
		log.Printf("⚠️ [Notification Worker] SLA BREACHED ALERT: Ticket #%s has exceeded SLA target duration! Escataling to Executive Dashboard!", payload.TicketNumber)
	case domain.EventWorkOrderCompleted:
		log.Printf("✅ [Notification Worker] WORK ORDER COMPLETED: Ticket #%s completed. Awaiting Manager Sign-off!", payload.TicketNumber)
	}

	return nil
}
