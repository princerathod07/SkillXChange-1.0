# SkillXchange
### LIVE DEMO : https://skill-x-change-1-0.vercel.app/login

A clean, small-scale **MERN stack** peer-to-peer student skill exchange web application.

## Features

1. **Authentication** — Student registration, login, logout, and JWT-protected routes (`/login`, `/register`, `/discover`, `/skills`, `/requests`, `/estimator`, `/profile`).
2. **Student Profiles** — Manage personal details, college, department, year of study, bio, and interests.
3. **Skill Management** — Add and remove skills students can **teach** and want to **learn** with category and proficiency level.
4. **Skill Discovery** — Search and filter peer students by skill name, category, teach/learn type, college, or department.
5. **Exchange Requests** — Send, accept, reject, cancel, and track incoming/outgoing skill exchange requests.
6. **Learning Time Estimator** — Estimate days to completion from total learning hours and daily commitment, and log study progress.

## Folder Structure

```
Project - SkillXChange/
├── client/                  # React + Vite + Tailwind CSS
│   └── src/
│       ├── components/      # Navbar, ProtectedRoute
│       ├── context/         # AuthContext
│       ├── pages/           # Login, Register, Discover, Skills, Requests, Estimator, Profile
│       └── services/        # API client (fetch + JWT)
└── server/                  # Node.js + Express + MongoDB (Mongoose)
    └── src/
        ├── config/          # MongoDB connection
        ├── middleware/      # JWT auth middleware
        ├── models/          # User, ExchangeRequest, LearningGoal
        ├── routes/          # authRoutes, studentRoutes, requestRoutes, estimatorRoutes
        ├── seed.js          # Demo dataset seeder
        └── server.js        # Express entry point
```

## Quick Start

### 1. Backend (`server/`)
```bash
cd server
npm install
npm run seed   # Optional: loads 4 demo students & sample data
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` and click **Fill Demo Student** (`aarav@college.edu` / `password123`) or register a new account.
