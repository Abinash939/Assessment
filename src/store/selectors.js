import { createSelector } from 'reselect';

export const selectTasksById = state => state.entities.tasks.byId;
export const selectTaskAllIds = state => state.entities.tasks.allIds;
export const selectUsersById = state => state.entities.users.byId;
export const selectUserAllIds = state => state.entities.users.allIds;
export const selectProjectsById = state => state.entities.projects.byId;
export const selectProjectAllIds = state => state.entities.projects.allIds;

export const selectAllTasks = createSelector(
  [selectTasksById, selectTaskAllIds],
  (byId, allIds) => allIds.map(id => byId[id]).filter(Boolean)
);

export const selectAllUsers = createSelector(
  [selectUsersById, selectUserAllIds],
  (byId, allIds) => allIds.map(id => byId[id]).filter(Boolean)
);

export const selectAllProjects = createSelector(
  [selectProjectsById, selectProjectAllIds],
  (byId, allIds) => allIds.map(id => byId[id]).filter(Boolean)
);

export const selectTaskFormState = state => state.ui.taskForm;
export const selectFilters = state => state.ui.filters;
export const selectLoading = state => state.ui.loading;
export const selectErrors = state => state.ui.errors;

export const selectPendingCreates = state => state.optimistic.pendingCreates;
export const selectPendingUpdates = state => state.optimistic.pendingUpdates;
export const selectPendingDeletes = state => state.optimistic.pendingDeletes;

export const selectFilteredTasks = createSelector(
  [selectAllTasks, selectFilters],
  (tasks, filters) => {
    let result = tasks.filter(t => !t._deleting);

    if (filters.projectId)
      result = result.filter(t => t.projectId === filters.projectId);

    if (filters.assigneeId)
      result = result.filter(t => t.assigneeId === filters.assigneeId);

    if (filters.status && filters.status !== 'all')
      result = result.filter(t => t.status === filters.status);

    if (filters.taskType && filters.taskType !== 'all')
      result = result.filter(t => t.taskType === filters.taskType);

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(t =>
        t.title?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q)
      );
    }

    return result;
  }
);

export const selectTaskById = taskId =>
  createSelector([selectTasksById], byId => byId[taskId] || null);

export const selectUsersForProject = projectId =>
  createSelector([selectAllUsers, selectAllProjects], (users, projects) => {
    if (!projectId) return users;
    const proj = projects.find(p => p.id === projectId);
    if (!proj) return users;
    return users.filter(u => proj.userIds?.includes(u.id));
  });

export const selectIsOptimistic = taskId =>
  createSelector(
    [selectPendingCreates, selectPendingUpdates, selectPendingDeletes],
    (creates, updates, deletes) =>
      creates.includes(taskId) || taskId in updates || deletes.includes(taskId)
  );
