// Bookings view: farmers see their requests, providers accept/reject
// requests made on their resources.
import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import DataTable, { TableToolbar } from '../components/DataTable';
import apiRequest from '../api/client';
import { IconCalendar, IconClock, IconTractor } from '../components/icons';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const token = localStorage.getItem('agriaid_token');

  function load() {
    setLoading(true);
    apiRequest('/bookings', { token })
      .then((data) => setBookings(data.results || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function respond(id, status) {
    try {
      await apiRequest(`/bookings/${id}`, { method: 'PATCH', token, body: { status } });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const counts = useMemo(() => {
    const c = { pending: 0, accepted: 0, completed: 0, rejected: 0 };
    bookings.forEach((b) => {
      if (c[b.status] != null) c[b.status] += 1;
    });
    return c;
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        b.resource_type,
        b.farmer_name,
        b.provider_name,
        b.status,
        ...(b.group_members || []).map((m) => m.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [bookings, search, statusFilter]);

  const columns = useMemo(
    () => [
      {
        key: 'resource_type',
        label: 'Equipment',
        sortable: true,
        render: (b) => (
          <div>
            <div className="table-cell-title">
              {b.resource_type}
              {b.is_group_booking ? ' · group' : ''}
            </div>
            {b.group_members?.length > 0 && (
              <div className="table-cell-sub">
                Split with {b.group_members.length} member{b.group_members.length === 1 ? '' : 's'}
              </div>
            )}
          </div>
        ),
      },
      {
        key: 'counterparty',
        label: 'Party',
        sortable: true,
        sortValue: (b) => b.farmer_name || b.provider_name || '',
        render: (b) => (
          <div>
            {b.farmer_name && <div className="table-cell-title" style={{ fontWeight: 500 }}>Requested by {b.farmer_name}</div>}
            {b.provider_name && <div className="table-cell-sub" style={{ marginTop: 0 }}>Provider: {b.provider_name}</div>}
          </div>
        ),
      },
      {
        key: 'start_time',
        label: 'Schedule',
        sortable: true,
        sortValue: (b) => new Date(b.start_time).getTime(),
        render: (b) => (
          <div className="helper-text" style={{ fontSize: '0.82rem' }}>
            <div>{new Date(b.start_time).toLocaleString()}</div>
            <div>→ {new Date(b.end_time).toLocaleString()}</div>
          </div>
        ),
      },
      {
        key: 'usage_charge',
        label: 'Rate',
        sortable: true,
        sortValue: (b) => Number(b.usage_charge || 0),
        render: (b) =>
          b.usage_charge ? (
            <strong>₹{Number(b.usage_charge).toLocaleString()}/day</strong>
          ) : (
            <span className="helper-text">—</span>
          ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (b) => <span className={`status-tag status-${b.status}`}>{b.status}</span>,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        stopPropagation: true,
        render: (b) => (
          <div className="table-actions">
            {b.status === 'pending' && b.farmer_name && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => respond(b.id, 'accepted')}>
                  Accept
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => respond(b.id, 'rejected')}>
                  Reject
                </button>
              </>
            )}
            {b.status === 'accepted' && b.farmer_name && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => respond(b.id, 'completed')}>
                Mark completed
              </button>
            )}
            {!((b.status === 'pending' || b.status === 'accepted') && b.farmer_name) && (
              <span className="helper-text">—</span>
            )}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <Layout wide>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">SCHEDULING</div>
          <h1>My bookings</h1>
          <p>Requests you've made, or requests other farmers have made on your listings.</p>
        </div>
      </div>

      {!loading && bookings.length > 0 && (
        <section className="stat-grid">
          <div className="stat-card">
            <div className="stat-card-icon"><IconTractor /></div>
            <div className="stat-card-label">Total bookings</div>
            <div className="stat-card-value">{bookings.length}</div>
            <div className="stat-card-sub">All requests on record</div>
          </div>
          <div className="stat-card stat-card--gold">
            <div className="stat-card-icon"><IconClock /></div>
            <div className="stat-card-label">Pending</div>
            <div className="stat-card-value">{counts.pending}</div>
            <div className="stat-card-sub">Awaiting response</div>
          </div>
          <div className="stat-card stat-card--teal">
            <div className="stat-card-icon"><IconCalendar /></div>
            <div className="stat-card-label">Accepted &amp; completed</div>
            <div className="stat-card-value">{counts.accepted + counts.completed}</div>
            <div className="stat-card-sub">{counts.accepted} active · {counts.completed} finished</div>
          </div>
        </section>
      )}

      {error && <p className="alert alert-error">{error}</p>}

      {loading ? (
        <p className="helper-text">Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <div className="empty-state">No bookings yet. Find a resource to request one.</div>
      ) : (
        <>
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search equipment, farmer, provider…"
            activePill={statusFilter}
            onPillChange={setStatusFilter}
            pills={[
              { value: 'all', label: 'All', count: bookings.length },
              { value: 'pending', label: 'Pending', count: counts.pending },
              { value: 'accepted', label: 'Accepted', count: counts.accepted },
              { value: 'completed', label: 'Completed', count: counts.completed },
              { value: 'rejected', label: 'Rejected', count: counts.rejected },
            ]}
          />
          <DataTable
            columns={columns}
            rows={filtered}
            defaultSort={{ key: 'start_time', dir: 'desc' }}
            renderExpanded={(b) => (
              <div className="table-detail-panel">
                <div className="table-detail-grid">
                  <div className="table-detail-block">
                    <strong>Booking window</strong>
                    <p>
                      {new Date(b.start_time).toLocaleString()} → {new Date(b.end_time).toLocaleString()}
                    </p>
                  </div>
                  <div className="table-detail-block">
                    <strong>Booking type</strong>
                    <p>{b.is_group_booking ? 'Group booking (shared cost)' : 'Individual booking'}</p>
                  </div>
                  {b.group_members?.length > 0 && (
                    <div className="table-detail-block">
                      <strong>Splitting with</strong>
                      <p>{b.group_members.map((m) => m.name).join(', ')}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          />
        </>
      )}
    </Layout>
  );
}
