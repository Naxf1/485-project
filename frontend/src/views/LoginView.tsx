import { useState } from 'react';
import { api, type User } from '../api';
import { BrandLink } from '../components/BrandLink';
import { Avatar, Spinner } from '../components/Badges';
import { ThemeToggle } from '../components/ThemeToggle';
import { initials } from '../format';

const DEMO_USERS = [
  {
    id: 'U-17',
    name: 'Sara Al-Harbi',
    role: 'reporter',
    blurb: 'Report problems and follow your tickets',
  },
  {
    id: 'U-18',
    name: 'Omar Al-Qahtani',
    role: 'reporter',
    blurb: 'Second reporter, sees only his own tickets',
  },
  {
    id: 'SUP-01',
    name: 'Khalid Al-Otaibi',
    role: 'supervisor',
    blurb: 'Review the agent’s suggestions and assign work',
  },
];

export function LoginView({ onSignedIn }: { onSignedIn: (user: User) => void }): JSX.Element {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const signIn = async (userId: string): Promise<void> => {
    setBusy(userId);
    setError(null);
    try {
      const { token, user } = await api.login(userId);
      localStorage.setItem('triage.token', token);
      window.location.reload();
      onSignedIn(user);
    } catch {
      setError('That account could not sign in.');
      setBusy(null);
    }
  };

  return (
    <div className="login-page">
      <div className="login-top">
        <BrandLink role={null} />
        <ThemeToggle />
      </div>

      <main className="login-main">
        <section className="login-hero">
          <p className="eyebrow">Campus maintenance triage</p>
          <h1 className="hero-title">
            An agent that suggests,
            <br />a supervisor who decides.
          </h1>
          <p className="muted hero-copy">
            Report a problem in plain words. The triage agent reads recent tickets, room history and
            who is available, then proposes a category, priority and technician — nothing is assigned
            until a supervisor approves.
          </p>
          <ol className="flow" aria-label="How it works">
            <li>
              <span className="flow-num">1</span>Reporter submits
            </li>
            <li>
              <span className="flow-num">2</span>Agent suggests
            </li>
            <li>
              <span className="flow-num">3</span>Supervisor decides
            </li>
          </ol>
        </section>

        <section className="card login-card">
          <h2>Sign in</h2>
          <p className="muted small">
            Pick a demo account. All data is synthetic — no real student or staff records.
          </p>

          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}

          <ul className="plain-list">
            {DEMO_USERS.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  className="account"
                  onClick={() => void signIn(user.id)}
                  disabled={busy !== null}
                >
                  <Avatar text={initials(user.name)} />
                  <span className="account-text">
                    <span className="account-name">
                      {user.name}
                      <span className={`role-tag role-${user.role}`}>{user.role}</span>
                    </span>
                    <span className="account-blurb">{user.blurb}</span>
                  </span>
                  {busy === user.id ? <Spinner /> : <span className="chevron" aria-hidden="true">›</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
