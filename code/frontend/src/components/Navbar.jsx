// Left sidebar: brand, current-user card, role-aware nav, logout.
// Fetches its own profile from the token in storage so any page can drop
// it into <Layout> without prop drilling.
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiRequest from '../api/client';
import {
  IconHome,
  IconTractor,
  IconCalendar,
  IconWrench,
  IconLifeBuoy,
  IconLogOut,
  IconRupee,
  IconUsers,
  IconDocument,
  IconShield,
  IconSprout,
} from './icons';

const LINKS = [
  { to: '/dashboard', label: 'Overview', icon: IconHome, roles: ['farmer', 'provider', 'admin'] },
  { to: '/resources', label: 'Explore equipment', icon: IconTractor, roles: ['farmer'] },
  { to: '/resources', label: 'My listings', icon: IconTractor, roles: ['provider'] },
  { to: '/bookings', label: 'My bookings', icon: IconCalendar, roles: ['farmer', 'provider', 'admin'] },
  { to: '/breakdowns', label: 'Report breakdown', icon: IconWrench, roles: ['farmer'] },
  { to: '/repair-queue', label: 'Repair queue', icon: IconWrench, roles: ['provider'] },
  { to: '/labour', label: 'Labour exchange', icon: IconUsers, roles: ['farmer', 'provider', 'labourer', 'admin'] },
  { to: '/ledger', label: 'Farm ledger', icon: IconRupee, roles: ['farmer'] },
  { to: '/schemes', label: 'Government schemes', icon: IconDocument, roles: ['farmer', 'admin'] },
  { to: '/claims', label: 'Insurance claims', icon: IconShield, roles: ['farmer', 'admin'] },
  { to: '/admin', label: 'Administration', icon: IconShield, roles: ['admin'] },
  { to: '/support', label: 'Support', icon: IconLifeBuoy, roles: ['farmer', 'provider', 'admin'] },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('agriaid_token');
    if (!token) return;
    apiRequest('/profile', { token })
      .then(setProfile)
      .catch(() => setProfile(null));
  }, [location.pathname]);

  function logout() {
    const isAdmin = profile?.role === 'admin';
    localStorage.removeItem('agriaid_token');
    navigate(isAdmin ? '/admin/login' : '/login');
  }

  const role = profile?.role || 'farmer';
  const links = LINKS.filter((l) => l.roles.includes(role));
  const initials = (profile?.name || '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <aside className="sidebar">
      <Link to="/dashboard" className="sidebar-brand">
        <span className="sidebar-brand-dot"><IconSprout /></span>
        agriaid
        <span className="sidebar-brand-sub">Field</span>
      </Link>

      {profile && (
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{initials}</div>
          <div style={{ minWidth: 0 }}>
            <div className="sidebar-user-name">{profile.name}</div>
            <div className="sidebar-user-role">
              {profile.provider_type ? `${profile.provider_type} provider` : role}
              {profile.region ? ` · ${profile.region}` : ''}
            </div>
          </div>
        </div>
      )}

      <div className="sidebar-section-label">Workspace</div>
      <nav className="sidebar-nav">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.to + link.label}
              to={link.to}
              className={`sidebar-link${location.pathname === link.to ? ' is-active' : ''}`}
            >
              <Icon /> {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-eco-badge">
        <strong><IconSprout style={{ width: 14, height: 14 }} /> Connected Farm Network</strong>
        Shared machinery, local labour, and season records in one place.
      </div>

      <button type="button" className="sidebar-logout" onClick={logout}>
        <IconLogOut /> Log out
      </button>
    </aside>
  );
}
