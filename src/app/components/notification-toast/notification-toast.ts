import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notification-toast',
  imports: [CommonModule],
  template: `
    <!-- Global Loading Overlay -->
    @if (notificationService.loading()) {
      <div class="loading-overlay">
        <div class="loading-spinner-container">
          <div class="loading-spinner"></div>
          <div class="loading-text">{{ notificationService.currentLoadingMessage() }}</div>
        </div>
      </div>
    }

    <!-- Toast Notifications Container -->
    <div class="toast-container">
      @for (notification of notificationService.allNotifications(); track notification.id; let i = $index) {
        <div class="toast-notification" 
             [class]="'toast-' + notification.type"
             [style.top.px]="i * 10"
             (click)="removeNotification(notification.id)">
          <div class="toast-icon">
            @switch (notification.type) {
              @case ('success') { ✓ }
              @case ('error') { ✕ }
              @case ('warning') { ⚠ }
              @case ('info') { ℹ }
            }
          </div>
          <div class="toast-content">
            <div class="toast-title">{{ notification.title }}</div>
            <div class="toast-message">{{ notification.message }}</div>
          </div>
          <button class="toast-close" (click)="removeNotification(notification.id)">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
    }

    .loading-spinner-container {
      background: white;
      padding: 32px;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #e5e7eb;
      border-top: 4px solid #3b82f6;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    .loading-text {
      font-size: 16px;
      font-weight: 500;
      color: #374151;
      text-align: center;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Toast Notification Container */
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      pointer-events: none;
    }

    /* Toast Notification Styles */
    .toast-notification {
      position: relative;
      min-width: 320px;
      max-width: 400px;
      padding: 16px;
      border-radius: 8px;
      background: white;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
      display: flex;
      align-items: flex-start;
      gap: 12px;
      cursor: pointer;
      border-left: 4px solid;
      animation: slideIn 0.3s ease-out;
      margin-bottom: 4px;
      transition: all 0.3s ease;
      pointer-events: auto;
    }

    .toast-notification:hover {
      transform: translateX(-4px);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }

    .toast-success {
      border-left-color: #10b981;
      background: linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%);
    }

    .toast-error {
      border-left-color: #ef4444;
      background: linear-gradient(135deg, #fef2f2 0%, #fef7f7 100%);
    }

    .toast-warning {
      border-left-color: #f59e0b;
      background: linear-gradient(135deg, #fffbeb 0%, #fefce8 100%);
    }

    .toast-info {
      border-left-color: #3b82f6;
      background: linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%);
    }

    .toast-icon {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 12px;
      color: white;
      flex-shrink: 0;
    }

    .toast-success .toast-icon {
      background: #10b981;
    }

    .toast-error .toast-icon {
      background: #ef4444;
    }

    .toast-warning .toast-icon {
      background: #f59e0b;
    }

    .toast-info .toast-icon {
      background: #3b82f6;
    }

    .toast-content {
      flex: 1;
      min-width: 0;
    }

    .toast-title {
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 2px;
    }

    .toast-message {
      font-size: 13px;
      line-height: 1.4;
    }

    .toast-success .toast-title {
      color: #065f46;
    }

    .toast-success .toast-message {
      color: #047857;
    }

    .toast-error .toast-title {
      color: #991b1b;
    }

    .toast-error .toast-message {
      color: #dc2626;
    }

    .toast-warning .toast-title {
      color: #92400e;
    }

    .toast-warning .toast-message {
      color: #d97706;
    }

    .toast-info .toast-title {
      color: #1e40af;
    }

    .toast-info .toast-message {
      color: #2563eb;
    }

    .toast-close {
      background: none;
      border: none;
      font-size: 18px;
      color: #9ca3af;
      cursor: pointer;
      padding: 0;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .toast-close:hover {
      color: #6b7280;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `]
})
export class NotificationToastComponent {
  constructor(public notificationService: NotificationService) {}

  removeNotification(id: string) {
    this.notificationService.removeNotification(id);
  }
}
