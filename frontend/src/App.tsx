
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  AlertTriangle, Bell, CheckCircle2, ClipboardList,
  GraduationCap, LayoutDashboard, Plus, RefreshCw,
  TrendingDown, Users, X, LogOut, Pencil, Trash2, Download
} from 'lucide-react'

type Student = {
  id: number
  name: string
  age?: number | null
  grade?: string | null
  parent_phone?: string | null
  present_days?: number
  working_days?: number
  attendance: number
  marks: number
  family_income: number
  risk_level: string
}

type Followup = {
  due: string
  note: string
  contacted: boolean
}

type StudentForm = {
  name: string
  age: string
  grade: string
  parent_phone: string
  present_days: string
  working_days: string
  marks: string
  family_income: string
}

const API = 'https://school-dropout-tracking-system.onrender.com'
const FOLLOWUP_KEY = 'schooltrack-followups'

const emptyForm: StudentForm = {
  name: '',
  age: '',
  grade: '',
  parent_phone: '',
  present_days: '',
  working_days: '',
  marks: '',
  family_income: ''
}

function today() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString().split('T')[0]
}

function getFollowups(): Record<number, Followup> {
  try {
    return JSON.parse(localStorage.getItem(FOLLOWUP_KEY) || '{}')
  } catch {
    return {}
  }
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('schooltrack-token') || '')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [followups, setFollowups] = useState<Record<number, Followup>>(getFollowups)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<StudentForm>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<Student | null>(null)

  useEffect(() => {
    localStorage.setItem(FOLLOWUP_KEY, JSON.stringify(followups))
  }, [followups])

  useEffect(() => {
    if (token) loadStudents()
  }, [token])

  async function login(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const body = new URLSearchParams()
      body.append('username', username)
      body.append('password', password)

      const res = await fetch(`${API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      })

      if (!res.ok) throw new Error('Invalid username or password')

      const data = await res.json()
      localStorage.setItem('schooltrack-token', data.access_token)
      setToken(data.access_token)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  async function loadStudents() {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`${API}/students`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (res.status === 401) {
        logout()
        throw new Error('Session expired. Please log in again.')
      }

      if (!res.ok) throw new Error('Unable to load students')

      setStudents(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Loading failed')
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('schooltrack-token')
    setToken('')
    setStudents([])
    setSelected(null)
  }

  function saveFollowup(id: number, update: Partial<Followup>) {
    setFollowups(prev => ({
      ...prev,
      [id]: {
        due: prev[id]?.due || '',
        note: prev[id]?.note || '',
        contacted: prev[id]?.contacted || false,
        ...update
      }
    }))
  }

  function openAddForm() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setShowForm(true)
  }

  function openEditForm(student: Student) {
    setEditingId(student.id)
    setForm({
      name: student.name || '',
      age: student.age != null ? String(student.age) : '',
      grade: student.grade || '',
      parent_phone: student.parent_phone || '',
      present_days: String(student.present_days ?? ''),
      working_days: String(student.working_days ?? ''),
      marks: String(student.marks ?? ''),
      family_income: String(student.family_income ?? '')
    })
    setSelected(null)
    setError('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  async function saveStudent(e: FormEvent) {
    e.preventDefault()
    setError('')

    const working = Number(form.working_days)
    const present = Number(form.present_days)
    const marks = Number(form.marks)
    const income = Number(form.family_income)
    const age = form.age ? Number(form.age) : null

    if (!form.name.trim()) {
      setError('Please enter the student name.')
      return
    }

    if (!Number.isInteger(working) || working <= 0 ||
        !Number.isInteger(present) || present < 0 || present > working) {
      setError('Enter valid attendance days. Present days cannot exceed working days.')
      return
    }

    if (form.age && (!Number.isInteger(age) || Number(age) <= 0)) {
      setError('Please enter a valid age.')
      return
    }

    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
      setError('Marks must be between 0 and 100.')
      return
    }

    if (!Number.isFinite(income) || income < 0) {
      setError('Please enter a valid family income.')
      return
    }

    const payload = {
      name: form.name.trim(),
      age,
      grade: form.grade.trim(),
      parent_phone: form.parent_phone.trim(),
      present_days: present,
      working_days: working,
      marks,
      family_income: income
    }

    try {
      setLoading(true)

      const isEditing = editingId !== null
      const url = isEditing
        ? `${API}/students/${editingId}`
        : `${API}/students`

      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || (isEditing
          ? 'Failed to update student'
          : 'Failed to add student'))
      }

      closeForm()
      await loadStudents()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save student')
    } finally {
      setLoading(false)
    }
  }

  async function deleteStudent(student: Student) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.name}? This action cannot be undone.`
    )

    if (!confirmed) return

    setError('')

    try {
      setLoading(true)

      const res = await fetch(`${API}/students/${student.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'Failed to delete student')
      }

      setFollowups(prev => {
        const updated = { ...prev }
        delete updated[student.id]
        return updated
      })

      setSelected(null)
      await loadStudents()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete student')
    } finally {
      setLoading(false)
    }
  }

  function isAtRisk(student: Student) {
    const risk = student.risk_level?.toLowerCase()
    return risk === 'high' || risk === 'medium'
  }

  const high = students.filter(s => s.risk_level?.toLowerCase() === 'high')
  const medium = students.filter(s => s.risk_level?.toLowerCase() === 'medium')

  const pending = students.filter(s => {
    const f = followups[s.id]
    return isAtRisk(s) && (!f || !f.contacted)
  })

  const overdue = pending.filter(s =>
    followups[s.id]?.due && followups[s.id].due < today()
  )

  const dueToday = pending.filter(s =>
    followups[s.id]?.due === today()
  )

  const filteredStudents = students.filter(s => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.grade || '').toLowerCase().includes(search.toLowerCase())

    const risk = s.risk_level?.toLowerCase()
    const matchesFilter =
      filter === 'All' ||
      risk === filter.toLowerCase() ||
      (filter === 'At risk' && isAtRisk(s))

    return matchesSearch && matchesFilter
  })

  const present = Number(form.present_days)
  const working = Number(form.working_days)

  const attendancePreview =
    form.present_days !== '' &&
    form.working_days !== '' &&
    working > 0 &&
    present >= 0 &&
    present <= working
      ? Number(((present / working) * 100).toFixed(2))
      : null

  function exportCSV() {
    if (students.length === 0) {
      setError('There are no student records to export.')
      return
    }

    const headers = [
      'ID', 'Name', 'Age', 'Grade', 'Parent Phone',
      'Present Days', 'Working Days', 'Attendance',
      'Marks', 'Family Income', 'Risk Level'
    ]

    const rows = students.map(s => [
      s.id,
      s.name,
      s.age ?? '',
      s.grade ?? '',
      s.parent_phone ?? '',
      s.present_days ?? '',
      s.working_days ?? '',
      s.attendance,
      s.marks,
      s.family_income,
      s.risk_level
    ])

    const escapeCSV = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`

    const csv = [headers, ...rows]
      .map(row => row.map(escapeCSV).join(','))
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'schooltrack-students.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f4f7fb',
      color: '#172033',
      fontFamily: 'Arial, sans-serif',
      padding: '24px',
      boxSizing: 'border-box' as const
    },
    card: {
      background: 'white',
      borderRadius: '14px',
      padding: '20px',
      border: '1px solid #e5eaf1',
      marginBottom: '16px'
    },
    button: {
      background: '#2563eb',
      color: 'white',
      border: 'none',
      padding: '10px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: 600
    },
    input: {
      width: '100%',
      padding: '11px',
      border: '1px solid #d6deea',
      borderRadius: '8px',
      boxSizing: 'border-box' as const,
      marginTop: '6px',
      marginBottom: '14px'
    },
    muted: { color: '#64748b', fontSize: '13px' }
  }

  if (!token) {
    return (
      <div style={{
        ...styles.page,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ ...styles.card, width: '100%', maxWidth: '420px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <GraduationCap size={42} color="#2563eb" />
            <h1>SchoolTrack</h1>
            <p style={styles.muted}>Student support system</p>
          </div>

          <form onSubmit={login}>
            <label>Username</label>
            <input
              style={styles.input}
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              style={styles.input}
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            {error && <p style={{ color: '#dc2626' }}>{error}</p>}

            <button
              type="submit"
              style={{ ...styles.button, width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <GraduationCap color="#2563eb" size={36} />
          <div>
            <h1 style={{ margin: 0 }}>SchoolTrack</h1>
            <p style={{ ...styles.muted, margin: '4px 0' }}>Teacher workspace</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            style={styles.button}
            onClick={loadStudents}
            disabled={loading}
          >
            <RefreshCw size={16} /> Refresh
          </button>

          <button style={styles.button} onClick={openAddForm}>
            <Plus size={16} /> Add student
          </button>

          <button
            style={styles.button}
            onClick={exportCSV}
          >
            <Download size={16} /> Export CSV
          </button>

          <button
            style={{ ...styles.button, background: '#64748b' }}
            onClick={logout}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      <div style={{
        ...styles.card,
        background: '#eff6ff',
        borderColor: '#bfdbfe'
      }}>
        <h2 style={{ marginTop: 0 }}>
          <LayoutDashboard size={20} /> Student support dashboard
        </h2>
        <p style={{ marginBottom: 0 }}>
          Identify concerns and plan timely student and parent follow-ups.
        </p>
        <p style={{ marginBottom: 0, color: '#1d4ed8', fontSize: '13px' }}>
          Early support matters — Use alerts to start supportive conversations,
          not to label students.
        </p>
      </div>

      {error && (
        <div style={{
          ...styles.card,
          background: '#fef2f2',
          color: '#b91c1c'
        }}>
          {error}
          <button
            onClick={() => setError('')}
            style={{ float: 'right', border: 'none', background: 'transparent', cursor: 'pointer' }}
            aria-label="Close error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
        gap: '16px'
      }}>
        <Stat icon={<Users />} label="Total students" value={students.length} />
        <Stat icon={<AlertTriangle />} label="High risk" value={high.length} color="#dc2626" />
        <Stat icon={<TrendingDown />} label="Medium risk" value={medium.length} color="#d97706" />
        <Stat icon={<Bell />} label="Follow-ups pending" value={pending.length} color="#2563eb" />
      </div>

      <div style={styles.card}>
        <h2><Bell size={20} /> Parent contact reminders</h2>
        <p style={styles.muted}>
          Students with risk concerns and an unfinished follow-up.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))',
          gap: '12px'
        }}>
          <Stat label="Overdue" value={overdue.length} color="#dc2626" />
          <Stat label="Due today" value={dueToday.length} color="#d97706" />
          <Stat label="Pending" value={pending.length} color="#2563eb" />
        </div>

        <p style={styles.muted}>
          Reminder dates are dashboard suggestions, not push notifications.
        </p>

        {pending.length === 0 ? (
          <p>No pending parent follow-ups.</p>
        ) : pending.map(s => (
          <div key={s.id} style={{
            border: '1px solid #e5eaf1',
            borderRadius: '10px',
            padding: '14px',
            marginTop: '12px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px'
            }}>
              <strong>{s.name}</strong>
              <RiskBadge risk={s.risk_level} />
            </div>

            <p style={styles.muted}>
              Grade: {s.grade || 'Not specified'} · Attendance: {s.attendance}%
            </p>

            <label>Follow-up date</label>
            <input
              type="date"
              style={styles.input}
              value={followups[s.id]?.due || ''}
              onChange={e => saveFollowup(s.id, { due: e.target.value })}
            />

            <label>Follow-up note</label>
            <input
              style={styles.input}
              placeholder="Enter parent contact notes"
              value={followups[s.id]?.note || ''}
              onChange={e => saveFollowup(s.id, { note: e.target.value })}
            />

            <button
              style={{
                ...styles.button,
                background: followups[s.id]?.contacted ? '#16a34a' : '#64748b'
              }}
              onClick={() => saveFollowup(s.id, {
                contacted: !followups[s.id]?.contacted
              })}
            >
              <CheckCircle2 size={16} />
              {followups[s.id]?.contacted
                ? 'Contact completed'
                : 'Mark contact completed'}
            </button>
          </div>
        ))}
      </div>

      <div style={styles.card}>
        <h2><ClipboardList size={20} /> Student records</h2>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px'
        }}>
          <input
            style={{
              ...styles.input,
              flex: 1,
              minWidth: '180px',
              marginBottom: 0
            }}
            placeholder="Search student or grade..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            style={{
              ...styles.input,
              width: '160px',
              marginBottom: 0
            }}
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option>All</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
            <option>At risk</option>
          </select>
        </div>

        {filteredStudents.length === 0 ? (
          <p>No students found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: '700px'
            }}>
              <thead>
                <tr>
                  {['Name', 'Grade', 'Attendance', 'Marks', 'Income', 'Risk'].map(h => (
                    <th key={h} style={{
                      textAlign: 'left',
                      padding: '12px',
                      borderBottom: '1px solid #e5eaf1'
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(s => (
                  <tr
                    key={s.id}
                    onClick={() => setSelected(s)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{s.name}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{s.grade || '-'}</td>
                    <td style={{
                      padding: '12px',
                      borderBottom: '1px solid #eee',
                      color: s.attendance < 75 ? '#dc2626' : '#16a34a',
                      fontWeight: 600
                    }}>{s.attendance}%</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{s.marks}%</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>₹{s.family_income}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                      <RiskBadge risk={s.risk_level} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15,23,42,0.55)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '16px',
          zIndex: 100
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            width: '100%',
            maxWidth: '520px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2>{editingId !== null ? 'Edit student' : 'Add student'}</h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveStudent}>
              <label>Student name *</label>
              <input
                style={styles.input}
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />

              <label>Age</label>
              <input
                style={styles.input}
                type="number"
                min="1"
                value={form.age}
                onChange={e => setForm({ ...form, age: e.target.value })}
              />

              <label>Grade / Class</label>
              <input
                style={styles.input}
                value={form.grade}
                onChange={e => setForm({ ...form, grade: e.target.value })}
              />

              <label>Parent mobile number</label>
              <input
                style={styles.input}
                type="tel"
                placeholder="+91XXXXXXXXXX"
                value={form.parent_phone}
                onChange={e => setForm({ ...form, parent_phone: e.target.value })}
              />

              <div style={{
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '16px'
              }}>
                <h3 style={{ marginTop: 0 }}>Attendance calculation</h3>

                <label>Days present *</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0"
                  step="1"
                  value={form.present_days}
                  onChange={e => setForm({ ...form, present_days: e.target.value })}
                  required
                />

                <label>Total working days *</label>
                <input
                  style={styles.input}
                  type="number"
                  min="1"
                  step="1"
                  value={form.working_days}
                  onChange={e => setForm({ ...form, working_days: e.target.value })}
                  required
                />

                <div style={{
                  padding: '14px',
                  background: 'white',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <p style={{ margin: '0 0 5px', color: '#64748b' }}>
                    Calculated attendance
                  </p>

                  <h2 style={{
                    margin: 0,
                    color: attendancePreview !== null && attendancePreview < 75
                      ? '#dc2626' : '#16a34a'
                  }}>
                    {attendancePreview !== null
                      ? `${attendancePreview}%`
                      : '--'}
                  </h2>

                  {attendancePreview !== null && (
                    <p style={{
                      marginBottom: 0,
                      color: attendancePreview < 75 ? '#dc2626' : '#16a34a'
                    }}>
                      {attendancePreview < 75
                        ? '⚠ Below 75% — attention needed'
                        : '✓ Attendance at or above 75%'}
                    </p>
                  )}
                </div>
              </div>

              <label>Marks percentage *</label>
              <input
                style={styles.input}
                type="number"
                min="0"
                max="100"
                value={form.marks}
                onChange={e => setForm({ ...form, marks: e.target.value })}
                required
              />

              <label>Family income (₹) *</label>
              <input
                style={styles.input}
                type="number"
                min="0"
                value={form.family_income}
                onChange={e => setForm({ ...form, family_income: e.target.value })}
                required
              />

              <button
                type="submit"
                style={{ ...styles.button, width: '100%' }}
                disabled={loading || attendancePreview === null}
              >
                {loading
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update student'
                    : 'Save student'}
              </button>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15,23,42,0.55)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '16px',
          zIndex: 100
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            width: '100%',
            maxWidth: '450px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <button
              style={{ float: 'right' }}
              onClick={() => setSelected(null)}
              aria-label="Close student details"
            >
              <X />
            </button>

            <h2>{selected.name}</h2>
            <p>Grade: {selected.grade || '-'}</p>
            <p>Parent phone: {selected.parent_phone || 'Not provided'}</p>
            <p>Age: {selected.age || '-'}</p>
            <p>Days present: {selected.present_days ?? '-'}</p>
            <p>Working days: {selected.working_days ?? '-'}</p>
            <p>Attendance: {selected.attendance}%</p>
            <p>Marks: {selected.marks}%</p>
            <p>Family income: ₹{selected.family_income}</p>
            <p>Risk level: <RiskBadge risk={selected.risk_level} /></p>

            {selected.attendance < 75 && (
              <p style={{ color: '#dc2626' }}>
                <AlertTriangle size={16} /> Attendance is below 75%.
              </p>
            )}

            <div style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
              marginTop: '20px'
            }}>
              <button
                style={styles.button}
                onClick={() => openEditForm(selected)}
                disabled={loading}
              >
                <Pencil size={16} /> Edit student
              </button>

              <button
                style={{ ...styles.button, background: '#dc2626' }}
                onClick={() => deleteStudent(selected)}
                disabled={loading}
              >
                <Trash2 size={16} /> Delete student
              </button>

              <button
                style={{ ...styles.button, background: '#64748b' }}
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <footer style={{
        textAlign: 'center',
        ...styles.muted,
        padding: '16px'
      }}>
        SchoolTrack · Early support matters
      </footer>
    </div>
  )
}

function Stat({
  icon, label, value, color = '#2563eb'
}: {
  icon?: ReactNode
  label: string
  value: number
  color?: string
}) {
  return (
    <div style={{
      background: 'white',
      border: '1px solid #e5eaf1',
      borderRadius: '14px',
      padding: '20px'
    }}>
      <div style={{ color, marginBottom: '10px' }}>{icon}</div>
      <p style={{ color: '#64748b', margin: '0 0 6px' }}>{label}</p>
      <h2 style={{ fontSize: '28px', margin: 0, color }}>{value}</h2>
    </div>
  )
}

function RiskBadge({ risk }: { risk: string }) {
  const r = (risk || 'Low').toLowerCase()
  const color = r === 'high'
    ? '#dc2626'
    : r === 'medium'
      ? '#d97706'
      : '#16a34a'

  const background = r === 'high'
    ? '#fee2e2'
    : r === 'medium'
      ? '#fef3c7'
      : '#dcfce7'

  return (
    <span style={{
      display: 'inline-block',
      background,
      color,
      padding: '5px 10px',
      borderRadius: '20px',
      fontWeight: 600,
      fontSize: '12px'
    }}>
      {risk || 'Low'}
    </span>
  )
}

export default App
