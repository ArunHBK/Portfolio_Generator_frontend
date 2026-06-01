import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService, LoginRequest } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  loginData = signal<LoginRequest>({
    email: '',
    password: ''
  });

  showPassword = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  errors = signal<string[]>([]);

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  onSubmit(): void {
    this.errors.set([]);
    
    if (!this.validateForm()) {
      return;
    }

    this.isSubmitting.set(true);

    this.authService.login(this.loginData()).subscribe({
      next: (response) => {
        if (response.success) {
          this.notificationService.success('Welcome!', 'Login successful');
        }
      },
      error: (error) => {
        console.error('Login failed:', error);
        
        let errorMessage = 'Login failed. Please try again.';
        
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.error?.errors) {
          this.errors.set(error.error.errors.map((e: any) => e.msg || e.message));
          errorMessage = 'Please fix the errors below.';
        }
        
        this.notificationService.error('Login Failed', errorMessage);
        this.isSubmitting.set(false);
      }
    });
  }

  private validateForm(): boolean {
    const errors: string[] = [];
    const data = this.loginData();

    if (!data.email.trim()) {
      errors.push('Email is required');
    } else if (!this.isValidEmail(data.email)) {
      errors.push('Please enter a valid email address');
    }

    if (!data.password.trim()) {
      errors.push('Password is required');
    }

    this.errors.set(errors);
    return errors.length === 0;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  updateField(field: keyof LoginRequest, value: string): void {
    this.loginData.update(data => ({
      ...data,
      [field]: value
    }));
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(show => !show);
  }
}
