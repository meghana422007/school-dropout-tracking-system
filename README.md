# SchoolTrack – Student Dropout Tracking and Follow-up System

## Project Overview

SchoolTrack is a web-based student support system designed to help teachers identify students who may be at risk of dropping out of school.

The system monitors student attendance, academic performance, and other risk indicators. It helps teachers identify students who may need support and organize timely follow-ups with students and parents.

## Objectives

- Monitor student attendance and academic performance.
- Identify students who may need additional support.
- Highlight students with potential dropout risk indicators.
- Help teachers plan and track follow-up activities.
- Encourage early intervention to help reduce school dropout.

## Features

- **Teacher Login:** Provides access to the teacher workspace.
- **Dashboard:** Displays student statistics and risk summaries.
- **Student Management:** Add and view student records.
- **Attendance Tracking:** Record working days and present days.
- **Attendance Percentage:** Automatically calculates student attendance.
- **Risk Detection:** Categorizes students into Low, Medium, and High risk levels.
- **Follow-up Reminders:** Helps teachers track pending student follow-ups.
- **Parent Contact Details:** Stores parent contact information for communication.
- **Student Details:** Displays individual student information.

## Risk Assessment

The system uses the following indicators to calculate student risk points:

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

Risk levels are intended to help teachers identify students who may need additional support. They are not definitive predictions of school dropout.

## Technologies Used

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Backend**
- Python
- FastAPI
- SQLAlchemy

**Database**
- SQLite

**Deployment and Version Control**
- Render
- GitHub

## Project Structure

```text
school-dropout-tracking-system/
│
├── backend/
│   └── Backend application files
│
├── frontend/
│   └── Frontend application files
│
└── README.md
```

## How It Works

1. The teacher logs into the SchoolTrack workspace.
2. The teacher adds student details.
3. Student attendance and other relevant information are recorded.
4. The system calculates attendance percentage.
5. The system evaluates the available risk indicators.
6. Students are categorized into Low, Medium, or High risk.
7. The dashboard displays student statistics and highlights concerns.
8. Teachers can plan and track follow-ups with students and parents.

## Live Application

**Frontend:**  
https://schooltrack-frontend-t0o1.onrender.com

**Backend API:**  
https://school-dropout-tracking-system.onrender.com

## GitHub Repository

https://github.com/meghana422007/school-dropout-tracking-system

## Social Impact

SchoolTrack aims to support early identification of students who may face difficulties continuing their education. By helping teachers monitor attendance, identify warning signs, and organize follow-ups, the system encourages timely support and communication.

## Future Enhancements

- SMS and email notifications for follow-ups.
- Detailed student performance reports.
- Improved attendance analysis.
- Additional reporting and data visualization.
- Enhanced follow-up tracking.

## Project Contributors

| Name | USN | Contribution |
|---|---|---|
| Divyashree S | 1KS25AI023 | Database and Follow-up Module |
| Harshashree A B | 1KS25AI028 | Frontend Development |
| Harshitha Pathi L | 1KS25AI030 | Requirements and Documentation |
| Meghana J | 1KS25AI052 | Backend and Attendance Module |

## Institution Details

- **College:** K.S. Institute of Technology
- **Department:** Artificial Intelligence and Machine Learning
- **Semester:** 3
- **Course Code:** 1BCP308
- **Group:** 03
- **Project Guide:** Prof. Renuka Patil

---

*Developed as an academic community project.*
