import { useState } from 'react';
import { api, type User } from '../api';
import { BrandLink } from '../components/BrandLink';
import { Avatar, Spinner } from '../components/Badges';
import { ThemeToggle } from '../components/ThemeToggle';
import { initials } from '../format';
import { ChevronRightIcon } from '../components/Icons';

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
          <h1 className="hero-title">
            An agent that suggests,
            <br />a supervisor who decides.
          </h1>
          <p className="muted hero-copy">
            Report a problem in plain words. The triage agent reads recent tickets, room history and
            who is available, then proposes a category, priority and technician — nothing is
            assigned until a supervisor approves.
          </p>
          <ol
            className="metro-rail flow-rail"
            aria-label="How it works"
            style={{ ['--progress' as string]: 100 }}
          >
            <li className="station is-done">
              <span className="station-name">Reporter submits</span>
            </li>
            <li className="station is-done">
              <span className="station-name">Agent suggests</span>
            </li>
            <li className="station is-here">
              <span className="station-name">Supervisor decides</span>
            </li>
          </ol>
        </section>

        <section className="login-passes" aria-labelledby="sign-in-title">
          <h2 id="sign-in-title" className="passes-title">
            Pick a ticket to sign in
          </h2>

          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}

          <ul className="queue">
            {DEMO_USERS.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  className={`ticket pass pass-${user.role}`}
                  onClick={() => void signIn(user.id)}
                  disabled={busy !== null}
                >
                  <span className="ticket-body">
                    <Avatar text={initials(user.name)} />
                    <span className="account-text">
                      <span className="account-name">
                        {user.name}
                        <span className="visually-hidden">, {user.role}</span>
                      </span>
                      <span className="account-blurb">{user.blurb}</span>
                    </span>
                  </span>
                  <span className="ticket-stub" aria-hidden="true">
                    <span className="stub-label">Pass</span>
                    <span className="stub-role">{user.role}</span>
                    <span className="stub-enter">
                      {busy === user.id ? (
                        <Spinner />
                      ) : (
                        <>
                          Enter <ChevronRightIcon />
                        </>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <p className="muted small">All data is synthetic — no real student or staff records.</p>
        </section>
      </main>
    </div>
  );
}
