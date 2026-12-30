# SchoolTrack
## Student Dropout Tracking and Follow-up System
### An Early Warning and Student Support Platform

## 1. Project Introduction

SchoolTrack is a web-based Student Dropout Tracking and Follow-up System designed to help teachers identify students who may be at risk of dropping out of school.

The application monitors student attendance, academic performance, and family income. It helps teachers understand which students may need extra support.

Teachers can manage student records, track attendance, view risk levels, record parent follow-ups, and plan support activities through a single dashboard.

The main aim of SchoolTrack is to identify problems early and help students continue their education.

## 2. Project Objectives

- Manage student information in one place.
- Monitor student attendance and academic performance.
- Calculate attendance percentages automatically.
- Identify students who may be at risk of dropping out.
- Classify students into Low, Medium, and High risk levels.
- Maintain student progress and profile history.
- Help teachers record notes and plan student support.
- Manage parent follow-ups and reminders.
- Encourage early identification and timely support.

## 3. Main Features

- **Teacher Login:** Allows teachers to access the application securely.
- **Student Management:** Add, view, edit, and delete student records.
- **Attendance Tracking:** Record daily attendance as Present or Absent.
- **Attendance Calculation:** Calculate attendance percentage using working days and present days.
- **Risk Assessment:** Identify possible dropout risk using attendance, marks, and family income.
- **Dashboard:** Display student statistics and risk summaries.
- **Risk Alerts:** Highlight students who may need attention.
- **Grade-wise Analysis:** View student information according to grade.
- **Attendance Calendar:** View daily attendance records.
- **Monthly Attendance Trends:** Monitor attendance across different months.
- **Student Profile History:** View previous changes made to student details.
- **Student Progress Tracking:** Record and monitor assessment marks.
- **Teacher Notes:** Maintain observations about students.
- **Intervention Plans:** Create and track support activities for students.
- **Parent Follow-ups:** Record parent interactions, notes, and follow-up dates.
- **Student Status Tracking:** Maintain student status as Active, Transferred, or Dropped Out.
- **Report Printing:** Print student and dashboard reports.
- **CSV Export:** Export student records.
- **Dark Mode:** Switch between light and dark themes.

## 4. Unique Feature: Early Warning and Follow-up System

SchoolTrack helps teachers identify students who may need additional support.

The system calculates risk points using three indicators:

| Indicator | Risk Points |
|---|---:|
| Attendance below 75% | 2 |
| Marks below 40 | 2 |
| Family income below ₹10,000 | 1 |

### Risk Classification

| Total Risk Points | Risk Level |
|---|---|
| 0–1 | Low |
| 2–3 | Medium |
| 4 or more | High |

The dashboard displays student risk levels and helps teachers identify students who may need attention.

Teachers can also record follow-ups, maintain notes, and create intervention plans to support students.

Risk levels are early-warning indicators, not definite predictions of school dropout.

## 5. Technology Stack

### Frontend
- React
- TypeScript
- Vite
- CSS
- Tailwind CSS
- Lucide React Icons

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic

### Database
- SQLite

### Deployment and Version Control
- Render
- GitHub

## 6. Folder Structure

```text
school-dropout-tracking-system/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## 7. Prerequisites

Install the following software before running the project:

- Python 3.10 or later
- Node.js and npm
- Git
- Visual Studio Code or another code editor

## 8. Database Setup

SchoolTrack uses SQLite as its database.

- SQLite stores student information and application records.
- SQLAlchemy is used to communicate with the database.
- Database tables are created automatically when the backend starts.
- No separate database server is required.

## 9. Environment Variable Configuration

The backend uses environment variables for login credentials and JWT security.

The following variables can be configured:

| Variable | Description |
|---|---|
| `SECRET_KEY` | Used for JWT authentication |
| `TEACHER_USERNAME` | Teacher login username |
| `TEACHER_PASSWORD` | Teacher login password |

For local development:

- Backend API: `http://127.0.0.1:8000`
- Frontend: `http://localhost:5173`

Make sure the frontend API configuration points to the correct backend URL.

For deployment, use the deployed backend API URL.

Do not upload passwords or secret keys to GitHub.

## 10. Backend Installation & Startup

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```cmd
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload --port 8000
```

The backend will run at:

`http://127.0.0.1:8000`

## 11. Frontend Installation & Startup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will run at the local URL displayed in the terminal, usually:

`http://localhost:5173`

## 12. Database Management

The application uses SQLite and SQLAlchemy for database operations.

The backend manages database connections, student records, attendance, follow-ups, marks, teacher notes, and intervention plans.

Database tables are created automatically when the application starts.

## 13. Application Workflow

1. The teacher opens the SchoolTrack application.
2. The teacher logs in to the dashboard.
3. Student information is added and managed.
4. Attendance details are recorded.
5. The system calculates attendance percentages.
6. Student risk levels are calculated.
7. The dashboard displays student statistics and risk alerts.
8. Teachers review attendance trends and academic progress.
9. Teachers record notes and create intervention plans.
10. Parent follow-ups are recorded and monitored.
11. Teachers review student history and update student status when required.

## 14. API Documentation

SchoolTrack uses FastAPI to provide backend API services.

FastAPI provides interactive API documentation through Swagger UI.

When the backend is running locally, access:

`http://127.0.0.1:8000/docs`

Deployed API Documentation:

https://school-dropout-tracking-system.onrender.com/docs

## 15. Deployment

SchoolTrack is deployed using Render.

**Live Application:**

https://schooltrack-frontend-t0o1.onrender.com

**Backend API:**

https://school-dropout-tracking-system.onrender.com

**GitHub Repository:**

https://github.com/meghana422007/school-dropout-tracking-system

## 16. Team & Contributions

| Team Member | USN | Responsibility | Key Contributions |
|---|---|---|---|
| Divyashree S | 1KS25AI023 | Database and Follow-up Module | Database management and follow-up functionality |
| Harshashree A B | 1KS25AI028 | Frontend Development | User interface and frontend implementation |
| Harshitha Pathi L | 1KS25AI030 | Requirements and Documentation | Requirement analysis and project documentation |
| Meghana J | 1KS25AI052 | Backend and Attendance Module | Backend development and attendance functionality |

## Institution Details

- **College:** K.S. Institute of Technology
- **Department:** Artificial Intelligence and Machine Learning
- **Semester:** 3
- **Course Code:** 1BCP308
- **Group:** 03
- **Project Guide:** Prof. Renuka Patil

## About

SchoolTrack is an academic project focused on identifying students who may be at risk of dropping out of school.

It helps teachers monitor student progress, recognize warning signs, and provide timely support through better follow-up and intervention.

**Early Identification. Timely Support. Better Opportunities.**
            and easily accessible
    documentation.             