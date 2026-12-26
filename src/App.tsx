import { CalendarDays, Compass, FileText, House, ListChecks, Moon, Sparkles, Sun, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AddOwn } from './pages/AddOwn';
import { Deadlines } from './pages/Deadlines';
import { Detail } from './pages/Detail';
import { Explore } from './pages/Explore';
import { Guide } from './pages/Guide';
import { Home } from './pages/Home';
import { ProfilePage } from './pages/Profile';
import { Resume } from './pages/Resume';
import { Skills } from './pages/Skills';
import { Tracker } from './pages/Tracker';
import { Empty } from './components/ui';
import { useStore } from './store';

const NAV = [
  { to: '/', label: 'Home', icon: House },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/tracker', label: 'Tracker', icon: ListChecks },
  { to: '/deadlines', label: 'Deadlines', icon: CalendarDays },
  { to: '/skills', label: 'Skills', icon: Sparkles },
  { to: '/resume', label: 'Résumé', icon: FileText },
];

function ThemeButton() {
  const [dark, setDark] = useState(() => {
    const chosen = document.documentElement.dataset.theme;
    return chosen ? chosen === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const change = () => {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try {
      localStorage.setItem('opportunity.theme', theme);
    } catch {
      // The theme still changes for this visit.
    }
  };
  return (
    <button className="icon-btn" onClick={change} aria-label={dark ? 'Use light mode' : 'Use dark mode'}>
      {dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </button>
  );
}

export function App() {
  const { data, toast, closeToast, saved } = useStore();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  // A new page starts at the top, and screen readers continue from its content.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <button className="skip" onClick={() => main.current?.focus()}>
        Skip to content
      </button>
      <header className="topbar">
        <div className="topbar-in">
          <Link to="/" className="brand">
            <img src="./icon.svg" alt="" width="30" height="30" />
            OpportUnity
          </Link>
          <nav aria-label="Main">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'}>
                <Icon size={20} aria-hidden />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <ThemeButton />
          <NavLink to="/profile" className="me">
            <UserRound size={18} aria-hidden />
            <span>{data.profile.name.split(' ')[0] || 'Profile'}</span>
          </NavLink>
        </div>
      </header>

      {!saved && (
        <p className="alert" role="alert">
          Your browser is not saving your changes. Leave private mode or free some space, then try again.
        </p>
      )}

      <main ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/opportunity/:id" element={<Detail />} />
          <Route path="/tracker" element={<Tracker />} />
          <Route path="/deadlines" element={<Deadlines />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/add" element={<AddOwn />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="*" element={<Empty title="This page does not exist" action={<Link className="btn primary" to="/">Go to Home</Link>}>The address may be old or mistyped.</Empty>} />
        </Routes>
      </main>

      <footer>
        <p>Your data stays in this browser. Always confirm dates and rules on the official page.</p>
        <p>
          <Link to="/guide">How it works</Link>
          <a href="https://github.com/karthiithanikonda/opportunity">Source code</a>
        </p>
      </footer>

      <div className="toast-area" role="status">
        {toast && (
          <div className="toast" key={toast.id}>
            {toast.text}
            {toast.undo && (
              <button
                onClick={() => {
                  toast.undo?.();
                  closeToast();
                }}
              >
                Undo
              </button>
            )}
            <button aria-label="Close message" onClick={closeToast}>
              <X size={16} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
