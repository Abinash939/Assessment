import React, { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import FilterBar from './FilterBar';
import ErrorBoundary from './ErrorBoundary';
import {
  selectFilteredTasks, selectAllUsers, selectAllProjects,
  selectTaskFormState, selectFilters, selectLoading, selectErrors, selectTasksById
} from '../store/selectors';
import {
  fetchTasksRequest, fetchUsersRequest, fetchProjectsRequest,
  createTaskRequest, updateTaskRequest, deleteTaskRequest
} from '../store/actions/taskActions';
import { openTaskForm, closeTaskForm, setFilters } from '../store/actions/uiActions';

const TaskDashboard = () => {
  const dispatch = useDispatch();
  const tasks = useSelector(selectFilteredTasks);
  const users = useSelector(selectAllUsers);
  const projects = useSelector(selectAllProjects);
  const taskForm = useSelector(selectTaskFormState);
  const filters = useSelector(selectFilters);
  const loading = useSelector(selectLoading);
  const errors = useSelector(selectErrors);
  const tasksById = useSelector(selectTasksById);

  useEffect(() => {
    dispatch(fetchTasksRequest());
    dispatch(fetchUsersRequest());
    dispatch(fetchProjectsRequest());
  }, [dispatch]);

  const handleCreateTask = useCallback(() => {
    dispatch(openTaskForm('create'));
  }, [dispatch]);

  const handleEditTask = useCallback((taskId) => {
    dispatch(openTaskForm('edit', taskId));
  }, [dispatch]);

  const handleDeleteTask = useCallback((taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      dispatch(deleteTaskRequest(taskId));
    }
  }, [dispatch]);

  const handleFormSubmit = useCallback((formData) => {
    if (taskForm.mode === 'edit' && taskForm.taskId) {
      dispatch(updateTaskRequest(taskForm.taskId, formData));
    } else {
      dispatch(createTaskRequest(formData));
    }
  }, [dispatch, taskForm.mode, taskForm.taskId]);

  const handleFormClose = useCallback(() => {
    dispatch(closeTaskForm());
    try { localStorage.removeItem('taskFormAutoSave'); } catch(e) {}
  }, [dispatch]);

  const handleFiltersChange = useCallback((newFilters) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  const editingTask = taskForm.taskId ? tasksById[taskForm.taskId] : null;

  return (
    <ErrorBoundary>
      <div className="task-dashboard">
        <header className="dashboard-header">
          <h1>📋 Task Management Dashboard</h1>
          <button className="create-task-btn" onClick={handleCreateTask}>
            + Create Task
          </button>
        </header>

        {errors.tasks && (
          <div className="error-banner">⚠️ {errors.tasks}</div>
        )}

        <FilterBar
          filters={filters}
          projects={projects}
          users={users}
          onFiltersChange={handleFiltersChange}
        />

        <TaskList
          tasks={tasks}
          loading={loading.tasks}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
        />

        <TaskForm
          isOpen={taskForm.isOpen}
          mode={taskForm.mode}
          initialData={editingTask}
          users={users}
          projects={projects}
          loading={loading.tasks}
          onSubmit={handleFormSubmit}
          onClose={handleFormClose}
        />
      </div>
    </ErrorBoundary>
  );
};

export default TaskDashboard;