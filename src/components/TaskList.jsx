import React, { useState, useMemo, useCallback } from 'react';
import TaskCard from './TaskCard';

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Created Date' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' }
];

const PRIORITY_WEIGHT = { Critical: 0, High: 1, Medium: 2, Low: 3 };

const TaskList = ({ tasks = [], loading = false, onEditTask, onDeleteTask }) => {
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');

  const sorted = useMemo(() => {
    return [...tasks].sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'title':
          cmp = (a.title || '').localeCompare(b.title || '');
          break;
        case 'priority':
          cmp = (PRIORITY_WEIGHT[a.priority] ?? 4) - (PRIORITY_WEIGHT[b.priority] ?? 4);
          break;
        case 'dueDate': {
          const da = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          const db = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          cmp = da - db;
          break;
        }
        default: {
          const ca = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const cb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          cmp = ca - cb;
        }
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [tasks, sortBy, sortDir]);

  const flipSort = useCallback(() => {
    setSortDir(d => d === 'asc' ? 'desc' : 'asc');
  }, []);

  if (loading) {
    return (
      <div className="task-list-loading">
        <div className="loading-spinner">⏳ Loading tasks...</div>
      </div>
    );
  }

  if (!tasks.length) {
    return (
      <div className="task-list-empty">
        <h3>No tasks found</h3>
        <p>Create your first task to get started!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      <div className="task-list-header">
        <h2>Tasks ({tasks.length})</h2>
        <div className="sort-options">
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="filter-select">
            {SORT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>Sort by {opt.label}</option>
            ))}
          </select>
          <button className="sort-dir-btn" onClick={flipSort} title={sortDir === 'asc' ? 'Ascending' : 'Descending'}>
            {sortDir === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>
      <div className="task-grid">
        {sorted.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={() => onEditTask(task.id)}
            onDelete={() => onDeleteTask(task.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default React.memo(TaskList);