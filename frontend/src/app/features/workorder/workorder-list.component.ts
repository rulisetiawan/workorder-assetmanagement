import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { WorkOrderService } from '../../core/services/workorder.service';
import { AuthService } from '../../core/services/auth.service';
import { WorkOrder, WorkOrderStatus, WorkOrderCostType, WorkOrderPriority, WorkOrderTaskItem, PreventiveScheduleRule } from '../../core/models/workorder.model';

export interface TechnicianOption {
  id: string;
  code: string;
  name: string;
  skill: string;
  hourlyRate: number;
}

@Component({
  selector: 'app-workorder-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Action Feedback Toast Alert Banner -->
      @if (actionToastMessage()) {
        <div class="p-3.5 rounded-xl bg-[#2eb85c]/10 border border-[#2eb85c]/30 text-[#2eb85c] text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in">
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
            <span>{{ actionToastMessage() }}</span>
          </div>
          <button (click)="actionToastMessage.set('')" class="text-slate-400 hover:text-slate-700">✕</button>
        </div>
      }

      <!-- MEKARI OFFICELESS SERVICES LIVE DISPATCH & SLA STATUS BAR -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="coreui-card p-4 flex items-center justify-between border-l-4 border-l-[#2eb85c]">
          <div>
            <div class="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">TEKNISI FIELD STANDBY</div>
            <div class="text-lg font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <span class="w-2.5 h-2.5 rounded-full bg-[#2eb85c] animate-ping"></span>
              4 Teknisi Field Ready
            </div>
          </div>
          <span class="px-2.5 py-1 rounded bg-emerald-50 text-[#2eb85c] font-mono text-xs font-bold border border-emerald-200">
            GPS Live
          </span>
        </div>

        <div class="coreui-card p-4 flex items-center justify-between border-l-4 border-l-[#f9b115]">
          <div>
            <div class="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">PREVENTIVE MAINTENANCE (PM)</div>
            <div class="text-lg font-extrabold text-slate-800 mt-0.5">
              6 Jadwal Rutin Aktif
            </div>
          </div>
          <button (click)="showPMSchedulerModal.set(true)" class="px-2.5 py-1 rounded bg-amber-50 text-[#f9b115] hover:bg-amber-100 font-mono text-xs font-bold border border-amber-200">
            📅 PM Scheduler
          </button>
        </div>

        <div class="coreui-card p-4 flex items-center justify-between border-l-4 border-l-[#e55353]">
          <div>
            <div class="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">MONITORING SLA MEKARI OFFICELESS</div>
            <div class="text-lg font-extrabold text-[#e55353] mt-0.5 flex items-center gap-1">
              ⚠️ 98.2% On-Time SLA
            </div>
          </div>
          <span class="px-2.5 py-1 rounded bg-rose-50 text-[#e55353] font-mono text-xs font-bold border border-rose-200">
            0 SLA Breach
          </span>
        </div>
      </div>

      <!-- CoreUI Bright Header Controls & Mekari Report Export -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 coreui-card p-6">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-xl font-extrabold text-slate-800 tracking-tight">
              {{ viewMode() === 'kanban' ? 'Work Orders (Kanban Lifecycle Board)' : 'Work Orders (DataTable View)' }}
            </h2>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] text-xs font-mono font-bold border border-indigo-200">
              SUB-MENU {{ viewMode() === 'kanban' ? 'KANBAN' : 'TABLE' }}
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">Platform terintegrasi penugasan teknisi lapangan, bukti foto service report, dan digital sign-off verifikasi</p>
        </div>

        <div class="flex items-center gap-3">
          <!-- Export Mekari Report Button -->
          <button (click)="exportMekariReport()" class="px-3.5 py-2 bg-emerald-50 text-[#2eb85c] hover:bg-emerald-100 font-bold text-xs rounded-lg border border-emerald-200 shadow-sm flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            Export Service Report
          </button>

          <!-- New WO Button -->
          <button (click)="showCreateModal.set(true)" class="px-4 py-2 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
            Tiket Field Service Baru
          </button>
        </div>
      </div>

      <!-- KANBAN BOARD VIEW -->
      @if (viewMode() === 'kanban') {
        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          <!-- Column 1: REQUESTED Drop Zone -->
          <div 
            (dragover)="onDragOver($event)"
            (dragenter)="onDragEnter($event, 'REQUESTED')"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event, 'REQUESTED')"
            [class.border-[#321fdb]]="activeDropColumn() === 'REQUESTED'"
            class="coreui-card p-4 transition-all min-h-[500px] flex flex-col bg-slate-50/50">
            
            <div class="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3">
              <span class="text-xs font-extrabold text-slate-700 font-mono flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                1. REQUESTED
              </span>
              <span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-mono font-bold">
                {{ getByStatus('REQUESTED').length }}
              </span>
            </div>

            <div class="flex-1 space-y-3">
              @for (wo of getByStatus('REQUESTED'); track wo.id) {
                <div 
                  draggable="true"
                  (dragstart)="onDragStart($event, wo)"
                  (dragend)="onDragEnd($event)"
                  class="bg-white p-4 rounded-xl space-y-2 border border-slate-200 shadow-sm cursor-grab active:cursor-grabbing hover:border-[#321fdb] hover:shadow-md transition-all group">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-mono font-bold text-[#321fdb]">{{ wo.ticket_number }}</span>
                    <span class="font-mono text-[#f9b115] font-bold">{{ wo.priority }}</span>
                  </div>
                  <h4 (click)="openTaskBreakdownModal(wo)" class="text-xs font-bold text-slate-800 leading-snug hover:text-[#321fdb] cursor-pointer">{{ wo.title }}</h4>
                  <div class="text-[10px] text-slate-500">Pemohon: <strong>{{ wo.requester_name }}</strong> ({{ wo.requester_department }})</div>
                  <div class="text-[10px] font-mono text-rose-500">Target SLA: {{ wo.due_date }}</div>
                  
                  <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button (click)="openTaskBreakdownModal(wo)" class="text-[10px] font-bold text-[#321fdb] hover:underline">
                      🛠️ {{ wo.tasks?.length || 0 }} Task & Teknisi
                    </button>
                    <button (click)="approve(wo)" class="px-2.5 py-1 bg-[#2eb85c]/10 text-[#2eb85c] text-[10px] font-bold rounded border border-[#2eb85c]/30">
                      Approve
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Column 2: APPROVED Drop Zone -->
          <div 
            (dragover)="onDragOver($event)"
            (dragenter)="onDragEnter($event, 'APPROVED')"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event, 'APPROVED')"
            [class.border-[#321fdb]]="activeDropColumn() === 'APPROVED'"
            class="coreui-card p-4 transition-all min-h-[500px] flex flex-col bg-slate-50/50">
            
            <div class="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3">
              <span class="text-xs font-extrabold text-[#39f] font-mono flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-[#39f]"></span>
                2. APPROVED
              </span>
              <span class="px-2 py-0.5 rounded-full bg-sky-100 text-[#39f] text-[10px] font-mono font-bold">
                {{ getByStatus('APPROVED').length }}
              </span>
            </div>

            <div class="flex-1 space-y-3">
              @for (wo of getByStatus('APPROVED'); track wo.id) {
                <div 
                  draggable="true"
                  (dragstart)="onDragStart($event, wo)"
                  (dragend)="onDragEnd($event)"
                  class="bg-white p-4 rounded-xl space-y-2 border border-slate-200 shadow-sm cursor-grab active:cursor-grabbing hover:border-[#39f] hover:shadow-md transition-all group">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-mono font-bold text-[#321fdb]">{{ wo.ticket_number }}</span>
                    <span class="font-mono text-indigo-600 font-bold">{{ wo.work_type }}</span>
                  </div>
                  <h4 (click)="openTaskBreakdownModal(wo)" class="text-xs font-bold text-slate-800 leading-snug hover:text-[#321fdb] cursor-pointer">{{ wo.title }}</h4>
                  <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button (click)="openTaskBreakdownModal(wo)" class="text-[10px] font-bold text-[#321fdb] hover:underline">
                      ➕ Dispatch Field Technician
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Column 3: ASSIGNED Drop Zone -->
          <div 
            (dragover)="onDragOver($event)"
            (dragenter)="onDragEnter($event, 'ASSIGNED')"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event, 'ASSIGNED')"
            [class.border-[#321fdb]]="activeDropColumn() === 'ASSIGNED'"
            class="coreui-card p-4 transition-all min-h-[500px] flex flex-col bg-slate-50/50">
            
            <div class="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3">
              <span class="text-xs font-extrabold text-indigo-600 font-mono flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                3. ASSIGNED
              </span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-mono font-bold">
                {{ getByStatus('ASSIGNED').length }}
              </span>
            </div>

            <div class="flex-1 space-y-3">
              @for (wo of getByStatus('ASSIGNED'); track wo.id) {
                <div 
                  draggable="true"
                  (dragstart)="onDragStart($event, wo)"
                  (dragend)="onDragEnd($event)"
                  class="bg-white p-4 rounded-xl space-y-2 border border-slate-200 shadow-sm cursor-grab active:cursor-grabbing hover:border-indigo-600 hover:shadow-md transition-all group">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-mono font-bold text-[#321fdb]">{{ wo.ticket_number }}</span>
                    <span class="font-mono text-xs font-bold text-[#321fdb]">👥 {{ wo.tasks?.length || 1 }} Teknisi</span>
                  </div>
                  <h4 (click)="openTaskBreakdownModal(wo)" class="text-xs font-bold text-slate-800 leading-snug hover:text-[#321fdb] cursor-pointer">{{ wo.title }}</h4>
                  <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button (click)="openTaskBreakdownModal(wo)" class="text-[10px] font-bold text-[#321fdb] hover:underline">
                      Sub-Tasks
                    </button>
                    <button (click)="start(wo)" class="px-2.5 py-1 bg-[#321fdb] text-white font-extrabold text-[10px] rounded">
                      ▶ Start Timer
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Column 4: IN_PROGRESS Drop Zone -->
          <div 
            (dragover)="onDragOver($event)"
            (dragenter)="onDragEnter($event, 'IN_PROGRESS')"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event, 'IN_PROGRESS')"
            [class.border-[#321fdb]]="activeDropColumn() === 'IN_PROGRESS'"
            class="coreui-card p-4 transition-all min-h-[500px] flex flex-col bg-slate-50/50">
            
            <div class="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3">
              <span class="text-xs font-extrabold text-[#2eb85c] font-mono flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-[#2eb85c] animate-pulse"></span>
                4. IN_PROGRESS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-[#2eb85c] text-[10px] font-mono font-bold">
                {{ getByStatus('IN_PROGRESS').length }}
              </span>
            </div>

            <div class="flex-1 space-y-3">
              @for (wo of getByStatus('IN_PROGRESS'); track wo.id) {
                <div 
                  draggable="true"
                  (dragstart)="onDragStart($event, wo)"
                  (dragend)="onDragEnd($event)"
                  class="bg-white p-4 rounded-xl space-y-2 border border-[#2eb85c]/40 shadow-sm cursor-grab active:cursor-grabbing hover:border-[#2eb85c] hover:shadow-md transition-all group">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-mono font-bold text-[#321fdb]">{{ wo.ticket_number }}</span>
                    <span class="font-mono text-[#2eb85c] font-bold animate-pulse">● TIMER RUNNING</span>
                  </div>
                  <h4 (click)="openTaskBreakdownModal(wo)" class="text-xs font-bold text-slate-800 leading-snug hover:text-[#321fdb] cursor-pointer">{{ wo.title }}</h4>
                  <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button (click)="openDigitalSignModal(wo)" class="text-[10px] font-bold text-[#2eb85c] hover:underline flex items-center gap-1">
                      📸 Service Report & Photo
                    </button>
                    <button (click)="complete(wo)" class="px-2.5 py-1 bg-[#2eb85c] text-white font-extrabold text-[10px] rounded">
                      ✓ Complete
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Column 5: COMPLETED Drop Zone -->
          <div 
            (dragover)="onDragOver($event)"
            (dragenter)="onDragEnter($event, 'COMPLETED')"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event, 'COMPLETED')"
            [class.border-[#321fdb]]="activeDropColumn() === 'COMPLETED'"
            class="coreui-card p-4 transition-all min-h-[500px] flex flex-col bg-slate-50/50">
            
            <div class="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3">
              <span class="text-xs font-extrabold text-purple-600 font-mono flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
                5. COMPLETED
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 text-[10px] font-mono font-bold">
                {{ getByStatus('COMPLETED').length }}
              </span>
            </div>

            <div class="flex-1 space-y-3">
              @for (wo of getByStatus('COMPLETED'); track wo.id) {
                <div 
                  draggable="true"
                  (dragstart)="onDragStart($event, wo)"
                  (dragend)="onDragEnd($event)"
                  class="bg-white p-4 rounded-xl space-y-2 border border-purple-200 shadow-sm cursor-grab active:cursor-grabbing hover:border-purple-600 hover:shadow-md transition-all group">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-mono font-bold text-[#321fdb]">{{ wo.ticket_number }}</span>
                    <span class="font-mono text-purple-600 font-bold">Signed Off</span>
                  </div>
                  <h4 (click)="openDigitalSignModal(wo)" class="text-xs font-bold text-slate-800 leading-snug hover:text-[#321fdb] cursor-pointer">{{ wo.title }}</h4>
                  <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button (click)="openDigitalSignModal(wo)" class="text-[10px] font-bold text-purple-600 hover:underline">
                      ✒️ Bukti Sign-off Digital
                    </button>
                    <button (click)="close(wo)" class="px-2.5 py-1 bg-purple-50 text-purple-600 hover:bg-purple-100 text-[10px] font-bold rounded border border-purple-200">
                      🔒 Close
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- DATATABLE VIEW -->
      @if (viewMode() === 'table') {
        <div class="coreui-card overflow-hidden">
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Ticket & Tipe</th>
                <th class="py-3.5 px-4">Judul & Pemohon</th>
                <th class="py-3.5 px-4">Target SLA / Due Date</th>
                <th class="py-3.5 px-4">Sub-Task & Teknisi</th>
                <th class="py-3.5 px-4">Status Field</th>
                <th class="py-3.5 px-4">Biaya Total (IDR)</th>
                <th class="py-3.5 px-4 text-right">Service Report & Sign-off</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (wo of woService.workOrders(); track wo.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3.5 px-4">
                    <div class="font-mono font-bold text-[#321fdb]">{{ wo.ticket_number }}</div>
                    <div class="text-[10px] font-mono text-slate-400">{{ wo.work_type }} • {{ wo.cost_type }}</div>
                  </td>
                  <td class="py-3.5 px-4 max-w-xs">
                    <div class="font-semibold text-slate-800">{{ wo.title }}</div>
                    <div class="text-[10px] text-slate-500">{{ wo.requester_name }} ({{ wo.requester_department }})</div>
                  </td>
                  <td class="py-3.5 px-4 font-mono text-rose-600 font-bold">
                    {{ wo.due_date || '2026-08-02 17:00' }}
                  </td>
                  <td class="py-3.5 px-4">
                    <button (click)="openTaskBreakdownModal(wo)" class="text-xs font-semibold text-[#321fdb] hover:underline flex items-center gap-1.5 bg-indigo-50 px-2.5 py-1.5 rounded border border-indigo-200">
                      <span>{{ wo.tasks?.length || 0 }} Sub-Task</span>
                    </button>
                  </td>
                  <td class="py-3.5 px-4">
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-indigo-50 text-[#321fdb] border border-indigo-200">
                      {{ wo.status }}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 font-mono font-bold text-[#2eb85c]">Rp {{ wo.total_cost.toLocaleString('id-ID') }}</td>
                  <td class="py-3.5 px-4 text-right space-x-2">
                    <button (click)="openDigitalSignModal(wo)" class="px-2.5 py-1.5 bg-sky-50 text-[#39f] font-bold text-[11px] rounded border border-sky-200">
                      ✒️ Service Report
                    </button>
                    @if (wo.status === 'IN_PROGRESS') {
                      <button (click)="complete(wo)" class="px-3 py-1.5 bg-[#2eb85c] text-white text-[11px] font-extrabold rounded">✓ Complete</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- MODALS ... -->
      @if (showDigitalSignModal() && selectedWOForSign()) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="coreui-card w-full max-w-lg p-6 border border-slate-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 class="text-base font-extrabold text-slate-800">Digital Service Report & Sign-Off</h3>
                <p class="text-xs font-mono text-[#321fdb]">{{ selectedWOForSign()?.ticket_number }} - {{ selectedWOForSign()?.title }}</p>
              </div>
              <button (click)="showDigitalSignModal.set(false)" class="text-slate-400 p-1">✕</button>
            </div>
            <div class="space-y-3 text-xs">
              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Bukti Fisik Perbaikan (Before & After):</label>
                <div class="grid grid-cols-2 gap-3">
                  <div class="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">📷 [Foto Sebelum]</div>
                  <div class="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-center text-[#2eb85c]">✅ [Foto Sesudah]</div>
                </div>
              </div>
              <div class="space-y-1">
                <label class="block font-bold text-slate-700">Verifikasi Tanda Tangan Digital:</label>
                <div class="p-4 bg-slate-50 rounded-xl border text-center font-serif italic">Budi Santoso (Verified Sign-Off)</div>
              </div>
            </div>
            <div class="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button (click)="showDigitalSignModal.set(false)" class="px-4 py-2 text-xs text-slate-500">Tutup</button>
              <button (click)="confirmDigitalSignOff()" class="px-5 py-2 bg-[#2eb85c] text-white font-bold text-xs rounded">✓ Verifikasi</button>
            </div>
          </div>
        </div>
      }

      @if (showPMSchedulerModal()) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="coreui-card w-full max-w-2xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 class="text-base font-extrabold text-slate-800">Jadwal Rutin Preventive Maintenance</h3>
            <div class="space-y-2 text-xs">
              @for (rule of pmRules(); track rule.id) {
                <div class="p-3 bg-slate-50 rounded-xl border flex justify-between">
                  <div>
                    <div class="font-extrabold">{{ rule.task_title }}</div>
                    <div class="text-[11px] text-slate-500 font-mono">Aset: {{ rule.asset_name }} • Frekuensi: {{ rule.frequency }}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded bg-emerald-50 text-[#2eb85c] font-mono font-bold text-[10px]">{{ rule.status }}</span>
                </div>
              }
            </div>
            <div class="flex justify-end pt-2 border-t"><button (click)="showPMSchedulerModal.set(false)" class="px-4 py-1.5 bg-slate-800 text-white font-bold text-xs rounded">Tutup</button></div>
          </div>
        </div>
      }

      @if (showCreateModal()) {
        <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="coreui-card w-full max-w-xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 class="text-lg font-bold text-slate-800">Form Tiket Field Service Baru</h3>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Judul Permintaan Pekerjaan</label>
                <input [(ngModel)]="newTitle" type="text" placeholder="Overhaul Chiller" class="w-full bg-slate-50 border rounded-lg px-3.5 py-2">
              </div>
              <div class="grid grid-cols-2 gap-3">
                <input [(ngModel)]="newRequesterName" type="text" class="bg-slate-50 border rounded-lg px-3.5 py-2">
                <input [(ngModel)]="newRequesterDept" type="text" class="bg-slate-50 border rounded-lg px-3.5 py-2">
              </div>
            </div>
            <div class="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button (click)="showCreateModal.set(false)" class="px-4 py-2 text-xs text-slate-500">Batal</button>
              <button (click)="submitCreate()" class="px-5 py-2 bg-[#321fdb] text-white font-semibold text-xs rounded">Simpan Tiket</button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class WorkOrderListComponent implements OnInit {
  route = inject(ActivatedRoute);
  woService = inject(WorkOrderService);
  authService = inject(AuthService);

  viewMode = signal<'kanban' | 'table'>('kanban');
  showCreateModal = signal<boolean>(false);
  showTaskBreakdownModal = signal<boolean>(false);
  showDigitalSignModal = signal<boolean>(false);
  showPMSchedulerModal = signal<boolean>(false);
  
  selectedWOForBreakdown = signal<WorkOrder | null>(null);
  selectedWOForSign = signal<WorkOrder | null>(null);
  actionToastMessage = signal<string>('');

  pmRules = signal<PreventiveScheduleRule[]>([
    { id: 'pm-01', asset_name: 'Chiller Unit Heavy Duty A-200', task_title: 'Inspeksi Kebocoran Freon & Condenser Filter', frequency: 'MONTHLY', next_run_date: '2026-08-15', assigned_technician_name: 'Deni Kurniawan (HVAC)', status: 'ACTIVE' },
    { id: 'pm-02', asset_name: 'CNC Milling 5-Axis Machine', task_title: 'Penggantian Filter Oli Hydro & Kalibrasi Sumbu', frequency: 'MONTHLY', next_run_date: '2026-08-10', assigned_technician_name: 'Agus Susanto (PLC)', status: 'ACTIVE' }
  ]);

  draggedWorkOrder = signal<WorkOrder | null>(null);
  activeDropColumn = signal<string | null>(null);

  newTitle = '';
  newDesc = '';
  newRequesterName = 'Budi Santoso';
  newRequesterDept = 'Divisi Produksi Plan A';

  ngOnInit() {
    this.route.data.subscribe(data => {
      if (data['viewMode']) {
        this.viewMode.set(data['viewMode']);
      }
    });
  }

  getByStatus(status: string) {
    return this.woService.workOrders().filter(w => w.status === status);
  }

  showToast(msg: string) {
    this.actionToastMessage.set(msg);
    setTimeout(() => {
      if (this.actionToastMessage() === msg) {
        this.actionToastMessage.set('');
      }
    }, 4000);
  }

  exportMekariReport() {
    const list = this.woService.workOrders();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(list, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ServiceReport_Mekari_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    this.showToast("📊 Service Report Mekari berhasil di-export!");
  }

  openTaskBreakdownModal(wo: WorkOrder) {
    this.selectedWOForBreakdown.set(wo);
    this.showTaskBreakdownModal.set(true);
  }

  openDigitalSignModal(wo: WorkOrder) {
    this.selectedWOForSign.set(wo);
    this.showDigitalSignModal.set(true);
  }

  confirmDigitalSignOff() {
    const wo = this.selectedWOForSign();
    if (wo) {
      this.woService.updateStatus(wo.id, WorkOrderStatus.CLOSED);
      this.showToast(`✒️ Service Report & Sign-Off untuk ${wo.ticket_number} diverifikasi! Tiket CLOSED.`);
    }
    this.showDigitalSignModal.set(false);
  }

  onDragStart(event: DragEvent, wo: WorkOrder) {
    this.draggedWorkOrder.set(wo);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', wo.id);
    }
  }

  onDragEnd(event: DragEvent) {
    this.draggedWorkOrder.set(null);
    this.activeDropColumn.set(null);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  onDragEnter(event: DragEvent, status: string) {
    event.preventDefault();
    this.activeDropColumn.set(status);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent, targetStatus: string) {
    event.preventDefault();
    const wo = this.draggedWorkOrder();
    if (wo && wo.status !== targetStatus) {
      this.woService.updateStatus(wo.id, targetStatus as WorkOrderStatus);
      this.showToast(`⚡ Tiket ${wo.ticket_number} digeser ke status ${targetStatus}!`);
    }
    this.draggedWorkOrder.set(null);
    this.activeDropColumn.set(null);
  }

  approve(wo: WorkOrder) {
    this.woService.updateStatus(wo.id, WorkOrderStatus.APPROVED);
    this.showToast(`✅ Tiket ${wo.ticket_number} disetujui!`);
  }

  start(wo: WorkOrder) {
    this.woService.updateStatus(wo.id, WorkOrderStatus.IN_PROGRESS);
    this.showToast(`▶ Timer jam kerja untuk ${wo.ticket_number} dimulai!`);
  }

  complete(wo: WorkOrder) {
    this.woService.updateStatus(wo.id, WorkOrderStatus.COMPLETED);
    this.showToast(`✓ Tiket ${wo.ticket_number} selesai diperbaiki!`);
  }

  close(wo: WorkOrder) {
    this.openDigitalSignModal(wo);
  }

  submitCreate() {
    if (!this.newTitle) return;
    const wo = this.woService.createWorkOrder({
      title: this.newTitle,
      description: this.newDesc,
      requester_name: this.newRequesterName,
      requester_department: this.newRequesterDept
    });
    this.showToast(`✨ Tiket Field Service ${wo.ticket_number} berhasil dibuat!`);
    this.newTitle = '';
    this.newDesc = '';
    this.showCreateModal.set(false);
  }
}
