import { Injectable, signal, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  preferences?: {
    theme: string;
    notifications: boolean;
  };
  createdAt: string;
  lastLogin?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: User;
  };
  errors?: any[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:5000/api/auth';
  private readonly TOKEN_KEY = 'portfolio_auth_token';
  private readonly SESSION_KEY = 'portfolio_session_timestamp';
  private readonly SESSION_DURATION = 20 * 60 * 1000; // 20 minutes in milliseconds
  
  // Session timeout timer
  private sessionTimer: any = null;
  
  // Signals for reactive state management
  currentUser = signal<User | null>(null);
  isAuthenticated = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  
  // BehaviorSubject for compatibility with components that need observables
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.initializeAuth();
    this.setupActivityListeners();
  }

  private initializeAuth(): void {
    if (isPlatformBrowser(this.platformId)) {
      const token = this.getToken();
      const sessionValid = this.isSessionValid();
      
      console.log('[Auth] Initializing auth - Token exists:', !!token, 'Session valid:', sessionValid);
      
      if (token && sessionValid) {
        // Session is valid, restore user state
        console.log('[Auth] Restoring user session...');
        this.getCurrentUser().subscribe({
          next: (response) => {
            if (response.success && response.data) {
              console.log('[Auth] User session restored successfully:', response.data.user.name);
              this.setUser(response.data.user);
              this.startSessionTimer();
            }
          },
          error: (error) => {
            console.log('[Auth] Failed to restore user session:', error);
            this.logout();
          }
        });
      } else {
        // Session expired or no token
        console.log('[Auth] No valid session found, clearing auth state');
        this.logout();
      }
    }
  }

  private setupActivityListeners(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Listen for user activity to extend session
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
      
      events.forEach(event => {
        document.addEventListener(event, () => {
          if (this.isLoggedIn()) {
            this.extendSession();
          }
        }, { passive: true });
      });
    }
  }

  private isSessionValid(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    
    const sessionTimestamp = localStorage.getItem(this.SESSION_KEY);
    if (!sessionTimestamp) return false;
    
    const sessionStart = parseInt(sessionTimestamp);
    const now = Date.now();
    const timeElapsed = now - sessionStart;
    
    return timeElapsed < this.SESSION_DURATION;
  }

  private startSessionTimer(): void {
    this.clearSessionTimer();
    
    const sessionTimestamp = localStorage.getItem(this.SESSION_KEY);
    if (!sessionTimestamp) return;
    
    const sessionStart = parseInt(sessionTimestamp);
    const now = Date.now();
    const timeElapsed = now - sessionStart;
    const remainingTime = this.SESSION_DURATION - timeElapsed;
    
    if (remainingTime > 0) {
      this.sessionTimer = setTimeout(() => {
        this.logout();
        alert('Your session has expired. Please log in again.');
      }, remainingTime);
    } else {
      this.logout();
    }
  }

  private clearSessionTimer(): void {
    if (this.sessionTimer) {
      clearTimeout(this.sessionTimer);
      this.sessionTimer = null;
    }
  }

  private extendSession(): void {
    if (isPlatformBrowser(this.platformId) && this.isLoggedIn()) {
      // Update session timestamp
      localStorage.setItem(this.SESSION_KEY, Date.now().toString());
      
      // Restart the session timer
      this.startSessionTimer();
    }
  }

  private setSessionTimestamp(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.SESSION_KEY, Date.now().toString());
    }
  }

  private removeSessionTimestamp(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.SESSION_KEY);
    }
  }

  private getHttpOptions() {
    const token = this.getToken();
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      })
    };
  }

  signup(userData: SignupRequest): Observable<AuthResponse> {
    this.isLoading.set(true);
    
    return this.http.post<AuthResponse>(`${this.API_URL}/signup`, userData)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setToken(response.data.token);
            this.setSessionTimestamp();
            this.setUser(response.data.user);
            this.startSessionTimer();
            this.router.navigate(['/dashboard']);
          }
        }),
        catchError(error => {
          console.error('Signup error:', error);
          return throwError(() => error);
        }),
        tap(() => this.isLoading.set(false))
      );
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    this.isLoading.set(true);
    
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setToken(response.data.token);
            this.setSessionTimestamp();
            this.setUser(response.data.user);
            this.startSessionTimer();
            this.router.navigate(['/dashboard']);
          }
        }),
        catchError(error => {
          console.error('Login error:', error);
          return throwError(() => error);
        }),
        tap(() => this.isLoading.set(false))
      );
  }

  logout(): void {
    this.clearSessionTimer();
    this.removeToken();
    this.removeSessionTimestamp();
    this.setUser(null);
    this.router.navigate(['/login']);
  }

  getCurrentUser(): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${this.API_URL}/me`, this.getHttpOptions());
  }

  private setUser(user: User | null): void {
    this.currentUser.set(user);
    this.isAuthenticated.set(!!user);
    this.userSubject.next(user);
  }

  private setToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.TOKEN_KEY, token);
    }
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  private removeToken(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.TOKEN_KEY);
    }
  }

  isLoggedIn(): boolean {
    // Check both the signal and the actual session validity
    const hasValidSession = !!this.getToken() && this.isSessionValid();
    const signalValue = this.isAuthenticated();
    
    // If signal doesn't match session validity, update it
    if (signalValue !== hasValidSession) {
      this.isAuthenticated.set(hasValidSession);
    }
    
    return hasValidSession;
  }

  // Helper method to get authorization headers for other services
  getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    });
  }
}
