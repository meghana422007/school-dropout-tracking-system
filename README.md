**1.SchoolTrack — Student Dropout Prevention System**
 A student monitoring and early-warning dashboard designed to help teachers identify students at risk and organize timely student and parent follow-ups.
 
2.Project Introduction
SchoolTrack is a student dropout prevention and monitoring system that helps teachers identify students who may be at risk of dropping out of school.
The system considers student attendance, academic performance and family income to generate risk categories. It provides teachers with a dashboard, a priority action list and parent follow-up reminders to support early intervention.

3.Project Objectives

- Identify students who may be at risk of dropping out.
- Monitor attendance and academic performance.
- Consider financial circumstances as an additional screening factor.
- Prioritize students requiring attention.
- Help teachers schedule parent or guardian follow-ups.
- Track completed contacts and intervention activities.

4.Main Features

- Student registration
- Student record management
- Risk classification (Low, Medium, High)
- Attendance monitoring
- Academic marks monitoring
- Family income consideration
- Priority action list
- Parent-contact reminders
- Follow-up dates and notes
- Completed-contact tracking
- Student search
- Risk-category filtering
- Dashboard statistics

5.Unique Features

  1. Early Risk Identification
Students are classified based on screening criteria involving attendance, marks and family income.

  2. Priority Action List
The dashboard prioritizes students who need teacher attention and displays suggested intervention actions.

  3. Parent Follow-up Reminder System
Teachers can set follow-up dates, record notes and track parent-contact activities.

  4. Intervention Tracking
Teachers can mark contacts as completed and monitor pending follow-ups.

6.Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Python |
| API Framework | FastAPI |
| ORM | SQLAlchemy |
| Database | SQLite |
| Version Control | Git & GitHub |

7.Project Structure

```text
school-dropout-tracking-system/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── venv/
│   └── schooltrack.db
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```
8.Prerequisites

Install the following before running the project:

- Python 3
- Node.js
- npm
- Git

9. Database Setup

SchoolTrack uses SQLite as its default database.

SQLite is configured through SQLAlchemy and the database is stored locally.

The database is initialized through the backend application.

No separate database server is required.

10. Backend Installation and Startup

Step 1: Navigate to the backend

```bash
cd backend
```
 Step 2: Create a virtual environment (if not already created)

```bash
python -m venv venv
```
Step 3: Activate the virtual environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate
```
Step 4: Install dependencies

```bash
pip install fastapi uvicorn sqlalchemy
```
Step 5: Start the backend server

```bash
uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

---
Frontend Installation and Startup

Step 1: Navigate to the frontend

```bash
cd frontend
```

Step 2: Install dependencies

```bash
npm install
```

Step 3: Start the development server

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

---

API Documentation

SchoolTrack uses FastAPI to provide backend API endpoints.

Interactive API documentation is available through Swagger UI.

http://127.0.0.1:8000/docs

Available API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/students` | Retrieve student records |
| POST | `/students` | Add a new student |

---

 Testing
 Backend API Testing

The API can be tested using the interactive Swagger documentation.

1. Start the backend server.
2. Open `http://127.0.0.1:8000/docs`.
3. Test the student creation endpoint.
4. Test the student retrieval endpoint.
5. Verify risk classifications.

Frontend Testing

1. Start the frontend development server.
2. Open the SchoolTrack dashboard.
3. Add a student.
4. Verify the dashboard statistics.
5. Verify risk classification.
6. Test search and filters.
7. Set a parent follow-up date.
8. Test the completed-contact functionality.
9. Refresh and verify that the follow-up data remains saved in the browser.

---

Project Workflow

1. Teacher enters student information.
2. Student information is submitted to the backend.
3. Backend processes the student data.
4. Risk assessment rules determine the risk category.
5. Student records are stored in SQLite.
6. Dashboard displays the student and risk information.
7. Students requiring attention appear in the priority action list.
8. Teacher schedules parent follow-ups.
9. Teacher records notes and completes contact activities.

---

Future Enhancements

- Email and SMS parent notifications
- Attendance trend analysis
- Student intervention reports
- Teacher authentication
- Advanced analytics
- Automated reminder notifications

---

Contributor

Developed as an academic project.

---

Disclaimer

SchoolTrack is an educational prototype designed to support teacher intervention and student monitoring.

Risk classifications are screening indicators and should not be treated as definitive predictions or used as the sole basis for decisions about students.
```
