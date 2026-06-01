import { Injectable } from '@angular/core';
import { PortfolioTemplate, Portfolio, DEFAULT_THEMES } from '../models/portfolio.model';

@Injectable({
  providedIn: 'root'
})
export class TemplateService {

  getTemplates(): PortfolioTemplate[] {
    return [
      {
        id: 'software-developer',
        name: 'Software Developer',
        description: 'Perfect for developers showcasing technical projects and programming skills',
        category: 'Developer',
        preview: '/assets/templates/developer-preview.jpg',
        sections: ['personal', 'skills', 'projects', 'experience', 'education'],
        theme: DEFAULT_THEMES[0],
        sampleData: {
          personalInfo: {
            name: 'Alex Johnson',
            title: 'Full Stack Developer',
            email: 'alex.johnson@example.com',
            phone: '+1 (555) 123-4567',
            location: 'San Francisco, CA',
            linkedin: 'https://linkedin.com/in/alexjohnson',
            github: 'https://github.com/alexjohnson',
            website: 'https://alexjohnson.dev',
            summary: 'Passionate full-stack developer with 5+ years of experience building scalable web applications using modern technologies like React, Node.js, and cloud platforms.',
            socialLinks: {
              twitter: 'https://twitter.com/alexjohnsondev',
              stackoverflow: 'https://stackoverflow.com/users/alexjohnson'
            }
          },
          skills: [
            { name: 'JavaScript', level: 5, category: 'Technical' },
            { name: 'React', level: 5, category: 'Technical' },
            { name: 'Node.js', level: 4, category: 'Technical' },
            { name: 'Python', level: 4, category: 'Technical' },
            { name: 'AWS', level: 3, category: 'Tool' },
            { name: 'Problem Solving', level: 5, category: 'Soft' }
          ],
          projects: [
            {
              id: '1',
              name: 'E-commerce Platform',
              description: 'Full-stack e-commerce solution with React frontend and Node.js backend',
              technologies: ['React', 'Node.js', 'MongoDB', 'Stripe API'],
              liveUrl: 'https://myecommerce.demo.com',
              githubUrl: 'https://github.com/alexjohnson/ecommerce',
              featured: true
            }
          ]
        }
      },
      {
        id: 'ui-ux-designer',
        name: 'UI/UX Designer',
        description: 'Showcase your design portfolio with beautiful project galleries and case studies',
        category: 'Designer',
        preview: '/assets/templates/designer-preview.jpg',
        sections: ['personal', 'projects', 'skills', 'experience'],
        theme: DEFAULT_THEMES[2],
        sampleData: {
          personalInfo: {
            name: 'Sarah Chen',
            title: 'UI/UX Designer',
            email: 'sarah.chen@example.com',
            phone: '+1 (555) 987-6543',
            location: 'New York, NY',
            website: 'https://sarahchen.design',
            summary: 'Creative UI/UX designer with a passion for creating intuitive and beautiful digital experiences. Specialized in user research, prototyping, and design systems.',
            socialLinks: {
              behance: 'https://behance.net/sarahchen',
              dribbble: 'https://dribbble.com/sarahchen',
              instagram: 'https://instagram.com/sarahchen.design'
            }
          },
          skills: [
            { name: 'Figma', level: 5, category: 'Tool' },
            { name: 'Adobe Creative Suite', level: 5, category: 'Tool' },
            { name: 'User Research', level: 4, category: 'Technical' },
            { name: 'Prototyping', level: 5, category: 'Technical' },
            { name: 'Design Systems', level: 4, category: 'Technical' }
          ]
        }
      },
      {
        id: 'project-manager',
        name: 'Project Manager',
        description: 'Highlight your leadership skills and successful project deliveries',
        category: 'Manager',
        preview: '/assets/templates/manager-preview.jpg',
        sections: ['personal', 'experience', 'skills', 'projects', 'education'],
        theme: DEFAULT_THEMES[1],
        sampleData: {
          personalInfo: {
            name: 'Michael Rodriguez',
            title: 'Senior Project Manager',
            email: 'michael.rodriguez@example.com',
            phone: '+1 (555) 456-7890',
            location: 'Austin, TX',
            linkedin: 'https://linkedin.com/in/michaelrodriguez',
            summary: 'Results-driven project manager with 8+ years of experience leading cross-functional teams and delivering complex projects on time and within budget.',
            socialLinks: {
              linkedin: 'https://linkedin.com/in/michaelrodriguez',
              medium: 'https://medium.com/@michaelrodriguez'
            }
          },
          skills: [
            { name: 'Agile/Scrum', level: 5, category: 'Technical' },
            { name: 'Leadership', level: 5, category: 'Soft' },
            { name: 'Risk Management', level: 4, category: 'Technical' },
            { name: 'Stakeholder Management', level: 5, category: 'Soft' },
            { name: 'Jira', level: 4, category: 'Tool' }
          ]
        }
      },
      {
        id: 'digital-marketer',
        name: 'Digital Marketer',
        description: 'Showcase your marketing campaigns and growth achievements',
        category: 'Marketing',
        preview: '/assets/templates/marketer-preview.jpg',
        sections: ['personal', 'experience', 'projects', 'skills'],
        theme: {
          name: 'Marketing Orange',
          primaryColor: '#ea580c',
          secondaryColor: '#dc2626',
          backgroundColor: '#ffffff',
          textColor: '#1f2937',
          fontFamily: 'Poppins, sans-serif'
        },
        sampleData: {
          personalInfo: {
            name: 'Emma Thompson',
            title: 'Digital Marketing Specialist',
            email: 'emma.thompson@example.com',
            phone: '+1 (555) 321-9876',
            location: 'Los Angeles, CA',
            website: 'https://emmathompsonmarketing.com',
            summary: 'Creative digital marketer with expertise in SEO, social media marketing, and conversion optimization. Proven track record of increasing brand awareness and driving revenue growth.',
            socialLinks: {
              linkedin: 'https://linkedin.com/in/emmathompson',
              twitter: 'https://twitter.com/emmathompsonmkt',
              instagram: 'https://instagram.com/emmathompsonmkt'
            }
          },
          skills: [
            { name: 'SEO/SEM', level: 5, category: 'Technical' },
            { name: 'Google Analytics', level: 4, category: 'Tool' },
            { name: 'Social Media Marketing', level: 5, category: 'Technical' },
            { name: 'Content Creation', level: 4, category: 'Technical' },
            { name: 'A/B Testing', level: 4, category: 'Technical' }
          ]
        }
      },
      {
        id: 'general-professional',
        name: 'General Professional',
        description: 'A versatile template suitable for any profession or industry',
        category: 'General',
        preview: '/assets/templates/general-preview.jpg',
        sections: ['personal', 'experience', 'education', 'skills', 'projects'],
        theme: DEFAULT_THEMES[0],
        sampleData: {
          personalInfo: {
            name: 'Your Name',
            title: 'Your Professional Title',
            email: 'your.email@example.com',
            phone: 'Your Phone Number',
            location: 'Your Location',
            summary: 'Write a compelling professional summary that highlights your key achievements, skills, and career objectives. This should be 2-3 sentences that capture your professional essence.'
          },
          skills: [
            { name: 'Communication', level: 4, category: 'Soft' },
            { name: 'Problem Solving', level: 4, category: 'Soft' },
            { name: 'Leadership', level: 3, category: 'Soft' }
          ]
        }
      }
    ];
  }

  getTemplateById(id: string): PortfolioTemplate | undefined {
    return this.getTemplates().find(template => template.id === id);
  }

  getTemplatesByCategory(category: string): PortfolioTemplate[] {
    return this.getTemplates().filter(template => template.category === category);
  }

  applyTemplate(templateId: string): Partial<Portfolio> | null {
    const template = this.getTemplateById(templateId);
    if (!template) return null;

    return {
      ...template.sampleData,
      theme: template.theme
    };
  }
}
