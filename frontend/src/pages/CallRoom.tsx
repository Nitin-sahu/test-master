import { Link, useParams } from "react-router-dom";

const MODE_CONFIG = [
  { emoji: "\u{1F4DE}", label: "Voice Call", color: "from-amber-400 to-orange-500" },
  { emoji: "\u{1F4F9}", label: "Video Call", color: "from-primary to-accent" },
  { emoji: "\u{1F4AC}", label: "Chat", color: "from-emerald-400 to-teal-500" },
];

export default function CallRoom() {
  const { roomId } = useParams<{ roomId: string }>();
  const id = Number(roomId ?? 0);
  const cfg = MODE_CONFIG[id % 3] ?? MODE_CONFIG[0];

  return (
    <main className="flex min-h-[calc(100vh-60px)] items-center justify-center px-6">
      <div className="animate-slide-up mx-auto w-full max-w-md rounded-2xl border border-border bg-white p-12 text-center shadow-lg">
        <div className={`mx-auto mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br ${cfg.color} text-4xl shadow-md`}>
          {cfg.emoji}
        </div>
        <h1 className="mb-1 text-2xl font-extrabold text-slate-800">Call Room #{roomId}</h1>
        <p className="text-muted">Internal meeting place &mdash; interview session</p>
        <div className="mt-4 inline-block rounded-full bg-slate-50 px-4 py-1.5 text-xs font-medium text-muted ring-1 ring-border">
          Room ID: {roomId} &middot; {cfg.label}
        </div>
        <div className="mt-8">
          <Link
            to="/virtual-hr"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.97]"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
