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
│   ├──
