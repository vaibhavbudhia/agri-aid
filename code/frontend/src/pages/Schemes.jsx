import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import DataTable, { TableToolbar } from '../components/DataTable';
import apiRequest from '../api/client';
import {
  IconBadge,
  IconCheck,
  IconDocument,
  IconGrid,
  IconInfo,
  IconSprout,
  IconTable,
  IconX,
} from '../components/icons';

function formatDoc(doc) {
  return String(doc).replaceAll('_', ' ');
}

export default function Schemes() {
  const token = localStorage.getItem('agriaid_token');
  const [schemes, setSchemes] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('table');
  const [savingId, setSavingId] = useState(null);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [checkedDocs, setCheckedDocs] = useState({});

  async function load() {
    setLoading(true);
    try {
      const d = await apiRequest('/schemes/eligible', { token });
      setSchemes(d.results || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function apply(id) {
    setError('');
    setMessage('');
    setSavingId(id);
    try {
      await apiRequest(`/schemes/${id}/applications`, { method: 'POST', token, body: {} });
      setSavedIds((prev) => new Set(prev).add(id));
      setMessage(
        'Your interest has been recorded. Check with your local agriculture office for the official application process.'
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingId(null);
    }
  }

  function toggleDocCheck(schemeId, doc) {
    const key = `${schemeId}::${doc}`;
    setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const matchedCount = useMemo(
    () => schemes.filter((s) => s.region_match !== false).length,
    [schemes]
  );
  const checkRegionCount = schemes.length - matchedCount;

  const filteredSchemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schemes.filter((s) => {
      if (filter === 'matched' && s.region_match === false) return false;
      if (filter === 'check' && s.region_match !== false) return false;
      if (filter === 'saved' && !savedIds.has(s.id)) return false;
      if (!q) return true;
      const haystack = [
        s.name,
        s.description,
        s.eligibility_summary,
        ...(s.required_documents || []).map(formatDoc),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [schemes, search, filter, savedIds]);

  const columns = useMemo(
    () => [
      {
        key: 'name',
        label: 'Programme',
        sortable: true,
        render: (s) => (
          <div>
            <div className="table-cell-title" style={{ textTransform: 'none' }}>{s.name}</div>
            <div className="table-cell-sub" style={{ maxWidth: 340 }}>
              {s.description || 'Government support programme for farming households.'}
            </div>
          </div>
        ),
      },
      {
        key: 'region_match',
        label: 'Region fit',
        sortable: true,
        sortValue: (s) => (s.region_match === false ? 1 : 0),
        render: (s) => (
          <span className={`status-tag ${s.region_match === false ? 'status-pending' : 'status-matched'}`}>
            {s.region_match === false ? 'Check region' : 'Region match'}
          </span>
        ),
      },
      {
        key: 'eligibility_summary',
        label: 'Eligibility',
        sortable: true,
        render: (s) => (
          <span className="helper-text" style={{ display: 'inline-block', maxWidth: 230 }}>
            {s.eligibility_summary || 'Check official guidelines'}
          </span>
        ),
      },
      {
        key: 'required_documents',
        label: 'Documents',
        sortable: true,
        sortValue: (s) => (s.required_documents || []).length,
        render: (s) => {
          const docs = s.required_documents || [];
          if (!docs.length) return <span className="helper-text">None listed</span>;
          return (
            <div className="scheme-docs" style={{ marginTop: 0 }}>
              {docs.slice(0, 2).map((d) => (
                <span key={d} className="scheme-doc-chip">{formatDoc(d)}</span>
              ))}
              {docs.length > 2 && (
                <span className="scheme-doc-chip" style={{ background: 'var(--surface-soft)', color: 'var(--ink-soft)' }}>
                  +{docs.length - 2} more
                </span>
              )}
            </div>
          );
        },
      },
      {
        key: 'last_updated',
        label: 'Reviewed',
        sortable: true,
        sortValue: (s) => new Date(s.last_updated || s.created_at || 0).getTime(),
        render: (s) => (
          <span className="helper-text">
            {new Date(s.last_updated || s.created_at).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        stopPropagation: true,
        render: (s) => {
          const isSaved = savedIds.has(s.id);
          const isBusy = savingId === s.id;
          return (
            <div className="table-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedScheme(s)}
              >
                <IconInfo style={{ width: 14, height: 14 }} /> Details
              </button>
              <button
                type="button"
                className={`btn btn-sm ${isSaved ? 'btn-saved' : 'btn-primary'}`}
                disabled={isBusy}
                onClick={() => apply(s.id)}
              >
                {isBusy ? 'Saving…' : isSaved ? '✓ Saved' : 'Save interest'}
              </button>
            </div>
          );
        },
      },
    ],
    [savedIds, savingId]
  );

  const selectedDocs = selectedScheme?.required_documents || [];
  const selectedReadyCount = selectedScheme
    ? selectedDocs.filter((d) => checkedDocs[`${selectedScheme.id}::${d}`]).length
    : 0;

  return (
    <Layout wide>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">PUBLIC BENEFITS</div>
          <h1>Government schemes</h1>
          <p>Compare support programmes, verify documents needed, and save the ones that fit your farm.</p>
        </div>
      </div>

      {!loading && schemes.length > 0 && (
        <section className="stat-grid">
          <div className="stat-card">
            <div className="stat-card-icon"><IconDocument /></div>
            <div className="stat-card-label">Available programmes</div>
            <div className="stat-card-value">{schemes.length}</div>
            <div className="stat-card-sub">Active public support schemes</div>
          </div>
          <div className="stat-card stat-card--teal">
            <div className="stat-card-icon"><IconBadge /></div>
            <div className="stat-card-label">Region matched</div>
            <div className="stat-card-value">{matchedCount}</div>
            <div className="stat-card-sub">Aligned with your profile region</div>
          </div>
          <div className="stat-card stat-card--gold">
            <div className="stat-card-icon"><IconSprout /></div>
            <div className="stat-card-label">Saved this session</div>
            <div className="stat-card-value">{savedIds.size}</div>
            <div className="stat-card-sub">Programmes you marked interest in</div>
          </div>
        </section>
      )}

      {error && <p className="alert alert-error">{error}</p>}
      {message && <p className="alert alert-success">{message}</p>}

      {loading ? (
        <p className="helper-text">Loading schemes…</p>
      ) : (
        <section className="scheme-section">
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search schemes, eligibility, documents…"
            activePill={filter}
            onPillChange={setFilter}
            pills={[
              { value: 'all', label: 'All', count: schemes.length },
              { value: 'matched', label: 'Region match', count: matchedCount },
              { value: 'check', label: 'Check region', count: checkRegionCount },
              ...(savedIds.size > 0 ? [{ value: 'saved', label: 'Saved', count: savedIds.size }] : []),
            ]}
            right={
              <div className="view-toggle" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={`view-toggle-btn${viewMode === 'table' ? ' is-active' : ''}`}
                  onClick={() => setViewMode('table')}
                >
                  <IconTable /> Table
                </button>
                <button
                  type="button"
                  className={`view-toggle-btn${viewMode === 'cards' ? ' is-active' : ''}`}
                  onClick={() => setViewMode('cards')}
                >
                  <IconGrid /> Cards
                </button>
              </div>
            }
          />

          {!schemes.length ? (
            <div className="empty-state">
              No schemes have been published yet. Run the latest migration and refresh this page.
            </div>
          ) : viewMode === 'table' ? (
            <DataTable
              columns={columns}
              rows={filteredSchemes}
              defaultSort={{ key: 'region_match', dir: 'asc' }}
              emptyState={
                <div className="empty-state">
                  No schemes match your search or filter. Try clearing the filter above.
                </div>
              }
              renderExpanded={(s) => (
                <div className="table-detail-panel">
                  <div className="table-detail-grid">
                    <div className="table-detail-block">
                      <strong>Programme overview</strong>
                      <p>{s.description || 'A government support programme for farming households.'}</p>
                    </div>
                    <div className="table-detail-block">
                      <strong>Eligibility guidance</strong>
                      <p>{s.eligibility_summary || 'Check the official scheme guidelines for current eligibility.'}</p>
                    </div>
                  </div>
                  {s.required_documents?.length > 0 && (
                    <div className="table-detail-block">
                      <strong>Documents to keep ready</strong>
                      <div className="scheme-docs">
                        {s.required_documents.map((d) => (
                          <span key={d} className="scheme-doc-chip">{formatDoc(d)}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            />
          ) : filteredSchemes.length === 0 ? (
            <div className="empty-state">
              No schemes match your search or filter. Try clearing the filter above.
            </div>
          ) : (
            <div className="schemes-grid">
              {filteredSchemes.map((s) => {
                const isSaved = savedIds.has(s.id);
                const isBusy = savingId === s.id;
                return (
                  <article
                    className={`scheme-card${s.region_match === false ? ' scheme-card--check' : ''}`}
                    key={s.id}
                  >
                    <div className="scheme-card-top">
                      <span className={`status-tag ${s.region_match === false ? 'status-pending' : 'status-matched'}`}>
                        {s.region_match === false ? 'Check region' : 'Region match'}
                      </span>
                      <span className="helper-text" style={{ fontSize: '0.78rem' }}>
                        Reviewed {new Date(s.last_updated || s.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <h2>{s.name}</h2>
                    <p className="scheme-card-desc">
                      {s.description || 'A government support programme for farming households.'}
                    </p>

                    <div className="scheme-criteria">
                      <strong>Eligibility guidance</strong>
                      <p>{s.eligibility_summary || 'Check the official scheme guidelines for current eligibility.'}</p>
                      {s.required_documents?.length > 0 && (
                        <>
                          <strong style={{ display: 'block', marginTop: 12 }}>Keep ready</strong>
                          <div className="scheme-docs">
                            {s.required_documents.map((d) => (
                              <span key={d} className="scheme-doc-chip">{formatDoc(d)}</span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="scheme-card-footer">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedScheme(s)}
                      >
                        Check documents
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${isSaved ? 'btn-saved' : 'btn-primary'}`}
                        disabled={isBusy}
                        onClick={() => apply(s.id)}
                      >
                        {isBusy ? 'Saving…' : isSaved ? '✓ Interest saved' : 'Save my interest'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      <p className="helper-text section-gap">
        Eligibility guidance is indicative. Confirm current rules with the administering department before applying.
      </p>

      {selectedScheme && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedScheme.name}
          onClick={() => setSelectedScheme(null)}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <span
                  className={`status-tag ${
                    selectedScheme.region_match === false ? 'status-pending' : 'status-matched'
                  }`}
                >
                  {selectedScheme.region_match === false ? 'Check region' : 'Region match'}
                </span>
                <h2>{selectedScheme.name}</h2>
              </div>
              <button
                type="button"
                className="drawer-close"
                aria-label="Close details"
                onClick={() => setSelectedScheme(null)}
              >
                <IconX />
              </button>
            </div>

            <div className="drawer-body">
              <div>
                <div className="page-eyebrow">OVERVIEW</div>
                <p style={{ marginBottom: 0 }}>
                  {selectedScheme.description || 'A government support programme for farming households.'}
                </p>
              </div>

              <div className="scheme-criteria">
                <strong>Eligibility guidance</strong>
                <p>
                  {selectedScheme.eligibility_summary ||
                    'Check the official scheme guidelines for current eligibility.'}
                </p>
              </div>

              <div>
                <div className="section-head" style={{ marginBottom: 10 }}>
                  <div>
                    <div className="page-eyebrow">PREPARATION CHECKLIST</div>
                    <h3 style={{ margin: 0 }}>Required documents</h3>
                  </div>
                  {selectedDocs.length > 0 && (
                    <span className="status-tag status-matched">
                      {selectedReadyCount}/{selectedDocs.length} ready
                    </span>
                  )}
                </div>
                {selectedDocs.length === 0 ? (
                  <p className="helper-text">No specific documents listed. Check with your local office.</p>
                ) : (
                  <div className="doc-checklist">
                    {selectedDocs.map((doc) => {
                      const isChecked = Boolean(checkedDocs[`${selectedScheme.id}::${doc}`]);
                      return (
                        <label
                          key={doc}
                          className={`doc-check-item${isChecked ? ' is-checked' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleDocCheck(selectedScheme.id, doc)}
                          />
                          <span style={{ textTransform: 'capitalize' }}>{formatDoc(doc)}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <p className="helper-text" style={{ marginTop: 'auto' }}>
                Last reviewed on{' '}
                {new Date(selectedScheme.last_updated || selectedScheme.created_at).toLocaleDateString()}.
              </p>
            </div>

            <div className="drawer-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedScheme(null)}
              >
                Close
              </button>
              <button
                type="button"
                className={`btn ${savedIds.has(selectedScheme.id) ? 'btn-saved' : 'btn-primary'}`}
                disabled={savingId === selectedScheme.id}
                onClick={() => apply(selectedScheme.id)}
              >
                <IconCheck style={{ width: 16, height: 16 }} />
                {savingId === selectedScheme.id
                  ? 'Saving…'
                  : savedIds.has(selectedScheme.id)
                    ? 'Interest saved'
                    : 'Save my interest'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
