# SchoolTrack – Student Dropout Tracking and Support System

## About the Project

SchoolTrack is a web-based student monitoring and support system designed to help teachers identify students who may be at risk of dropping out of school. It analyses important student indicators such as attendance, academic performance and family income to identify risk levels and support timely intervention.

The system provides teachers with a dashboard to monitor students, prioritize support and plan follow-ups with students and parents.

## Problem Statement

Students may discontinue their education due to poor attendance, academic difficulties and financial challenges. These warning signs may go unnoticed without a systematic monitoring process.

SchoolTrack aims to help teachers identify students who need additional support and encourage timely intervention to reduce the risk of school dropout.

## Objectives

- Identify students who may be at risk of dropping out.
- Monitor student attendance and academic performance.
- Categorize students into High, Medium and Low risk levels.
- Help teachers prioritize student support.
- Provide follow-up reminders for student and parent communication.
- Maintain student records through a centralized dashboard.

## Features

- **Teacher Login:** Secure teacher authentication.
- **Student Management:** Add and view student records.
- **Risk Assessment:** Automatically calculates student risk levels based on attendance, marks and family income.
- **Dashboard:** Displays student statistics and risk distribution.
- **Priority Support:** Highlights students who require attention.
- **Follow-up Reminders:** Helps teachers plan student and parent communication.
- **Follow-up Tracking:** Mark contact activities as completed.
- **Search and Filtering:** Find students and filter records.
- **Student Monitoring:** View student information and risk status.

## Risk Assessment System

SchoolTrack calculates a risk score based on the following indicators:

| Indicator | Condition | Score |
|---|---|---:|
| Attendance | Below 75% | +2 |
| Academic Marks | Below 40 | +2 |
| Family Income | Below ₹10,000 | +1 |

### Risk Classification

| Risk Score | Risk Level |
|---|---|
| 4 or more | High |
| 2–3 | Medium |
| 0–1 | Low |

The risk score is intended to support teacher decision-making and is not a definitive measure of a student's likelihood of dropping out.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy

### Database
- SQLite

### Authentication
- OAuth2 Password Flow
- JWT (JSON Web Token)

### Deployment
- Render

## Project Structure

```text
SchoolTrack/
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   └── App.tsx
│   ├── public/
│   ├── package.json
│   └── index.html
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install the dependencies:

```bash
pip install -r requirements.txt
```

3. Start the backend server:

```bash
uvicorn main:app --reload
```

4. Open the API documentation:

http://127.0.0.1:8000/docs

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the frontend:

```bash
npm run dev
```

4. Open the local website using the URL displayed in the terminal.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/health` | Health check |
| POST | `/login` | Teacher authentication |
| GET | `/students` | Retrieve student records |
| POST | `/students` | Add a student |
| GET | `/students/{student_id}` | Retrieve a student by ID |

Student record endpoints require authentication.

## Project Workflow

1. Teacher logs in to the system.
2. Teacher adds student information.
3. The backend calculates the student's risk score.
4. The student is categorized into a risk level.
5. The dashboard displays student information and risk status.
6. Teachers prioritize students who need support.
7. Teachers plan follow-ups with students and parents.
8. Follow-up activities are tracked through the dashboard.

## Live Deployment

**Frontend:** https://schooltrack-frontend-t0o1.onrender.com

**Backend:** https://school-dropout-tracking-system.onrender.com

## Future Enhancements

- Persistent database hosting.
- Improved follow-up notification system.
- Attendance trend analysis.
- Student risk history and progress tracking.
- Reports and analytics for teachers.
- Improved security and access control.

## Team Members

- Harshashree A B
- Divyashree.S
- Harshitha Pathi.L
- Meghana.J

## Disclaimer

SchoolTrack is an academic prototype designed to support student monitoring and early intervention. Risk classifications are indicators for supportive follow-up and should not be used to label students or make decisions without human judgment.
