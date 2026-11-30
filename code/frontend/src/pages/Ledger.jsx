import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import DataTable, { TableToolbar } from '../components/DataTable';
import apiRequest from '../api/client';
import { IconClock, IconRupee, IconSprout } from '../components/icons';

const categories = ['seeds', 'fertilizer', 'labour', 'fuel', 'machinery', 'transport', 'produce_sale'];
const blank = () => ({
  entry_type: 'expense',
  category: 'seeds',
  amount: '',
  crop_cycle: '',
  entry_date: new Date().toISOString().slice(0, 10),
  notes: '',
});

export default function Ledger() {
  const token = localStorage.getItem('agriaid_token');
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank());

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [seasonFilter, setSeasonFilter] = useState('');

  const load = () =>
    apiRequest('/ledger', { token })
      .then((d) => {
        setEntries(d.results || []);
        setSummary(d.summary || []);
      })
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest(editing ? `/ledger/${editing}` : '/ledger', {
        method: editing ? 'PATCH' : 'POST',
        token,
        body: form,
      });
      setForm(blank());
      setEditing(null);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this ledger entry?')) return;
    try {
      await apiRequest(`/ledger/${id}`, { method: 'DELETE', token });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function startEdit(x) {
    setEditing(x.id);
    setForm({
      entry_type: x.entry_type,
      category: x.category,
      amount: x.amount,
      crop_cycle: x.crop_cycle || '',
      entry_date: new Date(x.entry_date).toISOString().slice(0, 10),
      notes: x.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const total = summary.reduce(
    (a, x) => ({
      revenue: a.revenue + Number(x.revenue),
      expense: a.expense + Number(x.expense),
      net: a.net + Number(x.net),
    }),
    { revenue: 0, expense: 0, net: 0 }
  );

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((x) => {
      if (typeFilter !== 'all' && x.entry_type !== typeFilter) return false;
      if (seasonFilter && (x.crop_cycle || 'Unassigned') !== seasonFilter) return false;
      if (!q) return true;
      const hay = [x.category, x.crop_cycle, x.notes, x.entry_type].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [entries, search, typeFilter, seasonFilter]);

  const entryColumns = useMemo(
    () => [
      {
        key: 'entry_date',
        label: 'Date',
        sortable: true,
        sortValue: (x) => new Date(x.entry_date).getTime(),
        render: (x) => <span className="helper-text">{new Date(x.entry_date).toLocaleDateString()}</span>,
      },
      {
        key: 'category',
        label: 'Category',
        sortable: true,
        render: (x) => (
          <div>
            <div className="table-cell-title">{x.category.replace('_', ' ')}</div>
            {x.notes && <div className="table-cell-sub" style={{ maxWidth: 260 }}>{x.notes}</div>}
          </div>
        ),
      },
      {
        key: 'crop_cycle',
        label: 'Crop / season',
        sortable: true,
        render: (x) => x.crop_cycle || <span className="helper-text">Unassigned</span>,
      },
      {
        key: 'entry_type',
        label: 'Type',
        sortable: true,
        render: (x) => (
          <span className={`status-tag ${x.entry_type === 'revenue' ? 'status-approved' : 'status-pending'}`}>
            {x.entry_type === 'revenue' ? 'Produce sale' : 'Expense'}
          </span>
        ),
      },
      {
        key: 'amount',
        label: 'Amount',
        sortable: true,
        align: 'right',
        sortValue: (x) => (x.entry_type === 'revenue' ? Number(x.amount) : -Number(x.amount)),
        render: (x) => (
          <b className={x.entry_type === 'revenue' ? 'positive' : 'negative'}>
            {x.entry_type === 'revenue' ? '+' : '−'}₹{Number(x.amount).toLocaleString()}
          </b>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        stopPropagation: true,
        render: (x) => (
          <div className="table-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(x)}>
              Edit
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(x.id)}>
              Delete
            </button>
          </div>
        ),
      },
    ],
    []
  );

  const seasonColumns = useMemo(
    () => [
      {
        key: 'crop_cycle',
        label: 'Crop season',
        sortable: true,
        render: (s) => <div className="table-cell-title">{s.crop_cycle}</div>,
      },
      {
        key: 'revenue',
        label: 'In',
        sortable: true,
        align: 'right',
        sortValue: (s) => Number(s.revenue),
        render: (s) => <span className="positive">₹{Number(s.revenue).toLocaleString()}</span>,
      },
      {
        key: 'expense',
        label: 'Out',
        sortable: true,
        align: 'right',
        sortValue: (s) => Number(s.expense),
        render: (s) => <span className="negative">₹{Number(s.expense).toLocaleString()}</span>,
      },
      {
        key: 'net',
        label: 'Net',
        sortable: true,
        align: 'right',
        sortValue: (s) => Number(s.net),
        render: (s) => (
          <b className={Number(s.net) >= 0 ? 'positive' : 'negative'}>
            ₹{Number(s.net).toLocaleString()}
          </b>
        ),
      },
    ],
    []
  );

  const expenseCount = entries.filter((x) => x.entry_type === 'expense').length;
  const revenueCount = entries.filter((x) => x.entry_type === 'revenue').length;

  return (
    <Layout wide>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">FARM FINANCE</div>
          <h1>Farm ledger</h1>
          <p>Keep each crop-season expense and sale in one private record.</p>
        </div>
      </div>

      <section className="stat-grid">
        <div className="stat-card">
          <div className="stat-card-icon"><IconSprout /></div>
          <div className="stat-card-label">Revenue</div>
          <div className="stat-card-value">₹{total.revenue.toLocaleString()}</div>
          <div className="stat-card-sub">Produce sales recorded</div>
        </div>
        <div className="stat-card stat-card--gold">
          <div className="stat-card-icon"><IconClock /></div>
          <div className="stat-card-label">Expenses</div>
          <div className="stat-card-value">₹{total.expense.toLocaleString()}</div>
          <div className="stat-card-sub">Seeds, fuel, labour &amp; hire</div>
        </div>
        <div className="stat-card stat-card--teal">
          <div className="stat-card-icon"><IconRupee /></div>
          <div className="stat-card-label">Net outcome</div>
          <div className="stat-card-value">₹{total.net.toLocaleString()}</div>
          <div className="stat-card-sub">Across all crop seasons</div>
        </div>
      </section>

      <div className="operations-grid">
        <section className="card">
          <h2>{editing ? 'Edit entry' : 'Add an entry'}</h2>
          <form onSubmit={submit}>
            <div className="field-row">
              <label className="field">
                <span className="field-label">Type</span>
                <select
                  className="select"
                  value={form.entry_type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      entry_type: e.target.value,
                      category: e.target.value === 'revenue' ? 'produce_sale' : 'seeds',
                    })
                  }
                >
                  <option value="expense">Expense</option>
                  <option value="revenue">Produce sale</option>
                </select>
              </label>
              <label className="field">
                <span className="field-label">Category</span>
                <select
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories
                    .filter((c) => form.entry_type === 'expense' || c === 'produce_sale')
                    .map((c) => (
                      <option key={c} value={c}>
                        {c.replace('_', ' ')}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span className="field-label">Amount (₹)</span>
                <input
                  className="input"
                  required
                  min="1"
                  type="number"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Date</span>
                <input
                  className="input"
                  required
                  type="date"
                  value={form.entry_date}
                  onChange={(e) => setForm({ ...form, entry_date: e.target.value })}
                />
              </label>
            </div>
            <label className="field">
              <span className="field-label">Crop / season</span>
              <input
                className="input"
                placeholder="e.g. Wheat · Rabi 2026"
                value={form.crop_cycle}
                onChange={(e) => setForm({ ...form, crop_cycle: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Note (optional)</span>
              <textarea
                className="textarea"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
            {error && <p className="alert alert-error">{error}</p>}
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Update entry' : 'Save entry'}
            </button>
            {editing && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ marginLeft: 8 }}
                onClick={() => {
                  setEditing(null);
                  setForm(blank());
                }}
              >
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="card">
          <div className="section-head" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 12, marginBottom: 16 }}>
            <h2 style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: 0 }}>By crop season</h2>
            {seasonFilter && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSeasonFilter('')}>
                Clear season filter
              </button>
            )}
          </div>
          {summary.length ? (
            <>
              <p className="helper-text" style={{ marginBottom: 12 }}>
                Click any season row to filter your entries below.
              </p>
              <DataTable
                columns={seasonColumns}
                rows={summary}
                rowKey={(s) => s.crop_cycle}
                onRowClick={(s) =>
                  setSeasonFilter((prev) => (prev === s.crop_cycle ? '' : s.crop_cycle))
                }
              />
            </>
          ) : (
            <div className="empty-state">Your season totals will appear here.</div>
          )}
        </section>
      </div>

      <section className="section-gap">
        <div className="section-head">
          <h2>Recent entries</h2>
          {seasonFilter && (
            <span className="status-tag status-in_progress">
              Season: {seasonFilter}
            </span>
          )}
        </div>
        {entries.length ? (
          <>
            <TableToolbar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search category, crop, notes…"
              activePill={typeFilter}
              onPillChange={setTypeFilter}
              pills={[
                { value: 'all', label: 'All', count: entries.length },
                { value: 'expense', label: 'Expenses', count: expenseCount },
                { value: 'revenue', label: 'Produce sales', count: revenueCount },
              ]}
            />
            <DataTable
              columns={entryColumns}
              rows={filteredEntries}
              defaultSort={{ key: 'entry_date', dir: 'desc' }}
              renderExpanded={(x) => (
                <div className="table-detail-panel">
                  <div className="table-detail-grid">
                    <div className="table-detail-block">
                      <strong>Crop / season</strong>
                      <p>{x.crop_cycle || 'Unassigned'}</p>
                    </div>
                    <div className="table-detail-block">
                      <strong>Notes</strong>
                      <p>{x.notes || 'No notes added for this entry.'}</p>
                    </div>
                  </div>
                </div>
              )}
            />
          </>
        ) : (
          <div className="empty-state">No entries yet.</div>
        )}
      </section>
    </Layout>
  );
}
