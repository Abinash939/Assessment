import React, { useEffect, useMemo, useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { TASK_TYPES, PRIORITIES, BUG_SEVERITIES, STATUSES } from '../api/mockApi';

const AUTOSAVE_KEY = 'taskFormAutoSave';

function buildDefaults(mode, initialData) {
  if (mode === 'edit' && initialData) {
    return {
      title: initialData.title || '',
      description: initialData.description || '',
      taskType: initialData.taskType || 'Bug',
      priority: initialData.priority || 'Medium',
      projectId: initialData.projectId || '',
      assigneeId: initialData.assigneeId || '',
      dueDate: initialData.dueDate || '',
      status: initialData.status || 'Todo',
      severity: initialData.severity || '',
      stepsToReproduce: initialData.stepsToReproduce || '',
      businessValue: initialData.businessValue || '',
      acceptanceCriteria: (initialData.acceptanceCriteria || []).map(c => ({ value: c })),
      currentBehavior: initialData.currentBehavior || '',
      proposedBehavior: initialData.proposedBehavior || '',
      researchQuestions: (initialData.researchQuestions || []).map(q => ({ value: q })),
      expectedOutcomes: initialData.expectedOutcomes || '',
      subtasks: (initialData.subtasks || []).map(st => ({ title: st.title, completed: st.completed || false })),
      attachments: initialData.attachments || []
    };
  }

  if (mode === 'create') {
    try {
      const saved = localStorage.getItem(AUTOSAVE_KEY);
      if (saved) return JSON.parse(saved);
    } catch(e) {}
  }

  return {
    title: '', description: '', taskType: 'Bug', priority: 'Medium',
    projectId: '', assigneeId: '', dueDate: '', status: 'Todo',
    severity: '', stepsToReproduce: '', businessValue: '',
    acceptanceCriteria: [], currentBehavior: '', proposedBehavior: '',
    researchQuestions: [], expectedOutcomes: '', subtasks: [], attachments: []
  };
}

const TaskForm = ({ isOpen, mode = 'create', initialData = null, onSubmit, onClose, users = [], projects = [], loading = false }) => {
  const defaults = useMemo(() => buildDefaults(mode, initialData), [mode, initialData]);

  const {
    register, handleSubmit, control, watch, reset,
    formState: { errors, isValid, isDirty }, getValues
  } = useForm({ defaultValues: defaults, mode: 'onChange' });

  const { fields: subtaskFields, append: addSubtask, remove: removeSubtask } = useFieldArray({ control, name: 'subtasks' });
  const { fields: criteriaFields, append: addCriteria, remove: removeCriteria } = useFieldArray({ control, name: 'acceptanceCriteria' });
  const { fields: questionFields, append: addQuestion, remove: removeQuestion } = useFieldArray({ control, name: 'researchQuestions' });

  const taskType = watch('taskType');
  const selectedProject = watch('projectId');

  const filteredUsers = useMemo(() => {
    if (!selectedProject) return users;
    const proj = projects.find(p => p.id === selectedProject);
    if (!proj) return users;
    return users.filter(u => proj.userIds?.includes(u.id));
  }, [selectedProject, users, projects]);

  useEffect(() => {
    reset(buildDefaults(mode, initialData));
  }, [mode, initialData, reset]);

  useEffect(() => {
    if (!isOpen || mode !== 'create') return;
    const timer = setInterval(() => {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(getValues()));
      } catch(e) {}
    }, 5000);
    return () => clearInterval(timer);
  }, [isOpen, mode, getValues]);

  const processSubmit = useCallback((data) => {
    const cleaned = {
      title: data.title, description: data.description,
      taskType: data.taskType, priority: data.priority,
      projectId: data.projectId || null, assigneeId: data.assigneeId || null,
      dueDate: data.dueDate || null, status: data.status || 'Todo',
      subtasks: data.subtasks || [], attachments: data.attachments || []
    };

    switch (data.taskType) {
      case 'Bug':
        cleaned.severity = data.severity;
        cleaned.stepsToReproduce = data.stepsToReproduce;
        break;
      case 'Feature':
        cleaned.businessValue = data.businessValue;
        cleaned.acceptanceCriteria = (data.acceptanceCriteria || []).map(c => c.value);
        break;
      case 'Enhancement':
        cleaned.currentBehavior = data.currentBehavior;
        cleaned.proposedBehavior = data.proposedBehavior;
        break;
      case 'Research':
        cleaned.researchQuestions = (data.researchQuestions || []).map(q => q.value);
        cleaned.expectedOutcomes = data.expectedOutcomes;
        break;
    }

    onSubmit(cleaned);
    try { localStorage.removeItem(AUTOSAVE_KEY); } catch(e) {}
  }, [onSubmit]);

  const renderTypeFields = () => {
    if (taskType === 'Bug') {
      return (
        <div className="dynamic-fields">
          <div className="form-group">
            <label>Severity</label>
            <select {...register('severity')}>
              <option value="">Select severity</option>
              {BUG_SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Steps to Reproduce</label>
            <textarea {...register('stepsToReproduce')} placeholder="1. Step one&#10;2. Step two&#10;3. Step three" rows={4} />
          </div>
        </div>
      );
    }

    if (taskType === 'Feature') {
      return (
        <div className="dynamic-fields">
          <div className="form-group">
            <label>Business Value</label>
            <textarea {...register('businessValue')} placeholder="Describe the business value..." rows={3} />
          </div>
          <div className="form-group">
            <label>Acceptance Criteria</label>
            {criteriaFields.map((field, idx) => (
              <div key={field.id} className="field-array-item">
                <input {...register(`acceptanceCriteria.${idx}.value`, { required: 'Criterion is required' })} placeholder={`Criterion ${idx + 1}`} />
                <button type="button" className="btn-remove" onClick={() => removeCriteria(idx)}>✕</button>
              </div>
            ))}
            <button type="button" className="btn-add" onClick={() => addCriteria({ value: '' })}>+ Add Criterion</button>
          </div>
        </div>
      );
    }

    if (taskType === 'Enhancement') {
      return (
        <div className="dynamic-fields">
          <div className="form-group">
            <label>Current Behavior</label>
            <textarea {...register('currentBehavior')} placeholder="Describe current behavior..." rows={3} />
          </div>
          <div className="form-group">
            <label>Proposed Behavior</label>
            <textarea {...register('proposedBehavior')} placeholder="Describe proposed behavior..." rows={3} />
          </div>
        </div>
      );
    }

    if (taskType === 'Research') {
      return (
        <div className="dynamic-fields">
          <div className="form-group">
            <label>Research Questions</label>
            {questionFields.map((field, idx) => (
              <div key={field.id} className="field-array-item">
                <input {...register(`researchQuestions.${idx}.value`, { required: 'Question is required' })} placeholder={`Question ${idx + 1}`} />
                <button type="button" className="btn-remove" onClick={() => removeQuestion(idx)}>✕</button>
              </div>
            ))}
            <button type="button" className="btn-add" onClick={() => addQuestion({ value: '' })}>+ Add Question</button>
          </div>
          <div className="form-group">
            <label>Expected Outcomes</label>
            <textarea {...register('expectedOutcomes')} placeholder="Describe expected outcomes..." rows={3} />
          </div>
        </div>
      );
    }

    return null;
  };

  const handleAttachment = useCallback(() => {
    const name = prompt('Enter file name (e.g., screenshot.png):');
    if (name) {
      const curr = getValues('attachments') || [];
      reset({ ...getValues(), attachments: [...curr, name] }, { keepDirty: true });
    }
  }, [getValues, reset]);

  const attachments = watch('attachments') || [];

  if (!isOpen) return null;

  return (
    <div className="task-form-overlay" onClick={onClose}>
      <div className="task-form" onClick={e => e.stopPropagation()}>
        <div className="task-form-header">
          <h2>{mode === 'create' ? 'Create New Task' : 'Edit Task'}</h2>
          <button onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit(processSubmit)}>
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              {...register('title', {
                required: 'Title is required',
                minLength: { value: 3, message: 'Title must be at least 3 characters' }
              })}
              placeholder="Enter task title"
            />
            {errors.title && <span className="form-error">{errors.title.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="taskType">Task Type *</label>
            <select id="taskType" {...register('taskType', { required: 'Task type is required' })}>
              {TASK_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="priority">Priority *</label>
            <select id="priority" {...register('priority', { required: 'Priority is required' })}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {mode === 'edit' && (
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select id="status" {...register('status')}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="projectId">Project</label>
            <select id="projectId" {...register('projectId')}>
              <option value="">No project</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="assigneeId">Assignee</label>
            <select id="assigneeId" {...register('assigneeId')}>
              <option value="">Unassigned</option>
              {filteredUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              {...register('description', { maxLength: { value: 500, message: 'Description cannot exceed 500 characters' } })}
              placeholder="Enter task description (optional)"
              rows={3}
            />
            {errors.description && <span className="form-error">{errors.description.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="dueDate">Due Date</label>
            <input id="dueDate" type="date" {...register('dueDate')} />
          </div>

          {renderTypeFields()}

          <div className="form-group">
            <label>Subtasks</label>
            {subtaskFields.map((field, idx) => (
              <div key={field.id} className="field-array-item">
                <input {...register(`subtasks.${idx}.title`, { required: 'Subtask title is required' })} placeholder={`Subtask ${idx + 1}`} />
                <label className="checkbox-label">
                  <input type="checkbox" {...register(`subtasks.${idx}.completed`)} />
                  Done
                </label>
                <button type="button" className="btn-remove" onClick={() => removeSubtask(idx)}>✕</button>
              </div>
            ))}
            <button type="button" className="btn-add" onClick={() => addSubtask({ title: '', completed: false })}>+ Add Subtask</button>
          </div>

          <div className="form-group">
            <label>Attachments</label>
            <div className="attachments-list">
              {attachments.map((file, i) => (
                <span key={i} className="attachment-chip">📎 {file}</span>
              ))}
            </div>
            <button type="button" className="btn-add" onClick={handleAttachment}>+ Add Attachment</button>
          </div>

          {mode === 'create' && isDirty && (
            <div className="auto-save-indicator">💾 Auto-saving draft...</div>
          )}

          <div className="form-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : mode === 'create' ? 'Create Task' : 'Update Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default React.memo(TaskForm);