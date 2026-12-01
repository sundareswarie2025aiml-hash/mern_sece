import {
  GraduationCapIcon,
  MoonIcon,
  SunIcon,
  UserPlusIcon,
} from './Icons';

export default function Navbar({
  apiStatus,
  theme,
  onToggleTheme,
  onAddStudent,
  onRetryConnection,
}) {
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__brand">
          <div className="navbar__logo" aria-hidden="true">
            <GraduationCapIcon size={24} />
          </div>
          <div>
            <h1 className="navbar__title">StudentHub</h1>
            <p className="navbar__subtitle">Full-Stack Student Directory &amp; Records</p>
          </div>
        </div>

        <div className="navbar__actions">
          <button
            type="button"
            className={`status-pill status-pill--${apiStatus}`}
            onClick={onRetryConnection}
            title={
              apiStatus === 'online'
                ? 'Connected to Express API — click to refresh'
                : 'Click to check API connection'
            }
          >
            <span className="status-pill__dot" />
            <span>
              {apiStatus === 'online'
                ? 'API Online'
                : apiStatus === 'checking'
                  ? 'Connecting...'
                  : 'API Offline'}
            </span>
          </button>

          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>

          <button
            type="button"
            className="btn btn--primary"
            onClick={onAddStudent}
          >
            <UserPlusIcon size={17} />
            <span>Add Student</span>
          </button>
        </div>
      </div>
    </header>
  );
}
