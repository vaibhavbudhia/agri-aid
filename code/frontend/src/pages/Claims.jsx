import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import DataTable, { TableToolbar } from '../components/DataTable';
import apiRequest from '../api/client';

export default function Claims() {
  const token = localStorage.getItem('agriaid_token');
  const [claims, setClaims] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState({
    crop: '',
    incident_date: '',
    damage_description: '',
    supporting_details: '',
  });

  async function load() {
    try {
      const d = await apiRequest('/claims', { token });
      setClaims(d.results || []);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/claims', { method: 'POST', token, body: form });
      setMessage('Claim submitted. You can follow its progress below.');
      setForm({ crop: '', incident_date: '', damage_description: '', supporting_details: '' });
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    return claims.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [c.crop, c.damage_description, c.supporting_details, c.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [claims, search, statusFilter]);

  const columns = useMemo(
    () => [
      {
        key: 'crop',
        label: 'Affected crop',
        sortable: true,
        render: (c) => (
          <div>
            <div className="table-cell-title">{c.crop}</div>
            {c.damage_description && (
              <div className="table-cell-sub" style={{ maxWidth: 320 }}>
                {c.damage_description}
              </div>
            )}
          </div>
        ),
      },
      {
        key: 'incident_date',
        label: 'Incident date',
        sortable: true,
        sortValue: (c) => new Date(c.incident_date).getTime(),
        render: (c) => new Date(c.incident_date).toLocaleDateString(),
      },
      {
        key: 'updated_at',
        label: 'Last updated',
        sortable: true,
        sortValue: (c) => new Date(c.updated_at || c.incident_date).getTime(),
        render: (c) => (
          <span className="helper-text">
            {new Date(c.updated_at || c.incident_date).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: (c) => (
          <span className={`status-tag status-${c.status}`}>{c.status.replace('_', ' ')}</span>
        ),
      },
    ],
    []
  );

  const countByStatus = (status) => claims.filter((c) => c.status === status).length;

  return (
    <Layout wide>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">CROP PROTECTION</div>
          <h1>Insurance claims</h1>
          <p>Record crop damage and track the review status of each claim.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm((s) => !s)}
        >
          {showForm ? 'Hide claim form' : '+ Start a claim'}
        </button>
      </div>

      <section className="journey-strip" aria-label="Claim journey">
        <div className="journey-step">
          <span className="journey-step-num">1</span>
          <div>
            <strong>Submitted</strong>
            <small>Your damage report is recorded for review.</small>
          </div>
        </div>
        <div className="journey-step">
          <span className="journey-step-num">2</span>
          <div>
            <strong>Under review</strong>
            <small>An administrator checks details and updates status.</small>
          </div>
        </div>
        <div className="journey-step">
          <span className="journey-step-num">3</span>
          <div>
            <strong>Decision</strong>
            <small>Follow up with your insurer for official processing.</small>
          </div>
        </div>
      </section>

      {error && <p className="alert alert-error">{error}</p>}
      {message && <p className="alert alert-success">{message}</p>}

      {showForm && (
        <section className="card" style={{ marginBottom: 24 }}>
          <h2>Start a claim</h2>
          <form onSubmit={submit}>
            <div className="field-row">
              <label className="field">
                <span className="field-label">Affected crop</span>
                <input
                  className="input"
                  required
                  value={form.crop}
                  onChange={(e) => setForm({ ...form, crop: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Date of incident</span>
                <input
                  className="input"
                  required
                  type="date"
                  value={form.incident_date}
                  onChange={(e) => setForm({ ...form, incident_date: e.target.value })}
                />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span className="field-label">What happened?</span>
                <textarea
                  className="textarea"
                  required
                  value={form.damage_description}
                  onChange={(e) => setForm({ ...form, damage_description: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Supporting details</span>
                <textarea
                  className="textarea"
                  placeholder="Policy number, survey details, documents to provide…"
                  value={form.supporting_details}
                  onChange={(e) => setForm({ ...form, supporting_details: e.target.value })}
                />
              </label>
            </div>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Submitting…' : 'Submit claim'}
            </button>
          </form>
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>Your claims</h2>
        </div>
        {claims.length ? (
          <>
            <TableToolbar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search crop or damage notes…"
              activePill={statusFilter}
              onPillChange={setStatusFilter}
              pills={[
                { value: 'all', label: 'All', count: claims.length },
                { value: 'submitted', label: 'Submitted', count: countByStatus('submitted') },
                { value: 'under_review', label: 'Under review', count: countByStatus('under_review') },
                { value: 'documents_pending', label: 'Docs needed', count: countByStatus('documents_pending') },
                { value: 'approved', label: 'Approved', count: countByStatus('approved') },
              ]}
            />
            <DataTable
              columns={columns}
              rows={filteredClaims}
              defaultSort={{ key: 'incident_date', dir: 'desc' }}
              renderExpanded={(c) => (
                <div className="table-detail-panel">
                  <div className="table-detail-grid">
                    <div className="table-detail-block">
                      <strong>Damage description</strong>
                      <p>{c.damage_description}</p>
                    </div>
                    <div className="table-detail-block">
                      <strong>Supporting details</strong>
                      <p>{c.supporting_details || 'None provided.'}</p>
                    </div>
                  </div>
                </div>
              )}
            />
          </>
        ) : (
          <div className="empty-state">No claims yet. Your submissions will appear here.</div>
        )}
      </section>
    </Layout>
  );
}
