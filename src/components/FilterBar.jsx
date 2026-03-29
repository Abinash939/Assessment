import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { TASK_TYPES, STATUSES } from '../api/mockApi';

const FilterBar = ({ filters = {}, projects = [], users = [], onFiltersChange }) => {
  const [searchText, setSearchText] = useState(filters.search || '');

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchText !== (filters.search || '')) {
        onFiltersChange({ ...filters, search: searchText });
      }
    }, 400);
    return () => clearTimeout(t);
  }, [searchText]);

  useEffect(() => {
    if (filters.search !== undefined && filters.search !== searchText) {
      setSearchText(filters.search);
    }
  }, [filters.search]);

  const updateFilter = useCallback((key, val) => {
    onFiltersChange({ ...filters, [key]: val });
  }, [filters, onFiltersChange]);

  const resetFilters = useCallback(() => {
    setSearchText('');
    onFiltersChange({
      projectId: null, assigneeId: null,
      status: 'all', taskType: 'all', search: ''
    });
  }, [onFiltersChange]);

  const activeCount = useMemo(() => {
    let n = 0;
    if (filters.projectId) n++;
    if (filters.assigneeId) n++;
    if (filters.status && filters.status !== 'all') n++;
    if (filters.taskType && filters.taskType !== 'all') n++;
    if (filters.search) n++;
    return n;
  }, [filters]);

  return (
    <div className="filter-bar">
      <div className="filter-controls">
        <div className="filter-group">
          <input
            type="text"
            placeholder="🔍 Search tasks..."
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <select
            value={filters.projectId || ''}
            onChange={e => updateFilter('projectId', e.target.value || null)}
            className="filter-select"
          >
            <option value="">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <select
            value={filters.assigneeId || ''}
            onChange={e => updateFilter('assigneeId', e.target.value || null)}
            className="filter-select"
          >
            <option value="">All Assignees</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <select
            value={filters.status || 'all'}
            onChange={e => updateFilter('status', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <select
            value={filters.taskType || 'all'}
            onChange={e => updateFilter('taskType', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Types</option>
            {TASK_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <button onClick={resetFilters} className="clear-filters-btn" disabled={activeCount === 0}>
            Clear Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(FilterBar);