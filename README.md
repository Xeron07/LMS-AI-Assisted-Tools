# LMS AI-Assisted Tools

> An intelligent Learning Management System that leverages AI to automate question generation, grading, solution creation, and personalized student feedback.

---

## Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Data Flows](#data-flows)
- [Features](#features)
- [API Reference](#api-reference)
- [Technical Stack](#technical-stack)
- [Database Schema](#database-schema)
- [Design Decisions](#design-decisions)
- [Setup & Deployment](#setup--deployment)
- [Security](#security)
- [Roadmap](#roadmap)

---

## Overview

The LMS AI-Assisted Tools platform is a **dual-portal system** designed to enhance educational workflows through AI automation. It serves two primary user groups:

| Role         | Responsibilities                                                 |
| ------------ | ---------------------------------------------------------------- |
| **Teachers** | Create content, grade assessments, provide personalized feedback |
| **Students** | View questions, submit answers, track progress, receive feedback |

### Core Capabilities

| Capability                 | Description                                               |
| -------------------------- | --------------------------------------------------------- |
| ✦ AI Question Generation   | Auto-generate MCQ & short-answer questions from any topic |
| ◈ Intelligent Auto-Grading | AI evaluates answers with confidence scores               |
| ⬡ Step-by-Step Solutions   | Detailed AI-generated explanations per question           |
| ◎ Personalized Feedback    | AI analyzes performance and creates remedial plans        |
| ⊞ Bulk Grading             | Teacher oversight with AI pre-scoring for efficiency      |
| ⊛ Role-Based Portals       | Separate, focused dashboards for each role                |

---

## System Architecture

### Three-Tier Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   FRONTEND  (Next.js 14)                 │
│                                                          │
│   Teacher Dashboard    Student Portal    Shared UI       │
│   ─ Question Bank      ─ Home / Stats    ─ SlideSheet    │
│   ─ Solutions          ─ Questions       ─ Drawers       │
│   ─ Feedback           ─ Submissions     ─ Modals        │
│   ─ Bulk Grading       ─ Results                         │
└──────────────────────────┬──────────────────────────────┘
                           │  HTTP / REST API
┌──────────────────────────▼──────────────────────────────┐
│                  BACKEND  (Express.js)                   │
│                                                          │
│   Modular Feature Architecture                           │
│   ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌─────────┐  │
│   │questions │ │submissions│ │solutions │ │feedback │  │
│   └──────────┘ └───────────┘ └──────────┘ └─────────┘  │
│   ┌──────────┐ ┌───────────┐ ┌──────────────────────┐  │
│   │ grading  │ │ students  │ │    ai.service.js      │  │
│   └──────────┘ └───────────┘ └──────────────────────┘  │
└──────────┬───────────────────────┬──────────────────────┘
           │                       │
┌──────────▼──────────┐  ┌────────▼──────────────────────┐
│  PostgreSQL 14+     │  │  AI Service  (OpenRouter)      │
│                     │  │                                 │
│  ─ JSONB storage    │  │  ─ Llama 3.1 8B Instruct       │
│  ─ ACID transactions│  │  ─ Fallback: OpenAI/Anthropic  │
│  ─ Connection pool  │  │  ─ Prompt engineering layer    │
└─────────────────────┘  └────────────────────────────────┘
```

### Project Structure

```
project/
├── frontend/
│   ├── app/
│   │   ├── page.jsx                  # Landing — role selection
│   │   ├── teacher/dashboard/
│   │   │   ├── questions/            # Question bank management
│   │   │   ├── solutions/            # AI solution generator
│   │   │   ├── feedback/             # Student feedback panel
│   │   │   └── grading/              # Bulk grading interface
│   │   └── student/dashboard/
│   │       ├── home/                 # Stats overview
│   │       ├── questions/            # 3-tab question list
│   │       ├── submissions/          # Submission history
│   │       └── results/              # Grades & feedback
│   ├── components/
│   │   ├── SlideOutSheet.jsx         # Reusable right-side drawer
│   │   ├── QuestionDrawer.jsx        # Student answer submission
│   │   ├── SolutionSheet.jsx         # Solution display
│   │   ├── SubmissionDetailSheet.jsx # Grading detail view
│   │   └── StudentSelectModal.jsx    # Student selector (demo)
│   └── lib/
│       ├── session.js                # Demo auth (localStorage)
│       └── fetch.js                  # HTTP client (Axios)
│
└── backend/
    ├── modules/
    │   ├── questions/
    │   │   ├── routes.js
    │   │   ├── questions.controller.js
    │   │   └── questions.service.js
    │   ├── submissions/
    │   ├── solutions/
    │   ├── feedback/
    │   ├── grading/
    │   ├── students/
    │   └── subjects/
    ├── services/
    │   └── ai.service.js             # Centralized AI provider layer
    ├── config/
    │   └── database.js               # PostgreSQL connection pool
    └── server.js                     # Express app entry point
```

---

## Data Flows

### Flow 1 — Question Generation

```
Teacher                     Backend                    AI (OpenRouter)         Database
  │                            │                             │                     │
  ├─ Select subject & topic    │                             │                     │
  ├─ Click "Generate"          │                             │                     │
  │                            │                             │                     │
  ├──── POST /api/ai/questions/generate ──────────────────► │                     │
  │                            │                             │                     │
  │                            ├──── Call Llama 3.1 ───────►│                     │
  │                            │◄─── JSON questions ─────────┤                     │
  │                            │                             │                     │
  │◄── Draft questions shown ──┤                             │                     │
  │                            │                             │                     │
  ├─ Review / Edit             │                             │                     │
  ├─ Click "Publish"           │                             │                     │
  │                            │                             │                     │
  │                            ├─────────────────────────────────── INSERT ───────►│
  │                            │                             │   status=published  │
  │◄── Live in student portal ─┼─────────────────────────────────────────────────-─┤
```

### Flow 2 — Submission & Grading

```
Student                     Backend                    AI (OpenRouter)         Teacher
  │                            │                             │                     │
  ├─ Select & answer question  │                             │                     │
  ├─ Click "Submit"            │                             │                     │
  │                            │                             │                     │
  ├──── POST /api/ai/submissions/check-answer ──────────────►│                     │
  │                            │                             │                     │
  │                            ├─ MCQ? → direct match        │                     │
  │                            ├─ Short answer? ─────────────►│                    │
  │                            │◄── score + confidence ───────┤                    │
  │                            │                             │                     │
  │                            ├─ confidence < 0.75 → flag   │                     │
  │                            │                             │                     │
  │◄── Score + feedback shown ─┤                             │                     │
  │                            │                             │                     │
  │                            │                             │  Bulk Grading View ─┤
  │                            │                             │  Review AI scores   │
  │                            │                             │  Override if needed │
  │                            │◄──────────────────────────────── PATCH bulk-save ─┤
  │◄── Final grade visible ────┤                             │                     │
```

---

## Features

### Task 1 — AI Question Bank Generation

**Goal:** Teachers generate questions from any topic in seconds instead of writing them manually.

**User Flow:**

1. Select subject and topic
2. Click **Generate Questions**
3. AI returns 5–10 MCQ or short-answer questions
4. Questions saved as `draft` for teacher review
5. Teacher edits, regenerates, or publishes
6. Published questions appear live in the student portal

**Technical Notes:**

- Model: Llama 3.1 8B via OpenRouter
- Structured prompts enforce valid JSON output
- Two-stage draft → publish workflow prevents bad AI output from reaching students

**Endpoint:**

```http
POST /api/ai/questions/generate
{ "subject_id": 1, "topic_id": 1 }

→ { "message": "5 questions generated", "subject": "Mathematics", "questions": [...] }
```

---

### Task 2 — AI-Powered Auto-Grading

**Goal:** Instant evaluation on submission with AI-powered feedback for subjective answers.

**User Flow:**

1. Student submits answer
2. MCQ → auto-graded immediately via direct comparison
3. Short answer → AI evaluates and returns:
   - Score (0–100)
   - Confidence score (0–1)
   - Detailed feedback text
4. Low-confidence answers (`< 0.75`) are flagged for teacher review
5. Student sees results; teacher reviews flagged items in bulk grading

**Technical Notes:**

- MCQ grading: compare against `correctAnswer` field
- Short answer: AI assesses accuracy, completeness, and understanding
- Confidence scoring lets the system self-triage what needs human oversight

**Endpoint:**

```http
POST /api/ai/submissions/check-answer
{ "question_id": 1, "student_id": 1, "answer": "..." }

→ { "score": 85.5, "ai_score": 85.5, "confidence": 0.92, "feedback": "..." }
```

---

### Task 3 — AI-Generated Solutions

**Goal:** Automated step-by-step solution generation to support student learning.

**User Flow:**

1. Teacher clicks **Generate Solution** on any question
2. AI produces a summary explanation + numbered steps
3. Solution saved as draft
4. Teacher reviews and publishes
5. Published solutions visible to students after they answer

**Technical Notes:**

- Each step contains: `step_number`, `title`, `explanation`
- Stored in `solutions` table as JSONB
- Linked via `question_id`; `published_at` timestamp controls visibility

**Endpoint:**

```http
POST /api/ai/solutions/generate
{ "question_id": 1 }

→ {
    "solution": {
      "explanation": "To solve this...",
      "steps": [{ "step_number": 1, "title": "Identify variables", "explanation": "..." }]
    }
  }
```

---

### Task 4 — Personalized Student Feedback

**Goal:** AI analyzes a student's full month of work and produces a targeted remedial plan.

**User Flow:**

1. Teacher selects a student and a period (month)
2. System aggregates all submissions, answers, and scores for that period
3. AI identifies patterns, weak areas, and strengths
4. Generates a summary + 3–5 remedial action items (area, suggestion, resources)
5. Teacher edits via slide-out panel before publishing
6. Published feedback appears on the student's dashboard

**Technical Notes:**

- Aggregation: submissions, grades, average AI scores
- Remedial plan stored as JSONB array
- Teacher editor supports add, remove, and inline editing of items

**Endpoint:**

```http
POST /api/feedback/1
{ "period": "2026-04" }

→ {
    "feedback": {
      "summary": "Student shows strong...",
      "remedial_plan": [{ "area": "Algebra", "suggestion": "...", "resources": "..." }]
    }
  }
```

---

### Task 5 — Student Portal

**Goal:** A focused self-service interface for students to engage with coursework and track progress.

**Pages:**

| Page            | Purpose                                                                    |
| --------------- | -------------------------------------------------------------------------- |
| **Home**        | Stats overview — total questions, pending, submitted, avg score            |
| **Questions**   | Three tabs: Pending (answer), Submitted (awaiting grade), Results (graded) |
| **Submissions** | Full history with filters: All / Pending / Graded                          |
| **Results**     | Grades table, teacher feedback, remedial action plan                       |

**Technical Notes:**

- Role-based routing via `/student/*` layout wrappers
- localStorage session: `lms_session → { role, studentId, studentName, loginTime }`
- Answers submitted via right-side slide-out drawer
- Optimistic UI updates for responsive feel

---

### Task 6 — Bulk Grading Interface

**Goal:** Teachers efficiently review and override AI scores across all pending submissions.

**User Flow:**

1. Teacher opens the Bulk Grading page
2. Paginated table shows: student, question, answer snippet, AI score, final score field
3. Click any row → slide-out sheet with full detail:
   - Complete question text
   - Student's full answer
   - MCQ: all options with correct/incorrect indicators
   - AI score, confidence, and detailed feedback
   - Editable final score (synced back to table)
4. Teacher adjusts scores inline
5. **Save All Scores** commits everything in a single DB transaction

**Technical Notes:**

- 20 submissions per page
- Score input uses `stopPropagation` to avoid triggering row click
- Selected row highlighted with left border indicator
- Bulk update via PostgreSQL transaction for atomicity

**Endpoints:**

```http
GET  /api/ai/grading/pending?page=1&limit=20
→ { "submissions": [...], "pagination": { "page": 1, "total": 45, "pages": 3 } }

PATCH /api/ai/grading/bulk-save
{ "scores": [{ "submission_id": 1, "score": 95 }, { "submission_id": 2, "score": 88 }] }
```

---

## API Reference

### Questions

| Method  | Endpoint                               | Description                                       |
| ------- | -------------------------------------- | ------------------------------------------------- |
| `POST`  | `/api/ai/questions/generate`           | Generate AI questions from subject + topic        |
| `GET`   | `/api/ai/questions`                    | List questions — filter by `status`, `subject_id` |
| `GET`   | `/api/ai/questions/:id`                | Get single question with solution                 |
| `PATCH` | `/api/ai/questions/:id`                | Update a draft question                           |
| `PATCH` | `/api/ai/questions/publish/:contentId` | Publish or reject a question                      |

### Submissions

| Method | Endpoint                           | Description                             |
| ------ | ---------------------------------- | --------------------------------------- |
| `POST` | `/api/ai/submissions/check-answer` | Submit answer and trigger AI evaluation |
| `GET`  | `/api/submissions/flagged`         | Get low-confidence flagged submissions  |

### Solutions

| Method  | Endpoint                               | Description                    |
| ------- | -------------------------------------- | ------------------------------ |
| `POST`  | `/api/ai/solutions/generate`           | Generate step-by-step solution |
| `GET`   | `/api/ai/solutions/:questionId`        | Get solution for a question    |
| `PATCH` | `/api/ai/solutions/publish/:contentId` | Publish or reject a solution   |

### Feedback

| Method  | Endpoint                    | Description                       |
| ------- | --------------------------- | --------------------------------- |
| `POST`  | `/api/feedback/:studentId`  | Generate AI feedback for a period |
| `GET`   | `/api/feedback/:studentId`  | Get existing feedback             |
| `PATCH` | `/api/feedback/:feedbackId` | Edit summary or remedial plan     |

### Grading

| Method  | Endpoint                    | Description                                   |
| ------- | --------------------------- | --------------------------------------------- |
| `GET`   | `/api/ai/grading/pending`   | Paginated pending submissions                 |
| `PATCH` | `/api/ai/grading/bulk-save` | Commit all score overrides in one transaction |

### Students

| Method | Endpoint                        | Description               |
| ------ | ------------------------------- | ------------------------- |
| `GET`  | `/api/students`                 | List all students         |
| `GET`  | `/api/students/:id`             | Get student details       |
| `GET`  | `/api/students/:id/submissions` | Get student's submissions |
| `GET`  | `/api/students/:id/grades`      | Get student's grades      |

---

## Technical Stack

### Frontend

| Technology   | Purpose                         | Version |
| ------------ | ------------------------------- | ------- |
| Next.js      | React framework with App Router | 14.x    |
| React        | UI library                      | 18.x    |
| Tailwind CSS | Utility-first styling           | 3.x     |
| Axios        | HTTP client                     | latest  |
| Lucide React | Icon library                    | latest  |

**Key patterns:** Server + Client Components, custom data-fetching hooks, reusable slide-out drawers, optimistic UI updates, localStorage demo auth.

### Backend

| Technology         | Purpose                           | Version |
| ------------------ | --------------------------------- | ------- |
| Node.js            | Runtime                           | 18.x+   |
| Express.js         | Web framework                     | 4.x     |
| PostgreSQL         | Primary database                  | 14.x+   |
| node-postgres (pg) | DB driver with connection pooling | latest  |
| Axios              | HTTP client for AI calls          | latest  |
| Dotenv             | Environment configuration         | latest  |

**Key patterns:** Feature-based modular MVC, service layer for business logic, connection pooling, transaction support, centralized AI service.

### AI Integration

| Component     | Provider   | Detail                                |
| ------------- | ---------- | ------------------------------------- |
| Primary model | OpenRouter | Llama 3.1 8B Instruct (free tier)     |
| Fallback A    | OpenAI     | Configurable via env                  |
| Fallback B    | Anthropic  | Configurable via env                  |
| Client        | Axios HTTP | Direct API calls from `ai.service.js` |

---

## Database Schema

### `questions`

Stores AI-generated questions with flexible JSONB content.

| Column       | Type      | Notes                                    |
| ------------ | --------- | ---------------------------------------- |
| `id`         | serial PK | —                                        |
| `content`    | JSONB     | `{ question, options[], correctAnswer }` |
| `type`       | enum      | `mcq` \| `short_answer`                  |
| `status`     | enum      | `draft` \| `published` \| `rejected`     |
| `subject_id` | FK        | —                                        |
| `topic_id`   | FK        | —                                        |

### `submissions`

Student answers with AI and final scores.

| Column        | Type      | Notes                        |
| ------------- | --------- | ---------------------------- |
| `id`          | serial PK | —                            |
| `student_id`  | FK        | —                            |
| `question_id` | FK        | —                            |
| `answer`      | text      | Student's raw answer         |
| `ai_score`    | numeric   | Score assigned by AI (0–100) |
| `score`       | numeric   | Final teacher-approved score |
| `flagged`     | boolean   | True when confidence < 0.75  |

### `solutions`

AI-generated step-by-step explanations.

| Column         | Type      | Notes                                   |
| -------------- | --------- | --------------------------------------- |
| `id`           | serial PK | —                                       |
| `question_id`  | FK        | —                                       |
| `explanation`  | text      | Summary explanation                     |
| `steps_json`   | JSONB     | `[{ step_number, title, explanation }]` |
| `published_at` | timestamp | NULL = draft; set = published           |

### `student_feedback`

Monthly performance summaries and remedial plans.

| Column          | Type      | Notes                               |
| --------------- | --------- | ----------------------------------- |
| `id`            | serial PK | —                                   |
| `student_id`    | FK        | —                                   |
| `period`        | varchar   | Format: `YYYY-MM`                   |
| `summary`       | text      | AI-generated performance summary    |
| `remedial_plan` | JSONB     | `[{ area, suggestion, resources }]` |

### `ai_evaluations`

Detailed AI grading metadata per submission.

| Column          | Type      | Notes                           |
| --------------- | --------- | ------------------------------- |
| `id`            | serial PK | —                               |
| `submission_id` | FK        | —                               |
| `confidence`    | float     | AI certainty score (0–1)        |
| `feedback`      | text      | Detailed evaluation explanation |

---

## Design Decisions

### Modular Feature Architecture

**Decision:** Feature-based modules over a flat layered structure.

Before: monolithic `routes/ai.js`, `routes/answers.js`  
After: `modules/questions/`, `modules/submissions/`, etc.

Each module is fully self-contained (routes + controller + service). This reduces merge conflicts in team environments, makes the codebase navigable, and means adding a new feature never requires touching existing modules.

---

### Draft → Publish Workflow

**Decision:** Two-stage content approval for all AI-generated content.

AI output is never directly visible to students. Every question and solution goes through a `draft` state where teachers can review, edit, or reject it before publishing. This creates an audit trail, maintains educational quality, and prevents bad AI output from reaching learners.

---

### PostgreSQL over MongoDB

**Decision:** PostgreSQL with JSONB over a document database.

Three reasons made this clear: JSONB handles flexible content (options arrays, step arrays) without sacrificing relational integrity; ACID transactions are essential for the bulk grading bulk-save operation; and complex JOINs + aggregations are needed for student performance analytics — all painful in a document store.

---

### Next.js 14 App Router

**Decision:** App Router over Pages Router or plain React.

Server Components reduce client-side JS bundle size and improve initial load. File-based routing creates a clean 1:1 mapping between URLs and the codebase. Built-in image optimization, font loading, and code splitting come for free. Suspense-based patterns are available for future async UI improvements.

---

### Role-Based Dual Portal

**Decision:** Separate `/teacher/*` and `/student/*` route trees over a single toggled app.

Each role sees only what's relevant to their workflow. Route-level authorization is enforced at the layout wrapper level, not scattered through component logic. New role-specific features can be built independently without risk of cross-role coupling.

---

### localStorage Authentication (Demo Mode)

**Decision:** Simplified demo auth for this build; designed for clean replacement.

Session stored as `lms_session → { role, studentId, studentName, loginTime }`. The architecture cleanly separates auth from business logic, so replacing localStorage with JWT + refresh tokens is a contained change. For production: implement JWT, rotate refresh tokens, and add server-side session validation.

---

## Setup & Deployment

### Prerequisites

- Node.js 18.x or higher
- PostgreSQL 14.x or higher
- OpenRouter API key (free tier available at openrouter.ai)

### Installation

**1. Clone & install backend**

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
```

**2. Initialize database**

```bash
createdb lms_ai
psql -d lms_ai -f schema.sql
psql -d lms_ai -f seed.sql    # optional demo data
```

**3. Configure backend environment**

```env
PORT=4000
DATABASE_URL=postgresql://user:password@localhost:5432/lms_ai

AI_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL=meta-llama/llama-3.1-8b-instruct:free
AI_PROVIDER_KEY=your_openrouter_key
AI_CONFIDENCE_THRESHOLD=0.75

FRONTEND_URL=http://localhost:3000
```

**4. Install & configure frontend**

```bash
cd frontend
npm install
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:4000
```

**5. Start development servers**

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

**Access points:**

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Health check: http://localhost:4000/health

### Production Build

```bash
# Backend
cd backend && npm run build && npm start

# Frontend
cd frontend && npm run build && npm start
```

---

## Security

### Current State (Demo Mode)

- No authentication — removed for development focus
- CORS open for localhost only
- All API endpoints are public

### Production Recommendations

| Concern              | Recommendation                                                |
| -------------------- | ------------------------------------------------------------- |
| **Authentication**   | JWT with refresh token rotation                               |
| **Authorization**    | Route-level RBAC enforced at middleware                       |
| **Input Validation** | Sanitize all user inputs server-side                          |
| **SQL Injection**    | Parameterized queries — already implemented ✓                 |
| **Rate Limiting**    | Throttle AI endpoints to prevent abuse                        |
| **Transport**        | HTTPS everywhere via reverse proxy TLS                        |
| **Secrets**          | Never commit `.env`; use a secrets manager                    |
| **AI Output**        | Validate and sanitize all AI-generated content before storage |

---
