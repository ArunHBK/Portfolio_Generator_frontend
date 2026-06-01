# Portfolio Generator

A modern, responsive Angular application for creating professional portfolios with ease. Built with Angular 18+ and featuring a clean, intuitive interface.

## ✨ Features

- **📝 Personal Information Management**: Add your contact details, professional summary, and social links
- **💼 Experience Tracking**: Document your work experience with achievements and technologies used
- **🚀 Project Showcase**: Highlight your best projects with links to live demos and source code
- **🎨 Real-time Preview**: See your portfolio update instantly as you make changes
- **📄 PDF Export**: Generate professional PDF versions of your portfolio
- **💾 Data Management**: Import/export your portfolio data in JSON format
- **📱 Responsive Design**: Looks great on desktop, tablet, and mobile devices
- **🔄 Auto-save**: Your work is automatically saved to local storage

## 🚀 Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager
- Angular CLI

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd portfolio-generator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
ng serve
```

4. Open your browser and navigate to `http://localhost:4200/`

## 💡 How to Use

1. **Start with Personal Info**: Click on "Personal Info" in the sidebar to add your basic information
2. **Add Experience**: Use the "Experience" tab to document your work history
3. **Showcase Projects**: Add your best projects in the "Projects" section
4. **Preview Your Portfolio**: Toggle to "Preview Mode" to see how your portfolio looks
5. **Export Your Work**: Use the export buttons to download your portfolio as PDF or save data as JSON

## 🛠️ Built With

- **Angular 18+**: Modern web framework with standalone components
- **TypeScript**: Type-safe development
- **SCSS**: Enhanced CSS with variables and mixins
- **Angular Signals**: Reactive state management
- **html2canvas**: HTML to image conversion
- **jsPDF**: PDF generation
- **Inter Font**: Clean, professional typography

## 📁 Project Structure

```
src/
├── app/
│   ├── components/          # Reusable UI components
│   │   ├── portfolio-editor/    # Main editor interface
│   │   ├── portfolio-preview/   # Portfolio preview display
│   │   ├── personal-info-form/  # Personal information form
│   │   ├── experience-form/     # Work experience form
│   │   └── projects-form/       # Projects management form
│   ├── models/              # TypeScript interfaces
│   ├── services/            # Business logic services
│   └── ...
├── styles.scss              # Global styles
└── ...
```

## 🚀 Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
