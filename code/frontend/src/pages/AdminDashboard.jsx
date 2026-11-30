import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import DataTable, { TableToolbar } from '../components/DataTable';
import apiRequest from '../api/client';

export default function AdminDashboard() {
  const token = localStorage.getItem('agriaid_token');
  const [tab, setTab] = useState('claims');
  const [claims, setClaims] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [users, setUsers] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    eligibility_rules: '{}',
    required_documents: '',
  });
  const [editingScheme, setEditingScheme] = useState(null);

  async function load() {
    try {
      const [c, s, u] = await Promise.all([
        apiRequest('/admin/claims', { token }),
        apiRequest('/admin/schemes', { token }),
        apiRequest('/admin/users', { token }),
      ]);
      setClaims(c.results || []);
      setSchemes(s.results || []);
      setUsers(u.results || []);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateClaim(id, status) {
    try {
      await apiRequest(`/admin/claims/${id}`, { method: 'PATCH', token, body: { status } });
      setNotice('Claim status updated.');
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function addScheme(e) {
    e.preventDefault();
    try {
      await apiRequest(editingScheme ? `/admin/schemes/${editingScheme}` : '/admin/schemes', {
        method: editingScheme ? 'PATCH' : 'POST',
        token,
        body: {
          name: form.name,
          description: form.description,
          eligibility_rules: JSON.parse(form.eligibility_rules),
          required_documents: form.required_documents
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
        },
      });
      setNotice(editingScheme ? 'Scheme updated.' : 'Scheme published.');
      setEditingScheme(null);
      setForm({ name: '', description: '', eligibility_rules: '{}', required_documents: '' });
      load();
    } catch (e) {
      setError(
        e.message === 'Unexpected end of JSON input'
          ? 'Eligibility rules must be valid JSON.'
          : e.message
      );
    }
  }

  async function deactivate(id) {
    try {
      await apiRequest(`/admin/users/${id}/deactivate`, { method: 'PATCH', token, body: {} });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const q = search.trim().toLowerCase();

  const filteredClaims = useMemo(
    () =>
      claims.filter((c) =>
        !q
          ? true
          : [c.crop, c.farmer_name, c.region, c.damage_description, c.status]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(q)
      ),
    [claims, q]
  );

  const filteredSchemes = useMemo(
    () =>
      schemes.filter((s) =>
        !q
          ? true
          : [s.name, s.description, ...(s.required_documents || [])]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(q)
      ),
    [schemes, q]
  );

  const filteredUsers = useMemo(
    () =>
      users.filter((u) =>
        !q
          ? true
          : [u.name, u.role, u.region, u.phone]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(q)
      ),
    [users, q]
  );

  const claimColumns = [
    {
      key: 'crop',
      label: 'Crop & farmer',
      sortable: true,
      render: (c) => (
        <div>
          <div className="table-cell-title">
            {c.crop} · {c.farmer_name}
          </div>
          <div className="table-cell-sub">{c.region || 'Region not provided'}</div>
        </div>
      ),
    },
    {
      key: 'incident_date',
      label: 'Incident',
      sortable: true,
      sortValue: (c) => new Date(c.incident_date).getTime(),
      render: (c) => new Date(c.incident_date).toLocaleDateString(),
    },
    {
      key: 'damage_description',
      label: 'Summary',
      render: (c) => (
        <span className="helper-text" style={{ display: 'inline-block', maxWidth: 280 }}>
          {c.damage_description}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Review status',
      sortable: true,
      stopPropagation: true,
      render: (c) => (
        <select
          className="select"
          style={{ minWidth: 165, padding: '6px 10px', fontSize: '0.84rem' }}
          value={c.status}
          onChange={(e) => updateClaim(c.id, e.target.value)}
        >
          <option value="submitted" disabled>Submitted</option>
          <option value="under_review">Under review</option>
          <option value="documents_pending">Documents needed</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      ),
    },
  ];

  const schemeColumns = [
    {
      key: 'name',
      label: 'Programme',
      sortable: true,
      render: (s) => (
        <div>
          <div className="table-cell-title" style={{ textTransform: 'none' }}>{s.name}</div>
          <div className="table-cell-sub">
            Updated {new Date(s.last_updated || s.created_at).toLocaleDateString()}
          </div>
        </div>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      sortable: true,
      render: (s) => (
        <span className={`status-tag ${s.is_active ? 'status-approved' : 'status-completed'}`}>
          {s.is_active ? 'Active' : 'Retired'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      stopPropagation: true,
      render: (s) => (
        <div className="table-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setEditingScheme(s.id);
              setForm({
                name: s.name,
                description: s.description || '',
                eligibility_rules: JSON.stringify(s.eligibility_rules || {}, null, 2),
                required_documents: (s.required_documents || []).join(', '),
              });
            }}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={async () => {
              await apiRequest(`/admin/schemes/${s.id}`, {
                method: 'PATCH',
                token,
                body: { is_active: !s.is_active },
              });
              load();
            }}
          >
            {s.is_active ? 'Retire' : 'Restore'}
          </button>
        </div>
      ),
    },
  ];

  const userColumns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (u) => <div className="table-cell-title">{u.name}</div>,
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (u) => <span className="status-tag">{u.role}</span>,
    },
    {
      key: 'region',
      label: 'Region',
      sortable: true,
      render: (u) => u.region || <span className="helper-text">No region</span>,
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (u) => <span className="helper-text">{u.phone}</span>,
    },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      stopPropagation: true,
      render: (u) =>
        u.is_active ? (
          <button type="button" className="btn btn-danger btn-sm" onClick={() => deactivate(u.id)}>
            Deactivate
          </button>
        ) : (
          <span className="status-tag status-completed">Inactive</span>
        ),
    },
  ];

  return (
    <Layout wide>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">ADMINISTRATION</div>
          <h1>Community admin</h1>
          <p>Keep scheme information current and review incoming claims.</p>
        </div>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {notice && <p className="alert alert-success">{notice}</p>}

      <TableToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={`Search ${tab}…`}
        activePill={tab}
        onPillChange={(next) => {
          setTab(next);
          setSearch('');
        }}
        pills={[
          { value: 'claims', label: 'Claims', count: claims.length },
          { value: 'schemes', label: 'Schemes', count: schemes.length },
          { value: 'users', label: 'Users', count: users.length },
        ]}
      />

      {tab === 'claims' && (
        <section>
          <div className="section-head">
            <h2>Claims to review</h2>
          </div>
          <DataTable
            columns={claimColumns}
            rows={filteredClaims}
            defaultSort={{ key: 'incident_date', dir: 'desc' }}
            emptyState={<div className="empty-state">No claims need review.</div>}
          />
        </section>
      )}

      {tab === 'schemes' && (
        <div className="operations-grid">
          <section className="card">
            <h2>{editingScheme ? 'Edit scheme' : 'Publish a scheme'}</h2>
            <form onSubmit={addScheme}>
              <label className="field">
                <span className="field-label">Name</span>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Description</span>
                <textarea
                  className="textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Eligibility rules (JSON)</span>
                <textarea
                  className="textarea"
                  value={form.eligibility_rules}
                  onChange={(e) => setForm({ ...form, eligibility_rules: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Required documents, comma separated</span>
                <input
                  className="input"
                  value={form.required_documents}
                  onChange={(e) => setForm({ ...form, required_documents: e.target.value })}
                />
              </label>
              <button className="btn btn-primary">
                {editingScheme ? 'Save changes' : 'Publish scheme'}
              </button>
              {editingScheme && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ marginLeft: 8 }}
                  onClick={() => {
                    setEditingScheme(null);
                    setForm({
                      name: '',
                      description: '',
                      eligibility_rules: '{}',
                      required_documents: '',
                    });
                  }}
                >
                  Cancel
                </button>
              )}
            </form>
          </section>
          <section>
            <div className="section-head">
              <h2>Published schemes</h2>
            </div>
            <DataTable
              columns={schemeColumns}
              rows={filteredSchemes}
              defaultSort={{ key: 'name', dir: 'asc' }}
            />
          </section>
        </div>
      )}

      {tab === 'users' && (
        <section>
          <div className="section-head">
            <h2>Registered accounts</h2>
          </div>
          <DataTable
            columns={userColumns}
            rows={filteredUsers}
            defaultSort={{ key: 'name', dir: 'asc' }}
          />
        </section>
      )}
    </Layout>
  );
}
