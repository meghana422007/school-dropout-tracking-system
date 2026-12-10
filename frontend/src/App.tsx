
import { useEffect, useState, type FormEvent } from 'react'
import {
  GraduationCap, Users, AlertTriangle, RefreshCw, Plus,
  LogOut, Download, Moon, Sun, Pencil, Trash2, Printer,
  CalendarCheck, TrendingUp, ClipboardList,
  MessageSquare, HeartHandshake, History, X, CheckCircle2
} from 'lucide-react'

type Student = {
  id: number
  name: string
  age?: number | null
  grade?: string | null
  parent_phone?: string | null
  present_days: number
  working_days: number
  attendance: number
  marks: number
  family_income: number
  risk_level: string
  status: string
}

type Attendance = {
  id: number
  attendance_date: string
  status: string
  note?: string
}

type FollowUp = {
  id: number
  due_date?: string
  contact_date?: string
  note: string
  status: string
}

type Mark = {
  id: number
  assessment_name: string
  marks: number
  assessment_date: string
  note?: string
}

type TeacherNote = {
  id: number
  note: string
  created_by?: string
  created_at?: string
}

type Intervention = {
  id: number
  action: string
  assigned_teacher?: string
  target_date?: string
  status: string
  progress_note?: string
}

type HistoryItem = {
  id: number
  description: string
  changed_at?: string
  changed_by?: string
}

const API_URL = 'https://school-dropout-tracking-system.onrender.com'
const TOKEN_KEY = 'schooltrack-token'

