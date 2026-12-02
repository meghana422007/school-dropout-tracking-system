# SchoolTrack
### Student Dropout Tracking and Follow-up System

An Early Warning and Student Support Platform

---

## 1. Project Introduction

SchoolTrack is a full-stack web-based Student Dropout Tracking and Follow-up System designed to help teachers identify students who may be at risk of dropping out of school.

The application monitors student attendance, academic performance, and family income indicators to identify potential risk levels. It provides a centralized dashboard where teachers can manage student information, monitor attendance, identify warning signs, and organize follow-up activities with students and parents.

The system aims to encourage early intervention and provide timely support to students who may face difficulties continuing their education.

---

## 2. Project Objectives

1. Develop a centralized platform for managing student information.
2. Monitor student attendance and calculate attendance percentages.
3. Identify students who may be at risk of dropping out.
4. Evaluate student risk using attendance, academic performance, and family income indicators.
5. Categorize students into Low, Medium, and High risk levels.
6. Provide a dashboard to display student statistics and risk summaries.
7. Maintain follow-up reminders for students who need additional support.
8. Support timely communication and follow-up with parents.
9. Encourage early identification and intervention to help reduce school dropout.

---

## 3. Main Features

- **Teacher Login:** Provides access to the teacher workspace.
- **Student Management:** Allows teachers to add and manage student records.
- **Attendance Tracking:** Records working days and present days for students.
- **Attendance Calculation:** Calculates attendance percentages automatically.
- **Risk Assessment:** Evaluates student risk using available indicators.
- **Risk Classification:** Categorizes students into Low, Medium, and High risk levels.
- **Dashboard:** Displays total students, risk summaries, and pending follow-ups.
- **Follow-up Reminders:** Highlights students who require follow-up.
- **Parent Contact Details:** Maintains parent contact information for communication.
- **Student Details:** Displays individual student information.

---

## 4. Unique Feature: Early Warning and Follow-up System

SchoolTrack focuses on identifying warning signs early and helping teachers take timely action.

The system evaluates multiple student indicators to calculate risk points:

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

The dashboard helps teachers identify students who may require additional attention.

Follow-up reminders help teachers organize communication and support activities for students with identified concerns.

*Risk levels are early-warning indicators intended to support teachers, not definitive predictions of school dropout.*

---

## 5. Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- CSS
- Lucide React Icons

**Backend**
- Python
- FastAPI
- SQLAlchemy

**Database**
- SQLite

**Deployment and Version Control**
- Render
- GitHub

---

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
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

## 7. Prerequisites

Install the following software before running the project locally:

- Python 3.10 or later
- Node.js and npm
- Git
- A code editor such as Visual Studio Code

---

## 8. Database Setup

SchoolTrack uses SQLite as its database.

SQLite stores application data without requiring a separate database server.

SQLAlchemy is used in the backend to interact with the database.

The database connection and table configuration are handled by the backend application.

---

## 9. Environment Variable Configuration

The frontend and backend must be configured to communicate with each other.

For local development:

- Backend API: `http://127.0.0.1:8000`
- Frontend development server: `http://localhost:5173`

Make sure the frontend API configuration points to the correct backend address.

For deployment, use the deployed backend API URL in the frontend configuration.

---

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

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

The backend will run at:

`http://127.0.0.1:8000`

---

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

---

## 12. Database Management

The application uses SQLite with SQLAlchemy for database operations.

The backend manages database connections and student records.

Database tables are handled through the backend application configuration.

---

## 13. Application Workflow

1. The teacher opens the SchoolTrack application.
2. The teacher logs into the dashboard.
3. Student information is added and managed.
4. Attendance details are recorded.
5. The system calculates attendance percentages.
6. Risk indicators are evaluated.
7. Students are categorized into Low, Medium, or High risk.
8. The dashboard displays student statistics and warning summaries.
9. Teachers review pending follow-ups.
10. Teachers plan appropriate support and parent communication.

---

## 14. API Documentation

SchoolTrack uses FastAPI to provide backend API services.

FastAPI provides interactive API documentation through Swagger UI.

When the backend is running locally, access the documentation at:

`http://127.0.0.1:8000/docs`

**Deployed API Documentation:**

https://school-dropout-tracking-system.onrender.com/docs

---

## 15. Deployment

SchoolTrack is deployed using Render.

**Live Application:**

https://schooltrack-frontend-t0o1.onrender.com

**Backend API:**

https://school-dropout-tracking-system.onrender.com

**GitHub Repository:**

https://github.com/meghana422007/school-dropout-tracking-system

---

## 16. Team & Contributions

| Team Member | USN | Responsibility | Key Contributions |
|---|---|---|---|
| Divyashree S | 1KS25AI023 | Database and Follow-up Module | Database management and follow-up functionality |
| Harshashree A B | 1KS25AI028 | Frontend Development | User interface and frontend implementation |
| Harshitha Pathi L | 1KS25AI030 | Requirements and Documentation | Requirement analysis and project documentation |
| Meghana J | 1KS25AI052 | Backend and Attendance Module | Backend development and attendance functionality |

---

## Institution Details

- **College:** K.S. Institute of Technology
- **Department:** Artificial Intelligence and Machine Learning
- **Semester:** 3
- **Course Code:** 1BCP308
- **Group:** 03
- **Project Guide:** Prof. Renuka Patil

---

## About

SchoolTrack is an academic community project focused on early identification of students who may be at risk of dropping out of school.

**Early Identification. Timely Support. Better Opportunities.**
