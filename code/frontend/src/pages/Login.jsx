import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import apiRequest from '../api/client';
import { IconSprout } from '../components/icons';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: { phone, password } });
      localStorage.setItem('agriaid_token', data.token);
      const target = location.state?.from || (data.role === 'admin' ? '/admin' : '/dashboard');
      navigate(target);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-showcase" aria-hidden="true">
        <div className="auth-showcase-brand">
          <span><IconSprout /></span> agriaid
        </div>
        <div className="auth-orbit auth-orbit--one" />
        <div className="auth-orbit auth-orbit--two" />
        <svg className="auth-hills" viewBox="0 0 800 220" preserveAspectRatio="none">
          <path d="M0 140 Q 180 65 390 128 T 800 96 L 800 220 L 0 220 Z" fill="#5fb367" opacity="0.32" />
          <path d="M0 165 Q 230 105 470 155 T 800 132 L 800 220 L 0 220 Z" fill="#8fd06e" opacity="0.38" />
          <path d="M0 190 Q 260 150 540 185 T 800 168 L 800 220 L 0 220 Z" fill="#bfe27b" opacity="0.48" />
        </svg>
        <div className="auth-showcase-copy">
          <div className="auth-kicker">MADE FOR THE FIELD</div>
          <h1>Your farm network, always close by.</h1>
          <p>Manage bookings, support and services from one calm, simple place.</p>
          <div className="auth-eco-pills">
            <span className="auth-eco-pill">Machinery sharing</span>
            <span className="auth-eco-pill">Local labour</span>
            <span className="auth-eco-pill">Crop ledger</span>
            <span className="auth-eco-pill">Schemes &amp; claims</span>
          </div>
        </div>
        <div className="auth-field-art">
          <IconSprout style={{ width: 18, height: 18 }} />
          <span>Built for connected farming communities</span>
        </div>
      </section>
      <main className="auth-panel">
        <div className="auth-form-wrap auth-form-wrap--login">
          <Link className="auth-brand" to="/">
            <span><IconSprout /></span> agriaid
          </Link>
          <div className="auth-heading">
            <div className="auth-kicker">WELCOME BACK</div>
            <h1>Good to see you.</h1>
            <p>Log in to continue to your AgriAid account.</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="phone">Phone</label>
              <input id="phone" className="input" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="password">Password</label>
              <input id="password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p className="alert alert-error">{error}</p>}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>
          <p className="helper-text auth-footer">
            New here? <Link to="/register">Create an account</Link>
          </p>
          <p className="helper-text auth-footer auth-footer--subtle">
            Administrator? <Link to="/admin/login">Admin login</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
