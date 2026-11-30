import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import DataTable, { TableToolbar } from '../components/DataTable';
import apiRequest from '../api/client';

export default function LabourRequests() {
  const token = localStorage.getItem('agriaid_token');
  const [profile, setProfile] = useState(null);
  const [mine, setMine] = useState([]);
  const [nearby, setNearby] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    work_type: 'Harvesting',
    workers_needed: '1',
    work_date: '',
    duration_days: '1',
    location_name: '',
    budget_per_worker: '',
    latitude: '',
    longitude: '',
    notes: '',
  });

  const load = async () => {
    try {
      const p = await apiRequest('/profile', { token });
      setProfile(p);
      if (p.role === 'farmer') {
        setMine((await apiRequest('/labour-requests/mine', { token })).results || []);
      }
      setNearby((await apiRequest('/labour-requests/nearby', { token })).results || []);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  async function post(e) {
    e.preventDefault();
    try {
      await apiRequest('/labour-requests', { method: 'POST', token, body: form });
      setForm({ ...form, notes: '', location_name: '', budget_per_worker: '' });
      setShowForm(false);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function apply(id) {
    try {
      await apiRequest(`/labour-requests/${id}/applications`, {
        method: 'POST',
        token,
        body: { message: 'I am available for this work.' },
      });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const filteredNearby = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return nearby;
    return nearby.filter((r) =>
      [r.work_type, r.location_name, r.farmer_region, r.notes]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [nearby, search]);

  const nearbyColumns = useMemo(
    () => [
      {
        key: 'work_type',
        label: 'Work type',
        sortable: true,
        render: (r) => (
          <div>
            <div className="table-cell-title">{r.work_type}</div>
            <div className="table-cell-sub">
              {r.location_name || r.farmer_region || 'Location shared on confirmation'}
            </div>
          </div>
        ),
      },
      {
        key: 'workers_needed',
        label: 'Workers',
        sortable: true,
        sortValue: (r) => Number(r.workers_needed || 0),
        render: (r) => <strong>{r.workers_needed}</strong>,
      },
      {
        key: 'work_date',
        label: 'Start date',
        sortable: true,
        sortValue: (r) => new Date(r.work_date).getTime(),
        render: (r) => new Date(r.work_date).toLocaleDateString(),
      },
      {
        key: 'duration_days',
        label: 'Duration',
        sortable: true,
        sortValue: (r) => Number(r.duration_days || 0),
        render: (r) => `${r.duration_days} day${Number(r.duration_days) === 1 ? '' : 's'}`,
      },
      {
        key: 'budget_per_worker',
        label: 'Pay / worker',
        sortable: true,
        sortValue: (r) => Number(r.budget_per_worker || 0),
        render: (r) =>
          r.budget_per_worker ? (
            <strong>₹{Number(r.budget_per_worker).toLocaleString()}</strong>
          ) : (
            <span className="helper-text">Discuss</span>
          ),
      },
      {
        key: 'action',
        label: 'Action',
        align: 'right',
        stopPropagation: true,
        render: (r) =>
          r.my_application_status ? (
            <span className="status-tag status-pending">Applied</span>
          ) : (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => apply(r.id)}>
              I’m available
            </button>
          ),
      },
    ],
    []
  );

  const mineColumns = useMemo(
    () => [
      {
        key: 'work_type',
        label: 'Work type',
        sortable: true,
        render: (r) => <div className="table-cell-title">{r.work_type}</div>,
      },
      {
        key: 'workers_needed',
        label: 'Workers',
        sortable: true,
        sortValue: (r) => Number(r.workers_needed || 0),
      },
      {
        key: 'work_date',
        label: 'Date',
        sortable: true,
        sortValue: (r) => new Date(r.work_date).getTime(),
        render: (r) => new Date(r.work_date).toLocaleDateString(),
      },
      {
        key: 'duration_days',
        label: 'Days',
        sortable: true,
        sortValue: (r) => Number(r.duration_days || 0),
      },
      {
        key: 'application_count',
        label: 'Responses',
        sortable: true,
        sortValue: (r) => Number(r.application_count || 0),
        render: (r) => `${r.application_count} response${Number(r.application_count) === 1 ? '' : 's'}`,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (r) => <span className={`status-tag status-${r.status}`}>{r.status}</span>,
      },
    ],
    []
  );

  return (
    <Layout wide>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">LOCAL COORDINATION</div>
          <h1>Labour exchange</h1>
          <p>Post a clear requirement or respond to nearby farm work.</p>
        </div>
        {profile?.role === 'farmer' && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? 'Cancel' : '+ Post requirement'}
          </button>
        )}
      </div>

      {error && <p className="alert alert-error">{error}</p>}

      {profile?.role === 'farmer' && showForm && (
        <section className="card" style={{ marginBottom: 24 }}>
          <h2>Post a requirement</h2>
          <form onSubmit={post}>
            <div className="field-row">
              <label className="field">
                <span className="field-label">Work type</span>
                <input
                  className="input"
                  required
                  value={form.work_type}
                  onChange={(e) => setForm({ ...form, work_type: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Workers needed</span>
                <input
                  className="input"
                  min="1"
                  type="number"
                  required
                  value={form.workers_needed}
                  onChange={(e) => setForm({ ...form, workers_needed: e.target.value })}
                />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span className="field-label">Start date</span>
                <input
                  className="input"
                  required
                  type="date"
                  value={form.work_date}
                  onChange={(e) => setForm({ ...form, work_date: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Days</span>
                <input
                  className="input"
                  min="1"
                  type="number"
                  required
                  value={form.duration_days}
                  onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
                />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span className="field-label">Village / location</span>
                <input
                  className="input"
                  value={form.location_name}
                  onChange={(e) => setForm({ ...form, location_name: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Pay per worker (₹)</span>
                <input
                  className="input"
                  min="0"
                  type="number"
                  value={form.budget_per_worker}
                  onChange={(e) => setForm({ ...form, budget_per_worker: e.target.value })}
                />
              </label>
            </div>
            <label className="field">
              <span className="field-label">Note</span>
              <input
                className="input"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
            <button className="btn btn-primary">Publish request</button>
          </form>
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>Nearby open work</h2>
        </div>
        {nearby.length ? (
          <>
            <TableToolbar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search work type, location, notes…"
            />
            <DataTable
              columns={nearbyColumns}
              rows={filteredNearby}
              defaultSort={{ key: 'work_date', dir: 'asc' }}
              renderExpanded={(r) => (
                <div className="table-detail-panel">
                  <div className="table-detail-grid">
                    <div className="table-detail-block">
                      <strong>Location</strong>
                      <p>{r.location_name || r.farmer_region || 'Shared on confirmation'}</p>
                    </div>
                    <div className="table-detail-block">
                      <strong>Notes</strong>
                      <p>{r.notes || 'No extra notes provided.'}</p>
                    </div>
                  </div>
                </div>
              )}
            />
          </>
        ) : (
          <div className="empty-state">No open work nearby yet.</div>
        )}
      </section>

      {profile?.role === 'farmer' && (
        <section className="section-gap">
          <div className="section-head">
            <h2>Your requests</h2>
          </div>
          {mine.length ? (
            <DataTable
              columns={mineColumns}
              rows={mine}
              defaultSort={{ key: 'work_date', dir: 'desc' }}
            />
          ) : (
            <div className="empty-state">Post your first requirement above.</div>
          )}
        </section>
      )}
    </Layout>
  );
}
