import { useState } from 'react';
import { Link } from 'react-router-dom';
import HabitList from '../components/HabitList';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [habitCount, setHabitCount] = useState(0);

  return (
    <div className="min-h-screen bg-bg px-4 py-6 text-text sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="rounded-2xl border border-border bg-surface/90 p-6 shadow-2xl shadow-black/20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-sm uppercase tracking-[0.35em] text-accentCool">Dashboard</p>
              <h1 className="font-display text-3xl">Your habit momentum</h1>
              <p className="mt-1 text-sm text-muted">{user?.email ?? 'Signed in'}</p>
            </div>
            <div className="flex gap-3">
              <Link to="/stats" className="rounded-xl border border-border px-4 py-2 text-sm text-text">Stats</Link>
              <button type="button" onClick={() => signOut()} className="rounded-xl bg-accentHot px-4 py-2 text-sm font-semibold text-bg">
                Sign out
              </button>
            </div>
          </div>
        </header>

        <div className="rounded-2xl border border-border bg-surface/80 p-4 text-sm text-muted">
          <p>Track habits with a clean, daily calendar and see the streaks grow over time.</p>
          <p className="mt-1 font-mono text-xs">Habits tracked: {habitCount}</p>
        </div>

        <HabitList onHabitCountChange={setHabitCount} />
      </div>
    </div>
  );
}
