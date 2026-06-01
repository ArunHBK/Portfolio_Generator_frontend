import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  showPreview = signal(false);

  toggleView() {
    this.showPreview.update(value => !value);
  }

  setPreviewMode(show: boolean) {
    this.showPreview.set(show);
  }

  async withPreviewMode<T>(callback: () => Promise<T>): Promise<T> {
    const wasInPreview = this.showPreview();
    
    if (!wasInPreview) {
      this.setPreviewMode(true);
      // Wait for the DOM to update
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    try {
      return await callback();
    } finally {
      if (!wasInPreview) {
        this.setPreviewMode(false);
      }
    }
  }
}
