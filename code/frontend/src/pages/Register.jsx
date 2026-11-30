import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiRequest from '../api/client';
import { IconSprout } from '../components/icons';

const ROLES = [
  { value: 'farmer', icon: '🌾', title: 'Farmer', desc: 'Find equipment and get help when you need it.' },
  { value: 'provider', icon: '🛠️', title: 'Provider', desc: 'Offer equipment or skilled repair services.' },
  { value: 'labourer', icon: '🧑🏽‍🌾', title: 'Labourer', desc: 'Find nearby farm work and respond to requests.' },
];
const PROVIDER_TYPES = [
  { value: 'farmer', icon: '🚜', title: 'Equipment owner', desc: 'Share machinery with nearby farmers.' },
  { value: 'mechanic', icon: '🔧', title: 'Mechanic', desc: 'Take on repair and maintenance requests.' },
];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', password: '', role: 'farmer', providerType: 'farmer', region: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/register', { method: 'POST', body: form });
      localStorage.setItem('agriaid_token', data.token);
      navigate('/dashboard');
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
          <div className="auth-kicker">GROWING TOGETHER</div>
          <h1>Better days begin in the field.</h1>
          <p>Connect with the people, equipment and expertise that keep your farm moving.</p>
          <div className="auth-eco-pills">
            <span className="auth-eco-pill">Farmers</span>
            <span className="auth-eco-pill">Equipment owners</span>
            <span className="auth-eco-pill">Mechanics</span>
            <span className="auth-eco-pill">Local workers</span>
          </div>
        </div>
        <div className="auth-field-art">
          <IconSprout style={{ width: 18, height: 18 }} />
          <span>One ecosystem for every role on the land</span>
        </div>
      </section>
      <main className="auth-panel">
        <div className="auth-form-wrap">
          <Link className="auth-brand" to="/">
            <span><IconSprout /></span> agriaid
          </Link>
          <div className="auth-heading">
            <div className="auth-kicker">JOIN THE COMMUNITY</div>
            <h1>Create your account</h1>
            <p>Tell us how you’d like to use AgriAid.</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label">I am a</label>
              <div className="role-picker">
                {ROLES.map((r) => (
                  <button
                    type="button"
                    key={r.value}
                    className={`role-option${form.role === r.value ? ' is-selected' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, role: r.value }))}
                  >
                    <span className="role-option-icon">{r.icon}</span>
                    <div className="role-option-title">{r.title}</div>
                    <div className="role-option-desc">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            {form.role === 'provider' && (
              <div className="field provider-kind-field">
                <label className="field-label">As a provider, I am an</label>
                <div className="provider-picker">
                  {PROVIDER_TYPES.map((type) => (
                    <button
                      type="button"
                      key={type.value}
                      className={`provider-option${form.providerType === type.value ? ' is-selected' : ''}`}
                      onClick={() => setForm((f) => ({ ...f, providerType: type.value }))}
                    >
                      <span className="provider-option-icon">{type.icon}</span>
                      <span>
                        <strong>{type.title}</strong>
                        <small>{type.desc}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="field">
              <label className="field-label" htmlFor="name">Name</label>
              <input id="name" className="input" value={form.name} onChange={update('name')} required />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="reg-phone">Phone</label>
              <input id="reg-phone" className="input" inputMode="tel" value={form.phone} onChange={update('phone')} required />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="reg-password">Password</label>
              <input id="reg-password" className="input" type="password" value={form.password} onChange={update('password')} required />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="region">Region <span className="field-optional">Optional</span></label>
              <input id="region" className="input" placeholder="e.g. Gonda, UP" value={form.region} onChange={update('region')} />
            </div>
            {error && <p className="alert alert-error">{error}</p>}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Creating account…' : `Create ${form.role} account`}
            </button>
          </form>
          <p className="helper-text auth-footer">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
