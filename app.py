from flask import Flask, render_template, request, redirect
import sqlite3

app = Flask(__name__)

def connect_db():
    return sqlite3.connect("students.db")

@app.route("/")
def dashboard():
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM students")
    total_students = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM students WHERE attendance < 75")
    low_attendance = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM students WHERE attendance < 60")
    at_risk = cursor.fetchone()[0]

    conn.close()

    return render_template(
        "dashboard.html",
        total_students=total_students,
        low_attendance=low_attendance,
        at_risk=at_risk
    )

@app.route("/students")
def students():
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM students")
    student_list = cursor.fetchall()

    conn.close()

    return render_template("students.html", students=student_list)

@app.route("/add_student", methods=["POST"])
def add_student():
    name = request.form["name"]
    student_class = request.form["student_class"]
    attendance = request.form["attendance"]
    parent_contact = request.form["parent_contact"]

    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO students (name, student_class, attendance, parent_contact) VALUES (?, ?, ?, ?)",
        (name, student_class, attendance, parent_contact)
    )

    conn.commit()
    conn.close()

    return redirect("/students")

def create_table():
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            student_class TEXT,
            attendance REAL,
            parent_contact TEXT
        )
    """)

    conn.commit()
    conn.close()

create_table()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)