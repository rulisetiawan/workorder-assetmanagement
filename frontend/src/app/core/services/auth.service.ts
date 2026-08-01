import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  access_token: string;
  expires_in: number;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/v1/auth';

  // Signals for User and Token
  currentUser = signal<User | null>(this.getUserFromStorage());
  token = signal<string | null>(localStorage.getItem('access_token'));

  private getUserFromStorage(): User | null {
    const raw = localStorage.getItem('user_claims');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { username, password }).pipe(
      tap(res => {
        this.token.set(res.access_token);
        this.currentUser.set(res.user);
        localStorage.setItem('access_token', res.access_token);
        localStorage.setItem('user_claims', JSON.stringify(res.user));
      }),
      catchError(err => {
        return throwError(() => err?.error?.error || 'Gagal login. Periksa username dan password.');
      })
    );
  }

  logout() {
    this.currentUser.set(null);
    this.token.set(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_claims');
  }
}
