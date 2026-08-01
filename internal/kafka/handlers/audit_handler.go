package handlers

import (
	"context"
	"encoding/json"
	"log"

	"work-order/internal/domain"
	"work-order/internal/repository/postgres"

	"github.com/segmentio/kafka-go"
)

type AuditHandler struct {
	auditRepo *postgres.AuditRepository
}

func NewAuditHandler(auditRepo *postgres.AuditRepository) *AuditHandler {
	return &AuditHandler{auditRepo: auditRepo}
}

func (h *AuditHandler) HandleAuditEvent(ctx context.Context, msg kafka.Message) error {
	var payload domain.AuditLogEventPayload
	if err := json.Unmarshal(msg.Value, &payload); err != nil {
		log.Printf("Error unmarshaling AuditLogEventPayload: %v", err)
		return err
	}

	log.Printf("📜 [Audit Consumer Worker] Saving Audit Log: Action '%s' on %s (%s) by User '%s'",
		payload.AuditLog.Action, payload.AuditLog.EntityType, payload.AuditLog.EntityID, payload.AuditLog.ActorName)

	if err := h.auditRepo.Insert(ctx, &payload.AuditLog); err != nil {
		log.Printf("❌ [Audit Consumer Worker] Failed to insert audit log into PostgreSQL: %v", err)
		return err
	}

	return nil
}
