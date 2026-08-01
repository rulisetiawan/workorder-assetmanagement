package http

import (
	"net/http"
	"strconv"

	"work-order/internal/domain"
	"work-order/internal/platform/middleware"
	"work-order/internal/service"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type WorkOrderHandler struct {
	woService *service.WorkOrderService
}

func NewWorkOrderHandler(woService *service.WorkOrderService) *WorkOrderHandler {
	return &WorkOrderHandler{woService: woService}
}

func (h *WorkOrderHandler) ListWorkOrders(c *gin.Context) {
	search := c.Query("search")
	status := c.Query("status")
	priority := c.Query("priority")
	category := c.Query("category")
	technicianID := c.Query("technician_id")

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	result, err := h.woService.ListWorkOrders(c.Request.Context(), search, status, priority, category, technicianID, page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch work orders: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

func (h *WorkOrderHandler) GetWorkOrderByID(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID format"})
		return
	}

	wo, err := h.woService.GetWorkOrderByID(c.Request.Context(), id)
	if err != nil || wo == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Work order not found"})
		return
	}

	c.JSON(http.StatusOK, wo)
}

func (h *WorkOrderHandler) CreateWorkOrder(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	var dto domain.CreateWorkOrderDTO
	if err := c.ShouldBindJSON(&dto); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body: " + err.Error()})
		return
	}

	wo, err := h.woService.CreateWorkOrder(c.Request.Context(), claims.UserID, dto)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create work order: " + err.Error()})
		return
	}

	c.JSON(http.StatusCreated, wo)
}

func (h *WorkOrderHandler) SubmitInspectionReadings(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	var req struct {
		Items []domain.WorkOrderChecklist `json:"items" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid checklist items: " + err.Error()})
		return
	}

	if err := h.woService.SubmitInspectionReadings(c.Request.Context(), id, claims.UserID, req.Items); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Inspection checklist submitted successfully. Defect detection processed."})
}

func (h *WorkOrderHandler) ApproveWorkOrder(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	var req struct {
		CostType domain.WorkOrderCostType `json:"cost_type" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid cost_type. Expected OPEX or CAPEX"})
		return
	}

	if err := h.woService.ApproveWorkOrder(c.Request.Context(), id, claims.UserID, req.CostType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Work Order successfully APPROVED", "cost_type": req.CostType})
}

func (h *WorkOrderHandler) AssignTechnician(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	var req struct {
		TechnicianID uuid.UUID `json:"technician_id" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "technician_id is required"})
		return
	}

	if err := h.woService.AssignTechnician(c.Request.Context(), id, claims.UserID, req.TechnicianID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Technician successfully assigned"})
}

func (h *WorkOrderHandler) StartWorkOrder(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	if err := h.woService.StartWorkOrder(c.Request.Context(), id, claims.UserID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Work Order timer STARTED. Status: IN_PROGRESS"})
}

func (h *WorkOrderHandler) PauseWorkOrder(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	var req struct {
		Reason string `json:"reason" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "reason is required to pause work order"})
		return
	}

	if err := h.woService.PauseWorkOrder(c.Request.Context(), id, claims.UserID, req.Reason); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Work Order PAUSED successfully"})
}

func (h *WorkOrderHandler) CancelWorkOrder(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	var req struct {
		Reason string `json:"reason" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "reason is required to cancel work order"})
		return
	}

	if err := h.woService.CancelWorkOrder(c.Request.Context(), id, claims.UserID, req.Reason); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Work Order CANCELLED successfully"})
}

func (h *WorkOrderHandler) FailWorkOrder(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	var req struct {
		FailureReport string `json:"failure_report" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "failure_report is required to mark work order as failed"})
		return
	}

	if err := h.woService.FailWorkOrder(c.Request.Context(), id, claims.UserID, req.FailureReport); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Work Order marked as FAILED. Asset impairment event emitted."})
}

func (h *WorkOrderHandler) CompleteWorkOrder(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	var req struct {
		PhotoAfterURL string `json:"photo_after_url"`
	}
	_ = c.ShouldBindJSON(&req)

	if err := h.woService.CompleteWorkOrder(c.Request.Context(), id, claims.UserID, req.PhotoAfterURL); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Work Order COMPLETED. Labor cost calculated."})
}

func (h *WorkOrderHandler) CloseWorkOrder(c *gin.Context) {
	val, _ := c.Get(middleware.ContextUserClaimsKey)
	claims := val.(*domain.UserClaims)

	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid work order UUID"})
		return
	}

	if err := h.woService.CloseWorkOrder(c.Request.Context(), id, claims.UserID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Work Order CLOSED and accounting costs locked."})
}
