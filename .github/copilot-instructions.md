<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Portfolio Generator Project

This is an Angular application for generating professional portfolios. The application allows users to:

- Create and edit personal information
- Add work experience with achievements and technologies
- Showcase projects with live demos and source code links
- Export portfolios as PDF or JSON
- Import portfolio data from JSON files

## Architecture

- **Frontend**: Angular 18+ with standalone components and signals
- **State Management**: Angular signals for reactive state management
- **Styling**: SCSS with modern CSS Grid and Flexbox layouts
- **Services**: Portfolio service for data management and export service for PDF generation
- **Models**: TypeScript interfaces for type safety

## Key Features

- Responsive design that works on desktop and mobile
- Real-time preview of portfolio changes
- Local storage persistence
- PDF export functionality using html2canvas and jsPDF
- Modern UI with gradient backgrounds and smooth animations
- Component-based architecture with reusable form components

## Development Guidelines

- Use Angular signals for state management
- Follow component composition patterns
- Implement responsive design with mobile-first approach
- Use semantic HTML for accessibility
- Follow Angular style guide conventions
- Implement proper error handling and user feedback
