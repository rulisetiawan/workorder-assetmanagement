import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrderService } from '../../core/services/workorder.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- COREUI BRIGHT TOP 4 COLORED KPI WIDGET CARDS -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <!-- Widget 1: Primary Indigo (#321fdb) -->
        <div class="bg-[#321fdb] text-white p-5 rounded-xl shadow-sm space-y-3 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-white/80">TOTAL WORK ORDERS</span>
            <span class="px-2 py-0.5 rounded bg-white/20 text-white font-mono text-[11px] font-bold">+12.4%</span>
          </div>
          <div class="text-3xl font-extrabold tracking-tight">{{ woService.workOrders().length }} <span class="text-sm font-normal text-white/80">Tiket Active</span></div>
          <div class="text-xs text-white/80 flex items-center justify-between">
            <span>7-Step Lifecycle Pipeline</span>
            <svg class="w-5 h-5 text-white/40 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
          </div>
        </div>

        <!-- Widget 2: Info Sky Blue (#39f) -->
        <div class="bg-[#39f] text-white p-5 rounded-xl shadow-sm space-y-3 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-white/80">MEAN TIME TO REPAIR (MTTR)</span>
            <span class="px-2 py-0.5 rounded bg-white/20 text-white font-mono text-[11px] font-bold">-8.5% faster</span>
          </div>
          <div class="text-3xl font-extrabold tracking-tight">2.4 <span class="text-sm font-normal text-white/80">Jam / Repair</span></div>
          <div class="text-xs text-white/80 flex items-center justify-between">
            <span>SLA Target: 4.0 Jam</span>
            <svg class="w-5 h-5 text-white/40 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>

        <!-- Widget 3: Warning Gold (#f9b115) -->
        <div class="bg-[#f9b115] text-white p-5 rounded-xl shadow-sm space-y-3 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-white/90">PLANT AVAILABILITY RATE</span>
            <span class="px-2 py-0.5 rounded bg-white/20 text-white font-mono text-[11px] font-bold">+0.8% uptime</span>
          </div>
          <div class="text-3xl font-extrabold tracking-tight">99.4% <span class="text-sm font-normal text-white/90">Operational</span></div>
          <div class="text-xs text-white/90 flex items-center justify-between">
            <span>Downtime: 4.2 Jam Bulan Ini</span>
            <svg class="w-5 h-5 text-white/50 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>

        <!-- Widget 4: Danger Red (#e55353) -->
        <div class="bg-[#e55353] text-white p-5 rounded-xl shadow-sm space-y-3 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-white/80">OPEX MAINTENANCE SPEND</span>
            <span class="px-2 py-0.5 rounded bg-white/20 text-white font-mono text-[11px] font-bold">Within Budget</span>
          </div>
          <div class="text-2xl font-extrabold tracking-tight font-mono">Rp {{ getTotalCost() }} <span class="text-xs font-normal text-white/80">YTD</span></div>
          <div class="text-xs text-white/80 flex items-center justify-between">
            <span>Rincian Biaya Labor & Spare Part</span>
            <svg class="w-5 h-5 text-white/40 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
      </div>

      <!-- MAIN COREUI TRAFFIC & WORK ORDER TREND CARD -->
      <div class="coreui-card p-6">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-100 gap-4">
          <div>
            <h3 class="text-base font-extrabold text-slate-800">Traffic & Work Order Volume Trend</h3>
            <p class="text-xs text-slate-500">Rekapitulasi Tiket Perbaikan & Penggunaan Suku Cadang Bulan Juli 2026</p>
          </div>
          
          <!-- Interactive Time Filter Buttons -->
          <div class="flex items-center gap-2">
            <button (click)="setTimePeriod('Day')" [class.bg-[#321fdb]]="timePeriod() === 'Day'" [class.text-white]="timePeriod() === 'Day'" [class.bg-slate-100]="timePeriod() !== 'Day'" [class.text-slate-700]="timePeriod() !== 'Day'" class="px-3 py-1.5 text-xs font-semibold rounded-lg hover:bg-indigo-700 hover:text-white transition-all shadow-sm">
              Day
            </button>
            <button (click)="setTimePeriod('Month')" [class.bg-[#321fdb]]="timePeriod() === 'Month'" [class.text-white]="timePeriod() === 'Month'" [class.bg-slate-100]="timePeriod() !== 'Month'" [class.text-slate-700]="timePeriod() !== 'Month'" class="px-3 py-1.5 text-xs font-semibold rounded-lg hover:bg-indigo-700 hover:text-white transition-all shadow-sm">
              Month
            </button>
            <button (click)="setTimePeriod('Year')" [class.bg-[#321fdb]]="timePeriod() === 'Year'" [class.text-white]="timePeriod() === 'Year'" [class.bg-slate-100]="timePeriod() !== 'Year'" [class.text-slate-700]="timePeriod() !== 'Year'" class="px-3 py-1.5 text-xs font-semibold rounded-lg hover:bg-indigo-700 hover:text-white transition-all shadow-sm">
              Year
            </button>
          </div>
        </div>

        <!-- Simulated Visual Bar Metric Graphs -->
        <div class="py-6 grid grid-cols-7 gap-4 items-end h-48 border-b border-slate-100">
          @for (bar of getBarHeights(); track bar.day) {
            <div class="space-y-2 text-center">
              <div class="h-36 bg-indigo-50 rounded-t-lg relative group flex items-end">
                <div [style.height]="bar.height" class="w-full bg-[#321fdb] rounded-t-lg transition-all duration-500"></div>
              </div>
              <span class="text-xs font-semibold text-slate-500 font-mono">{{ bar.day }}</span>
            </div>
          }
        </div>

        <!-- 4 Metric Footer Highlights -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 text-center">
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Preventive Maintenance</div>
            <div class="text-lg font-extrabold text-slate-800 font-mono">18 Tiket (75%)</div>
            <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div class="bg-[#2eb85c] h-full w-3/4"></div>
            </div>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Corrective Maintenance</div>
            <div class="text-lg font-extrabold text-slate-800 font-mono">6 Tiket (25%)</div>
            <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div class="bg-[#f9b115] h-full w-1/4"></div>
            </div>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Suku Cadang Digunakan</div>
            <div class="text-lg font-extrabold text-slate-800 font-mono">42 Item SKU</div>
            <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div class="bg-[#39f] h-full w-4/5"></div>
            </div>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Kepatuhan SLA Matrix</div>
            <div class="text-lg font-extrabold text-slate-800 font-mono">98.2% On-Time</div>
            <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div class="bg-[#321fdb] h-full w-[98%]"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- COREUI RECENT MAINTENANCE DATATABLE CARD -->
      <div class="coreui-card overflow-hidden">
        <div class="coreui-card-header flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Tiket Work Order Terbaru</h3>
          <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#321fdb] font-mono text-xs font-bold border border-indigo-200">
            Real-time Updates
          </span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-700">
            <thead class="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
              <tr>
                <th class="py-3 px-4">Ticket ID</th>
                <th class="py-3 px-4">Judul Perbaikan</th>
                <th class="py-3 px-4">Nama Aset & Tag</th>
                <th class="py-3 px-4">Teknisi Penanggungjawab</th>
                <th class="py-3 px-4">Status</th>
                <th class="py-3 px-4 text-right">Biaya Total (IDR)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (wo of woService.workOrders(); track wo.id) {
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3 px-4 font-mono font-bold text-[#321fdb]">{{ wo.ticket_number }}</td>
                  <td class="py-3 px-4 font-semibold text-slate-800 max-w-sm">{{ wo.title }}</td>
                  <td class="py-3 px-4 font-medium text-slate-600">{{ wo.asset_name }}</td>
                  <td class="py-3 px-4 text-slate-600 font-medium">{{ wo.technician_name || 'Rudi Hermawan' }}</td>
                  <td class="py-3 px-4">
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-indigo-50 text-[#321fdb] border border-indigo-200">
                      {{ wo.status }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-right font-mono font-bold text-[#2eb85c]">Rp {{ wo.total_cost.toLocaleString('id-ID') }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent {
  woService = inject(WorkOrderService);

  timePeriod = signal<'Day' | 'Month' | 'Year'>('Month');

  setTimePeriod(period: 'Day' | 'Month' | 'Year') {
    this.timePeriod.set(period);
  }

  getTotalCost(): string {
    const total = this.woService.workOrders().reduce((acc, w) => acc + w.total_cost, 0);
    return total.toLocaleString('id-ID');
  }

  getBarHeights() {
    const period = this.timePeriod();
    if (period === 'Day') {
      return [
        { day: '08:00', height: '20%' },
        { day: '10:00', height: '60%' },
        { day: '12:00', height: '40%' },
        { day: '14:00', height: '90%' },
        { day: '16:00', height: '75%' },
        { day: '18:00', height: '30%' },
        { day: '20:00', height: '15%' }
      ];
    } else if (period === 'Year') {
      return [
        { day: 'Jan', height: '45%' },
        { day: 'Feb', height: '55%' },
        { day: 'Mar', height: '70%' },
        { day: 'Apr', height: '65%' },
        { day: 'Mei', height: '85%' },
        { day: 'Jun', height: '95%' },
        { day: 'Jul', height: '75%' }
      ];
    } else {
      return [
        { day: 'Senin', height: '75%' },
        { day: 'Selasa', height: '80%' },
        { day: 'Rabu', height: '50%' },
        { day: 'Kamis', height: '100%' },
        { day: 'Jumat', height: '65%' },
        { day: 'Sabtu', height: '40%' },
        { day: 'Minggu', height: '25%' }
      ];
    }
  }
}
