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
│   ├
