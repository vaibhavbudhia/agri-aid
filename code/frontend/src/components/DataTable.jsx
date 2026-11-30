import { Fragment, useMemo, useState } from 'react';
import { IconChevronDown, IconChevronRight, IconSearch, IconX } from './icons';

/**
 * Reusable interactive data table with sortable column headers and
 * optional expandable detail rows.
 */
export default function DataTable({
  columns,
  rows,
  rowKey = (r) => r.id,
  defaultSort = null,
  renderExpanded = null,
  onRowClick = null,
  emptyState = null,
  className = '',
}) {
  const [sort, setSort] = useState(defaultSort);
  const [expanded, setExpanded] = useState(() => new Set());

  function toggleSort(col) {
    if (!col.sortable) return;
    setSort((prev) => {
      if (prev && prev.key === col.key) {
        return { key: col.key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
      }
      return { key: col.key, dir: 'asc' };
    });
  }

  function toggleRow(id) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return rows;
    const getVal = col.sortValue || ((r) => r[col.key]);
    const dir = sort.dir === 'asc' ? 1 : -1;

    return [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      if (typeof va === 'boolean' && typeof vb === 'boolean') return (Number(va) - Number(vb)) * dir;
      return String(va).localeCompare(String(vb), undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
  }, [rows, sort, columns]);

  if (!rows.length) {
    return emptyState || <div className="empty-state">No records match your current view.</div>;
  }

  const totalCols = columns.length + (renderExpanded ? 1 : 0);

  return (
    <div className={`data-table-wrap ${className}`.trim()}>
      <table className="data-table">
        <thead>
          <tr>
            {renderExpanded && <th className="table-expand-col" aria-label="Expand row" />}
            {columns.map((col) => {
              const isSorted = sort?.key === col.key;
              return (
                <th
                  key={col.key}
                  style={{ textAlign: col.align || 'left', width: col.width }}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      className={`table-sort-btn${isSorted ? ' is-sorted' : ''}`}
                      onClick={() => toggleSort(col)}
                    >
                      <span>{col.label}</span>
                      <span className="table-sort-ind" aria-hidden="true">
                        {isSorted ? (sort.dir === 'asc' ? '↑' : '↓') : '↕'}
                      </span>
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row) => {
            const id = rowKey(row);
            const isOpen = renderExpanded ? expanded.has(id) : false;
            const clickable = Boolean(renderExpanded || onRowClick);
            return (
              <Fragment key={id}>
                <tr
                  className={`${clickable ? 'is-clickable' : ''}${isOpen ? ' is-expanded' : ''}`.trim()}
                  onClick={() => {
                    if (onRowClick) onRowClick(row);
                    else if (renderExpanded) toggleRow(id);
                  }}
                >
                  {renderExpanded && (
                    <td className="table-expand-cell" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="table-expand-btn"
                        aria-expanded={isOpen}
                        aria-label={isOpen ? 'Collapse details' : 'Expand details'}
                        onClick={() => toggleRow(id)}
                      >
                        {isOpen ? <IconChevronDown /> : <IconChevronRight />}
                      </button>
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{ textAlign: col.align || 'left' }}
                      onClick={col.stopPropagation ? (e) => e.stopPropagation() : undefined}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
                {isOpen && renderExpanded && (
                  <tr className="table-detail-row">
                    <td colSpan={totalCols}>{renderExpanded(row)}</td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Shared interactive search + pill filter + optional right-side controls bar.
 */
export function TableToolbar({
  search = '',
  onSearchChange = null,
  searchPlaceholder = 'Search…',
  pills = [],
  activePill = '',
  onPillChange = null,
  right = null,
}) {
  return (
    <div className="filter-bar">
      <div className="filter-bar-group">
        {onSearchChange && (
          <div className="search-input-wrap">
            <IconSearch />
            <input
              type="search"
              className="input"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
              >
                <IconX />
              </button>
            )}
          </div>
        )}
        {pills.length > 0 && onPillChange && (
          <div className="pill-group" role="tablist">
            {pills.map((pill) => (
              <button
                key={pill.value}
                type="button"
                role="tab"
                aria-selected={activePill === pill.value}
                className={`pill-btn${activePill === pill.value ? ' is-active' : ''}`}
                onClick={() => onPillChange(pill.value)}
              >
                <span>{pill.label}</span>
                {pill.count != null && <span className="pill-count">{pill.count}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
      {right && <div className="filter-bar-right">{right}</div>}
    </div>
  );
}
