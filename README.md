# CampusConnect — Student Academic & Placement Tracker

A full-stack MERN application for students to track attendance, assignments, placements, skills, and daily tasks.

---

## Project Structure

```
campusconnect/
├── backend/                  # Node.js + Express + MongoDB API
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Attendance.js
│   │   ├── Assignment.js
│   │   ├── Placement.js
│   │   ├── Skill.js
│   │   └── Todo.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── attendance.js
│   │   ├── assignments.js
│   │   ├── placements.js
│   │   ├── skills.js
│   │   └── todos.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/                 # React.js application
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Layout.js     # Sidebar + header layout
    │   │   └── Modal.js      # Reusable modal dialog
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── Attendance.js
    │   │   ├── Assignments.js
    │   │   ├── Placements.js
    │   │   ├── Skills.js
    │   │   └── Todos.js
    │   ├── utils/
    │   │   └── api.js        # Axios API calls
    │   ├── App.js
    │   ├── App.css           # All component styles
    │   └── index.css         # Global styles + CSS variables
    └── package.json
```

---

## Prerequisites

- **Node.js** v16 or higher — https://nodejs.org
- **MongoDB** running locally on port 27017  
  Install from https://www.mongodb.com/try/download/community  
  Or use MongoDB Atlas (update MONGO_URI in `.env`)

---

## Installation & Setup

### 1. Install backend dependencies
```bash
cd campusconnect/backend
npm install
```

### 2. Configure environment (already set up)
The `.env` file is pre-configured for local development:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/campusconnect
JWT_SECRET=campusconnect_super_secret_key_2024
```
Change `JWT_SECRET` to a strong random string before deploying to production.

### 3. Install frontend dependencies
```bash
cd campusconnect/frontend
npm install
```

---

## Running the Application

Open **two terminal windows**.

### Terminal 1 — Start the backend
```bash
cd campusconnect/backend
npm run dev        # uses nodemon (auto-restarts on changes)
# or
npm start          # plain node
```
The API runs at: http://localhost:5000

### Terminal 2 — Start the frontend
```bash
cd campusconnect/frontend
npm start
```
The app opens at: http://localhost:3000

---

## Features

| Feature | Description |
|---|---|
| Login & Register | Secure JWT-based authentication with bcrypt password hashing |
| Dashboard | Live summary of attendance, assignments, placements, and tasks |
| Attendance Tracker | Add subjects, track classes attended/total, see % with colour-coded status |
| Assignment Manager | Add assignments with deadlines, priority levels, and status updates |
| Placement Tracker | Log company applications, track status from Applied → Offer Received |
| Skill Progress | Track skill proficiency (0–100%) with progress bars by category |
| Daily To-Do List | Add, complete, edit, delete tasks with priority and completion tracking |

---

## API Endpoints

All routes except `/api/auth/register` and `/api/auth/login` require `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Register new student |
| POST | /api/auth/login | Login and get token |
| GET | /api/auth/profile | Get current user |
| PUT | /api/auth/profile | Update profile |
| GET/POST | /api/attendance | List / Create attendance |
| PUT/DELETE | /api/attendance/:id | Update / Delete |
| GET/POST | /api/assignments | List / Create assignment |
| PUT/DELETE | /api/assignments/:id | Update / Delete |
| GET/POST | /api/placements | List / Create application |
| PUT/DELETE | /api/placements/:id | Update / Delete |
| GET/POST | /api/skills | List / Create skill |
| PUT/DELETE | /api/skills/:id | Update / Delete |
| GET/POST | /api/todos | List / Create todo |
| PUT/DELETE | /api/todos/:id | Update / Delete |

---

## Design

- Colour palette: black (`#0a0a0a`), dark grey (`#111111`), white (`#ffffff`), light grey accents
- Font: Inter (Google Fonts)
- Sidebar navigation — fixed on desktop, slide-in on mobile
- Card-based layouts, progress bars, badge pills
- Fully responsive down to 480px
"# campusconnect" 
