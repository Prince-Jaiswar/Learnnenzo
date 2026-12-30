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

## Application Screenshots

### 1. Landing Page
![Learnnenzo Landing Page](docs/screenshots/landing-page.png)

### 2. Authentication

**Login**
![Login Page](docs/screenshots/login.png)

**Sign Up**
![Sign Up Page](docs/screenshots/sign-up.png)

### 3. Student Dashboard
![Student Dashboard](docs/screenshots/dashboard.png)

### 4. Study Material Library
![Study Material Library](docs/screenshots/library.png)

### 5. AI Quiz Generator
![AI Quiz Generator](docs/screenshots/ai-quiz.png)

### 6. Quiz Results
![Quiz Results](docs/screenshots/quiz-results.png)

### 7. Study Planner
![Study Planner](docs/screenshots/study-planner.png)
![Study Planner Calendar](docs/screenshots/study-planner1.png)
![Study Planner Tasks](docs/screenshots/study-planner2.png)

### 8. Learning Progress
![Learning Progress](docs/screenshots/progress.png)

### 9. Student Profile
![Student Profile](docs/screenshots/profile.png)

### 10. Application Settings
![Application Settings](docs/screenshots/settings.png)

### 11. Theme Options

**Light Theme**
![Light Theme](docs/screenshots/light-theme.png)

**Dark Theme**
![Dark Theme](docs/screenshots/dark-theme.png)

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



## Application Workflow

The Learnnenzo application follows a simple workflow:

1. **User Authentication:** Students register or log in to access their accounts.
2. **Dashboard Access:** After authentication, students are directed to their personalized dashboard.
3. **Study Material Upload:** Students upload their PDF study materials to the My Library section.
4. **Quiz Creation:** Students select an uploaded PDF to generate an AI-powered quiz.
5. **AI Processing:** The application extracts text from the selected PDF and uses Google Gemini AI to generate multiple-choice questions based on the study content.
6. **Quiz Attempt:** Students answer the generated questions and review their quiz scores.
7. **Study Planning:** Students create and manage their study sessions using the Study Planner.
8. **Progress Monitoring:** Students review their quiz performance and study activity through the Progress Tracking section.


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
