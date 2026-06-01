import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService, SignupRequest } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-signup',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.scss'
})
export class SignupComponent {
  signupData = signal<SignupRequest>({
    name: '',
    email: '',
    password: ''
  });

  confirmPassword = signal<string>('');
  showPassword = signal<boolean>(false);
  showConfirmPassword = signal<boolean>(false);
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

    this.authService.signup(this.signupData()).subscribe({
      next: (response) => {
        if (response.success) {
          this.notificationService.success('Welcome!', 'Account created successfully');
        }
      },
      error: (error) => {
        console.error('Signup failed:', error);
        
        let errorMessage = 'Signup failed. Please try again.';
        
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.error?.errors) {
          this.errors.set(error.error.errors.map((e: any) => e.msg || e.message));
          errorMessage = 'Please fix the errors below.';
        }
        
        this.notificationService.error('Signup Failed', errorMessage);
        this.isSubmitting.set(false);
      }
    });
  }

  private validateForm(): boolean {
    const errors: string[] = [];
    const data = this.signupData();

    // Name validation
    if (!data.name.trim()) {
      errors.push('Name is required');
    } else if (data.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }

    // Email validation
    if (!data.email.trim()) {
      errors.push('Email is required');
    } else if (!this.isValidEmail(data.email)) {
      errors.push('Please enter a valid email address');
    }

    // Password validation
    if (!data.password.trim()) {
      errors.push('Password is required');
    } else if (data.password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    } else if (!this.isStrongPassword(data.password)) {
      errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }

    // Confirm password validation
    if (!this.confirmPassword().trim()) {
      errors.push('Please confirm your password');
    } else if (data.password !== this.confirmPassword()) {
      errors.push('Passwords do not match');
    }

    this.errors.set(errors);
    return errors.length === 0;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isStrongPassword(password: string): boolean {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    return hasUpperCase && hasLowerCase && hasNumbers;
  }

  updateField(field: keyof SignupRequest, value: string): void {
    this.signupData.update(data => ({
      ...data,
      [field]: value
    }));
  }

  updateConfirmPassword(value: string): void {
    this.confirmPassword.set(value);
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(show => !show);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update(show => !show);
  }
}
