# Learnnenzo – AI-Powered Personalized Learning Platform

An AI-powered personalized learning platform designed to help college students organize their study materials, practice through AI-generated quizzes, plan their study schedules, and monitor their learning progress.

## About the Project

Learnnenzo is a full-stack web application developed as part of the **Lenovo LEAP Internship Programme – Full Stack Development**.

The platform aims to make students' learning activities more organized and convenient by bringing study material management, AI-powered quiz generation, study planning, and progress tracking together in one application.

It integrates Google Gemini AI to generate multiple-choice questions from uploaded PDF study materials, allowing students to practice using their own learning resources.

## Problem Statement

College students often face difficulties in managing digital study materials, maintaining consistent study schedules, and finding convenient ways to practice and monitor their learning progress.

Learnnenzo aims to address these challenges through a centralized platform that combines study material organization, AI-assisted practice, and study planning.

## Project Objectives

- Provide a centralized platform for managing PDF study materials.
- Generate personalized practice quizzes using AI.
- Help students organize their study schedules.
- Track quiz performance and study activity.
- Provide a simple and user-friendly learning experience.

## Key Features

### 1. User Authentication
- Student registration and login.
- Secure authentication using Supabase.
- User-specific application access.

### 2. My Library
- Upload PDF study materials.
- View and download uploaded PDFs.
- Delete unwanted study materials.
- Store study materials using Supabase Storage.

### 3. AI Quiz Generator
- Select study materials from the Library.
- Extract text from uploaded PDF files.
- Generate multiple-choice questions using Google Gemini AI.
- Choose the number of quiz questions.
- Attempt quizzes and calculate scores.
- Save quiz attempt results.

### 4. Study Planner
- Create and manage study tasks.
- Set subjects, dates, times, and durations.
- Edit, delete, and complete study tasks.
- View study schedules using a calendar.
- Track study streaks and daily progress.

### 5. Progress Tracking
- Monitor quiz performance.
- Track study activity.
- Review learning progress.

### 6. Profile and Settings
- Manage student profile information.
- Upload a profile avatar.
- Change account password.
- Customize the application appearance with Chocolate, Light, and Dark themes.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web application framework |
| React | User interface development |
| TypeScript | Type-safe application development |
| Tailwind CSS | Styling and responsive design |
| Supabase | Backend services and database |
| PostgreSQL | Database management |
| Supabase Authentication | User authentication |
| Supabase Storage | PDF and profile image storage |
| Google Gemini API | AI-powered quiz generation |
| pdf-parse | PDF text extraction |
| PDF.js | PDF processing support |
| Lucide React | Application icons |

## Application Screenshots

Add genuine screenshots of your application below.

### Landing Page
[Insert landing page screenshot here]

### Student Dashboard
[Insert dashboard screenshot here]

### My Library
[Insert library screenshot here]

### AI Quiz Generator
[Insert quiz generator screenshot here]

### Quiz Results
[Insert quiz results screenshot here]

### Study Planner
[Insert study planner screenshot here]

### Progress Tracking
[Insert progress tracking screenshot here]

### Profile and Settings
[Insert profile and settings screenshots here]

## Application Workflow

1. Students register or log in to their accounts.
2. They access their personalized dashboard.
3. Students upload PDF study materials to their Library.
4. They select a PDF to generate an AI-powered quiz.
5. Google Gemini processes the extracted study content and generates quiz questions.
6. Students attempt quizzes and review their scores.
7. Students organize their study sessions through the Study Planner.
8. They monitor their quiz performance and study activity through Progress Tracking.

## Installation and Setup

Follow these steps to run Learnnenzo locally.

### Prerequisites

- Node.js and npm
- Git
- A Supabase account
- A Google AI Studio API key for Gemini

### 1. Clone the Repository

```bash
git clone https://github.com/Prince-Jaiswar/Learnnenzo.git
```

### 2. Navigate to the Project Directory

```bash
cd Learnnenzo
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root directory.

Add the required Supabase and Google Gemini API credentials using the exact environment variable names referenced in the application source code.

Do not upload `.env.local` or expose API keys publicly.

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Open the Application

Visit:

```text
http://localhost:3000
```

## Future Scope

Potential future enhancements include:

- Public deployment and hosting.
- Support for additional languages.
- Enhanced AI-generated quizzes and learning assistance.
- More detailed learning analytics.
- Additional personalization features.
- Further improvements to mobile responsiveness and accessibility.

## Sustainable Development Goal

**SDG 4 – Quality Education**

Learnnenzo aligns with the United Nations Sustainable Development Goal 4 by supporting more organized, accessible, and personalized learning activities for college students through digital tools and AI-assisted learning.

## Project Information

| Detail | Information |
|---|---|
| Project Name | Learnnenzo |
| Project Type | Full Stack Web Application |
| Internship Programme | Lenovo LEAP |
| Internship Domain | Full Stack Development |
| Target Audience | College Students |
| Current Status | Running Locally |
| Language | English |

## Repository

GitHub: https://github.com/Prince-Jaiswar/Learnnenzo

## Author

**Prince Jaiswar**

Developed as part of the Lenovo LEAP Internship Programme – Full Stack Development.

---

*Learn smarter. Stay organized. Make every study session count.*
