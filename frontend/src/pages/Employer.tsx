import { useEffect, useRef, useState, type FormEvent } from "react";
import { tasksApi, activityApi, type Task, type Activity } from "../api.ts";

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

const SUMMARY = [
  { key: "Pending", icon: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  ), color: "from-amber-400 to-orange-400", text: "text-amber-600" },
  { key: "In Progress", icon: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
  ), color: "from-blue-400 to-indigo-500", text: "text-blue-600" },
  { key: "Completed", icon: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  ), color: "from-emerald-400 to-teal-500", text: "text-emerald-600" },
];

export default function Employer() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [assignedTo, setAssignedTo] = useState("");
  const wsRef = useRef<WebSocket | null>(null);

  async function loadTasks() {
    try { setTasks(await tasksApi.list()); } catch (e) { console.error(e); }
  }

  useEffect(() => {
    loadTasks();
    activityApi.list().then(setActivity).catch(console.error);
    const interval = setInterval(loadTasks, 5000);

    function connect() {
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${proto}//${location.host}/ws/activity`);
      wsRef.current = ws;
      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data);
          if (data.type === "activity" && data.items) setActivity(data.items);
        } catch { /* ignore */ }
      };
      ws.onclose = () => setTimeout(connect, 3000);
      ws.onerror = () => ws.close();
      const ping = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send("ping");
      }, 25000);
      ws.addEventListener("close", () => clearInterval(ping));
    }
    connect();
    return () => { clearInterval(interval); wsRef.current?.close(); };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await tasksApi.create({ title, priority, assigned_to: assignedTo });
      setTitle(""); setPriority("Medium"); setAssignedTo("");
      loadTasks();
    } catch (err) { alert("Failed: " + (err as Error).message); }
  }

  const counts: Record<string, number> = {
    Pending: tasks.filter((t) => t.status === "Pending").length,
    "In Progress": tasks.filter((t) => t.status === "In Progress").length,
    Completed: tasks.filter((t) => t.status === "Completed").length,
  };

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-dark to-accent px-6 py-14 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(255,255,255,0.12),transparent)]" />
        <div className="relative mx-auto max-w-7xl">
          <p className="mb-2 inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold tracking-wider uppercase backdrop-blur-sm">Employer</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Employer Dashboard</h1>
          <p className="mt-2 max-w-md text-white/75">Create tasks, assign to Virtual HR, and track real-time activity across your hiring pipeline.</p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SUMMARY.map((s, i) => (
            <div key={s.key} className="animate-slide-up rounded-2xl border border-border bg-white p-5 shadow-sm" style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted">{s.key}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${s.color} text-white shadow-sm`}>
                  {s.icon}
                </div>
              </div>
              <div className={`mt-2 text-3xl font-extrabold ${s.text}`}>{counts[s.key]}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Left column */}
          <div className="space-y-8">
            {/* Create Task */}
            <div className="animate-fade-in rounded-2xl border border-border bg-white p-6 shadow-sm">
              <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-800">
                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                Create Task
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Task Title</label>
                  <input
                    value={title} onChange={(e) => setTitle(e.target.value)} required
                    placeholder="e.g. Screen resumes from Naukri portal"
                    className="w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Priority</label>
                    <select
                      value={priority} onChange={(e) => setPriority(e.target.value)}
                      className="w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Assign To</label>
                    <input
                      value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} required
                      placeholder="e.g. Priya Sharma"
                      className="w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-sm transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    />
                  </div>
                </div>
                <button type="submit" className="rounded-xl bg-gradient-to-r from-primary to-primary-dark px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:brightness-110 active:scale-[0.98]">
                  Create Task
                </button>
              </form>
            </div>

            {/* All Tasks */}
            <div>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                All Tasks
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{tasks.length}</span>
              </h2>
              {tasks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center">
                  <p className="text-sm text-muted">No tasks yet. Create one above to get started.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tasks.map((t, i) => (
                    <div key={t.id} className="animate-fade-in rounded-2xl border border-border bg-white p-4 shadow-sm transition-all hover:shadow-md" style={{ animationDelay: `${i * 0.04}s` }}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-800">{t.title}</h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <Badge label={t.status} styles={STATUS_STYLE} dot={STATUS_DOT} />
                            <Badge label={t.priority} styles={PRIORITY_STYLE} />
                          </div>
                        </div>
                        <span className="shrink-0 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-muted">{t.assigned_to}</span>
                      </div>
                      <p className="mt-2.5 text-xs text-muted">
                        Created {fmt(t.created_at)}
                        {t.completed_at && <> &middot; Completed {fmt(t.completed_at)}</>}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right — Activity Feed */}
          <div className="animate-slide-up" style={{ animationDelay: "0.15s" }}>
            <div className="sticky top-20">
              <h2 className="mb-1 flex items-center gap-2 text-lg font-bold text-slate-800">
                <svg className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Activity Feed
              </h2>
              <p className="mb-4 text-xs text-muted">Real-time updates from Virtual HR</p>
              <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
                {activity.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted">No activity yet.</p>
                ) : (
                  <div className="max-h-[520px] space-y-0 overflow-y-auto">
                    {activity.map((a, i) => (
                      <div key={a.id} className="group relative border-b border-border/60 py-3 pl-5 last:border-0">
                        <span className={`absolute top-4.5 left-0 h-2 w-2 rounded-full ${i === 0 ? "bg-accent animate-pulse" : "bg-slate-300"}`} />
                        <p className="text-sm leading-snug text-slate-700">{a.message}</p>
                        <p className="mt-0.5 text-xs text-muted">{fmt(a.created_at)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
