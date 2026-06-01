import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TemplateService } from '../../services/template.service';
import { PortfolioService } from '../../services/portfolio.service';
import { NotificationService } from '../../services/notification.service';
import { PortfolioTemplate } from '../../models/portfolio.model';

@Component({
  selector: 'app-template-selector',
  imports: [CommonModule],
  template: `
    <div class="template-selector">
      <div class="template-header">
        <h3>Choose a Template</h3>
        <p>Start with a pre-designed template to speed up your portfolio creation</p>
      </div>

      <div class="template-categories">
        <button 
          *ngFor="let category of categories"
          class="category-btn"
          [class.active]="selectedCategory() === category"
          (click)="selectCategory(category)">
          {{ category }}
        </button>
      </div>

      <div class="templates-grid">
        @for (template of filteredTemplates; track template.id) {
          <div class="template-card" (click)="selectTemplate(template)">
            <div class="template-preview">
              <div class="template-preview-header" [style.background]="template.theme.primaryColor">
                <div class="preview-name">{{ template.sampleData.personalInfo?.name || 'Your Name' }}</div>
                <div class="preview-title">{{ template.sampleData.personalInfo?.title || 'Your Title' }}</div>
              </div>
              <div class="template-preview-content">
                <div class="preview-section">
                  <div class="preview-section-title">About</div>
                  <div class="preview-line"></div>
                  <div class="preview-line short"></div>
                </div>
                <div class="preview-section">
                  <div class="preview-section-title">Experience</div>
                  <div class="preview-item">
                    <div class="preview-line"></div>
                    <div class="preview-line short"></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="template-info">
              <h4>{{ template.name }}</h4>
              <p>{{ template.description }}</p>
              <div class="template-category">{{ template.category }}</div>
            </div>
            
            <button class="use-template-btn" (click)="applyTemplate(template); $event.stopPropagation()">
              Use This Template
            </button>
          </div>
        }
      </div>

      @if (showModal()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Apply Template</h3>
              <button class="modal-close" (click)="closeModal()">×</button>
            </div>
            <div class="modal-body">
              <p>Applying this template will replace your current portfolio data. Are you sure you want to continue?</p>
              <div class="template-preview-modal">
                <strong>{{ selectedTemplate()?.name }}</strong>
                <p>{{ selectedTemplate()?.description }}</p>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn-secondary" (click)="closeModal()">Cancel</button>
              <button class="btn-primary" (click)="confirmApplyTemplate()">Apply Template</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .template-selector {
      padding: 24px;
    }

    .template-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .template-header h3 {
      margin: 0 0 8px 0;
      color: #1e293b;
      font-size: 24px;
      font-weight: 600;
    }

    .template-header p {
      margin: 0;
      color: #64748b;
      font-size: 16px;
    }

    .template-categories {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-bottom: 32px;
      flex-wrap: wrap;
    }

    .category-btn {
      padding: 8px 16px;
      border: 1px solid #d1d5db;
      background: white;
      color: #374151;
      border-radius: 20px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .category-btn:hover {
      border-color: #3b82f6;
      color: #3b82f6;
    }

    .category-btn.active {
      background: #3b82f6;
      color: white;
      border-color: #3b82f6;
    }

    .templates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .template-card {
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s;
      background: white;
    }

    .template-card:hover {
      border-color: #3b82f6;
      box-shadow: 0 4px 20px rgba(59, 130, 246, 0.1);
      transform: translateY(-2px);
    }

    .template-preview {
      height: 200px;
      background: #f8fafc;
      position: relative;
      overflow: hidden;
    }

    .template-preview-header {
      padding: 12px;
      color: white;
      text-align: center;
    }

    .preview-name {
      font-weight: 600;
      font-size: 16px;
      margin-bottom: 4px;
    }

    .preview-title {
      font-size: 12px;
      opacity: 0.9;
    }

    .template-preview-content {
      padding: 12px;
    }

    .preview-section {
      margin-bottom: 12px;
    }

    .preview-section-title {
      font-size: 10px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .preview-line {
      height: 3px;
      background: #d1d5db;
      margin-bottom: 3px;
      border-radius: 2px;
    }

    .preview-line.short {
      width: 60%;
    }

    .preview-item {
      margin-bottom: 8px;
    }

    .template-info {
      padding: 16px;
    }

    .template-info h4 {
      margin: 0 0 8px 0;
      color: #1e293b;
      font-size: 18px;
      font-weight: 600;
    }

    .template-info p {
      margin: 0 0 12px 0;
      color: #64748b;
      font-size: 14px;
      line-height: 1.5;
    }

    .template-category {
      display: inline-block;
      padding: 4px 8px;
      background: #f1f5f9;
      color: #475569;
      font-size: 12px;
      border-radius: 6px;
      font-weight: 500;
    }

    .use-template-btn {
      width: 100%;
      padding: 12px;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 0 0 12px 12px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
    }

    .use-template-btn:hover {
      background: #2563eb;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      width: 90%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      border-bottom: 1px solid #e2e8f0;
    }

    .modal-header h3 {
      margin: 0;
      color: #1e293b;
      font-size: 18px;
      font-weight: 600;
    }

    .modal-close {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #64748b;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-body {
      padding: 20px;
    }

    .modal-body p {
      margin: 0 0 16px 0;
      color: #374151;
      line-height: 1.5;
    }

    .template-preview-modal {
      background: #f8fafc;
      padding: 16px;
      border-radius: 8px;
      border-left: 4px solid #3b82f6;
    }

    .template-preview-modal strong {
      color: #1e293b;
      font-size: 16px;
    }

    .template-preview-modal p {
      margin: 4px 0 0 0;
      color: #64748b;
      font-size: 14px;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 20px;
      border-top: 1px solid #e2e8f0;
    }

    .btn-secondary {
      padding: 8px 16px;
      background: #f8fafc;
      color: #374151;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
    }

    .btn-primary {
      padding: 8px 16px;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
    }

    .btn-primary:hover {
      background: #2563eb;
    }

    @media (max-width: 768px) {
      .template-selector {
        padding: 16px;
      }

      .templates-grid {
        grid-template-columns: 1fr;
      }

      .template-categories {
        justify-content: flex-start;
        overflow-x: auto;
        padding-bottom: 8px;
      }
    }
  `]
})
export class TemplateSelector {
  private templateService = new TemplateService();
  
  selectedCategory = signal('All');
  showModal = signal(false);
  selectedTemplate = signal<PortfolioTemplate | null>(null);

  get categories() {
    const allCategories = this.templateService.getTemplates().map(t => t.category);
    return ['All', ...Array.from(new Set(allCategories))];
  }

  get filteredTemplates() {
    const templates = this.templateService.getTemplates();
    if (this.selectedCategory() === 'All') {
      return templates;
    }
    return templates.filter(t => t.category === this.selectedCategory());
  }

  constructor(
    private portfolioService: PortfolioService,
    private notificationService: NotificationService
  ) {}

  selectCategory(category: string) {
    this.selectedCategory.set(category);
  }

  selectTemplate(template: PortfolioTemplate) {
    this.selectedTemplate.set(template);
    this.showModal.set(true);
  }

  applyTemplate(template: PortfolioTemplate) {
    this.selectedTemplate.set(template);
    this.showModal.set(true);
  }

  confirmApplyTemplate() {
    const template = this.selectedTemplate();
    if (template) {
      this.portfolioService.applyTemplate(template.sampleData);
      this.closeModal();
    }
  }

  closeModal() {
    this.showModal.set(false);
    this.selectedTemplate.set(null);
  }
}
