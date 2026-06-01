export interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  github?: string;
  website?: string;
  summary: string;
  profileImage?: string;
  // Social media integration
  socialLinks?: SocialLinks;
}

export interface SocialLinks {
  twitter?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  tiktok?: string;
  behance?: string;
  dribbble?: string;
  medium?: string;
  devTo?: string;
  stackoverflow?: string;
  linkedin?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements: string[];
  technologies: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string;
  gpa?: string;
  honors?: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  imageUrl?: string;
  featured: boolean;
}

export interface Skill {
  name: string;
  level: number; // 1-5
  category: 'Technical' | 'Soft' | 'Language' | 'Tool';
}

export interface Portfolio {
  personalInfo: PersonalInfo;
  experiences: Experience[];
  education: Education[];
  projects: Project[];
  skills: Skill[];
  theme: PortfolioTheme;
}

export interface PortfolioTheme {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
}

export interface PortfolioTemplate {
  id: string;
  name: string;
  description: string;
  category: 'Developer' | 'Designer' | 'Manager' | 'Marketing' | 'General';
  preview: string;
  sections: string[];
  theme: PortfolioTheme;
  sampleData: Partial<Portfolio>;
}

export interface ShareableLink {
  id: string;
  portfolioData: Portfolio;
  createdAt: Date;
  expiresAt?: Date;
  accessCount: number;
  isPublic: boolean;
}

export const DEFAULT_THEMES: PortfolioTheme[] = [
  {
    name: 'Professional Blue',
    primaryColor: '#2563eb',
    secondaryColor: '#1d4ed8',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    fontFamily: 'Inter, sans-serif'
  },
  {
    name: 'Modern Dark',
    primaryColor: '#10b981',
    secondaryColor: '#059669',
    backgroundColor: '#111827',
    textColor: '#f9fafb',
    fontFamily: 'Roboto, sans-serif'
  },
  {
    name: 'Creative Purple',
    primaryColor: '#8b5cf6',
    secondaryColor: '#7c3aed',
    backgroundColor: '#fafafa',
    textColor: '#374151',
    fontFamily: 'Poppins, sans-serif'
  }
];
