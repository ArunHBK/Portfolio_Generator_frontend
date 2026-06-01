import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortfolioService } from '../../services/portfolio.service';
import { SharingService } from '../../services/sharing.service';
import { ExportService } from '../../services/export.service';
import { NotificationService } from '../../services/notification.service';
import { AppStateService } from '../../services/app-state.service';
import { ShareableLink } from '../../models/portfolio.model';

@Component({
  selector: 'app-sharing-hub',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="sharing-hub">
      <div class="sharing-section">
        <h3>📤 Share Portfolio</h3>
        
        <div class="sharing-options">
          <div class="share-group">
            <h4>🔗 Generate Shareable Link</h4>
            <div class="input-group">
              <label for="expiration">Link expires in:</label>
              <select [(ngModel)]="expirationDays" id="expiration">
                <option value="1">1 day</option>
                <option value="7">1 week</option>
                <option value="30">1 month</option>
                <option value="90">3 months</option>
                <option value="365">1 year</option>
              </select>
              <button class="btn primary" (click)="generateShareLink()">Generate Link</button>
            </div>
            
            @if (currentShareLink()) {
              <div class="share-result">
                <div class="share-url">
                  <input type="text" [value]="shareUrl()" readonly>
                  <button class="btn secondary" (click)="copyToClipboard(shareUrl())">📋 Copy</button>
                </div>
                
                <div class="qr-code">
                  <img [src]="qrCodeUrl()" alt="QR Code" width="150" height="150">
                  <p>Scan to view portfolio</p>
                </div>
                
                <div class="share-stats">
                  <p>Views: {{ currentShareLink()?.accessCount || 0 }}</p>
                  <p>Expires: {{ formatDate(currentShareLink()?.expiresAt) }}</p>
                </div>
              </div>
            }
          </div>

          <div class="share-group">
            <h4>📧 Share via Email</h4>
            <div class="input-group">
              <input 
                type="email" 
                [(ngModel)]="recipientEmail" 
                placeholder="Enter recipient email"
                class="email-input"
              >
              <button 
                class="btn primary" 
                (click)="shareViaEmail()"
                [disabled]="!recipientEmail"
              >
                Send Email
              </button>
            </div>
          </div>

          <div class="share-group">
            <h4>🌐 Share on Social Media</h4>
            <div class="social-buttons">
              <button class="btn social twitter" (click)="shareOnSocial('twitter')">
                🐦 Twitter
              </button>
              <button class="btn social linkedin" (click)="shareOnSocial('linkedin')">
                💼 LinkedIn
              </button>
              <button class="btn social facebook" (click)="shareOnSocial('facebook')">
                📘 Facebook
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="export-section">
        <h3>📥 Advanced Export Options</h3>
        
        <div class="export-grid">
          <button class="export-card" (click)="exportToPDF()">
            <div class="export-icon">📄</div>
            <div class="export-info">
              <h4>PDF Portfolio</h4>
              <p>Professional print-ready format</p>
            </div>
          </button>

          <button class="export-card" (click)="exportToHTML()">
            <div class="export-icon">🌐</div>
            <div class="export-info">
              <h4>HTML Website</h4>
              <p>Standalone website file</p>
            </div>
          </button>

          <button class="export-card" (click)="exportToMarkdown()">
            <div class="export-icon">📝</div>
            <div class="export-info">
              <h4>Markdown README</h4>
              <p>Perfect for GitHub profiles</p>
            </div>
          </button>

          <button class="export-card" (click)="exportToLinkedIn()">
            <div class="export-icon">💼</div>
            <div class="export-info">
              <h4>LinkedIn Format</h4>
              <p>Copy-paste ready summary</p>
            </div>
          </button>

          <button class="export-card" (click)="exportToJSON()">
            <div class="export-icon">📋</div>
            <div class="export-info">
              <h4>JSON Data</h4>
              <p>Backup & import format</p>
            </div>
          </button>

          <button class="export-card" (click)="exportToImage()">
            <div class="export-icon">🖼️</div>
            <div class="export-info">
              <h4>PNG Image</h4>
              <p>Visual snapshot</p>
            </div>
          </button>
        </div>
      </div>

      <div class="shared-links-section">
        <h3>🔗 My Shared Links</h3>
        
        @if (sharedLinks().length === 0) {
          <p class="no-links">No shared links yet. Generate one above!</p>
        } @else {
          <div class="links-list">
            @for (link of sharedLinks(); track link.id) {
              <div class="link-item">
                <div class="link-info">
                  <div class="link-url">{{ getShareableUrl(link.id) }}</div>
                  <div class="link-meta">
                    <span class="views">{{ link.accessCount }} views</span>
                    <span class="expires">Expires: {{ formatDate(link.expiresAt) }}</span>
                  </div>
                </div>
                <div class="link-actions">
                  <button class="btn small" (click)="copyToClipboard(getShareableUrl(link.id))">📋</button>
                  <button class="btn small danger" (click)="revokeLink(link.id)">🗑️</button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .sharing-hub {
      padding: 1.5rem;
      max-width: 800px;
      margin: 0 auto;
    }

    .sharing-section, .export-section, .shared-links-section {
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: var(--card-bg, #f8f9fa);
      border-radius: 12px;
      border: 1px solid var(--border-color, #e9ecef);
    }

    h3 {
      color: var(--primary-color, #2563eb);
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    h4 {
      color: var(--text-color, #374151);
      margin-bottom: 0.75rem;
      font-size: 1rem;
    }

    .sharing-options {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .share-group {
      padding: 1rem;
      background: white;
      border-radius: 8px;
      border: 1px solid var(--border-light, #f3f4f6);
    }

    .input-group {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .input-group label {
      font-weight: 500;
      min-width: 120px;
    }

    .input-group select,
    .input-group input {
      padding: 0.5rem;
      border: 1px solid var(--border-color, #d1d5db);
      border-radius: 6px;
      font-size: 0.9rem;
    }

    .email-input {
      flex: 1;
      min-width: 200px;
    }

    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 6px;
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn.primary {
      background: var(--primary-color, #2563eb);
      color: white;
    }

    .btn.primary:hover {
      background: var(--primary-hover, #1d4ed8);
    }

    .btn.secondary {
      background: var(--secondary-color, #6b7280);
      color: white;
    }

    .btn.secondary:hover {
      background: var(--secondary-hover, #4b5563);
    }

    .btn.small {
      padding: 0.25rem 0.5rem;
      font-size: 0.8rem;
    }

    .btn.danger {
      background: #dc2626;
      color: white;
    }

    .btn.danger:hover {
      background: #b91c1c;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .share-result {
      margin-top: 1rem;
      padding: 1rem;
      background: var(--success-bg, #f0f9ff);
      border-radius: 8px;
      border: 1px solid var(--success-border, #bae6fd);
    }

    .share-url {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .share-url input {
      flex: 1;
      padding: 0.5rem;
      border: 1px solid var(--border-color, #d1d5db);
      border-radius: 6px;
      background: white;
    }

    .qr-code {
      text-align: center;
      margin: 1rem 0;
    }

    .qr-code img {
      border: 1px solid var(--border-color, #d1d5db);
      border-radius: 8px;
    }

    .qr-code p {
      margin-top: 0.5rem;
      font-size: 0.9rem;
      color: var(--text-muted, #6b7280);
    }

    .share-stats {
      display: flex;
      gap: 1rem;
      font-size: 0.9rem;
      color: var(--text-muted, #6b7280);
    }

    .social-buttons {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .btn.social {
      min-width: 120px;
    }

    .btn.social.twitter {
      background: #1da1f2;
      color: white;
    }

    .btn.social.linkedin {
      background: #0077b5;
      color: white;
    }

    .btn.social.facebook {
      background: #1877f2;
      color: white;
    }

    .export-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
    }

    .export-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: white;
      border: 1px solid var(--border-color, #e5e7eb);
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      text-align: left;
    }

    .export-card:hover {
      border-color: var(--primary-color, #2563eb);
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.1);
    }

    .export-icon {
      font-size: 2rem;
      min-width: 60px;
      text-align: center;
    }

    .export-info h4 {
      margin: 0 0 0.25rem 0;
      color: var(--text-color, #374151);
    }

    .export-info p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--text-muted, #6b7280);
    }

    .no-links {
      text-align: center;
      color: var(--text-muted, #6b7280);
      font-style: italic;
      padding: 2rem;
    }

    .links-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .link-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: white;
      border: 1px solid var(--border-light, #f3f4f6);
      border-radius: 8px;
    }

    .link-info {
      flex: 1;
    }

    .link-url {
      font-family: monospace;
      font-size: 0.9rem;
      color: var(--primary-color, #2563eb);
      margin-bottom: 0.25rem;
    }

    .link-meta {
      display: flex;
      gap: 1rem;
      font-size: 0.8rem;
      color: var(--text-muted, #6b7280);
    }

    .link-actions {
      display: flex;
      gap: 0.5rem;
    }

    @media (max-width: 768px) {
      .sharing-hub {
        padding: 1rem;
      }

      .input-group {
        flex-direction: column;
        align-items: stretch;
      }

      .input-group label {
        min-width: auto;
      }

      .export-grid {
        grid-template-columns: 1fr;
      }

      .link-item {
        flex-direction: column;
        align-items: stretch;
        gap: 0.75rem;
      }

      .link-actions {
        justify-content: flex-end;
      }
    }
  `]
})
export class SharingHub {
  expirationDays = signal(30);
  recipientEmail = signal('');
  currentShareLink = signal<ShareableLink | null>(null);
  sharedLinks = signal<ShareableLink[]>([]);

  constructor(
    private portfolioService: PortfolioService,
    private sharingService: SharingService,
    private exportService: ExportService,
    private notificationService: NotificationService,
    private appStateService: AppStateService
  ) {
    this.loadSharedLinks();
  }

  generateShareLink() {
    const portfolio = this.portfolioService.portfolio();
    if (!portfolio.personalInfo.name) {
      this.notificationService.warning('Portfolio Incomplete', 'Please fill in your personal information first.');
      return;
    }

    try {
      const link = this.sharingService.generateShareableLink(portfolio, this.expirationDays());
      this.currentShareLink.set(link);
      this.loadSharedLinks();
      this.notificationService.success('Link Generated!', 'Your shareable portfolio link has been created.');
    } catch (error) {
      this.notificationService.error('Error', 'Failed to generate shareable link.');
    }
  }

  shareUrl(): string {
    const link = this.currentShareLink();
    return link ? this.sharingService.getShareableUrl(link.id) : '';
  }

  qrCodeUrl(): string {
    const url = this.shareUrl();
    return url ? this.sharingService.generateQRCode(url) : '';
  }

  async copyToClipboard(text: string) {
    try {
      await this.sharingService.copyToClipboard(text);
      this.notificationService.success('Copied!', 'Link copied to clipboard.');
    } catch (error) {
      this.notificationService.error('Error', 'Failed to copy to clipboard.');
    }
  }

  shareViaEmail() {
    const portfolio = this.portfolioService.portfolio();
    const email = this.recipientEmail();
    
    if (!email) {
      this.notificationService.warning('Email Required', 'Please enter a recipient email address.');
      return;
    }

    try {
      this.sharingService.shareViaEmail(portfolio, email);
      this.notificationService.success('Email Opened!', 'Your default email client should open with the sharing message.');
      this.recipientEmail.set('');
    } catch (error) {
      this.notificationService.error('Error', 'Failed to open email client.');
    }
  }

  shareOnSocial(platform: 'twitter' | 'linkedin' | 'facebook') {
    const portfolio = this.portfolioService.portfolio();
    
    try {
      this.sharingService.shareViaSocialMedia(portfolio, platform);
      this.notificationService.success('Sharing Window Opened!', `${platform} sharing window has been opened.`);
    } catch (error) {
      this.notificationService.error('Error', `Failed to open ${platform} sharing window.`);
    }
  }

  getShareableUrl(linkId: string): string {
    return this.sharingService.getShareableUrl(linkId);
  }

  revokeLink(linkId: string) {
    if (confirm('Are you sure you want to revoke this sharing link? It will no longer be accessible.')) {
      this.sharingService.revokeShareableLink(linkId);
      this.loadSharedLinks();
      this.notificationService.success('Link Revoked', 'The sharing link has been revoked.');
    }
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'Never';
    return new Date(date).toLocaleDateString();
  }

  private loadSharedLinks() {
    this.sharedLinks.set(this.sharingService.getMySharedLinks());
  }

  // Export Methods
  async exportToPDF() {
    try {
      this.notificationService.showLoading('Generating PDF...');
      const wasInEditMode = !this.appStateService.showPreview();
      
      // Automatically switch to preview mode if needed
      if (wasInEditMode) {
        this.notificationService.hideLoading();
        this.notificationService.info('Switching to Preview', 'Switching to Preview Mode to generate PDF...');
        this.appStateService.setPreviewMode(true);
        
        // Wait a moment for the preview to render
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.notificationService.showLoading('Generating PDF...');
      }
      
      const previewElement = document.getElementById('portfolio-preview');
      
      if (!previewElement) {
        this.notificationService.hideLoading();
        this.notificationService.error('Preview Error', 'Unable to find portfolio preview. Please try again.');
        return;
      }
      
      await this.exportService.exportToPDF('portfolio-preview', 'my-portfolio.pdf');
      this.notificationService.hideLoading();
      this.notificationService.success('Success!', 'PDF exported successfully');
      
      // Optionally switch back to edit mode
      if (wasInEditMode) {
        setTimeout(() => {
          this.appStateService.setPreviewMode(false);
          this.notificationService.info('Switched Back', 'Returned to Edit Mode');
        }, 2000); // Wait 2 seconds before switching back
      }
    } catch (error) {
      this.notificationService.hideLoading();
      this.notificationService.error('Export Failed', 'Failed to export PDF. Please try again.');
    }
  }

  async exportToHTML() {
    try {
      this.notificationService.showLoading('Generating HTML...');
      const portfolio = this.portfolioService.portfolio();
      await this.exportService.exportToHTML(portfolio, 'portfolio-website.html');
      this.notificationService.hideLoading();
      this.notificationService.success('Success!', 'HTML website exported successfully');
    } catch (error) {
      this.notificationService.hideLoading();
      this.notificationService.error('Export Failed', 'Failed to export HTML. Please try again.');
    }
  }

  async exportToMarkdown() {
    try {
      this.notificationService.showLoading('Generating Markdown...');
      const portfolio = this.portfolioService.portfolio();
      await this.exportService.exportToMarkdown(portfolio, 'portfolio-README.md');
      this.notificationService.hideLoading();
      this.notificationService.success('Success!', 'Markdown README exported successfully');
    } catch (error) {
      this.notificationService.hideLoading();
      this.notificationService.error('Export Failed', 'Failed to export Markdown. Please try again.');
    }
  }

  async exportToLinkedIn() {
    try {
      this.notificationService.showLoading('Generating LinkedIn format...');
      const portfolio = this.portfolioService.portfolio();
      const linkedInText = await this.exportService.exportToLinkedInFormat(portfolio);
      this.notificationService.hideLoading();
      this.notificationService.success('Copied to Clipboard!', 'LinkedIn-formatted summary copied to clipboard. You can now paste it in your LinkedIn profile.');
    } catch (error) {
      this.notificationService.hideLoading();
      this.notificationService.error('Export Failed', 'Failed to generate LinkedIn format. Please try again.');
    }
  }

  exportToJSON() {
    try {
      const jsonData = this.portfolioService.exportAsJSON();
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'portfolio-data.json';
      link.click();
      URL.revokeObjectURL(url);
      this.notificationService.success('Success!', 'Portfolio data exported as JSON');
    } catch (error) {
      this.notificationService.error('Export Failed', 'Failed to export JSON data.');
    }
  }

  async exportToImage() {
    try {
      this.notificationService.showLoading('Generating image...');
      const wasInEditMode = !this.appStateService.showPreview();
      
      // Automatically switch to preview mode if needed
      if (wasInEditMode) {
        this.notificationService.hideLoading();
        this.notificationService.info('Switching to Preview', 'Switching to Preview Mode to generate image...');
        this.appStateService.setPreviewMode(true);
        
        // Wait a moment for the preview to render
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.notificationService.showLoading('Generating image...');
      }
      
      const previewElement = document.getElementById('portfolio-preview');
      
      if (!previewElement) {
        this.notificationService.hideLoading();
        this.notificationService.error('Preview Error', 'Unable to find portfolio preview. Please try again.');
        return;
      }
      
      await this.exportService.exportToImage('portfolio-preview', 'portfolio-snapshot.png');
      this.notificationService.hideLoading();
      this.notificationService.success('Success!', 'Portfolio image exported successfully');
      
      // Optionally switch back to edit mode
      if (wasInEditMode) {
        setTimeout(() => {
          this.appStateService.setPreviewMode(false);
          this.notificationService.info('Switched Back', 'Returned to Edit Mode');
        }, 2000); // Wait 2 seconds before switching back
      }
    } catch (error) {
      this.notificationService.hideLoading();
      this.notificationService.error('Export Failed', 'Failed to export image. Please try again.');
    }
  }
}
