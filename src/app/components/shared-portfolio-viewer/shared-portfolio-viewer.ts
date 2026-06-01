import { Component, OnInit, signal, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SharingService } from '../../services/sharing.service';
import { Portfolio } from '../../models/portfolio.model';

@Component({
  selector: 'app-shared-portfolio-viewer',
  imports: [CommonModule],
  template: `
    <div class="shared-viewer-container">
      @if (loading()) {
        <div class="loading-state">
          <div class="spinner"></div>
          <h2>Loading Portfolio...</h2>
          <p>Please wait while we fetch the shared portfolio.</p>
        </div>
      } @else if (error()) {
        <div class="error-state">
          <div class="error-icon">❌</div>
          <h2>Portfolio Not Found</h2>
          <p>{{ errorMessage() }}</p>
          <button class="btn primary" (click)="goHome()">
            🏠 Go to Portfolio Generator
          </button>
        </div>
      } @else if (portfolio()) {
        <!-- Portfolio Display -->
        <div class="portfolio-header-bar">
          <div class="header-info">
            <h1>{{ portfolio()!.personalInfo.name }}'s Portfolio</h1>
            <p>Shared via Portfolio Generator</p>
          </div>
          <div class="header-actions">
            <button class="btn secondary" (click)="goHome()">
              ✨ Create Your Own Portfolio
            </button>
          </div>
        </div>

        <!-- Portfolio Content -->
        <div id="shared-portfolio-content" class="portfolio-container">
          <!-- Header Section -->
          <header class="portfolio-header">
            <div class="header-content">
              <div class="profile-section">
                @if (portfolio()!.personalInfo.profileImage) {
                  <img [src]="portfolio()!.personalInfo.profileImage" alt="Profile" class="profile-image">
                } @else {
                  <div class="profile-placeholder">
                    <span>{{ portfolio()!.personalInfo.name.charAt(0) || 'U' }}</span>
                  </div>
                }
                
                <div class="profile-info">
                  <h1 class="name">{{ portfolio()!.personalInfo.name || 'Professional' }}</h1>
                  <h2 class="title">{{ portfolio()!.personalInfo.title || 'Title' }}</h2>
                  <p class="location">{{ portfolio()!.personalInfo.location || 'Location' }}</p>
                </div>
              </div>

              <div class="contact-section">
                @if (portfolio()!.personalInfo.email) {
                  <div class="contact-item">
                    <span class="icon">✉️</span>
                    <a [href]="'mailto:' + portfolio()!.personalInfo.email">{{ portfolio()!.personalInfo.email }}</a>
                  </div>
                }
                
                @if (portfolio()!.personalInfo.phone) {
                  <div class="contact-item">
                    <span class="icon">📞</span>
                    <span>{{ portfolio()!.personalInfo.phone }}</span>
                  </div>
                }
                
                @if (portfolio()!.personalInfo.linkedin) {
                  <div class="contact-item">
                    <span class="icon">💼</span>
                    <a [href]="portfolio()!.personalInfo.linkedin" target="_blank">LinkedIn</a>
                  </div>
                }
                
                @if (portfolio()!.personalInfo.github) {
                  <div class="contact-item">
                    <span class="icon">🔗</span>
                    <a [href]="portfolio()!.personalInfo.github" target="_blank">GitHub</a>
                  </div>
                }
                
                @if (portfolio()!.personalInfo.website) {
                  <div class="contact-item">
                    <span class="icon">🌐</span>
                    <a [href]="portfolio()!.personalInfo.website" target="_blank">Website</a>
                  </div>
                }
              </div>
            </div>
          </header>

          <!-- Summary Section -->
          @if (portfolio()!.personalInfo.summary) {
            <section class="summary-section">
              <h3>About Me</h3>
              <p>{{ portfolio()!.personalInfo.summary }}</p>
            </section>
          }

          <!-- Experience Section -->
          @if (portfolio()!.experiences.length > 0) {
            <section class="experience-section">
              <h3>Professional Experience</h3>
              
              @for (experience of portfolio()!.experiences; track experience.id) {
                <div class="experience-item">
                  <div class="experience-header">
                    <div class="experience-title">
                      <h4>{{ experience.position }}</h4>
                      <h5>{{ experience.company }}</h5>
                    </div>
                    <div class="experience-dates">
                      {{ experience.startDate }} - {{ experience.current ? 'Present' : experience.endDate }}
                    </div>
                  </div>
                  
                  <p class="experience-description">{{ experience.description }}</p>
                  
                  @if (experience.achievements.length > 0) {
                    <ul class="achievements">
                      @for (achievement of experience.achievements; track $index) {
                        <li>{{ achievement }}</li>
                      }
                    </ul>
                  }
                  
                  @if (experience.technologies.length > 0) {
                    <div class="technologies">
                      @for (tech of experience.technologies; track $index) {
                        <span class="tech-tag">{{ tech }}</span>
                      }
                    </div>
                  }
                </div>
              }
            </section>
          }

          <!-- Projects Section -->
          @if (portfolio()!.projects.length > 0) {
            <section class="projects-section">
              <h3>Projects</h3>
              
              <div class="projects-grid">
                @for (project of portfolio()!.projects; track project.id) {
                  <div class="project-card" [class.featured]="project.featured">
                    @if (project.imageUrl) {
                      <img [src]="project.imageUrl" [alt]="project.name" class="project-image">
                    }
                    
                    <div class="project-content">
                      <h4>{{ project.name }}</h4>
                      <p>{{ project.description }}</p>
                      
                      @if (project.technologies.length > 0) {
                        <div class="project-technologies">
                          @for (tech of project.technologies; track $index) {
                            <span class="tech-tag">{{ tech }}</span>
                          }
                        </div>
                      }
                      
                      <div class="project-links">
                        @if (project.liveUrl) {
                          <a [href]="project.liveUrl" target="_blank" class="project-link">🔗 Live Demo</a>
                        }
                        @if (project.githubUrl) {
                          <a [href]="project.githubUrl" target="_blank" class="project-link">📁 Source Code</a>
                        }
                      </div>
                    </div>
                  </div>
                }
              </div>
            </section>
          }

          <!-- Skills Section -->
          @if (portfolio()!.skills.length > 0) {
            <section class="skills-section">
              <h3>Skills</h3>
              <div class="skills-grid">
                @for (skill of portfolio()!.skills; track skill.name) {
                  <div class="skill-item">
                    <span class="skill-name">{{ skill.name }}</span>
                    <div class="skill-level">
                      @for (star of [1,2,3,4,5]; track $index) {
                        <span class="star" [class.filled]="star <= skill.level">⭐</span>
                      }
                    </div>
                  </div>
                }
              </div>
            </section>
          }

          <!-- Education Section -->
          @if (portfolio()!.education.length > 0) {
            <section class="education-section">
              <h3>Education</h3>
              
              @for (edu of portfolio()!.education; track edu.id) {
                <div class="education-item">
                  <div class="education-header">
                    <div class="education-title">
                      <h4>{{ edu.degree }} in {{ edu.field }}</h4>
                      <h5>{{ edu.institution }}</h5>
                    </div>
                    <div class="education-dates">
                      {{ edu.startDate }} - {{ edu.endDate || 'Present' }}
                    </div>
                  </div>
                  
                  @if (edu.gpa) {
                    <p class="gpa">GPA: {{ edu.gpa }}</p>
                  }
                  
                  @if (edu.honors && edu.honors.length > 0) {
                    <ul class="honors">
                      @for (honor of edu.honors; track $index) {
                        <li>{{ honor }}</li>
                      }
                    </ul>
                  }
                </div>
              }
            </section>
          }

          <!-- Footer -->
          <footer class="portfolio-footer">
            <p>Portfolio generated with <strong>Portfolio Generator</strong> on {{ getCurrentDate() }}</p>
            <p>
              <a href="/" target="_blank" class="generator-link">
                ✨ Create your own professional portfolio
              </a>
            </p>
          </footer>
        </div>
      }
    </div>
  `,
  styles: [`
    .shared-viewer-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .loading-state, .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      text-align: center;
      color: white;
      padding: 2rem;
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid rgba(255, 255, 255, 0.3);
      border-top: 4px solid white;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 2rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .error-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .loading-state h2, .error-state h2 {
      margin: 0 0 1rem 0;
      font-size: 2rem;
    }

    .loading-state p, .error-state p {
      margin: 0 0 2rem 0;
      opacity: 0.9;
    }

    .portfolio-header-bar {
      background: rgba(0, 0, 0, 0.1);
      backdrop-filter: blur(10px);
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: white;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }

    .portfolio-header-bar h1 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .portfolio-header-bar p {
      margin: 0;
      opacity: 0.8;
      font-size: 0.9rem;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn.primary {
      background: #667eea;
      color: white;
    }

    .btn.primary:hover {
      background: #5a67d8;
      transform: translateY(-1px);
    }

    .btn.secondary {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .btn.secondary:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: translateY(-1px);
    }

    /* Portfolio Content Styles - Reusing existing styles */
    .portfolio-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
      background: white;
      min-height: calc(100vh - 80px);
      line-height: 1.6;
    }

    /* Header Section */
    .portfolio-header {
      border-bottom: 3px solid #667eea;
      padding-bottom: 2rem;
      margin-bottom: 2rem;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 2rem;
    }

    .profile-section {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex: 1;
    }

    .profile-image {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid #667eea;
    }

    .profile-placeholder {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 2rem;
      font-weight: bold;
    }

    .profile-info .name {
      margin: 0 0 0.5rem 0;
      color: #1f2937;
      font-size: 2.25rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .profile-info .title {
      margin: 0 0 0.5rem 0;
      color: #667eea;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .profile-info .location {
      margin: 0;
      color: #6b7280;
      font-size: 1rem;
    }

    .contact-section {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      align-items: flex-end;
    }

    .contact-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #374151;
    }

    .contact-item .icon {
      font-size: 1.1rem;
    }

    .contact-item a {
      color: #667eea;
      text-decoration: none;
    }

    .contact-item a:hover {
      text-decoration: underline;
    }

    /* Section Styles */
    section {
      margin-bottom: 2.5rem;
    }

    section h3 {
      color: #1f2937;
      font-size: 1.5rem;
      font-weight: 600;
      margin: 0 0 1.5rem 0;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #e5e7eb;
    }

    .summary-section p {
      color: #374151;
      font-size: 1rem;
      margin: 0;
      text-align: justify;
    }

    /* Experience Section */
    .experience-item {
      background: #f9fafb;
      padding: 1.5rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      border-left: 4px solid #667eea;
    }

    .experience-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .experience-title h4 {
      margin: 0 0 0.25rem 0;
      color: #1f2937;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .experience-title h5 {
      margin: 0;
      color: #667eea;
      font-size: 1rem;
      font-weight: 500;
    }

    .experience-dates {
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
      white-space: nowrap;
    }

    .experience-description {
      color: #374151;
      margin: 0 0 1rem 0;
    }

    .achievements {
      margin: 0 0 1rem 0;
      padding-left: 1.5rem;
    }

    .achievements li {
      color: #374151;
      margin-bottom: 0.25rem;
    }

    /* Technologies */
    .technologies,
    .project-technologies {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .tech-tag {
      background: #667eea;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    /* Projects Section */
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .project-card {
      background: white;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      overflow: hidden;
      transition: all 0.2s ease;
    }

    .project-card:hover {
      border-color: #667eea;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
    }

    .project-card.featured {
      border-color: #f59e0b;
      background: linear-gradient(145deg, #fffbeb 0%, #fef3c7 100%);
    }

    .project-image {
      width: 100%;
      height: 200px;
      object-fit: cover;
    }

    .project-content {
      padding: 1.5rem;
    }

    .project-content h4 {
      margin: 0 0 0.75rem 0;
      color: #1f2937;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .project-content p {
      color: #6b7280;
      margin: 0 0 1rem 0;
      font-size: 0.875rem;
    }

    .project-technologies {
      margin-bottom: 1rem;
    }

    .project-links {
      display: flex;
      gap: 1rem;
    }

    .project-link {
      color: #667eea;
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .project-link:hover {
      text-decoration: underline;
    }

    /* Skills Section */
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .skill-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: #f9fafb;
      border-radius: 6px;
    }

    .skill-name {
      font-weight: 500;
      color: #374151;
    }

    .skill-level {
      display: flex;
      gap: 0.25rem;
    }

    .star {
      font-size: 0.875rem;
      opacity: 0.3;
    }

    .star.filled {
      opacity: 1;
    }

    /* Education Section */
    .education-item {
      background: #f0f9ff;
      padding: 1.5rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      border-left: 4px solid #0ea5e9;
    }

    .education-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .education-title h4 {
      margin: 0 0 0.25rem 0;
      color: #1f2937;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .education-title h5 {
      margin: 0;
      color: #0ea5e9;
      font-size: 1rem;
      font-weight: 500;
    }

    .education-dates {
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
      white-space: nowrap;
    }

    .gpa {
      color: #374151;
      margin: 0 0 0.5rem 0;
      font-weight: 500;
    }

    .honors {
      margin: 0;
      padding-left: 1.5rem;
    }

    .honors li {
      color: #374151;
      margin-bottom: 0.25rem;
    }

    /* Footer */
    .portfolio-footer {
      border-top: 2px solid #e5e7eb;
      padding-top: 2rem;
      margin-top: 3rem;
      text-align: center;
      color: #6b7280;
    }

    .portfolio-footer p {
      margin: 0.5rem 0;
    }

    .generator-link {
      color: #667eea;
      text-decoration: none;
      font-weight: 500;
    }

    .generator-link:hover {
      text-decoration: underline;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .portfolio-header-bar {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .portfolio-container {
        padding: 1rem;
        margin: 0;
      }
      
      .header-content {
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      
      .contact-section {
        align-items: center;
      }
      
      .experience-header,
      .education-header {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .experience-dates,
      .education-dates {
        margin-top: 0.5rem;
      }
      
      .projects-grid {
        grid-template-columns: 1fr;
      }
      
      .project-links {
        flex-direction: column;
        gap: 0.5rem;
      }
      
      .skills-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class SharedPortfolioViewer implements OnInit {
  loading = signal(true);
  error = signal(false);
  errorMessage = signal('');
  portfolio = signal<Portfolio | null>(null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sharingService: SharingService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const shareId = params['id'];
      if (shareId) {
        this.loadSharedPortfolio(shareId);
      } else {
        this.showError('Invalid share link: No ID provided');
      }
    });
  }

  private loadSharedPortfolio(shareId: string) {
    try {
      const portfolioData = this.sharingService.getPortfolioByShareId(shareId);
      
      if (portfolioData) {
        this.portfolio.set(portfolioData);
        this.loading.set(false);
        this.error.set(false);
        
        // Update page title only in browser
        if (isPlatformBrowser(this.platformId)) {
          document.title = `${portfolioData.personalInfo.name || 'Professional'}'s Portfolio - Portfolio Generator`;
        }
      } else {
        this.showError('This portfolio link has expired or does not exist. The link may have been revoked or reached its expiration date.');
      }
    } catch (error) {
      console.error('Error loading shared portfolio:', error);
      this.showError('An error occurred while loading the portfolio. Please try again later.');
    }
  }

  private showError(message: string) {
    this.loading.set(false);
    this.error.set(true);
    this.errorMessage.set(message);
    if (isPlatformBrowser(this.platformId)) {
      document.title = 'Portfolio Not Found - Portfolio Generator';
    }
  }

  goHome() {
    this.router.navigate(['/']);
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  getCurrentDate(): string {
    return this.formatDate(new Date());
  }
}
