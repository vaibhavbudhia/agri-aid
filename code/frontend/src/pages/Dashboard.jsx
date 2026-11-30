import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import ResourceCard from '../components/ResourceCard';
import DataTable from '../components/DataTable';
import apiRequest from '../api/client';
import {
  IconCalendar,
  IconRupee,
  IconClock,
  IconBadge,
  IconSun,
  IconSprout,
  IconTractor,
  IconWrench,
} from '../components/icons';

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [breakdownQueue, setBreakdownQueue] = useState([]);
  const [error, setError] = useState('');
  const [profileForm, setProfileForm] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('agriaid_token');
    if (!token) { navigate('/login'); return; }
    apiRequest('/profile', { token }).then(setProfile).catch((err) => setError(err.message));
    apiRequest('/bookings', { token }).then((data) => setBookings(data.results || [])).catch(() => {});
  }, [navigate]);

  useEffect(() => {
    if (!profile) return;
    const token = localStorage.getItem('agriaid_token');
    if (profile.role === 'provider') {
      apiRequest(`/resources?provider_id=${profile.id}`).then((data) => setResources((data.results || []).slice(0, 3))).catch(() => {});
      apiRequest('/breakdowns/provider', { token }).then((data) => setBreakdownQueue(data.results || [])).catch(() => {});
    } else {
      apiRequest('/resources').then((data) => setResources((data.results || []).slice(0, 3))).catch(() => {});
    }
  }, [profile]);

  if (error) return <Layout narrow><p className="alert alert-error">{error}</p></Layout>;
  if (!profile) return <Layout narrow><p className="helper-text">Loading…</p></Layout>;

  const isProvider = profile.role === 'provider';
  const isFarmer = profile.role === 'farmer';
  const activeBookings = bookings.filter((booking) => ['pending', 'accepted'].includes(booking.status));
  const completed = bookings.filter((booking) => booking.status === 'completed');
  const totalSpent = completed.reduce((sum, booking) => sum + Number(booking.usage_charge || 0), 0);
  const openRepairs = breakdownQueue.filter((request) => request.status === 'open').length;
  const firstName = profile.name.split(' ')[0];

  async function saveProfile(e) {
    e.preventDefault();
    setProfileMessage('');
    try {
      const updated = await apiRequest('/profile', {
        method: 'PATCH',
        token: localStorage.getItem('agriaid_token'),
        body: { name: profile.name, region: profile.region },
      });
      setProfile(updated);
      setProfileMessage('Your profile has been updated.');
      setProfileForm(false);
    } catch (err) {
      setProfileMessage(err.message);
    }
  }

  return (
    <Layout wide>
      <section className="dashboard-hero">
        <svg className="dashboard-hero-hills" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 78 Q 240 24 520 74 T 1200 44 L 1200 120 L 0 120 Z" fill="#82cf75" opacity="0.22" />
          <path d="M0 95 Q 340 52 720 88 T 1200 72 L 1200 120 L 0 120 Z" fill="#cde892" opacity="0.2" />
        </svg>
        <div>
          <div className="page-eyebrow">
            <IconSprout style={{ width: 14, height: 14 }} />
            {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
          <h1>
            {greeting()}, {firstName}
            <span className="dashboard-sun">☀️</span>
          </h1>
          <p>
            {isProvider
              ? 'Keep your equipment and service work moving today.'
              : 'Everything you need for a productive day on the farm.'}
          </p>
        </div>
        <div className="dashboard-weather">
          <div className="dashboard-weather-icon">
            <IconSun />
          </div>
          <div>
            <strong>Great day to grow</strong>
            <small>Check your bookings and plan ahead.</small>
          </div>
        </div>
      </section>

      <section className="stat-grid dashboard-stats">
        <div className="stat-card">
          <div className="stat-card-icon"><IconCalendar /></div>
          <div className="stat-card-label">Active bookings</div>
          <div className="stat-card-value">{activeBookings.length}</div>
          <div className="stat-card-sub">Requests in progress</div>
        </div>
        {isProvider ? (
          <>
            <div className="stat-card stat-card--gold">
              <div className="stat-card-icon"><IconBadge /></div>
              <div className="stat-card-label">Open repair requests</div>
              <div className="stat-card-value">{openRepairs}</div>
              <div className="stat-card-sub">Ready to be picked up</div>
            </div>
            <div className="stat-card stat-card--teal">
              <div className="stat-card-icon"><IconRupee /></div>
              <div className="stat-card-label">Live listings</div>
              <div className="stat-card-value">{resources.length}</div>
              <div className="stat-card-sub">Visible to nearby farmers</div>
            </div>
          </>
        ) : (
          <>
            <div className="stat-card stat-card--gold">
              <div className="stat-card-icon"><IconRupee /></div>
              <div className="stat-card-label">{isFarmer ? 'Total spent' : 'Work nearby'}</div>
              <div className="stat-card-value">{isFarmer ? `₹${totalSpent.toLocaleString()}` : 'Local'}</div>
              <div className="stat-card-sub">
                {isFarmer ? 'On completed bookings' : 'Find opportunities in the labour exchange'}
              </div>
            </div>
            <div className="stat-card stat-card--teal">
              <div className="stat-card-icon"><IconClock /></div>
              <div className="stat-card-label">Completed bookings</div>
              <div className="stat-card-value">{completed.length}</div>
              <div className="stat-card-sub">Equipment jobs finished</div>
            </div>
          </>
        )}
      </section>

      <section className="dashboard-content-grid">
        <div className="dashboard-resources">
          <div className="page-head">
            <div>
              <div className="page-eyebrow">DISCOVER</div>
              <h2>{isProvider ? 'Your listings' : 'Ready when you are'}</h2>
            </div>
            <Link to="/resources" className="btn btn-secondary btn-sm">
              {isProvider ? 'Manage listings' : 'Explore equipment'} →
            </Link>
          </div>
          {resources.length === 0 ? (
            <div className="empty-state dashboard-empty">
              <span><IconSprout style={{ width: 32, height: 32, color: 'var(--brand)' }} /></span>
              <strong>{isProvider ? 'Start building your catalogue' : 'Nothing nearby just yet'}</strong>
              <p>{isProvider ? 'Add your first equipment or service listing.' : 'Try again later or widen your search area.'}</p>
              <Link to={isProvider ? '/resources' : '/support'} className="btn btn-primary btn-sm">
                {isProvider ? 'List a resource' : 'Get support'}
              </Link>
            </div>
          ) : (
            <div className="equipment-grid dashboard-equipment">
              {resources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  showBook={!isProvider}
                  onBook={() => navigate('/resources')}
                />
              ))}
            </div>
          )}
        </div>
        <aside className="dashboard-actions">
          <div className="action-card action-card--primary">
            <span className="action-card-icon">
              {isProvider ? <IconCalendar style={{ width: 22, height: 22 }} /> : <IconTractor style={{ width: 22, height: 22 }} />}
            </span>
            <h3>{isProvider ? 'Manage your work' : 'Need equipment?'}</h3>
            <p>
              {isProvider
                ? 'Review listings, availability and incoming work requests.'
                : 'Browse local machinery and send a booking request in minutes.'}
            </p>
            <Link className="btn btn-primary btn-sm" to="/resources">
              {isProvider ? 'My listings' : 'Find equipment'} →
            </Link>
          </div>
          <div className="action-card">
            <span className="action-card-icon">
              <IconWrench style={{ width: 19, height: 19, color: 'var(--brand)' }} />
            </span>
            <div>
              <h3>Need help?</h3>
              <p>Report a breakdown or reach local support.</p>
              <Link to={isProvider ? '/repair-queue' : '/breakdowns'}>Open support →</Link>
            </div>
          </div>
        </aside>
      </section>

      {bookings.length > 0 && (
        <section className="section-gap">
          <div className="section-head">
            <div>
              <div className="page-eyebrow">ACTIVITY</div>
              <h2>Recent bookings</h2>
            </div>
            <Link to="/bookings" className="btn btn-secondary btn-sm">View all →</Link>
          </div>
          <DataTable
            rows={bookings.slice(0, 5)}
            columns={[
              {
                key: 'resource_type',
                label: 'Equipment',
                sortable: true,
                render: (b) => <div className="table-cell-title">{b.resource_type}</div>,
              },
              {
                key: 'party',
                label: 'Party',
                render: (b) => b.farmer_name || b.provider_name || '—',
              },
              {
                key: 'start_time',
                label: 'Start',
                sortable: true,
                sortValue: (b) => new Date(b.start_time).getTime(),
                render: (b) => <span className="helper-text">{new Date(b.start_time).toLocaleDateString()}</span>,
              },
              {
                key: 'usage_charge',
                label: 'Rate',
                sortable: true,
                sortValue: (b) => Number(b.usage_charge || 0),
                render: (b) => (b.usage_charge ? `₹${Number(b.usage_charge).toLocaleString()}/day` : '—'),
              },
              {
                key: 'status',
                label: 'Status',
                sortable: true,
                render: (b) => <span className={`status-tag status-${b.status}`}>{b.status}</span>,
              },
            ]}
          />
        </section>
      )}

      <section className="card section-gap">
        <div className="page-head">
          <div>
            <div className="page-eyebrow">YOUR ACCOUNT</div>
            <h2>Profile details</h2>
            <p>Keep your name and region current so your community can coordinate with you.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setProfileForm((open) => !open)}
          >
            {profileForm ? 'Cancel' : 'Edit profile'}
          </button>
        </div>
        {profileMessage && (
          <p className={profileMessage.includes('updated') ? 'alert alert-success' : 'alert alert-error'}>
            {profileMessage}
          </p>
        )}
        {profileForm ? (
          <form onSubmit={saveProfile} className="profile-edit-form">
            <label className="field">
              <span className="field-label">Name</span>
              <input
                className="input"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Region / district</span>
              <input
                className="input"
                value={profile.region || ''}
                onChange={(e) => setProfile({ ...profile, region: e.target.value })}
              />
            </label>
            <button className="btn btn-primary">Save profile</button>
          </form>
        ) : (
          <p className="helper-text">{profile.name} · {profile.region || 'Region not set'}</p>
        )}
      </section>
    </Layout>
  );
}
