import { Link } from "react-router-dom";

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-dark to-accent px-6 py-20 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(255,255,255,0.15),transparent)]" />
        <div className="relative mx-auto max-w-7xl">
          <p className="mb-3 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold tracking-wider uppercase backdrop-blur-sm">
            Salarite Platform
          </p>
          <h1 className="max-w-2xl text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            Virtual HR + ATS<br />for Modern Hiring
          </h1>
          <p className="mt-4 max-w-lg text-lg text-white/80">
            Employers assign tasks, Virtual HR executes them, schedules interviews — all with real-time updates on a single dashboard.
          </p>
        </div>
      </section>

      {/* Dashboard cards */}
      <main className="mx-auto -mt-10 max-w-7xl px-6 pb-16">
        <div className="grid gap-6 sm:grid-cols-2">
          <Link
            to="/employer"
            className="animate-slide-up group relative overflow-hidden rounded-2xl border border-border bg-white p-8 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-light text-white shadow-sm">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 group-hover:text-primary">
              Employer Dashboard
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Create & assign tasks to Virtual HR, track live task summaries, and monitor the real-time activity feed.
            </p>
            <div className="mt-5 flex items-center text-sm font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
              Open Dashboard
              <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </div>
          </Link>

          <Link
            to="/virtual-hr"
            className="animate-slide-up group relative overflow-hidden rounded-2xl border border-border bg-white p-8 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-light text-white shadow-sm">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 group-hover:text-accent">
              Virtual HR Dashboard
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              View assigned tasks, update status, schedule candidate interviews, and join internal call rooms.
            </p>
            <div className="mt-5 flex items-center text-sm font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100">
              Open Dashboard
              <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </div>
          </Link>
        </div>
      </main>
    </>
  );
}
