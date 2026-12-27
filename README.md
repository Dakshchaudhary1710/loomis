# Loomis
**Learn smarter. Practice better. Build your future.**

Loomis is a student-focused AI learning platform designed to help Computer Science students organize their learning, improve problem-solving skills, practice Data Structures and Algorithms, and track their academic and career progress.

It brings study planning, coding practice, AI-assisted learning, and resume analysis together in one workspace.

**Live Demo:** https://loomis-bob-the-builder4.vercel.app/

---

## Features

### 1. Dashboard
- Centralized learning overview.
- Weekly learning activity visualization.
- Skill mastery tracking.
- Daily learning focus and progress overview.
- Personalized learning insights.

### 2. Study Plan
- Personalized study planning interface.
- Learning goals and task management.
- Study progress tracking.
- Organized learning schedules.

### 3. Practice
- Pattern-oriented DSA question bank.
- Questions organized by topics and difficulty.
- Question filtering and browsing.
- Bookmarking and practice organization.
- Coding practice interface.

### 4. Loomis AI
- AI-assisted learning interface.
- Contextual learning assistance.
- Concept explanations and study guidance.
- Learning recommendations.

### 5. Resume
- Resume analysis interface.
- Job description analysis.
- Skill-gap identification workflow.
- Resume-to-learning roadmap concept.

### 6. Settings
- Profile management.
- Appearance preferences.
- Light and Dark themes.
- Workspace preferences.

---

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, JavaScript (ES6+) |
| Build Tool | Vite |
| Routing | React Router |
| Styling | CSS3 |
| Icons | React Icons |
| Data Visualization | Custom CSS and SVG |
| Deployment | Vercel |
| Version Control | Git, GitHub |

---

## Performance Optimization

Loomis uses route-based code splitting to load workspace pages on demand.

Recent performance improvements include:

- Implemented React `lazy()` and `Suspense` for workspace routes.
- Replaced Recharts with a lightweight custom CSS/SVG chart.
- Removed the unused Recharts dependency and its associated packages.
- Reduced unnecessary JavaScript delivered with the Dashboard route.

**Dashboard bundle optimization:**

| Metric | Before | After |
|---|---:|---:|
| Overview page JavaScript | 369.00 kB | 15.57 kB |
| Reduction | — | 95.8% |

*Production build measurements using Vite.*

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate to the frontend directory:

```bash
cd project-01/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### Production Build

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

## Project Structure

```text
project-01/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## Current Development Status

Loomis is under active development.

The current version focuses on the frontend experience, workspace architecture, and interactive learning workflows. Some AI-powered and analytical capabilities currently use prototype or simulated interactions.

Future development is focused on:

- Backend architecture and API integration.
- Authentication and user-specific data persistence.
- LLM-powered tutoring and learning recommendations.
- Adaptive study planning.
- Intelligent DSA performance analysis.
- Resume and job-description processing.
- Personalized career readiness tracking.

---

## Vision

The long-term vision of Loomis is to create an intelligent learning environment that helps Computer Science students move from learning concepts to mastering skills through a continuous cycle:

**Learn → Practice → Assess → Improve**

Rather than being just another study planner or chatbot, Loomis aims to connect a student's learning activity, problem-solving performance, and career goals into one adaptive platform.

---

**Built with React and Vite.**
