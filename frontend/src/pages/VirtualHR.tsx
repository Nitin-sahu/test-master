import { useEffect, useState, type FormEvent } from "react";
import { tasksApi, interviewsApi, type Task, type Interview } from "../api.ts";

const STATUS_STYLE: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  "In Progress": "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  Completed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
};
const STATUS_DOT: Record<string, string> = {
  Pending: "bg-amber-400",
  "In Progress": "bg-blue-400 animate-pulse",
  Completed: "bg-emerald-400",
};
const PRIORITY_STYLE: Record<string, string> = {
  Low: "bg-slate-50 text-slate-600 ring-1 ring-slate-200",
  Medium: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
  High: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
};

function Badge({ label, styles, dot }: { label: string; styles: Record<string, string>; dot?: Record<string, string> }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[label] ?? "bg-slate-50 text-slate-600"}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dot[label] ?? "bg-slate-400"}`} />}
      {label}
    </span>
  );
}

function fmt(d: string) {
  return new Date(d).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function VirtualHR() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [filter, setFilter] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [mode, setMode] = useState("Voice Call");

  async function loadTasks() {
    try { setTasks(await tasksApi.list(filter || undefined)); } catch (e) { console.error(e); }
  }
  async function loadInterviews() {
    try { setInterviews(await interviewsApi.list()); } catch (e) { console.error(e); }
  }

  useEffect(() => { loadTasks(); loadInterviews(); }, []);
  useEffect(() => { loadTasks(); }, [filter]);

  async function updateStatus(id: number, status: string) {
    try { await tasksApi.update(id, { status }); loadTasks(); }
    catch (err) { alert("Failed: " + (err as Error).message); }
  }

  async function handleSchedule(e: FormEvent) {
    e.preventDefault();
    if (!dateTime) { alert("Please select date and time"); return; }
    try {
      await interviewsApi.create({ candidate_name: candidateName, date_time: new Date(dateTime).toISOString(), mode });
      setCandidateName(""); setDateTime(""); setMode("Voice Call");
      loadInterviews();
    } catch (err) { alert("Failed: " + (err as Error).message); }
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-accent via-primary to-primary-dark px-6 py-14 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(255,255,255,0.12),transparent)]" />
        <div className="relative mx-auto max-w-7xl">
          <p className="mb-2 inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold tracking-wider uppercase backdrop-blur-sm">Virtual HR</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Virtual HR Dashboard</h1>
          <p className="mt-2 max-w-md text-white/75">View assigned tasks, update status, and schedule candidate interviews.</p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-2">

          {/* Left — Tasks */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
              <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              My Assigned Tasks
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{tasks.length}</span>
            </h2>

            <div className="mb-5 max-w-xs">
              <div className="relative">
                <svg className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input
                  value={filter} onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter by assignee, e.g. Priya Sharma"
                  className="w-full rounded-xl border border-border bg-bg py-2.5 pr-4 pl-9 text-sm transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </div>

            {tasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center">
                <p className="text-sm text-muted">No assigned tasks found.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((t, i) => (
                  <div key={t.id} className="animate-fade-in rounded-2xl border border-border bg-white p-5 shadow-sm transition-all hover:shadow-md" style={{ animationDelay: `${i * 0.04}s` }}>
                    <h3 className="font-semibold text-slate-800">{t.title}</h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <Badge label={t.status} styles={STATUS_STYLE} dot={STATUS_DOT} />
                      <Badge label={t.priority} styles={PRIORITY_STYLE} />
                    </div>
                    <p className="mt-2 text-xs text-muted">Created {fmt(t.created_at)}</p>

                    {t.status !== "Completed" ? (
                      <div className="mt-4 flex gap-2">
                        {t.status === "Pending" && (
                          <button onClick={() => updateStatus(t.id, "In Progress")}
                            className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.97]">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            Start Task
                          </button>
                        )}
                        <button onClick={() => updateStatus(t.id, "Completed")}
                          className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-[0.97]">
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                          Mark Complete
                        </button>
                      </div>
                    ) : (
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        Completed {t.completed_at && fmt(t.completed_at)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right — Interviews */}
          <div className="space-y-8">
            <div className="animate-fade-in rounded-2xl border border-border bg-white p-6 shadow-sm">
              <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-800">
                <svg className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                Schedule Interview
              </h2>
              <form onSubmit={handleSchedule} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Candidate Name</label>
                  <input value={candidateName} onChange={(e) => setCandidateName(e.target.value)} required
                    placeholder="e.g. Rahul Verma"
                    className="w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Date & Time</label>
                  <input type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} required
                    className="w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Mode</label>
                  <select value={mode} onChange={(e) => setMode(e.target.value)}
                    className="w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none">
                    <option>Voice Call</option>
                    <option>Video Call</option>
                    <option>Chat</option>
                  </select>
                </div>
                <button type="submit" className="rounded-xl bg-gradient-to-r from-accent to-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:brightness-110 active:scale-[0.98]">
                  Schedule Interview
                </button>
              </form>
            </div>

            <div>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
                <svg className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Scheduled Interviews
                <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">{interviews.length}</span>
              </h2>
              {interviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center">
                  <p className="text-sm text-muted">No interviews scheduled yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {interviews.map((iv, i) => (
                    <div key={iv.id} className="animate-fade-in rounded-2xl border border-border bg-white p-4 shadow-sm transition-all hover:shadow-md" style={{ animationDelay: `${i * 0.05}s` }}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-800">{iv.candidate_name}</h3>
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            {iv.mode} &middot; {fmt(iv.date_time)}
                          </p>
                        </div>
                        <a href={iv.internal_room_url}
                          className="shrink-0 rounded-lg bg-gradient-to-r from-primary to-accent px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110">
                          Join Room
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
