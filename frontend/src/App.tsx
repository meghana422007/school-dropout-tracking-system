
import { useEffect, useState, type ReactNode, type FormEvent } from 'react'
import {
  AlertTriangle, Bell, CalendarClock, CheckCircle2, ClipboardList,
  GraduationCap, LayoutDashboard, Phone, Plus, RefreshCw, Search,
  TrendingDown, Users, X, LogOut
} from 'lucide-react'

type Student = {
  id: number
  name: string
  age?: number | null
  grade?: string | null
  attendance?: number | null
  marks?: number | null
  family_income?: number | null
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
  attendance: string
  marks: string
  family_income: string
}

const API = 'https://school-dropout-tracking-system.onrender.com'

const blankForm: StudentForm = {
  name: '',
  age: '',
  grade: '',
  attendance: '',
  marks: '',
  family_income: ''
}

function today() {
  const d = new Date()
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

function safeDate(value: string) {
  if (!value) return 'Not scheduled'
  const d = new Date(value + 'T00:00:00')
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

function isAtRisk(s: Student) {
  return (s.risk_level || '').toLowerCase() !== 'low' ||
    (s.attendance ?? 100) < 75
}

function riskColor(risk: string) {
  const r = (risk || '').toLowerCase()
  if (r === 'high') return 'bg-red-100 text-red-700 ring-red-200'
  if (r === 'medium') return 'bg-amber-100 text-amber-700 ring-amber-200'
  return 'bg-emerald-100 text-emerald-700 ring-emerald-200'
}

function reminderDefault(): Followup {
  return { due: today(), note: '', contacted: false }
}

function suggestedAction(s: Student) {
  if ((s.risk_level || '').toLowerCase() === 'high')
    return 'Contact parent/guardian today and arrange a supportive student check-in.'
  if ((s.attendance ?? 100) < 75)
    return 'Discuss attendance with the student and contact parent/guardian.'
  return 'Check in with the student and schedule a parent conversation.'
}

export default function App() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<StudentForm>(blankForm)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [followups, setFollowups] = useState<Record<number, Followup>>({})
  const [saving, setSaving] = useState(false)

  const [token, setToken] = useState<string | null>(
    localStorage.getItem('schooltrack-token')
  )
  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('schooltrack-followups')
      if (saved) setFollowups(JSON.parse(saved))
    } catch {
      // Ignore invalid stored data
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('schooltrack-followups', JSON.stringify(followups))
  }, [followups])

  function logout() {
    localStorage.removeItem('schooltrack-token')
    setToken(null)
    setStudents([])
    setLoginPassword('')
    setLoginUsername('')
    setError('')
    setLoading(false)
  }

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoginLoading(true)
    setLoginError('')

    try {
      const formData = new URLSearchParams()
      formData.append('username', loginUsername)
      formData.append('password', loginPassword)

      const res = await fetch(`${API}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formData
      })

      if (!res.ok) {
        setLoginError('Incorrect username or password.')
        return
      }

      const data = await res.json()

      localStorage.setItem('schooltrack-token', data.access_token)
      setToken(data.access_token)
      setLoginPassword('')
      await fetchStudents(data.access_token)
    } catch {
      setLoginError('Could not connect to the server.')
    } finally {
      setLoginLoading(false)
    }
  }

  async function fetchStudents(authToken = token) {
    if (!authToken) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`${API}/students`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      })

      if (res.status === 401) {
        logout()
        return
      }

      if (!res.ok) throw new Error()

      const data = await res.json()
      setStudents(data)
    } catch {
      setError('Could not connect to backend. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      void fetchStudents(token)
    } else {
      setLoading(false)
    }
  }, [token])

  const high = students.filter(s =>
    (s.risk_level || '').toLowerCase() === 'high'
  )

  const medium = students.filter(s =>
    (s.risk_level || '').toLowerCase() === 'medium'
  )

  const low = students.filter(s =>
    (s.risk_level || '').toLowerCase() === 'low'
  )

  const atRisk = students.filter(isAtRisk)

  const pending = atRisk.filter(s =>
    !(followups[s.id]?.contacted)
  )

  const overdue = pending.filter(s =>
    (followups[s.id]?.due || today()) < today()
  )

  const dueToday = pending.filter(s =>
    (followups[s.id]?.due || today()) === today()
  )

  const visible = students.filter(s => {
    const matchesSearch =
      `${s.name} ${s.grade || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())

    const r = (s.risk_level || '').toLowerCase()

    const matchesFilter =
      filter === 'All' ||
      (filter === 'At risk' ? isAtRisk(s) : r === filter.toLowerCase())

    return matchesSearch && matchesFilter
  })

  function updateFollowup(id: number, patch: Partial<Followup>) {
    setFollowups(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || reminderDefault()),
        ...patch
      }
    }))
  }

  async function submitStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const payload = {
        name: form.name.trim(),
        age: form.age ? Number(form.age) : null,
        grade: form.grade || null,
        attendance: Number(form.attendance),
        marks: Number(form.marks),
        family_income: form.family_income
          ? Number(form.family_income)
          : 0
      }

      const res = await fetch(`${API}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (res.status === 401) {
        logout()
        return
      }

      if (!res.ok) throw new Error()

      setShowForm(false)
      setForm(blankForm)
      await fetchStudents()
    } catch {
      setError('Could not save student. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // LOGIN SCREEN
  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-5">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-3 text-white">
              <GraduationCap size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">SchoolTrack</h1>
              <p className="text-sm text-slate-500">Teacher login</p>
            </div>
          </div>

          <h2 className="mb-2 text-xl font-bold">Welcome back</h2>
          <p className="mb-6 text-sm text-slate-500">
            Sign in to access the student support dashboard.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block text-sm font-medium">
              Username
              <input
                required
                value={loginUsername}
                onChange={e => setLoginUsername(e.target.value)}
                className="mt-1 block w-full rounded-lg border px-3 py-3"
                placeholder="Enter teacher username"
              />
            </label>

            <label className="block text-sm font-medium">
              Password
              <input
                required
                type="password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                className="mt-1 block w-full rounded-lg border px-3 py-3"
                placeholder="Enter password"
              />
            </label>

            {loginError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loginLoading ? 'Signing in…' : 'Login'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-400">
            SchoolTrack · Student support system
          </p>
        </div>
      </div>
    )
  }

  // DASHBOARD
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-64 flex-col bg-slate-950 px-5 py-7 text-white md:flex">
          <div className="mb-9 flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5">
              <GraduationCap size={24}/>
            </div>
            <div>
              <div className="text-xl font-bold">SchoolTrack</div>
              <div className="text-xs text-slate-400">Student support system</div>
            </div>
          </div>

          <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-3 text-sm">
            <LayoutDashboard size={18}/> Dashboard
          </div>

          <div className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400">
            <Users size={18}/> Students
          </div>

          <div className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400">
            <Bell size={18}/> Follow-up reminders
          </div>

          <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 text-sm font-semibold">Early support matters</div>
            <p className="text-xs leading-5 text-slate-400">
              Use alerts to start supportive conversations—not to label students.
            </p>
          </div>
        </aside>

        {/* MAIN */}
        <main className="w-full flex-1 px-4 py-6 md:px-8 md:py-8">

          {/* HEADER */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm text-slate-500">Teacher workspace</div>
              <h1 className="text-3xl font-bold tracking-tight">
                Student support dashboard
              </h1>
              <p className="mt-1 text-slate-500">
                Identify concerns and plan timely student and parent follow-ups.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => void fetchStudents()}
                className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-50"
              >
                <RefreshCw size={16}/> Refresh
              </button>

              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                <Plus size={17}/> Add student
              </button>

              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                <LogOut size={16}/> Logout
              </button>
            </div>
          </header>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* STATS */}
          <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat title="Total students" value={students.length} icon={<Users/>} color="blue"/>
            <Stat title="High risk" value={high.length} icon={<AlertTriangle/>} color="red"/>
            <Stat title="Medium risk" value={medium.length} icon={<TrendingDown/>} color="amber"/>
            <Stat title="Follow-ups pending" value={pending.length} icon={<CalendarClock/>} color="violet"/>
          </section>

          {/* REMINDERS */}
          <section className="mb-6 grid gap-4 lg:grid-cols-3">

            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 lg:col-span-2">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-red-100 p-2 text-red-700">
                  <Bell size={21}/>
                </div>
                <div className="flex-1">
                  <h2 className="font-bold text-red-900">
                    Parent contact reminders
                  </h2>
                  <p className="mt-1 text-sm text-red-800">
                    Students with risk concerns and an unfinished follow-up.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/80 p-3">
                  <div className="text-xs font-medium text-slate-500">Overdue</div>
                  <div className="mt-1 text-2xl font-bold text-red-700">
                    {overdue.length}
                  </div>
                </div>

                <div className="rounded-xl bg-white/80 p-3">
                  <div className="text-xs font-medium text-slate-500">Due today</div>
                  <div className="mt-1 text-2xl font-bold text-orange-700">
                    {dueToday.length}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs text-red-800">
                Reminder dates are dashboard suggestions, not push notifications.
              </p>
            </div>

            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
                  <ClipboardList size={21}/>
                </div>
                <div>
                  <h2 className="font-bold">Completed contacts</h2>
                  <p className="text-xs text-slate-500">Saved in this browser</p>
                </div>
              </div>

              <div className="mt-4 text-3xl font-bold">
                {atRisk.filter(s => followups[s.id]?.contacted).length}
              </div>

              <div className="mt-2 text-sm text-slate-500">
                Record parent conversations here.
              </div>
            </div>
          </section>

          {/* PRIORITY ACTIONS */}
          <section className="mb-6 rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle className="text-amber-600"/>
              <h2 className="text-lg font-bold">Priority action list</h2>
            </div>

            {atRisk.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
                No students currently flagged. Continue monitoring attendance.
              </div>
            ) : (
              <div className="space-y-3">
                {[...atRisk]
                  .sort((a,b) =>
                    ((a.risk_level || '').toLowerCase() === 'high' ? -1 : 0) -
                    ((b.risk_level || '').toLowerCase() === 'high' ? -1 : 0) ||
                    (a.attendance ?? 100) - (b.attendance ?? 100)
                  )
                  .map(s => {
                    const f = followups[s.id] || reminderDefault()

                    return (
                      <div key={s.id} className="rounded-xl border border-slate-200 p-4">

                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 font-semibold">
                              {s.name}

                              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${riskColor(s.risk_level)}`}>
                                {s.risk_level} risk
                              </span>

                              {(s.attendance ?? 100) < 75 && (
                                <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">
                                  Attendance below 75%
                                </span>
                              )}
                            </div>

                            <div className="mt-1 text-sm text-slate-500">
                              Grade {s.grade || '—'} · Attendance {s.attendance ?? 0}% · Marks {s.marks ?? '—'}
                            </div>

                            <p className="mt-2 text-sm">
                              {suggestedAction(s)}
                            </p>
                          </div>

                          {f.contacted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2 size={14}/> Contacted
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap items-end gap-3">

                          <label className="text-xs font-medium text-slate-600">
                            Follow-up date
                            <input
                              type="date"
                              value={f.due}
                              onChange={e => updateFollowup(s.id, {due:e.target.value})}
                              className="mt-1 block rounded-lg border px-3 py-2 text-sm"
                            />
                          </label>

                          <label className="min-w-48 flex-1 text-xs font-medium text-slate-600">
                            Note (optional)
                            <input
                              value={f.note}
                              onChange={e => updateFollowup(s.id, {note:e.target.value})}
                              placeholder="Call after class / discuss support"
                              className="mt-1 block w-full rounded-lg border px-3 py-2 text-sm"
                            />
                          </label>

                          <button
                            onClick={() => updateFollowup(s.id, {contacted:!f.contacted})}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${f.contacted ? 'border bg-white text-slate-700' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                          >
                            {f.contacted ? (
                              <><RefreshCw size={15}/> Undo</>
                            ) : (
                              <><Phone size={15}/> Mark contacted</>
                            )}
                          </button>
                        </div>

                        <div className="mt-2 text-xs text-slate-500">
                          <CalendarClock size={13} className="mr-1 inline"/>
                          Suggested follow-up: {safeDate(f.due)}
                        </div>
                      </div>
                    )
                  })}
              </div>
            )}
          </section>

          {/* STUDENT TABLE */}
          <section className="rounded-2xl border bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
              <div>
                <h2 className="text-lg font-bold">Student records</h2>
                <p className="text-sm text-slate-500">
                  Review risk category and attendance data.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2 rounded-lg border px-3">
                  <Search size={16} className="text-slate-400"/>
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search name or grade"
                    className="w-40 py-2 text-sm outline-none"
                  />
                </div>

                <select
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  <option>All</option>
                  <option>At risk</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="p-10 text-center text-slate-500">
                Loading student records…
              </div>
            ) : visible.length === 0 ? (
              <div className="p-10 text-center text-slate-500">
                No matching records.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Grade</th>
                      <th className="px-5 py-3">Attendance</th>
                      <th className="px-5 py-3">Marks</th>
                      <th className="px-5 py-3">Risk</th>
                      <th className="px-5 py-3">Follow-up</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {visible.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4 font-semibold">{s.name}</td>
                        <td className="px-5 py-4">{s.grade || '—'}</td>
                        <td className="px-5 py-4">
                          <span className={(s.attendance ?? 100) < 75 ? 'font-bold text-red-700' : ''}>
                            {s.attendance ?? 0}%
                          </span>
                        </td>
                        <td className="px-5 py-4">{s.marks ?? '—'}</td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${riskColor(s.risk_level)}`}>
                            {s.risk_level}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {isAtRisk(s) ? (
                            followups[s.id]?.contacted ? (
                              <span className="text-emerald-700">Completed</span>
                            ) : (
                              <span className="font-medium text-amber-700">
                                {safeDate(followups[s.id]?.due || today())}
                              </span>
                            )
                          ) : (
                            <span className="text-slate-400">Monitor</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t px-5 py-3 text-xs text-slate-500">
              Low risk: {low.length} · Medium risk: {medium.length} · High risk: {high.length}.
              Screening rules are not definitive predictions.
            </div>
          </section>

          <footer className="mt-5 text-center text-xs text-slate-400">
            SchoolTrack · Handle student information confidentially and use alerts to offer support.
          </footer>
        </main>
      </div>

      {/* ADD STUDENT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Add student</h2>
                <p className="text-sm text-slate-500">
                  Enter student information to screen for support needs.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X/>
              </button>
            </div>

            <form onSubmit={submitStudent} className="space-y-4">
              <Field
                label="Student name"
                value={form.name}
                onChange={v => setForm({...form, name:v})}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Age"
                  value={form.age}
                  onChange={v => setForm({...form, age:v})}
                  type="number"
                />
                <Field
                  label="Grade / Class"
                  value={form.grade}
                  onChange={v => setForm({...form, grade:v})}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Attendance (%)"
                  value={form.attendance}
                  onChange={v => setForm({...form, attendance:v})}
                  type="number"
                  required
                />
                <Field
                  label="Marks (%)"
                  value={form.marks}
                  onChange={v => setForm({...form, marks:v})}
                  type="number"
                  required
                />
              </div>

              <Field
                label="Family income (₹, monthly)"
                value={form.family_income}
                onChange={v => setForm({...form, family_income:v})}
                type="number"
              />

              <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                The risk score is a prototype rule using attendance, marks, and income—not a validated prediction.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border px-4 py-2 font-semibold"
                >
                  Cancel
                </button>

                <button
                  disabled={saving}
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  {saving ? 'Saving…' : 'Save student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function Stat({
  title, value, icon, color
}: {
  title: string
  value: number
  icon: ReactNode
  color: string
}) {
  const palette: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-700',
    red: 'bg-red-100 text-red-700',
    amber: 'bg-amber-100 text-amber-700',
    violet: 'bg-violet-100 text-violet-700'
  }

  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{title}</span>
        <div className={`rounded-xl p-2.5 ${palette[color]}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3 text-3xl font-bold">{value}</div>
    </div>
  )
}

function Field({
  label, value, onChange, type = 'text', required = false
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  required?: boolean
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        type={type}
        required={required}
        min={type === 'number' ? 0 : undefined}
        max={type === 'number' && label.includes('%') ? 100 : undefined}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="mt-1 block w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  )
}