function App() {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || '')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [selected, setSelected] = useState<Student | null>(null)
  const [activeTab, setActiveTab] = useState('Overview')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [dark, setDark] = useState(localStorage.getItem('schooltrack-dark') === 'true')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [form, setForm] = useState({
    name: '', age: '', grade: '', parent_phone: '',
    present_days: '', working_days: '', marks: '', family_income: '',
    status: 'Active'
  })

  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [monthly, setMonthly] = useState<any[]>([])
  const [followups, setFollowups] = useState<FollowUp[]>([])
  const [marks, setMarks] = useState<Mark[]>([])
  const [notes, setNotes] = useState<TeacherNote[]>([])
  const [interventions, setInterventions] = useState<Intervention[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [grades, setGrades] = useState<any[]>([])

  const bg = dark ? '#111827' : '#f4f7fb'
  const card = dark ? '#1f2937' : '#ffffff'
  const text = dark ? '#f9fafb' : '#172033'
  const muted = dark ? '#cbd5e1' : '#64748b'
  const border = dark ? '#374151' : '#e5eaf1'
  const blue = '#2563eb'

  const buttonStyle = (color = blue) => ({
    background: color,
    color: 'white',
    border: 0,
    padding: '10px 14px',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600
  } as const)

  const inputStyle = {
    width: '100%',
    padding: 10,
    border: `1px solid ${border}`,
    borderRadius: 8,
    boxSizing: 'border-box' as const,
    marginTop: 5,
    marginBottom: 12,
    background: card,
    color: text
  }

  const cardStyle = {
    background: card,
    color: text,
    border: `1px solid ${border}`,
    borderRadius: 14,
    padding: 18,
    marginBottom: 16
  }

  // Common API function for backend requests
  async function api(path: string, options: RequestInit = {}) {
    const currentToken = localStorage.getItem(TOKEN_KEY)

    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
        ...options.headers
      }
    })

    if (res.status === 401) {
      logout()
      throw new Error('Your session expired. Please log in again.')
    }

    if (!res.ok) {
      const message = await res.text()
      throw new Error(message || `Request failed (${res.status})`)
    }

    if (res.status === 204) return null

    return res.json()
  }

  async function login(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const body = new URLSearchParams()
      body.append('username', username)
      body.append('password', password)

      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body
      })

      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'Incorrect username or password')
      }

      const data = await res.json()

      localStorage.setItem(TOKEN_KEY, data.access_token)
      setToken(data.access_token)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setStudents([])
    setSelected(null)
  }

  async function loadStudents() {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const data = await api('/students')
      setStudents(data)

      const gradeData = await api('/analytics/grades')
      setGrades(gradeData)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load students')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) loadStudents()
  }, [token])

  useEffect(() => {
    localStorage.setItem('schooltrack-dark', String(dark))
  }, [dark])

  async function loadStudentFeatures(student: Student) {
    setSelected(student)
    setActiveTab('Profile')
    setError('')

    try {
      const [a, m, f, n, i, h, mo] = await Promise.all([
        api(`/students/${student.id}/attendance`),
        api(`/students/${student.id}/marks`),
        api(`/students/${student.id}/followups`),
        api(`/students/${student.id}/notes`),
        api(`/students/${student.id}/interventions`),
        api(`/students/${student.id}/history`),
        api(`/students/${student.id}/attendance/monthly`)
      ])

      setAttendance(a)
      setMarks(m)
      setFollowups(f)
      setNotes(n)
      setInterventions(i)
      setHistory(h)
      setMonthly(mo)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load student details')
    }
  }

  function openAdd() {
    setEditingId(null)
    setForm({
      name: '', age: '', grade: '', parent_phone: '',
      present_days: '', working_days: '', marks: '',
      family_income: '', status: 'Active'
    })
    setShowForm(true)
    setError('')
  }

  function openEdit(student: Student) {
    setEditingId(student.id)
    setForm({
      name: student.name,
      age: student.age == null ? '' : String(student.age),
      grade: student.grade || '',
      parent_phone: student.parent_phone || '',
      present_days: String(student.present_days ?? 0),
      working_days: String(student.working_days ?? 0),
      marks: String(student.marks ?? 0),
      family_income: String(student.family_income ?? 0),
      status: student.status || 'Active'
    })
    setShowForm(true)
    setError('')
  }

  async function saveStudent(e: FormEvent) {
    e.preventDefault()

    const working = Number(form.working_days)
    const present = Number(form.present_days)

    if (!form.name.trim()) {
      setError('Enter the student name.')
      return
    }

    if (
      !Number.isInteger(working) || working <= 0 ||
      !Number.isInteger(present) || present < 0 || present > working
    ) {
      setError('Enter valid attendance days.')
      return
    }

    const payload = {
      name: form.name.trim(),
      age: form.age ? Number(form.age) : null,
      grade: form.grade,
      parent_phone: form.parent_phone,
      working_days: working,
      present_days: present,
      marks: Number(form.marks),
      family_income: Number(form.family_income),
      status: form.status
    }

    setLoading(true)

    try {
      await api(editingId ? `/students/${editingId}` : '/students', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      })

      setShowForm(false)
      await loadStudents()

      if (selected) setSelected(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save student')
    } finally {
      setLoading(false)
    }
  }

  async function deleteStudent(student: Student) {
    if (!window.confirm(`Delete ${student.name}? This cannot be undone.`)) return

    try {
      await api(`/students/${student.id}`, { method: 'DELETE' })
      setSelected(null)
      await loadStudents()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete student')
    }
  }

  async function addAttendance() {
    if (!selected) return

    const date = window.prompt(
      'Attendance date (YYYY-MM-DD):',
      new Date().toISOString().slice(0, 10)
    )

    if (!date) return

    const status = window.prompt('Enter Present or Absent:', 'Present')
    if (!status) return

    if (!['Present', 'Absent'].includes(status)) {
      setError('Enter Present or Absent.')
      return
    }

    const note = window.prompt('Optional attendance note:') || ''

    try {
      await api(`/students/${selected.id}/attendance`, {
        method: 'POST',
        body: JSON.stringify({ attendance_date: date, status, note })
      })

      await loadStudentFeatures(selected)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save attendance')
    }
  }

  async function addFollowup() {
    if (!selected) return

    const note = window.prompt('Parent follow-up note:')
    if (!note) return

    const due_date = window.prompt('Due date (YYYY-MM-DD), or leave blank:') || null

    try {
      await api(`/students/${selected.id}/followups`, {
        method: 'POST',
        body: JSON.stringify({ note, due_date, status: 'Pending' })
      })

      await loadStudentFeatures(selected)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save follow-up')
    }
  }

  async function completeFollowup(item: FollowUp) {
    if (!selected) return

    try {
      await api(`/students/${selected.id}/followups/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          note: item.note,
          due_date: item.due_date || null,
          contact_date: new Date().toISOString().slice(0, 10),
          status: 'Completed'
        })
      })

      await loadStudentFeatures(selected)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update follow-up')
    }
  }

  async function addMark() {
    if (!selected) return

    const assessment_name = window.prompt('Assessment name:')
    if (!assessment_name) return

    const value = window.prompt('Marks percentage (0–100):')
    if (value === null) return

    const score = Number(value)

    if (!Number.isFinite(score) || score < 0 || score > 100) {
      setError('Marks must be between 0 and 100.')
      return
    }

    const assessment_date = window.prompt(
      'Assessment date (YYYY-MM-DD):',
      new Date().toISOString().slice(0, 10)
    )

    if (!assessment_date) return

    try {
      await api(`/students/${selected.id}/marks`, {
        method: 'POST',
        body: JSON.stringify({ assessment_name, marks: score, assessment_date })
      })

      await loadStudents()
      await loadStudentFeatures({ ...selected, marks: score })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save marks')
    }
  }

  async function addNote() {
    if (!selected) return

    const note = window.prompt('Enter teacher observation:')
    if (!note) return

    try {
      await api(`/students/${selected.id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ note })
      })

      await loadStudentFeatures(selected)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save note')
    }
  }

  async function addIntervention() {
    if (!selected) return

    const action = window.prompt('Describe the support action:')
    if (!action) return

    const assigned_teacher = window.prompt('Assigned teacher name:') || ''
    const target_date = window.prompt('Target date (YYYY-MM-DD), or leave blank:') || null

    try {
      await api(`/students/${selected.id}/interventions`, {
        method: 'POST',
        body: JSON.stringify({
          action,
          assigned_teacher,
          target_date,
          status: 'Planned',
          progress_note: ''
        })
      })

      await loadStudentFeatures(selected)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save intervention')
    }
  }

  async function updateIntervention(item: Intervention) {
    if (!selected) return

    const status = window.prompt(
      'Enter Planned, In Progress, or Completed:',
      item.status
    )

    if (!status) return

    if (!['Planned', 'In Progress', 'Completed'].includes(status)) {
      setError('Invalid intervention status.')
      return
    }

    const progress_note = window.prompt('Progress note:', item.progress_note || '') || ''

    try {
      await api(`/students/${selected.id}/interventions/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          action: item.action,
          assigned_teacher: item.assigned_teacher || '',
          target_date: item.target_date || null,
          status,
          progress_note
        })
      })

      await loadStudentFeatures(selected)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update intervention')
    }
  }

  function exportCSV() {
    const headers = [
      'ID', 'Name', 'Grade', 'Attendance', 'Marks',
      'Family Income', 'Risk', 'Status'
    ]

    const rows = students.map(s => [
      s.id, s.name, s.grade || '', s.attendance, s.marks,
      s.family_income, s.risk_level, s.status
    ])

    const csv = [headers, ...rows]
      .map(row => row.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
    )

    const a = document.createElement('a')
    a.href = url
    a.download = 'schooltrack-students.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  function printReport() {
    window.print()
  }

  const high = students.filter(s => s.risk_level === 'High')
  const medium = students.filter(s => s.risk_level === 'Medium')
  const low = students.filter(s => s.risk_level === 'Low')
  const lowAttendance = students.filter(s => s.attendance < 75)

  const filtered = students.filter(s => {
    const matches =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.grade || '').toLowerCase().includes(search.toLowerCase())

    return matches && (
      filter === 'All' ||
      s.risk_level === filter ||
      s.status === filter ||
      (filter === 'At risk' && ['High', 'Medium'].includes(s.risk_level))
    )
  })

  const attendancePreview = Number(form.working_days) > 0
    ? (Number(form.present_days) / Number(form.working_days)) * 100
    : null

  if (!token) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f4f7fb',
        display: 'grid',
        placeItems: 'center',
        padding: 20
      }}>
        <form
          onSubmit={login}
          style={{
            ...cardStyle,
            width: '100%',
            maxWidth: 400,
            background: 'white',
            color: '#172033'
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <GraduationCap size={45} color={blue} />
            <h1>SchoolTrack</h1>
            <p style={{ color: '#64748b' }}>Student support system</p>
          </div>

          <label>Username</label>
          <input
            style={inputStyle}
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            style={inputStyle}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {error && <p style={{ color: 'red' }}>{error}</p>}

          <button
            style={{ ...buttonStyle(), width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: bg,
      color: text,
      padding: 22,
      fontFamily: 'Arial, sans-serif'
    }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        flexWrap: 'wrap',
        marginBottom: 20
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <GraduationCap color={blue} size={38} />
          <div>
            <h1 style={{ margin: 0 }}>SchoolTrack</h1>
            <small style={{ color: muted }}>Teacher workspace</small>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button style={buttonStyle()} onClick={loadStudents}>
            <RefreshCw size={15} /> Refresh
          </button>

          <button style={buttonStyle()} onClick={openAdd}>
            <Plus size={15} /> Add student
          </button>

          <button style={buttonStyle('#0f766e')} onClick={exportCSV}>
            <Download size={15} /> Export CSV
          </button>

          <button style={buttonStyle('#475569')} onClick={printReport}>
            <Printer size={15} /> Print
          </button>

          <button
            style={buttonStyle('#475569')}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button style={buttonStyle('#64748b')} onClick={logout}>
            <LogOut size={15} /> Logout
          </button>
        </div>
      </header>

      <nav style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 18
      }}>
        {['Overview', 'Grade analysis', 'Alerts', 'Profile'].map(tab => (
          <button
            key={tab}
            style={buttonStyle(activeTab === tab ? blue : '#64748b')}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      {error && (
        <div style={{
          ...cardStyle,
          color: '#dc2626',
          borderColor: '#fca5a5'
        }}>
          {error}
          <button
            onClick={() => setError('')}
            style={{ float: 'right' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {activeTab === 'Overview' && (
        <>
          <div style={{
            ...cardStyle,
            background: dark ? '#172554' : '#eff6ff',
            borderColor: '#bfdbfe'
          }}>
            <h2><ClipboardList size={20} /> Student support dashboard</h2>
            <p>
              Early support matters — Use alerts to start supportive
              conversations, not to label students.
            </p>
            <small>
              Risk levels are prototype indicators, not validated predictions.
            </small>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
            gap: 14
          }}>
            <Stat label="Total students" value={students.length} color={blue} />
            <Stat label="High risk" value={high.length} color="#dc2626" />
            <Stat label="Medium risk" value={medium.length} color="#d97706" />
            <Stat label="Low attendance" value={lowAttendance.length} color="#7c3aed" />
            <Stat
              label="Active students"
              value={students.filter(s => s.status === 'Active').length}
              color="#0f766e"
            />
          </div>

          <section style={cardStyle}>
            <h2><TrendingUp size={20} /> Risk distribution</h2>
            <Bar label="High risk" value={high.length} total={students.length} color="#dc2626" />
            <Bar label="Medium risk" value={medium.length} total={students.length} color="#d97706" />
            <Bar label="Low risk" value={low.length} total={students.length} color="#16a34a" />
          </section>

          <section style={cardStyle}>
            <h2><AlertTriangle size={20} /> Students needing attention</h2>

            {students.filter(
              s => s.risk_level === 'High' || s.attendance < 75
            ).length === 0
              ? <p>No immediate alerts.</p>
              : students.filter(
                  s => s.risk_level === 'High' || s.attendance < 75
                ).map(s => (
                  <div
                    key={s.id}
                    style={{
                      padding: 12,
                      borderBottom: `1px solid ${border}`
                    }}
                  >
                    <strong>{s.name}</strong> — {s.grade || 'Grade not specified'}
                    <p style={{ color: muted, margin: '5px 0' }}>
                      {s.risk_level} risk · Attendance {s.attendance}%
                    </p>
                    <button
                      style={buttonStyle()}
                      onClick={() => loadStudentFeatures(s)}
                    >
                      View support record
                    </button>
                  </div>
                ))
            }
          </section>

          <section style={cardStyle}>
            <h2><Users size={20} /> Student records</h2>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <input
                style={{ ...inputStyle, flex: 1, minWidth: 180 }}
                placeholder="Search name or grade"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select
                style={{ ...inputStyle, width: 170 }}
                value={filter}
                onChange={e => setFilter(e.target.value)}
              >
                {[
                  'All', 'High', 'Medium', 'Low', 'At risk',
                  'Active', 'Transferred', 'Dropped Out'
                ].map(x => <option key={x}>{x}</option>)}
              </select>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: 680
              }}>
                <thead>
                  <tr>
                    {[
                      'Name', 'Grade', 'Attendance', 'Marks',
                      'Risk', 'Status', 'Open'
                    ].map(x => (
                      <th
                        key={x}
                        style={{
                          textAlign: 'left',
                          padding: 10,
                          borderBottom: `1px solid ${border}`
                        }}
                      >
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filtered.map(s => (
                    <tr key={s.id}>
                      <td style={{ padding: 10, borderBottom: `1px solid ${border}` }}>{s.name}</td>
                      <td style={{ padding: 10, borderBottom: `1px solid ${border}` }}>{s.grade || '-'}</td>
                      <td style={{ padding: 10, borderBottom: `1px solid ${border}` }}>{s.attendance}%</td>
                      <td style={{ padding: 10, borderBottom: `1px solid ${border}` }}>{s.marks}%</td>
                      <td style={{ padding: 10, borderBottom: `1px solid ${border}` }}>
                        <Risk risk={s.risk_level} />
                      </td>
                      <td style={{ padding: 10, borderBottom: `1px solid ${border}` }}>{s.status}</td>
                      <td style={{ padding: 10, borderBottom: `1px solid ${border}` }}>
                        <button
                          style={buttonStyle()}
                          onClick={() => loadStudentFeatures(s)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filtered.length === 0 && <p>No students found.</p>}
            </div>
          </section>
        </>
      )}

      {activeTab === 'Grade analysis' && (
        <section style={cardStyle}>
          <h2><GraduationCap size={20} /> Grade-wise analysis</h2>

          {grades.length === 0 && <p>No grade information available yet.</p>}

          {grades.map((g: any) => (
            <div
              key={g.grade}
              style={{
                borderBottom: `1px solid ${border}`,
                padding: 12
              }}
            >
              <h3>{g.grade}</h3>
              <p>Total students: {g.total_students}</p>
              <p>Average attendance: {g.average_attendance}%</p>
              <p>
                High risk: {g.high_risk} · Medium risk: {g.medium_risk}
                {' '}· Low risk: {g.low_risk}
              </p>
            </div>
          ))}
        </section>
      )}

      {activeTab === 'Alerts' && (
        <section style={cardStyle}>
          <h2><AlertTriangle size={20} /> Risk and attendance alerts</h2>

          {students.filter(
            s => s.risk_level !== 'Low' || s.attendance < 75
          ).map(s => (
            <div
              key={s.id}
              style={{
                padding: 12,
                borderBottom: `1px solid ${border}`
              }}
            >
              <strong>{s.name}</strong>
              <p style={{ color: muted }}>
                Grade {s.grade || '-'} · {s.risk_level} risk · Attendance {s.attendance}%
              </p>
              <button
                style={buttonStyle()}
                onClick={() => loadStudentFeatures(s)}
              >
                Open student support record
              </button>
            </div>
          ))}

          {students.every(
            s => s.risk_level === 'Low' && s.attendance >= 75
          ) && <p>No current alerts.</p>}
        </section>
      )}

      {activeTab === 'Profile' && selected && (
        <>
          <section style={cardStyle}>
            <button
              style={buttonStyle('#64748b')}
              onClick={() => {
                setSelected(null)
                setActiveTab('Overview')
              }}
            >
              ← Back to dashboard
            </button>

            <h2>{selected.name}</h2>
            <p>Grade: {selected.grade || '-'} · Age: {selected.age || '-'}</p>
            <p>Parent phone: {selected.parent_phone || 'Not provided'}</p>
            <p>Attendance: {selected.attendance}% · Marks: {selected.marks}%</p>
            <p>
              Risk: <Risk risk={selected.risk_level} /> · Status: {selected.status}
            </p>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button style={buttonStyle()} onClick={() => openEdit(selected)}>
                <Pencil size={15} /> Edit
              </button>
              <button
                style={buttonStyle('#dc2626')}
                onClick={() => deleteStudent(selected)}
              >
                <Trash2 size={15} /> Delete
              </button>
              <button style={buttonStyle('#475569')} onClick={printReport}>
                <Printer size={15} /> Print profile
              </button>
            </div>
          </section>

          <section style={cardStyle}>
            <h3><CalendarCheck size={19} /> Daily attendance calendar</h3>
            <button style={buttonStyle()} onClick={addAttendance}>
              <Plus size={15} /> Record attendance
            </button>

            {attendance.map(a => (
              <p
                key={a.id}
                style={{
                  borderBottom: `1px solid ${border}`,
                  padding: 8
                }}
              >
                {a.attendance_date} — <strong>{a.status}</strong> {a.note || ''}
              </p>
            ))}

            {attendance.length === 0 && <p>No daily attendance records yet.</p>}
          </section>

          <section style={cardStyle}>
            <h3><TrendingUp size={19} /> Monthly attendance trends</h3>

            {monthly.map(m => (
              <div key={m.month} style={{ marginBottom: 12 }}>
                <Bar
                  label={`${m.month} (${m.present}/${m.total} days)`}
                  value={m.attendance_percentage}
                  total={100}
                  color="#0f766e"
                  suffix="%"
                />
              </div>
            ))}

            {monthly.length === 0 && (
              <p>No monthly trend data yet. Add daily attendance records first.</p>
            )}
          </section>

          <section style={cardStyle}>
            <h3><ClipboardList size={19} /> Student progress and marks history</h3>
            <button style={buttonStyle()} onClick={addMark}>
              <Plus size={15} /> Add assessment
            </button>

            {marks.map(m => (
              <p
                key={m.id}
                style={{
                  borderBottom: `1px solid ${border}`,
                  padding: 8
                }}
              >
                {m.assessment_date} — {m.assessment_name}: <strong>{m.marks}%</strong>
              </p>
            ))}

            {marks.length === 0 && <p>No assessment records yet.</p>}
          </section>

          <section style={cardStyle}>
            <h3><MessageSquare size={19} /> Teacher notes</h3>
            <button style={buttonStyle()} onClick={addNote}>
              <Plus size={15} /> Add note
            </button>

            {notes.map(n => (
              <p
                key={n.id}
                style={{
                  borderBottom: `1px solid ${border}`,
                  padding: 8
                }}
              >
                {n.note}
                <br />
                <small style={{ color: muted }}>
                  {n.created_at || ''} {n.created_by ? `· ${n.created_by}` : ''}
                </small>
              </p>
            ))}

            {notes.length === 0 && <p>No teacher notes yet.</p>}
          </section>

          <section style={cardStyle}>
            <h3><HeartHandshake size={19} /> Intervention plans</h3>
            <button style={buttonStyle()} onClick={addIntervention}>
              <Plus size={15} /> Create support plan
            </button>

            {interventions.map(i => (
              <div
                key={i.id}
                style={{
                  borderBottom: `1px solid ${border}`,
                  padding: 10
                }}
              >
                <strong>{i.action}</strong>
                <p>
                  Assigned: {i.assigned_teacher || '-'} · Target: {i.target_date || '-'}
                </p>
                <p>Status: {i.status} · {i.progress_note || ''}</p>
                <button
                  style={buttonStyle('#64748b')}
                  onClick={() => updateIntervention(i)}
                >
                  Update progress
                </button>
              </div>
            ))}

            {interventions.length === 0 && <p>No intervention plans yet.</p>}
          </section>

          <section style={cardStyle}>
            <h3><CheckCircle2 size={19} /> Parent follow-up history</h3>
            <button style={buttonStyle()} onClick={addFollowup}>
              <Plus size={15} /> Add follow-up
            </button>

            {followups.map(f => (
              <div
                key={f.id}
                style={{
                  borderBottom: `1px solid ${border}`,
                  padding: 10
                }}
              >
                <p>{f.note}</p>
                <p>
                  Due: {f.due_date || '-'} · Contacted: {f.contact_date || '-'} · {f.status}
                </p>

                {f.status !== 'Completed' && (
                  <button
                    style={buttonStyle('#0f766e')}
                    onClick={() => completeFollowup(f)}
                  >
                    Mark completed
                  </button>
                )}
              </div>
            ))}

            {followups.length === 0 && <p>No follow-up history yet.</p>}
          </section>

          <section style={cardStyle}>
            <h3><History size={19} /> Student profile history</h3>

            {history.map(h => (
              <p
                key={h.id}
                style={{
                  borderBottom: `1px solid ${border}`,
                  padding: 8
                }}
              >
                {h.description}
                <br />
                <small style={{ color: muted }}>
                  {h.changed_at || ''} {h.changed_by ? `· ${h.changed_by}` : ''}
                </small>
              </p>
            ))}

            {history.length === 0 && <p>No profile history yet.</p>}
          </section>
        </>
      )}

      {activeTab === 'Profile' && !selected && (
        <section style={cardStyle}>
          <p>
            Select a student from the dashboard to view their profile and support history.
          </p>
          <button
            style={buttonStyle()}
            onClick={() => setActiveTab('Overview')}
          >
            Back to dashboard
          </button>
        </section>
      )}

      {showForm && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: '#0009',
          display: 'grid',
          placeItems: 'center',
          padding: 15,
          zIndex: 20
        }}>
          <form
            onSubmit={saveStudent}
            style={{
              background: card,
              color: text,
              padding: 22,
              borderRadius: 14,
              width: '100%',
              maxWidth: 520,
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              <h2>{editingId ? 'Edit student' : 'Add student'}</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <label>Student name *</label>
            <input
              style={inputStyle}
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
            />

            <label>Age</label>
            <input
              style={inputStyle}
              type="number"
              min="1"
              value={form.age}
              onChange={e => setForm({ ...form, age: e.target.value })}
            />

            <label>Grade / Class</label>
            <input
              style={inputStyle}
              value={form.grade}
              onChange={e => setForm({ ...form, grade: e.target.value })}
            />

            <label>Parent mobile number</label>
            <input
              style={inputStyle}
              value={form.parent_phone}
              onChange={e => setForm({ ...form, parent_phone: e.target.value })}
            />

            <label>Days present *</label>
            <input
              style={inputStyle}
              type="number"
              min="0"
              value={form.present_days}
              onChange={e => setForm({ ...form, present_days: e.target.value })}
              required
            />

            <label>Total working days *</label>
            <input
              style={inputStyle}
              type="number"
              min="1"
              value={form.working_days}
              onChange={e => setForm({ ...form, working_days: e.target.value })}
              required
            />

            <p>
              Calculated attendance: <strong>
                {attendancePreview !== null && Number.isFinite(attendancePreview)
                  ? `${attendancePreview.toFixed(2)}%`
                  : '--'}
              </strong>
            </p>

            <label>Marks percentage *</label>
            <input
              style={inputStyle}
              type="number"
              min="0"
              max="100"
              value={form.marks}
              onChange={e => setForm({ ...form, marks: e.target.value })}
              required
            />

            <label>Family income (₹) *</label>
            <input
              style={inputStyle}
              type="number"
              min="0"
              value={form.family_income}
              onChange={e => setForm({ ...form, family_income: e.target.value })}
              required
            />

            <label>Student status</label>
            <select
              style={inputStyle}
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
            >
              <option>Active</option>
              <option>Transferred</option>
              <option>Dropped Out</option>
            </select>

            <button
              style={{ ...buttonStyle(), width: '100%' }}
              disabled={
                loading ||
                attendancePreview === null ||
                !Number.isFinite(attendancePreview)
              }
            >
              {loading
                ? 'Saving...'
                : editingId
                  ? 'Update student'
                  : 'Save student'}
            </button>
          </form>
        </div>
      )}

      <footer style={{
        textAlign: 'center',
        color: muted,
        padding: 20
      }}>
        SchoolTrack · Early support matters
      </footer>
    </div>
  )
}

function Stat({
  label,
  value,
  color
}: {
  label: string
  value: number
  color: string
}) {
  return (
    <div style={{
      background: 'white',
      border: '1px solid #e5eaf1',
      borderRadius: 12,
      padding: 18,
      marginBottom: 14
    }}>
      <p style={{ color: '#64748b', margin: 0 }}>{label}</p>
      <h2 style={{
        color,
        fontSize: 28,
        margin: '8px 0 0'
      }}>
        {value}
      </h2>
    </div>
  )
}

function Bar({
  label,
  value,
  total,
  color,
  suffix = ''
}: {
  label: string
  value: number
  total: number
  color: string
  suffix?: string
}) {
  const width = total > 0
    ? Math.max(0, Math.min(100, value / total * 100))
    : 0

  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 10,
        marginBottom: 5
      }}>
        <span>{label}</span>
        <strong>{value}{suffix}</strong>
      </div>

      <div style={{
        height: 10,
        background: '#e5e7eb',
        borderRadius: 20,
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          width: `${width}%`,
          background: color,
          borderRadius: 20
        }} />
      </div>
    </div>
  )
}

function Risk({ risk }: { risk: string }) {
  const color = risk === 'High'
    ? '#dc2626'
    : risk === 'Medium'
      ? '#d97706'
      : '#16a34a'

  const bg = risk === 'High'
    ? '#fee2e2'
    : risk === 'Medium'
      ? '#fef3c7'
      : '#dcfce7'

  return (
    <span style={{
      background: bg,
      color,
      padding: '5px 9px',
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 700
    }}>
      {risk}
    </span>
  )
}

export default App
