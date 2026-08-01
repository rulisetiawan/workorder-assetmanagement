import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-100 flex items-center justify-center p-4 selection:bg-[#321fdb] selection:text-white">
      <div class="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 coreui-card overflow-hidden shadow-2xl">
        
        <!-- Left Column: CoreUI Brand Banner (#321fdb) -->
        <div class="bg-[#321fdb] p-10 text-white flex flex-col justify-between relative overflow-hidden">
          <div class="space-y-4 relative z-10">
            <div class="inline-flex w-12 h-12 rounded-xl bg-white/20 items-center justify-center shadow-inner">
              <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
            </div>
            <h1 class="text-3xl font-extrabold tracking-tight">CORE<span class="text-cyan-300">UI</span> ERP</h1>
            <p class="text-xs text-white/80 leading-relaxed">
              Sistem Informasi Enterprise Terintegrasi untuk Manajemen Work Order, Aset Tetap (PSAK 16), Suku Cadang, dan Otomasi Workflow Perbaikan Pabrik.
            </p>
          </div>

          <div class="space-y-2 relative z-10 pt-6 border-t border-white/10">
            <div class="text-[10px] font-mono text-cyan-300 uppercase tracking-wider">🌱 SEEDED AKUN AKSI MENGGUNAKAN BCRYPT:</div>
            <div class="grid grid-cols-2 gap-1.5 text-[11px]">
              <button (click)="fillCredential('admin')" class="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded text-left truncate font-semibold transition-all">
                • admin
              </button>
              <button (click)="fillCredential('manager.maint')" class="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded text-left truncate font-semibold transition-all">
                • manager.maint
              </button>
              <button (click)="fillCredential('manager.acct')" class="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded text-left truncate font-semibold transition-all">
                • manager.acct
              </button>
              <button (click)="fillCredential('rudi.technician')" class="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded text-left truncate font-semibold transition-all">
                • rudi.technician
              </button>
            </div>
            <p class="text-[10px] font-mono text-white/70 text-center mt-1">Default Password: <code class="text-white font-bold">password123</code></p>
          </div>
        </div>

        <!-- Right Column: Login Form -->
        <div class="p-8 bg-white flex flex-col justify-center space-y-5">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-800 tracking-tight">Login Portal</h2>
            <p class="text-xs text-slate-500">Sign in to your enterprise management account</p>
          </div>

          @if (errorMessage()) {
            <div class="p-3 rounded-lg bg-[#e55353]/10 border border-[#e55353]/30 text-[#e55353] text-xs font-semibold flex items-center gap-2">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <form (ngSubmit)="onLogin()" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Username / Email</label>
              <div class="relative">
                <input [(ngModel)]="username" name="username" type="text" placeholder="admin" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#321fdb] focus:ring-1 focus:ring-[#321fdb]">
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="text-xs font-bold text-slate-700">Password</label>
                <a href="javascript:void(0)" class="text-[11px] font-semibold text-[#321fdb] hover:underline">Lupa Password?</a>
              </div>
              <input [(ngModel)]="password" name="password" type="password" placeholder="••••••••" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#321fdb] focus:ring-1 focus:ring-[#321fdb]">
            </div>

            <div class="flex items-center justify-between pt-1">
              <label class="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input type="checkbox" class="rounded border-slate-300 text-[#321fdb] focus:ring-0">
                Remember Me
              </label>
            </div>

            <button type="submit" [disabled]="isLoading()" class="w-full py-3 bg-[#321fdb] hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50">
              @if (isLoading()) {
                <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Authenticating PostgreSQL...
              } @else {
                <span>Sign In to Portal</span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              }
            </button>
          </form>

          <p class="text-center text-[11px] text-slate-400 font-mono pt-2">
            CoreUI Bright 5.5 • Bcrypt JWT Security Active
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  authService = inject(AuthService);
  router = inject(Router);

  username = 'admin';
  password = 'password123';
  isLoading = signal(false);
  errorMessage = signal('');

  fillCredential(uname: string) {
    this.username = uname;
    this.password = 'password123';
    this.onLogin();
  }

  onLogin() {
    if (!this.username || !this.password) {
      this.errorMessage.set('Username dan password wajib diisi.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.login(this.username, this.password).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(typeof err === 'string' ? err : 'Username atau password salah.');
      }
    });
  }
}
