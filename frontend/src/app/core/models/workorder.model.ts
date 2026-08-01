export enum WorkOrderPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  EMERGENCY = 'EMERGENCY'
}

export enum WorkOrderStatus {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  PAUSED = 'PAUSED',
  REASSIGNED = 'REASSIGNED',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
  FAILED = 'FAILED'
}

export enum WorkOrderCostType {
  OPEX = 'OPEX',
  CAPEX = 'CAPEX'
}

export interface WorkOrderTaskItem {
  id: string;
  task_name: string;
  task_type: string;
  assigned_technician_id?: string;
  assigned_technician_name?: string;
  estimated_hours: number;
  actual_hours: number;
  hourly_rate: number;
  parts_required?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface PreventiveScheduleRule {
  id: string;
  asset_name: string;
  task_title: string;
  frequency: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'BI_ANNUAL';
  next_run_date: string;
  assigned_technician_name: string;
  status: 'ACTIVE' | 'PAUSED';
}

export interface WorkOrder {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  work_type: string; // PREVENTIVE, CORRECTIVE, OVERHAUL, INSPECTION
  asset_id?: string;
  asset_name?: string;
  asset_tag?: string;
  location_id?: string;
  location_code?: string;
  requester_name?: string;
  requester_department?: string;
  technician_id?: string;
  technician_name?: string;
  scheduled_start_date?: string;
  due_date?: string;
  digital_signature_name?: string;
  tasks?: WorkOrderTaskItem[];
  cost_type: WorkOrderCostType;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  actual_start?: string;
  actual_end?: string;
  active_duration_seconds?: number;
  labor_cost: number;
  parts_cost: number;
  total_cost: number;
  photo_before_url?: string;
  photo_after_url?: string;
  cancellation_reason?: string;
  failure_analysis_report?: string;
  created_at: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total_items: number;
  current_page: number;
  total_pages: number;
  limit: number;
  has_next: boolean;
  has_prev: boolean;
}
