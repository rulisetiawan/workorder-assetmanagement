import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface AuditRecord {
  id: string;
  timestamp: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  actor_name: string;
  ip_address: string;
  details: string;
}

@Component({
  selector: 'app-audit-log-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header Controls -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 coreui-card p-6">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">Immutable Audit Trail Logs</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-rose-50 text-[#e55353] text-xs font-mono font-bold border border-rose-200">
              KAFKA CONSUMER STREAM REAL-TIME
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">CoreUI Bright 5.5 — Log Jejak Audit Tak Terubah (Append-Only) untuk Kepatuhan Regulasi & Keamanan</p>
        </div>

        <div class="flex items-center gap-3">
          <button (click)="exportJSON()" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            Export Laporan Audit JSON
          </button>
        </div>
      </div>

      <!-- Audit Logs DataTable Card -->
      <div class="coreui-card overflow-hidden">
        <div class="coreui-card-header flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Log Peristiwa Audit Sistem</h3>
          
          <!-- Event Type Filter -->
          <div class="flex items-center gap-2">
            <span class="text-xs text-slate-500 font-semibold">Filter Event:</span>
            <select [(ngModel)]="selectedFilter" class="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#321fdb] font-semibold">
              <option value="ALL">Semua Event Kafka</option>
              <option value="WORK_ORDER_STATUS_CHANGED">WORK_ORDER_STATUS_CHANGED</option>
              <option value="TECHNICIAN_ASSIGNED">TECHNICIAN_ASSIGNED</option>
              <option value="USER_AUTHENTICATED">USER_AUTHENTICATED</option>
              <option value="INVENTORY_REORDER_ALERT">INVENTORY_REORDER_ALERT</option>
            </select>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Waktu (Timestamp)</th>
                <th class="py-3.5 px-4">Tipe Event Kafka</th>
                <th class="py-3.5 px-4">Entitas Terkait</th>
                <th class="py-3.5 px-4">Aktor / User</th>
                <th class="py-3.5 px-4">IP Address</th>
                <th class="py-3.5 px-4">Detail Perubahan Data Payload</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 font-mono">
              @for (log of filteredLogs(); track log.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3.5 px-4 text-slate-500 text-[11px]">{{ log.timestamp }}</td>
                  <td class="py-3.5 px-4">
                    <span class="px-2.5 py-1 rounded text-[10px] font-bold bg-indigo-50 text-[#321fdb] border border-indigo-200">
                      {{ log.event_type }}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-slate-800 font-bold">{{ log.entity_type }} ({{ log.entity_id }})</td>
                  <td class="py-3.5 px-4 text-slate-700 font-semibold">{{ log.actor_name }}</td>
                  <td class="py-3.5 px-4 text-slate-500">{{ log.ip_address }}</td>
                  <td class="py-3.5 px-4 text-slate-600 text-[11px] max-w-md truncate">{{ log.details }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AuditLogListComponent {
  selectedFilter = 'ALL';

  auditLogs = signal<AuditRecord[]>([
    {
      id: 'aud-101',
      timestamp: new Date().toLocaleString(),
      event_type: 'WORK_ORDER_STATUS_CHANGED',
      entity_type: 'WORK_ORDER',
      entity_id: 'WO-202607-001',
      actor_name: 'rudi.technician (Teknisi)',
      ip_address: '192.168.1.45',
      details: 'Status changed from ASSIGNED to IN_PROGRESS. Timer started.'
    },
    {
      id: 'aud-102',
      timestamp: new Date(Date.now() - 3600000).toLocaleString(),
      event_type: 'TECHNICIAN_ASSIGNED',
      entity_type: 'WORK_ORDER',
      entity_id: 'WO-202607-002',
      actor_name: 'manager.maint (Manager)',
      ip_address: '192.168.1.10',
      details: 'Assigned technician Agus Susanto (EMP-006) to WO-202607-002.'
    },
    {
      id: 'aud-103',
      timestamp: new Date(Date.now() - 7200000).toLocaleString(),
      event_type: 'USER_AUTHENTICATED',
      entity_type: 'USER',
      entity_id: 'admin',
      actor_name: 'admin (Super Admin)',
      ip_address: '127.0.0.1',
      details: 'Successful JWT Authentication via PostgreSQL Bcrypt.'
    },
    {
      id: 'aud-104',
      timestamp: new Date(Date.now() - 14400000).toLocaleString(),
      event_type: 'INVENTORY_REORDER_ALERT',
      entity_type: 'SPARE_PART',
      entity_id: 'PRT-MCH-042',
      actor_name: 'Kafka Inventory Worker',
      ip_address: 'localhost',
      details: 'Stock quantity 3 dropped below min safety threshold 8. Reorder alert emitted.'
    }
  ]);

  filteredLogs() {
    if (this.selectedFilter === 'ALL') return this.auditLogs();
    return this.auditLogs().filter(l => l.event_type === this.selectedFilter);
  }

  exportJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.filteredLogs(), null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `audit-report-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }
}
