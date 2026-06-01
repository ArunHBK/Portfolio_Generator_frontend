import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration: number;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications = signal<Notification[]>([]);
  private isLoading = signal(false);
  private loadingMessage = signal('');

  get allNotifications() {
    return this.notifications.asReadonly();
  }

  get loading() {
    return this.isLoading.asReadonly();
  }

  get currentLoadingMessage() {
    return this.loadingMessage.asReadonly();
  }

  showLoading(message: string = 'Loading...') {
    this.isLoading.set(true);
    this.loadingMessage.set(message);
  }

  hideLoading() {
    this.isLoading.set(false);
    this.loadingMessage.set('');
  }

  showNotification(type: 'success' | 'error' | 'warning' | 'info', title: string, message: string, duration: number = 5000) {
    const notification: Notification = {
      id: this.generateId(),
      type,
      title,
      message,
      duration,
      timestamp: new Date()
    };

    this.notifications.update(notifications => [notification, ...notifications]);

    if (duration > 0) {
      setTimeout(() => {
        this.removeNotification(notification.id);
      }, duration);
    }
  }

  success(title: string, message: string, duration?: number) {
    this.showNotification('success', title, message, duration);
  }

  error(title: string, message: string, duration?: number) {
    this.showNotification('error', title, message, duration);
  }

  warning(title: string, message: string, duration?: number) {
    this.showNotification('warning', title, message, duration);
  }

  info(title: string, message: string, duration?: number) {
    this.showNotification('info', title, message, duration);
  }

  removeNotification(id: string) {
    this.notifications.update(notifications => 
      notifications.filter(notification => notification.id !== id)
    );
  }

  clearAll() {
    this.notifications.set([]);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
