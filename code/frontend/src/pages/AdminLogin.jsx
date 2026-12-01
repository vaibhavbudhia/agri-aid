import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import apiRequest from '../api/client';
import { IconShield, IconSprout } from '../components/icons';

const DEV_ADMIN_PHONE = import.meta.env.VITE_DEV_ADMIN_PHONE || '9000000000';
const DEV_ADMIN_PASSWORD = import.meta.env.VITE_DEV_ADMIN_PASSWORD || 'Admin@123';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const nextPath =
    location.state?.from && location.state.from !== '/admin/login'
      ? location.state.from
      : '/admin';

  async function signIn(loginIdentifier, loginPassword) {
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/admin/login', {
        method: 'POST',
        body: { identifier: loginIdentifier, password: loginPassword },
      });
      localStorage.setItem('agriaid_token', data.token);
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    signIn(identifier, password);
  }

  function handleDevFill() {
    setIdentifier(DEV_ADMIN_PHONE);
    setPassword(DEV_ADMIN_PASSWORD);
    setError('');
  }

  return (
    <div className="auth-page">
      <section className="auth-showcase auth-showcase--admin" aria-hidden="true">
        <div className="auth-showcase-brand">
          <span><IconSprout /></span> agriaid
        </div>
        <div className="auth-orbit auth-orbit--one" />
        <div className="auth-orbit auth-orbit--two" />
        <svg className="auth-hills" viewBox="0 0 800 220" preserveAspectRatio="none">
          <path d="M0 140 Q 180 65 390 128 T 800 96 L 800 220 L 0 220 Z" fill="#5fb367" opacity="0.24" />
          <path d="M0 165 Q 230 105 470 155 T 800 132 L 800 220 L 0 220 Z" fill="#8fd06e" opacity="0.3" />
          <path d="M0 190 Q 260 150 540 185 T 800 168 L 800 220 L 0 220 Z" fill="#bfe27b" opacity="0.38" />
        </svg>
        <div className="auth-showcase-copy">
          <div className="auth-kicker">ADMINISTRATION PORTAL</div>
          <h1>Keep community services accurate and trusted.</h1>
          <p>Review incoming crop insurance claims, maintain active government schemes, and manage platform accounts.</p>
          <div className="auth-eco-pills">
            <span className="auth-eco-pill">Claim review</span>
            <span className="auth-eco-pill">Scheme catalogue</span>
            <span className="auth-eco-pill">User governance</span>
          </div>
        </div>
        <div className="auth-field-art">
          <IconShield style={{ width: 18, height: 18 }} />
          <span>Restricted to verified AgriAid administrators</span>
        </div>
      </section>

      <main className="auth-panel">
        <div className="auth-form-wrap auth-form-wrap--login">
          <Link className="auth-brand" to="/login">
            <span><IconShield /></span> agriaid admin
          </Link>
          <div className="auth-heading">
            <div className="auth-kicker">ADMINISTRATOR ACCESS</div>
            <h1>Admin sign in</h1>
            <p>Enter your administrator phone or email to open the admin console.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="admin-identifier">Phone or email</label>
              <input
                id="admin-identifier"
                className="input"
                autoComplete="username"
                placeholder="e.g. 9000000000 or admin@agriaid.local"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                className="input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="alert alert-error">{error}</p>}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in to Admin'}
            </button>
          </form>

          {import.meta.env.DEV && (
            <div className="auth-dev-box">
              <div>
                <strong>Local dev admin</strong>
                <div className="helper-text">
                  Phone <code>{DEV_ADMIN_PHONE}</code> · Password <code>{DEV_ADMIN_PASSWORD}</code>
                </div>
              </div>
              <div className="auth-dev-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleDevFill}
                  disabled={loading}
                >
                  Fill
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => signIn(DEV_ADMIN_PHONE, DEV_ADMIN_PASSWORD)}
                  disabled={loading}
                >
                  Quick admin login
                </button>
              </div>
            </div>
          )}

          <p className="helper-text auth-footer">
            Not an administrator? <Link to="/login">Go to user login</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
