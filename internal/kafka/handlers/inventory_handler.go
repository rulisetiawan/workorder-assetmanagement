package handlers

import (
	"context"
	"encoding/json"
	"log"

	"work-order/internal/domain"
	"work-order/internal/repository/postgres"

	"github.com/segmentio/kafka-go"
)

type InventoryHandler struct {
	partRepo *postgres.InventoryRepository
}

func NewInventoryHandler(partRepo *postgres.InventoryRepository) *InventoryHandler {
	return &InventoryHandler{partRepo: partRepo}
}

func (h *InventoryHandler) HandleInventoryEvent(ctx context.Context, msg kafka.Message) error {
	var base domain.BaseEvent
	if err := json.Unmarshal(msg.Value, &base); err != nil {
		return err
	}

	if base.EventType == domain.EventInventoryPartsConsumed {
		var payload domain.InventoryPartsConsumedEventPayload
		if err := json.Unmarshal(msg.Value, &payload); err != nil {
			return err
		}

		log.Printf("📦 [Inventory Consumer Worker] Processing parts_consumed event: Part '%s' (SKU: %s), Qty: %d for Work Order %s",
			payload.PartName, payload.PartSKU, payload.QuantityUsed, payload.WorkOrderID)

		// Deduct stock in DB
		newStock, err := h.partRepo.DeductStock(ctx, payload.PartID, payload.QuantityUsed)
		if err != nil {
			log.Printf("❌ [Inventory Consumer Worker] Failed to deduct stock for Part %s: %v", payload.PartSKU, err)
			return err
		}

		log.Printf("✅ [Inventory Consumer Worker] Successfully deducted stock for Part %s. New Stock: %d", payload.PartSKU, newStock)
	}

	return nil
}
