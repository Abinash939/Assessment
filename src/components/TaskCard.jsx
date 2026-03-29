import React from 'react';

const priorityColors = {
  Low: '#22c55e', Medium: '#f59e0b', High: '#ef4444', Critical: '#dc2626'
};

const statusColors = {
  'Todo': '#6b7280', 'In Progress': '#3b82f6', 'Review': '#f59e0b', 'Done': '#22c55e'
};

function TaskCard({ task, onEdit, onDelete }) {
  const pColor = priorityColors[task.priority] || '#6b7280';
  const sColor = statusColors[task.status] || '#6b7280';
  const isPending = task._optimistic;
  const isRemoving = task._deleting;

  return (
    <div
      className={`task-card ${task.taskType?.toLowerCase()}`}
      style={{ opacity: isRemoving ? 0.5 : 1, transition: 'opacity 0.3s' }}
    >
      {isPending && <span className="optimistic-indicator">⏳ Saving...</span>}
      {isRemoving && <span className="optimistic-indicator" style={{ background: '#ef4444' }}>🗑️ Deleting...</span>}

      <div className="task-card-header">
        <div className="task-meta">
          <span className="task-type" style={{ backgroundColor: pColor }}>{task.taskType}</span>
          <span className="task-status" style={{ color: sColor }}>{task.status}</span>
        </div>
        <div className="task-actions">
          <button onClick={onEdit} className="btn-edit" disabled={isPending || isRemoving}>✏️</button>
          <button onClick={onDelete} className="btn-delete" disabled={isPending || isRemoving}>🗑️</button>
        </div>
      </div>

      <div className="task-content">
        <h3 className="task-title">{task.title}</h3>

        {task.description && (
          <p className="task-description">
            {task.description.length > 100 ? task.description.substring(0, 100) + '...' : task.description}
          </p>
        )}

        {task.taskType === 'Bug' && task.severity && (
          <div className="task-severity">
            Severity: <span className={`severity-${task.severity?.toLowerCase()}`}>{task.severity}</span>
          </div>
        )}

        {task.taskType === 'Feature' && task.acceptanceCriteria?.length > 0 && (
          <div className="task-criteria">📋 {task.acceptanceCriteria.length} acceptance criteria</div>
        )}

        {task.taskType === 'Enhancement' && task.proposedBehavior && (
          <div className="task-criteria">🔧 Enhancement proposed</div>
        )}

        {task.taskType === 'Research' && task.researchQuestions?.length > 0 && (
          <div className="task-criteria">🔬 {task.researchQuestions.length} research questions</div>
        )}

        {task.subtasks?.length > 0 && (
          <div className="task-subtasks">
            ✅ Subtasks: {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
          </div>
        )}

        {task.attachments?.length > 0 && (
          <div className="task-criteria">📎 {task.attachments.length} attachment(s)</div>
        )}
      </div>

      <div className="task-footer">
        <div className="task-assignee">
          {task.assigneeId ? `👤 User ${task.assigneeId}` : '👤 Unassigned'}
        </div>
        {task.dueDate && (
          <div className={`task-due-date ${new Date(task.dueDate) < new Date() ? 'overdue' : ''}`}>
            📅 {new Date(task.dueDate).toLocaleDateString()}
          </div>
        )}
        <div className="task-priority">
          Priority: <span style={{ color: pColor }}>{task.priority}</span>
        </div>
      </div>
    </div>
  );
}

export default React.memo(TaskCard);