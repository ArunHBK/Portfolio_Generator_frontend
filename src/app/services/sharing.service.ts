import { Injectable } from '@angular/core';
import { Portfolio, ShareableLink } from '../models/portfolio.model';

@Injectable({
  providedIn: 'root'
})
export class SharingService {
  private shareableLinks: ShareableLink[] = [];

  generateShareableLink(portfolio: Portfolio, expirationDays: number = 30): ShareableLink {
    const shareableLink: ShareableLink = {
      id: this.generateUniqueId(),
      portfolioData: portfolio,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000),
      accessCount: 0,
      isPublic: true
    };

    this.shareableLinks.push(shareableLink);
    this.saveToLocalStorage();

    return shareableLink;
  }

  getShareableUrl(linkId: string): string {
    if (typeof window !== 'undefined') {
      const baseUrl = window.location.origin;
      return `${baseUrl}/share/${linkId}`;
    }
    return `/share/${linkId}`;
  }

  getPortfolioByShareId(shareId: string): Portfolio | null {
    const link = this.shareableLinks.find(link => link.id === shareId);
    
    if (!link) return null;
    
    // Check if link has expired
    if (link.expiresAt && new Date() > link.expiresAt) {
      return null;
    }

    // Increment access count
    link.accessCount++;
    this.saveToLocalStorage();

    return link.portfolioData;
  }

  generateQRCode(url: string): string {
    // Simple QR code generation using a service like qr-server.com
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;
  }

  exportPortfolioForSharing(portfolio: Portfolio): string {
    const shareableData = {
      portfolio,
      version: '1.0',
      generatedAt: new Date().toISOString(),
      generator: 'Portfolio Generator'
    };

    return btoa(JSON.stringify(shareableData));
  }

  importPortfolioFromShare(encodedData: string): Portfolio | null {
    try {
      const decodedData = atob(encodedData);
      const shareableData = JSON.parse(decodedData);
      
      if (shareableData.portfolio && shareableData.version) {
        return shareableData.portfolio;
      }
      
      return null;
    } catch (error) {
      console.error('Error importing shared portfolio:', error);
      return null;
    }
  }

  shareViaEmail(portfolio: Portfolio, recipientEmail: string): void {
    const shareLink = this.generateShareableLink(portfolio);
    const shareUrl = this.getShareableUrl(shareLink.id);
    
    const subject = `Check out my portfolio - ${portfolio.personalInfo.name}`;
    const body = `Hi there!

I wanted to share my professional portfolio with you. You can view it at:
${shareUrl}

This portfolio was created using Portfolio Generator.

Best regards,
${portfolio.personalInfo.name}`;

    const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl);
  }

  shareViaSocialMedia(portfolio: Portfolio, platform: 'twitter' | 'linkedin' | 'facebook'): void {
    const shareLink = this.generateShareableLink(portfolio);
    const shareUrl = this.getShareableUrl(shareLink.id);
    const title = `Check out ${portfolio.personalInfo.name}'s professional portfolio`;
    
    let socialUrl = '';
    
    switch (platform) {
      case 'twitter':
        socialUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'linkedin':
        socialUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'facebook':
        socialUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
    }
    
    if (socialUrl) {
      window.open(socialUrl, '_blank', 'width=600,height=400');
    }
  }

  getMySharedLinks(): ShareableLink[] {
    return this.shareableLinks.filter(link => !link.expiresAt || new Date() < link.expiresAt);
  }

  revokeShareableLink(linkId: string): void {
    this.shareableLinks = this.shareableLinks.filter(link => link.id !== linkId);
    this.saveToLocalStorage();
  }

  updateLinkVisibility(linkId: string, isPublic: boolean): void {
    const link = this.shareableLinks.find(link => link.id === linkId);
    if (link) {
      link.isPublic = isPublic;
      this.saveToLocalStorage();
    }
  }

  copyToClipboard(text: string): Promise<void> {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      return new Promise((resolve, reject) => {
        if (document.execCommand('copy')) {
          textArea.remove();
          resolve();
        } else {
          textArea.remove();
          reject(new Error('Unable to copy to clipboard'));
        }
      });
    }
  }

  private generateUniqueId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  private saveToLocalStorage(): void {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('portfolio-shared-links', JSON.stringify(this.shareableLinks));
      } catch (error) {
        console.error('Error saving shared links to localStorage:', error);
      }
    }
  }

  private loadFromLocalStorage(): void {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem('portfolio-shared-links');
        if (saved) {
          const rawLinks = JSON.parse(saved);
          // Convert date strings back to Date objects
          this.shareableLinks = rawLinks.map((link: any) => ({
            ...link,
            createdAt: new Date(link.createdAt),
            expiresAt: link.expiresAt ? new Date(link.expiresAt) : undefined
          }));
        }
      } catch (error) {
        console.error('Error loading shared links from localStorage:', error);
      }
    }
  }

  constructor() {
    this.loadFromLocalStorage();
  }
}
