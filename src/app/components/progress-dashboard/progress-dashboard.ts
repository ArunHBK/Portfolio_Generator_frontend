import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressService } from '../../services/progress.service';
import { PortfolioService } from '../../services/portfolio.service';

@Component({
  selector: 'app-progress-dashboard',
  imports: [CommonModule],
  template: `
    <div class="progress-dashboard">
      <div class="progress-header">
        <h3>Portfolio Completion</h3>
        <div class="overall-progress">
          <div class="progress-circle">
            <svg viewBox="0 0 36 36" class="circular-chart">
              <path class="circle-bg"
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path class="circle"
                [style.stroke-dasharray]="overallProgress() + ', 100'"
                [style.stroke]="getProgressColor(overallProgress())"
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <text x="18" y="20.35" class="percentage">{{ overallProgress() }}%</text>
            </svg>
          </div>
          <div class="progress-message">
            {{ getProgressMessage(overallProgress()) }}
          </div>
        </div>
      </div>

      <div class="sections-progress">
        <h4>Section Details</h4>
        @for (section of sectionsProgress(); track section.name) {
          <div class="section-item">
            <div class="section-header">
              <span class="section-name">{{ section.name }}</span>
              <span class="section-percentage">{{ section.completionPercentage }}%</span>
            </div>
            <div class="section-progress-bar">
              <div 
                class="section-progress-fill"
                [style.width.%]="section.completionPercentage"
                [style.background-color]="getProgressColor(section.completionPercentage)">
              </div>
            </div>
            @if (section.completionPercentage < 100 && section.requiredFields.length > 0) {
              <div class="section-missing">
                <span>Missing: {{ section.requiredFields.join(', ') }}</span>
              </div>
            }
          </div>
        }
      </div>

      @if (nextSteps().length > 0) {
        <div class="next-steps">
          <h4>Next Steps</h4>
          <ul>
            @for (step of nextSteps(); track step) {
              <li>{{ step }}</li>
            }
          </ul>
        </div>
      }
    </div>
  `,
  styles: [`
    .progress-dashboard {
      background: #f8fafc;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
      border: 1px solid #e2e8f0;
    }

    .progress-header {
      text-align: center;
      margin-bottom: 24px;
    }

    .progress-header h3 {
      margin: 0 0 16px 0;
      color: #1e293b;
      font-size: 18px;
      font-weight: 600;
    }

    .overall-progress {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .progress-circle {
      width: 80px;
      height: 80px;
    }

    .circular-chart {
      display: block;
      margin: 0 auto;
      max-width: 80%;
      max-height: 250px;
    }

    .circle-bg {
      fill: none;
      stroke: #eee;
      stroke-width: 3.8;
    }

    .circle {
      fill: none;
      stroke-width: 2.8;
      stroke-linecap: round;
      animation: progress 1s ease-in-out forwards;
    }

    .percentage {
      fill: #666;
      font-family: sans-serif;
      font-size: 0.5em;
      text-anchor: middle;
      font-weight: bold;
    }

    .progress-message {
      font-size: 14px;
      color: #64748b;
      font-weight: 500;
    }

    .sections-progress h4,
    .next-steps h4 {
      margin: 0 0 16px 0;
      color: #1e293b;
      font-size: 16px;
      font-weight: 600;
    }

    .section-item {
      margin-bottom: 16px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }

    .section-name {
      font-weight: 500;
      color: #374151;
      font-size: 14px;
    }

    .section-percentage {
      font-size: 12px;
      color: #6b7280;
      font-weight: 600;
    }

    .section-progress-bar {
      width: 100%;
      height: 6px;
      background-color: #e5e7eb;
      border-radius: 3px;
      overflow: hidden;
    }

    .section-progress-fill {
      height: 100%;
      transition: width 0.3s ease;
      border-radius: 3px;
    }

    .section-missing {
      margin-top: 4px;
      font-size: 11px;
      color: #ef4444;
      font-style: italic;
    }

    .next-steps {
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #e2e8f0;
    }

    .next-steps ul {
      margin: 0;
      padding-left: 20px;
    }

    .next-steps li {
      margin-bottom: 8px;
      color: #4b5563;
      font-size: 14px;
    }

    @keyframes progress {
      0% {
        stroke-dasharray: 0 100;
      }
    }

    @media (max-width: 768px) {
      .progress-dashboard {
        padding: 16px;
      }
      
      .progress-circle {
        width: 60px;
        height: 60px;
      }
    }
  `]
})
export class ProgressDashboard {
  constructor(
    private progressService: ProgressService,
    private portfolioService: PortfolioService
  ) {
    // Update progress when portfolio changes
    const portfolio = this.portfolioService.portfolio();
    this.progressService.setPortfolio(portfolio);
  }

  get overallProgress() {
    return this.progressService.overallProgress;
  }

  get sectionsProgress() {
    return this.progressService.sectionsProgress;
  }

  get nextSteps() {
    return this.progressService.nextSteps;
  }

  getProgressColor(percentage: number): string {
    if (percentage >= 80) return '#10b981'; // Green
    if (percentage >= 60) return '#f59e0b'; // Yellow
    if (percentage >= 40) return '#f97316'; // Orange
    return '#ef4444'; // Red
  }

  getProgressMessage(percentage: number): string {
    if (percentage >= 90) return 'Excellent! Your portfolio is almost complete.';
    if (percentage >= 70) return 'Great progress! Just a few more details needed.';
    if (percentage >= 50) return 'You\'re halfway there! Keep adding content.';
    if (percentage >= 25) return 'Good start! Continue building your portfolio.';
    return 'Let\'s get started on your portfolio!';
  }
}
