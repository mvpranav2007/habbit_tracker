import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus('');

    try {
      if (mode === 'sign-in') {
        await signIn(email, password);
        setStatus('Signed in successfully.');
      } else {
        await signUp(email, password);
        setStatus('Account created. Check your email if confirmation is required.');
      }
      navigate('/');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12 text-text">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface/90 p-8 shadow-2xl shadow-black/30">
        <div className="mb-8 space-y-2">
          <p className="font-mono text-sm uppercase tracking-[0.35em] text-accentCool">Habit tracker</p>
          <h1 className="font-display text-3xl">Create a calmer routine</h1>
          <p className="text-sm text-muted">Sign in or create an account to keep your habits in sync.</p>
        </div>

        <div className="mb-6 flex rounded-xl border border-border bg-bg/70 p-1">
          {(['sign-in', 'sign-up'] as const).map((option) => (
            <button
              key={option}
              type="button"
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${mode === option ? 'bg-accentCool text-bg' : 'text-muted'}`}
              onClick={() => setMode(option)}
            >
              {option === 'sign-in' ? 'Sign in' : 'Sign up'}
            </button>
          ))}
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm text-muted">
            <span className="mb-2 block">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-border bg-bg px-4 py-3 text-text"
              placeholder="you@example.com"
            />
          </label>
          <label className="block text-sm text-muted">
            <span className="mb-2 block">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-border bg-bg px-4 py-3 text-text"
              placeholder="At least 6 characters"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-accentCool px-4 py-3 font-semibold text-bg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Working…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        {status ? <p className="mt-4 text-sm text-muted">{status}</p> : null}
      </div>
    </div>
  );
}
