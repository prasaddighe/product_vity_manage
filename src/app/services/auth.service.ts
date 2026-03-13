import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';

const API_BASE_URL = 'http://localhost:8080/api';

export interface User {
  id?: string | number;
  username: string;
  email: string;
  fullName: string;
  role: 'Admin' | 'User';
  profileImage?: string;
}



export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser = new BehaviorSubject<User | null>(
    JSON.parse(localStorage.getItem('devpulse_user') || 'null')
  );
  public currentUser$ = this.currentUser.asObservable();

  private readonly TOKEN_KEY = 'devpulse_token';
  private readonly USER_KEY = 'devpulse_user';
  private readonly SESSION_KEY = 'devpulse_session_active';

  constructor(private http: HttpClient, private router: Router) {}

  /**
   * Login API Call
   * POST /api/auth/login
   * Body: { username, password }
   * Response: { token, user }
   */
  public login(username: string, password: string): Observable<AuthResponse> {
    const payload: LoginRequest = { username, password };

    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/login`, payload, {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      })
      .pipe(
        tap((response: AuthResponse) => {
          // Token आणि user data localStorage मध्ये store करा
          localStorage.setItem(this.TOKEN_KEY, response.token);
          localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
          localStorage.setItem(this.SESSION_KEY, 'true');
          this.currentUser.next(response.user);
        }),
        catchError((error) => {
          const message =
            error?.error?.message ||
            error?.message ||
            'Login failed. Please try again.';
          return throwError(() => new Error(message));
        })
      );
  }

  /**
   * Register API Call
   * POST /api/auth/register
   * Body: { fullName, username, email, password }
   * Response: { token, user, message }
   */
  public register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/register`, data, {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      })
      .pipe(
        catchError((error) => {
          const message =
            error?.error?.message ||
            error?.message ||
            'Registration failed. Please try again.';
          return throwError(() => new Error(message));
        })
      );
  }

  /**
   * Logout - token clear करतो आणि login page वर redirect करतो
   */
  public logout(): void {
    this.currentUser.next(null);
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    localStorage.setItem(this.SESSION_KEY, 'false');
    this.router.navigate(['/login']);
  }

  /**
   * JWT Token मिळवा (API calls साठी उपयोगी)
   */
  public getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * User logged in आहे का?
   */
  public isLoggedIn(): boolean {
    return this.currentUser.value !== null && !!this.getToken();
  }

  /**
   * Local/mock login for offline flow (no API call).
   */
  public mockLogin(username: string): void {
    const role = username.toLowerCase().includes('admin') ? 'Admin' : 'User';
    
    // Attempt to match with team members for ID consistency
    const teamMembers = [
      { id: '1', name: 'Prasad Dighe' },
    ];
    
    const matched = teamMembers.find(m => 
      m.name.toLowerCase().includes(username.toLowerCase()) || 
      username.toLowerCase().includes(m.name.split(' ')[0].toLowerCase())
    );
    
    const user: User = {
      id: matched ? matched.id : username, // Use matched ID or username
      username,
      email: '',
      fullName: matched ? matched.name : username,
      role: role
    };

    localStorage.setItem(this.TOKEN_KEY, 'mock-token');
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    localStorage.setItem(this.SESSION_KEY, 'true');
    this.currentUser.next(user);
  }

  /**
   * Update Profile info and image
   */
  public updateProfile(userData: Partial<User>): Observable<User> {
    const currentUser = this.currentUser.value;
    if (!currentUser) return throwError(() => new Error('User not logged in'));

    const updatedUser = { ...currentUser, ...userData };
    
    // Fake mock response update
    this.currentUser.next(updatedUser);
    localStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
    
    return new Observable(observer => {
      setTimeout(() => {
        observer.next(updatedUser);
        observer.complete();
      }, 500);
    });
  }

  /**
   * Upload Profile Image
   */
  public uploadProfileImage(file: File): Observable<{ url: string }> {
     const reader = new FileReader();
     return new Observable(observer => {
        reader.onload = (e: any) => {
           const imageUrl = e.target.result;
           const updatedUser = { ...this.currentUser.value!, profileImage: imageUrl };
           this.currentUser.next(updatedUser);
           localStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
           
           observer.next({ url: imageUrl });
           observer.complete();
        };
        reader.readAsDataURL(file);
     });
  }
}
