import { Injectable, signal } from '@angular/core';
import { WorkOrder, WorkOrderPriority, WorkOrderStatus, WorkOrderCostType, WorkOrderTaskItem } from '../models/workorder.model';

@Injectable({
  providedIn: 'root'
})
export class WorkOrderService {
  private mockWorkOrders: WorkOrder[] = [
    {
      id: 'wo-101',
      ticket_number: 'WO-202607-001',
      title: 'Overhaul Total Chiller Unit #2 & System Piping',
      description: 'Ditemukan kebisingan & vibrasi tinggi melebihi 12 mm/s pada motor fan kompresor chiller utama.',
      work_type: 'CORRECTIVE',
      asset_id: 'ast-501',
      asset_name: 'Chiller Unit Heavy Duty A-200',
      asset_tag: 'AST-CHILLER-002',
      location_code: 'BLD-A-FL2-Z1',
      requester_name: 'Budi Santoso',
      requester_department: 'Departemen Divisi Produksi Plan A',
      scheduled_start_date: '2026-08-01 08:00',
      due_date: '2026-08-02 17:00',
      technician_id: '44444444-4444-4444-4444-444444444444',
      technician_name: 'Rudi Hermawan',
      tasks: [
        {
          id: 'tsk-001',
          task_name: 'Pengujian & Rewiring Panel Kelistrikan Starter 3-Phase',
          task_type: 'Electrical',
          assigned_technician_id: '44444444-4444-4444-4444-444444444444',
          assigned_technician_name: 'Rudi Hermawan (Electrical)',
          estimated_hours: 2,
          actual_hours: 2,
          hourly_rate: 150000,
          parts_required: 'High-Temp Relay 24V (2 PCS)',
          status: 'COMPLETED'
        },
        {
          id: 'tsk-002',
          task_name: 'Penggantian Bearing SKF & Alignment Sumbu Vibrasi',
          task_type: 'Mechanical',
          assigned_technician_id: 'a7777777-7777-7777-7777-777777777777',
          assigned_technician_name: 'Bambang Triyono (Mechanical)',
          estimated_hours: 3,
          actual_hours: 3,
          hourly_rate: 160000,
          parts_required: 'SKF Ball Bearing 6205-2RS (4 PCS)',
          status: 'IN_PROGRESS'
        }
      ],
      cost_type: WorkOrderCostType.OPEX,
      priority: WorkOrderPriority.EMERGENCY,
      status: WorkOrderStatus.IN_PROGRESS,
      actual_start: new Date(Date.now() - 3600000 * 2.5).toISOString(),
      labor_cost: 450000,
      parts_cost: 1250000,
      total_cost: 1700000,
      photo_before_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300',
      created_at: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 'wo-102',
      ticket_number: 'WO-202607-002',
      title: 'Preventive Maintenance Bulanan CNC Milling Machine',
      description: 'Inspeksi berkala pelumasan bearing, penggantian filter oli, dan kalibrasi akurasi sumbu X/Y/Z.',
      work_type: 'PREVENTIVE',
      asset_id: 'ast-502',
      asset_name: 'CNC Milling 5-Axis Machine',
      asset_tag: 'AST-CNC-005',
      location_code: 'PROD-PLANT-LINE-3',
      requester_name: 'Siti Aminah',
      requester_department: 'Departemen Quality Assurance & Tooling',
      scheduled_start_date: '2026-08-03 09:00',
      due_date: '2026-08-03 15:00',
      technician_id: 'a6666666-6666-6666-6666-666666666666',
      technician_name: 'Agus Susanto',
      tasks: [],
      cost_type: WorkOrderCostType.OPEX,
      priority: WorkOrderPriority.HIGH,
      status: WorkOrderStatus.ASSIGNED,
      labor_cost: 0,
      parts_cost: 0,
      total_cost: 0,
      created_at: new Date(Date.now() - 43200000).toISOString()
    }
  ];

  workOrders = signal<WorkOrder[]>(this.mockWorkOrders);

  getWorkOrders(search: string = '', status: string = '') {
    let filtered = this.workOrders();
    if (search) {
      filtered = filtered.filter(w => 
        w.ticket_number.toLowerCase().includes(search.toLowerCase()) || 
        w.title.toLowerCase().includes(search.toLowerCase()) ||
        w.asset_name?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (status) {
      filtered = filtered.filter(w => w.status === status);
    }
    return filtered;
  }

  updateStatus(id: string, newStatus: WorkOrderStatus) {
    this.workOrders.update(items => items.map(w => {
      if (w.id === id) {
        return { ...w, status: newStatus };
      }
      return w;
    }));
  }

  assignTechnician(id: string, technicianId: string, technicianName: string) {
    this.workOrders.update(items => items.map(w => {
      if (w.id === id) {
        return {
          ...w,
          technician_id: technicianId,
          technician_name: technicianName,
          status: WorkOrderStatus.ASSIGNED
        };
      }
      return w;
    }));
  }

  addTaskItem(woId: string, task: Omit<WorkOrderTaskItem, 'id'>) {
    this.workOrders.update(items => items.map(w => {
      if (w.id === woId) {
        const newTask: WorkOrderTaskItem = {
          ...task,
          id: 'tsk-' + Date.now()
        };
        const updatedTasks = [...(w.tasks || []), newTask];
        return { ...w, tasks: updatedTasks };
      }
      return w;
    }));
  }

  createWorkOrder(dto: Partial<WorkOrder>) {
    const newWo: WorkOrder = {
      id: 'wo-' + Date.now(),
      ticket_number: 'WO-202607-' + Math.floor(100 + Math.random() * 900),
      title: dto.title || 'Work Order Baru',
      description: dto.description || '',
      work_type: dto.work_type || 'CORRECTIVE',
      requester_name: dto.requester_name || 'Budi Santoso',
      requester_department: dto.requester_department || 'Divisi Operasional & Produksi',
      scheduled_start_date: dto.scheduled_start_date || new Date().toISOString().split('T')[0] + ' 08:00',
      due_date: dto.due_date || new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0] + ' 17:00',
      asset_name: dto.asset_name || 'Aset Pabrik #1',
      asset_tag: dto.asset_tag || 'AST-GENERIC-01',
      cost_type: dto.cost_type || WorkOrderCostType.OPEX,
      priority: dto.priority || WorkOrderPriority.MEDIUM,
      status: WorkOrderStatus.REQUESTED,
      tasks: [],
      labor_cost: 0,
      parts_cost: 0,
      total_cost: 0,
      created_at: new Date().toISOString()
    };
    this.workOrders.update(items => [newWo, ...items]);
    return newWo;
  }
}
