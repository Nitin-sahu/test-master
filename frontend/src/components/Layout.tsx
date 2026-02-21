import { Link, NavLink, Outlet } from "react-router-dom";

export default function Layout() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
      isActive
        ? "bg-primary/10 text-primary"
        : "text-slate-600 hover:text-primary hover:bg-primary/5"
    }`;

  return (
    <div className="min-h-screen bg-bg">
      <header className="glass sticky top-0 z-50 border-b border-border/60">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-sm font-bold text-white shadow-sm">
              S
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-800">
              Salarite
            </span>
          </Link>
          <div className="flex items-center gap-1.5">
            <NavLink to="/employer" className={linkClass}>
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                Employer
              </span>
            </NavLink>
            <NavLink to="/virtual-hr" className={linkClass}>
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Virtual HR
              </span>
            </NavLink>
          </div>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
