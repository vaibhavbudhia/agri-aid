// Provider-side repair request queue: accept, reject, or move an
// assigned request through in-progress -> resolved. Builds the mechanic's
// service history and reputation over time (ratings show up here once
// farmers leave them).
import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import DataTable, { TableToolbar } from '../components/DataTable';
import apiRequest from '../api/client';

export default function BreakdownQueue() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const token = localStorage.getItem('agriaid_token');

  function load() {
    setLoading(true);
    apiRequest('/breakdowns/provider', { token })
      .then((d) => setRequests(d.results || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function act(id, action, body) {
    try {
      await apiRequest(`/breakdowns/${id}/${action}`, { method: 'PATCH', token, body });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const resolved = requests.filter((r) => r.status === 'resolved' && r.rating);
  const avgRating = resolved.length
    ? (resolved.reduce((s, r) => s + r.rating, 0) / resolved.length).toFixed(1)
    : null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return [r.equipment_type, r.farmer_name, r.farmer_phone, r.description, r.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [requests, search, statusFilter]);

  const columns = useMemo(
    () => [
      {
        key: 'equipment_type',
        label: 'Equipment',
        sortable: true,
        render: (r) => (
          <div>
            <div className="table-cell-title">{r.equipment_type}</div>
            {r.description && (
              <div className="table-cell-sub" style={{ maxWidth: 280 }}>{r.description}</div>
            )}
          </div>
        ),
      },
      {
        key: 'farmer_name',
        label: 'Farmer',
        sortable: true,
        render: (r) => (
          <div>
            <div className="table-cell-title" style={{ fontWeight: 500 }}>{r.farmer_name}</div>
            <div className="table-cell-sub" style={{ marginTop: 0 }}>{r.farmer_phone}</div>
          </div>
        ),
      },
      {
        key: 'required_time',
        label: 'Needed by',
        sortable: true,
        sortValue: (r) => (r.required_time ? new Date(r.required_time).getTime() : 0),
        render: (r) =>
          r.required_time ? (
            new Date(r.required_time).toLocaleString()
          ) : (
            <span className="helper-text">Flexible</span>
          ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (r) => (
          <span className={`status-tag status-${r.status}`}>{r.status.replace('_', ' ')}</span>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        stopPropagation: true,
        render: (r) => (
          <div className="table-actions">
            {r.status === 'open' && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => act(r.id, 'accept')}>
                Accept
              </button>
            )}
            {r.status === 'accepted' && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => act(r.id, 'status', { status: 'in_progress' })}
                >
                  Start job
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => act(r.id, 'reject')}>
                  Reject
                </button>
              </>
            )}
            {r.status === 'in_progress' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => act(r.id, 'status', { status: 'resolved' })}
              >
                Mark resolved
              </button>
            )}
            {r.status === 'resolved' && r.rating && (
              <span className="helper-text">Rated {r.rating}★</span>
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
          <div className="page-eyebrow">MECHANIC QUEUE</div>
          <h1>Repair queue</h1>
          <p>Open requests any service provider can pick up, plus jobs assigned to you.</p>
        </div>
        {avgRating && (
          <div className="stat-card" style={{ minWidth: 160 }}>
            <div className="stat-card-label">Your rating</div>
            <div className="stat-card-value">★ {avgRating}</div>
            <div className="stat-card-sub">
              {resolved.length} rated job{resolved.length === 1 ? '' : 's'}
            </div>
          </div>
        )}
      </div>

      {error && <p className="alert alert-error">{error}</p>}

      {loading ? (
        <p className="helper-text">Loading requests…</p>
      ) : requests.length === 0 ? (
        <div className="empty-state">No open repair requests right now.</div>
      ) : (
        <>
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search equipment, farmer, issue…"
            activePill={statusFilter}
            onPillChange={setStatusFilter}
            pills={[
              { value: 'all', label: 'All', count: requests.length },
              { value: 'open', label: 'Open', count: requests.filter((r) => r.status === 'open').length },
              { value: 'accepted', label: 'Accepted', count: requests.filter((r) => r.status === 'accepted').length },
              { value: 'in_progress', label: 'In progress', count: requests.filter((r) => r.status === 'in_progress').length },
              { value: 'resolved', label: 'Resolved', count: requests.filter((r) => r.status === 'resolved').length },
            ]}
          />
          <DataTable
            columns={columns}
            rows={filtered}
            defaultSort={{ key: 'required_time', dir: 'asc' }}
            renderExpanded={(r) => (
              <div className="table-detail-panel">
                <div className="table-detail-grid">
                  <div className="table-detail-block">
                    <strong>Problem details</strong>
                    <p>{r.description || 'No description provided.'}</p>
                  </div>
                  {r.rating && (
                    <div className="table-detail-block">
                      <strong>Farmer feedback</strong>
                      <p>
                        {r.rating}★{r.rating_comment ? ` — "${r.rating_comment}"` : ''}
                      </p>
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
