
# SchoolTrack – Student Dropout Tracking System

SchoolTrack is a web-based student support system designed to help teachers identify students who may be at risk of dropping out of school. It uses student attendance, academic performance and family income indicators to identify risk levels and support timely follow-up.

## Features

- **Teacher Login:** Secure login for teachers.
- **Student Management:** Add and view student records.
- **Attendance Tracking:** Track working days and present days.
- **Attendance Percentage:** Automatically calculates student attendance.
- **Risk Detection:** Identifies students as Low, Medium or High risk.
- **Dashboard:** Displays student statistics and risk summaries.
- **Follow-up Reminders:** Helps teachers keep track of students who need follow-up.
- **Parent Contact Details:** Stores parent contact numbers for communication.
- **Student Details:** Displays individual student information.

## Risk Assessment

SchoolTrack uses multiple indicators to calculate student risk.

| Indicator | Risk Points |
|---|---:|
| Attendance below 75% | 2 |
| Marks below 40 | 2 |
| Family income below ₹10,000 | 1 |

### Risk Levels

| Total Points | Risk Level |
|---|---|
| 0–1 | Low |
| 2–3 | Medium |
| 4 or more | High |

The risk level is intended to help teachers identify students who may need additional support. It is not a definitive prediction of dropout.

## Technologies Used

### Frontend
- React
- TypeScript
- Vite
- CSS

### Backend
- Python
- FastAPI
- SQLAlchemy

### Database
- SQLite

### Deployment
- Render
- GitHub

## Project Structure

```text
school-dropout-tracking-system/
│
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── database.py
│
├── frontend/
│   ├── src/
│   │   └── App.tsx
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## How It Works

1. The teacher logs into the SchoolTrack dashboard.
2. The teacher adds student details.
3. Attendance, marks and family income are recorded.
4. The system calculates attendance percentage.
5. The system evaluates risk indicators.
6. Students are categorized into Low, Medium or High risk.
7. The dashboard highlights students who may need support.
8. Teachers can plan follow-ups and parent communication.

## Live Demo

**Frontend:** https://schooltrack-frontend-t0o1.onrender.com

**Backend API:** https://school-dropout-tracking-system.onrender.com

## Purpose

The purpose of SchoolTrack is to support early identification of students who may face difficulties continuing their education. By providing teachers with student indicators and follow-up reminders, the system aims to encourage timely support and help reduce school dropout.


Developed as a student project.
