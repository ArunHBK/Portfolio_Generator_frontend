import { Injectable } from '@angular/core';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Portfolio, Skill } from '../models/portfolio.model';

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  async exportToPDF(elementId: string, filename: string = 'portfolio.pdf'): Promise<void> {
    try {
      console.log('Starting PDF export for element:', elementId);
      const element = document.getElementById(elementId);
      if (!element) {
        console.error('Element not found with ID:', elementId);
        throw new Error(`Element with ID '${elementId}' not found`);
      }
      console.log('Element found:', element);

      // Increase the scale for better quality
      console.log('Capturing element with html2canvas...');
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      });
      console.log('Canvas created successfully, size:', canvas.width, 'x', canvas.height);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;

      // If content is longer than one page, we need to handle multiple pages
      const pageHeight = pdfHeight;
      const canvasHeight = imgHeight * ratio;
      
      if (canvasHeight <= pageHeight) {
        // Single page
        pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      } else {
        // Multiple pages
        let position = 0;
        
        while (position < canvasHeight) {
          const remainingHeight = canvasHeight - position;
          const currentPageHeight = Math.min(pageHeight, remainingHeight);
          
          pdf.addImage(
            imgData, 
            'PNG', 
            imgX, 
            imgY - position, 
            imgWidth * ratio, 
            imgHeight * ratio
          );
          
          position += pageHeight;
          
          if (position < canvasHeight) {
            pdf.addPage();
          }
        }
      }

      console.log('Saving PDF...');
      pdf.save(filename);
      console.log('PDF saved successfully as:', filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert(`Failed to generate PDF: ${error}`);
      throw new Error('Failed to generate PDF');
    }
  }

  async exportToImage(elementId: string, filename: string = 'portfolio.png'): Promise<void> {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error('Element not found');
      }

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      const link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Error generating image:', error);
      throw new Error('Failed to generate image');
    }
  }

  async exportToHTML(portfolio: Portfolio, filename: string = 'portfolio.html'): Promise<void> {
    try {
      const htmlContent = this.generateHTMLPortfolio(portfolio);
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting to HTML:', error);
      throw new Error('Failed to export portfolio as HTML');
    }
  }

  async exportToMarkdown(portfolio: Portfolio, filename: string = 'README.md'): Promise<void> {
    try {
      const markdownContent = this.generateMarkdownPortfolio(portfolio);
      const blob = new Blob([markdownContent], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting to Markdown:', error);
      throw new Error('Failed to export portfolio as Markdown');
    }
  }

  async exportToLinkedInFormat(portfolio: Portfolio): Promise<string> {
    const linkedInSummary = `${portfolio.personalInfo.summary}

🔧 Technical Skills:
${portfolio.skills.filter(s => s.category === 'Technical').map(s => `• ${s.name}`).join('\n')}

🚀 Featured Projects:
${portfolio.projects.filter(p => p.featured).map(p => 
  `• ${p.name}: ${p.description}`
).join('\n')}

💼 Recent Experience:
${portfolio.experiences.slice(0, 2).map(e => 
  `• ${e.position} at ${e.company} (${e.startDate} - ${e.current ? 'Present' : e.endDate})`
).join('\n')}

📧 Contact: ${portfolio.personalInfo.email}
🌐 Portfolio: ${portfolio.personalInfo.website || 'Available upon request'}`;

    // Copy to clipboard
    await navigator.clipboard.writeText(linkedInSummary);
    return linkedInSummary;
  }

  private generateHTMLPortfolio(portfolio: Portfolio): string {
    const cssStyles = this.getPortfolioCSS();
    const htmlContent = this.getPortfolioHTML(portfolio);
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${portfolio.personalInfo.name} - Portfolio</title>
    <style>
        ${cssStyles}
    </style>
</head>
<body>
    ${htmlContent}
</body>
</html>`;
  }

  private getPortfolioCSS(): string {
    return `
        * { 
            margin: 0; 
            padding: 0; 
            box-sizing: border-box; 
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1f2937;
            background-color: #f3f4f6;
            padding: 2rem;
        }

        .portfolio-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 2rem;
            background: white;
            box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
            border-radius: 12px;
        }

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
            gap: 0.5rem;
            min-width: 200px;
        }

        .contact-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.875rem;
        }

        .contact-item .icon {
            font-size: 1rem;
        }

        .contact-item a {
            color: #667eea;
            text-decoration: none;
        }

        .contact-item a:hover {
            text-decoration: underline;
        }

        section {
            margin-bottom: 2.5rem;
        }

        section h3 {
            color: #1f2937;
            font-size: 1.5rem;
            font-weight: 700;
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
            font-size: 1.125rem;
            font-weight: 600;
        }

        .project-description {
            color: #374151;
            margin: 0 0 1rem 0;
        }

        .project-links {
            display: flex;
            gap: 0.75rem;
            margin: 1rem 0;
        }

        .project-link {
            color: #667eea;
            text-decoration: none;
            font-size: 0.875rem;
            font-weight: 500;
            padding: 0.5rem 1rem;
            border: 1px solid #667eea;
            border-radius: 6px;
            transition: all 0.2s ease;
        }

        .project-link:hover {
            background: #667eea;
            color: white;
        }

        .skills-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1.5rem;
        }

        .skill-category {
            background: #f9fafb;
            padding: 1.5rem;
            border-radius: 8px;
            border-left: 4px solid #667eea;
        }

        .skill-category h4 {
            margin: 0 0 1rem 0;
            color: #1f2937;
            font-size: 1.125rem;
            font-weight: 600;
        }

        .skill-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 0.75rem;
        }

        .skill-name {
            color: #374151;
            font-weight: 500;
        }

        .skill-level {
            display: flex;
            gap: 2px;
        }

        .skill-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #d1d5db;
        }

        .skill-dot.filled {
            background: #667eea;
        }

        .education-item {
            background: #f9fafb;
            padding: 1.5rem;
            border-radius: 8px;
            margin-bottom: 1.5rem;
            border-left: 4px solid #667eea;
        }

        .education-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 0.5rem;
        }

        .education-title h4 {
            margin: 0 0 0.25rem 0;
            color: #1f2937;
            font-size: 1.25rem;
            font-weight: 600;
        }

        .education-title h5 {
            margin: 0;
            color: #667eea;
            font-size: 1rem;
            font-weight: 500;
        }

        .education-dates {
            color: #6b7280;
            font-size: 0.875rem;
            font-weight: 500;
            white-space: nowrap;
        }

        .social-links {
            text-align: center;
            margin-top: 2rem;
            padding-top: 2rem;
            border-top: 1px solid #e5e7eb;
        }

        .social-links h4 {
            margin: 0 0 1rem 0;
            color: #1f2937;
            font-size: 1.125rem;
            font-weight: 600;
        }

        .social-grid {
            display: flex;
            justify-content: center;
            gap: 1rem;
            flex-wrap: wrap;
        }

        .social-link {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: #667eea;
            text-decoration: none;
            padding: 0.5rem 1rem;
            border: 1px solid #667eea;
            border-radius: 6px;
            font-size: 0.875rem;
            font-weight: 500;
            transition: all 0.2s ease;
        }

        .social-link:hover {
            background: #667eea;
            color: white;
        }

        .print-only {
            display: none;
        }

        @media print {
            .print-only {
                display: block;
            }
            body {
                background: white;
                padding: 0;
            }
            .portfolio-container {
                box-shadow: none;
                border-radius: 0;
            }
        }

        @media (max-width: 768px) {
            body {
                padding: 1rem;
            }
            .portfolio-container {
                padding: 1rem;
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
                gap: 0.5rem;
            }
            .projects-grid {
                grid-template-columns: 1fr;
            }
            .skills-grid {
                grid-template-columns: 1fr;
            }
        }
    `;
  }

  private getPortfolioHTML(portfolio: Portfolio): string {
    return `
    <div class="portfolio-container">
        <header class="portfolio-header">
            <div class="header-content">
                <div class="profile-section">
                    ${portfolio.personalInfo.profileImage ? 
                        `<img src="${portfolio.personalInfo.profileImage}" alt="Profile" class="profile-image">` :
                        `<div class="profile-placeholder">
                            <span>${portfolio.personalInfo.name?.charAt(0) || 'U'}</span>
                        </div>`
                    }
                    
                    <div class="profile-info">
                        <h1 class="name">${portfolio.personalInfo.name || 'Your Name'}</h1>
                        <h2 class="title">${portfolio.personalInfo.title || 'Your Professional Title'}</h2>
                        <p class="location">${portfolio.personalInfo.location || 'Your Location'}</p>
                    </div>
                </div>

                <div class="contact-section">
                    ${portfolio.personalInfo.email ? `
                        <div class="contact-item">
                            <span class="icon">✉️</span>
                            <a href="mailto:${portfolio.personalInfo.email}">${portfolio.personalInfo.email}</a>
                        </div>
                    ` : ''}
                    
                    ${portfolio.personalInfo.phone ? `
                        <div class="contact-item">
                            <span class="icon">📞</span>
                            <span>${portfolio.personalInfo.phone}</span>
                        </div>
                    ` : ''}
                    
                    ${portfolio.personalInfo.website ? `
                        <div class="contact-item">
                            <span class="icon">🌐</span>
                            <a href="${portfolio.personalInfo.website}" target="_blank">${portfolio.personalInfo.website}</a>
                        </div>
                    ` : ''}
                </div>
            </div>
        </header>

        ${portfolio.personalInfo.summary ? `
        <section class="summary-section">
            <h3>About Me</h3>
            <p>${portfolio.personalInfo.summary}</p>
        </section>
        ` : ''}

        ${portfolio.experiences.length > 0 ? `
        <section>
            <h3>Experience</h3>
            ${portfolio.experiences.map(exp => `
                <div class="experience-item">
                    <div class="experience-header">
                        <div class="experience-title">
                            <h4>${exp.position}</h4>
                            <h5>${exp.company}</h5>
                        </div>
                        <div class="experience-dates">
                            ${exp.startDate} - ${exp.current ? 'Present' : exp.endDate || 'Present'}
                        </div>
                    </div>
                    <p class="experience-description">${exp.description}</p>
                    ${exp.achievements.length > 0 ? `
                        <ul class="achievements">
                            ${exp.achievements.map(achievement => `<li>${achievement}</li>`).join('')}
                        </ul>
                    ` : ''}
                    ${exp.technologies.length > 0 ? `
                        <div class="technologies">
                            ${exp.technologies.map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        </section>
        ` : ''}

        ${portfolio.projects.length > 0 ? `
        <section>
            <h3>Projects</h3>
            <div class="projects-grid">
                ${portfolio.projects.map(project => `
                    <div class="project-card ${project.featured ? 'featured' : ''}">
                        ${project.imageUrl ? `<img src="${project.imageUrl}" alt="${project.name}" class="project-image">` : ''}
                        <div class="project-content">
                            <h4>${project.name}</h4>
                            <p class="project-description">${project.description}</p>
                            <div class="project-technologies">
                                ${project.technologies.map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                            </div>
                            ${(project.liveUrl || project.githubUrl) ? `
                                <div class="project-links">
                                    ${project.liveUrl ? `<a href="${project.liveUrl}" target="_blank" class="project-link">🌐 Live Demo</a>` : ''}
                                    ${project.githubUrl ? `<a href="${project.githubUrl}" target="_blank" class="project-link">📱 Source Code</a>` : ''}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>
        ` : ''}

        ${portfolio.skills.length > 0 ? `
        <section>
            <h3>Skills</h3>
            <div class="skills-grid">
                ${this.getSkillsByCategory(portfolio.skills)}
            </div>
        </section>
        ` : ''}

        ${portfolio.education.length > 0 ? `
        <section>
            <h3>Education</h3>
            ${portfolio.education.map(edu => `
                <div class="education-item">
                    <div class="education-header">
                        <div class="education-title">
                            <h4>${edu.degree} in ${edu.field}</h4>
                            <h5>${edu.institution}</h5>
                        </div>
                        <div class="education-dates">
                            ${edu.startDate} - ${edu.endDate || 'Present'}
                        </div>
                    </div>
                    ${edu.gpa ? `<p><strong>GPA:</strong> ${edu.gpa}</p>` : ''}
                    ${edu.honors && edu.honors.length > 0 ? `
                        <p><strong>Honors:</strong> ${edu.honors.join(', ')}</p>
                    ` : ''}
                </div>
            `).join('')}
        </section>
        ` : ''}

        <div class="social-links">
            <h4>Connect With Me</h4>
            <div class="social-grid">
                ${portfolio.personalInfo.linkedin ? `<a href="${portfolio.personalInfo.linkedin}" target="_blank" class="social-link">💼 LinkedIn</a>` : ''}
                ${portfolio.personalInfo.github ? `<a href="${portfolio.personalInfo.github}" target="_blank" class="social-link">🐱 GitHub</a>` : ''}
                ${portfolio.personalInfo.socialLinks?.twitter ? `<a href="${portfolio.personalInfo.socialLinks.twitter}" target="_blank" class="social-link">🐦 Twitter</a>` : ''}
                ${portfolio.personalInfo.socialLinks?.instagram ? `<a href="${portfolio.personalInfo.socialLinks.instagram}" target="_blank" class="social-link">📷 Instagram</a>` : ''}
                ${portfolio.personalInfo.socialLinks?.behance ? `<a href="${portfolio.personalInfo.socialLinks.behance}" target="_blank" class="social-link">🎨 Behance</a>` : ''}
                ${portfolio.personalInfo.socialLinks?.dribbble ? `<a href="${portfolio.personalInfo.socialLinks.dribbble}" target="_blank" class="social-link">🏀 Dribbble</a>` : ''}
            </div>
        </div>

        <div class="print-only">
            <p style="text-align: center; margin-top: 2rem; font-size: 0.9rem; color: #666;">
                Generated with Portfolio Generator - ${new Date().toLocaleDateString()}
            </p>
        </div>
    </div>
    `;
  }

  private getSkillsByCategory(skills: Skill[]): string {
    const skillsByCategory = skills.reduce((acc, skill) => {
      if (!acc[skill.category]) acc[skill.category] = [];
      acc[skill.category].push(skill);
      return acc;
    }, {} as Record<string, Skill[]>);

    return Object.entries(skillsByCategory).map(([category, categorySkills]) => `
        <div class="skill-category">
            <h4>${category}</h4>
            ${categorySkills.map(skill => `
                <div class="skill-item">
                    <span class="skill-name">${skill.name}</span>
                    <div class="skill-level">
                        ${Array.from({length: 5}, (_, i) => 
                            `<div class="skill-dot ${i < skill.level ? 'filled' : ''}"></div>`
                        ).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `).join('');
  }

  private generateMarkdownPortfolio(portfolio: Portfolio): string {
    const info = portfolio.personalInfo;
    
    let markdown = `# ${info.name}
## ${info.title}

📧 ${info.email} | 📱 ${info.phone || 'N/A'} | 📍 ${info.location || 'N/A'}
${info.website ? `🌐 [${info.website}](${info.website})` : ''}

---

## About Me

${info.summary}

`;

    // Experience Section
    if (portfolio.experiences.length > 0) {
      markdown += `## 💼 Experience

`;
      portfolio.experiences.forEach(exp => {
        markdown += `### ${exp.position} @ ${exp.company}
*${exp.startDate} - ${exp.current ? 'Present' : exp.endDate}*

${exp.description}

`;
        if (exp.achievements.length > 0) {
          markdown += `**Key Achievements:**
`;
          exp.achievements.forEach(achievement => {
            markdown += `- ${achievement}
`;
          });
          markdown += '\n';
        }

        if (exp.technologies.length > 0) {
          markdown += `**Technologies:** ${exp.technologies.join(', ')}

`;
        }
      });
    }

    // Projects Section
    if (portfolio.projects.length > 0) {
      markdown += `## 🚀 Projects

`;
      portfolio.projects.forEach(project => {
        markdown += `### ${project.name}

${project.description}

**Technologies:** ${project.technologies.join(', ')}
`;
        if (project.liveUrl) {
          markdown += `**Live Demo:** [${project.liveUrl}](${project.liveUrl})
`;
        }
        if (project.githubUrl) {
          markdown += `**Source Code:** [${project.githubUrl}](${project.githubUrl})
`;
        }
        markdown += '\n';
      });
    }

    // Skills Section
    if (portfolio.skills.length > 0) {
      markdown += `## 🛠️ Skills

`;
      const skillsByCategory = portfolio.skills.reduce((acc, skill) => {
        if (!acc[skill.category]) acc[skill.category] = [];
        acc[skill.category].push(skill.name);
        return acc;
      }, {} as Record<string, string[]>);

      Object.entries(skillsByCategory).forEach(([category, skills]) => {
        markdown += `**${category}:** ${skills.join(', ')}
`;
      });
      markdown += '\n';
    }

    // Education Section
    if (portfolio.education.length > 0) {
      markdown += `## 🎓 Education

`;
      portfolio.education.forEach(edu => {
        markdown += `### ${edu.degree} in ${edu.field}
**${edu.institution}** | ${edu.startDate} - ${edu.endDate || 'Present'}
${edu.gpa ? `GPA: ${edu.gpa}` : ''}

`;
      });
    }

    // Social Links
    markdown += `## 🔗 Connect With Me

`;
    if (info.linkedin) markdown += `[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](${info.linkedin})
`;
    if (info.github) markdown += `[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](${info.github})
`;
    if (info.socialLinks?.twitter) markdown += `[![Twitter](https://img.shields.io/badge/Twitter-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white)](${info.socialLinks.twitter})
`;

    markdown += `

---
*Generated with Portfolio Generator*`;

    return markdown;
  }
}
