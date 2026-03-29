import { call, put, takeEvery, takeLatest, select, race, delay } from 'redux-saga/effects';
import { v4 as uuidv4 } from 'uuid';
import { mockApi } from '../../api/mockApi';
import {
  FETCH_TASKS_REQUEST, FETCH_USERS_REQUEST, FETCH_PROJECTS_REQUEST,
  CREATE_TASK_REQUEST, UPDATE_TASK_REQUEST, DELETE_TASK_REQUEST,
  fetchTasksSuccess, fetchTasksFailure,
  fetchUsersSuccess, fetchUsersFailure,
  fetchProjectsSuccess, fetchProjectsFailure,
  createTaskOptimistic, createTaskSuccess, createTaskFailure, createTaskRollback,
  updateTaskOptimistic, updateTaskSuccess, updateTaskFailure, updateTaskRollback,
  deleteTaskOptimistic, deleteTaskSuccess, deleteTaskFailure, deleteTaskRollback
} from '../actions/taskActions';
import { setLoading, setError, clearError, closeTaskForm } from '../actions/uiActions';
import { selectTasksById } from '../selectors';

function* retryCall(fn, args, maxRetries = 2, retryDelay = 1000) {
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return yield call(fn, ...args);
    } catch (err) {
      if (i < maxRetries) {
        yield delay(retryDelay * (i + 1));
      } else {
        throw err;
      }
    }
  }
}

function* fetchTasksSaga(action) {
  try {
    yield put(setLoading('tasks', true));
    yield put(clearError('tasks'));

    const { response, timeout } = yield race({
      response: call(retryCall, mockApi.fetchTasks, [action.payload || {}]),
      timeout: delay(10000)
    });

    if (timeout) throw new Error('Request timed out. Please try again.');

    yield put(fetchTasksSuccess(response.data));
  } catch (err) {
    yield put(fetchTasksFailure(err.message));
    yield put(setError('tasks', err.message));
  } finally {
    yield put(setLoading('tasks', false));
  }
}

function* fetchUsersSaga() {
  try {
    yield put(setLoading('users', true));
    yield put(clearError('users'));
    const res = yield call(retryCall, mockApi.fetchUsers, []);
    yield put(fetchUsersSuccess(res.data));
  } catch (err) {
    yield put(fetchUsersFailure(err.message));
    yield put(setError('users', err.message));
  } finally {
    yield put(setLoading('users', false));
  }
}

function* fetchProjectsSaga() {
  try {
    yield put(setLoading('projects', true));
    yield put(clearError('projects'));
    const res = yield call(retryCall, mockApi.fetchProjects, []);
    yield put(fetchProjectsSuccess(res.data));
  } catch (err) {
    yield put(fetchProjectsFailure(err.message));
    yield put(setError('projects', err.message));
  } finally {
    yield put(setLoading('projects', false));
  }
}

function* createTaskSaga(action) {
  const tempId = `temp_${uuidv4()}`;
  const data = action.payload;
  const tempTask = {
    ...data,
    id: tempId,
    createdAt: new Date().toISOString(),
    status: 'Todo'
  };

  try {
    yield put(createTaskOptimistic(tempTask));
    yield put(closeTaskForm());
    const res = yield call(retryCall, mockApi.createTask, [data], 1);
    yield put(createTaskSuccess(res.data, tempId));
  } catch (err) {
    yield put(createTaskRollback(tempId));
    yield put(createTaskFailure(err.message, tempId));
    yield put(setError('form', err.message));
  }
}

function* updateTaskSaga(action) {
  const { taskId, updates } = action.payload;
  const tasksById = yield select(selectTasksById);
  const original = tasksById[taskId];
  if (!original) return;

  try {
    yield put(updateTaskOptimistic(taskId, updates));
    yield put(closeTaskForm());
    const res = yield call(retryCall, mockApi.updateTask, [taskId, updates], 1);
    yield put(updateTaskSuccess(res.data));
  } catch (err) {
    yield put(updateTaskRollback(taskId, original));
    yield put(updateTaskFailure(err.message, taskId));
    yield put(setError('tasks', `Failed to update task: ${err.message}`));
  }
}

function* deleteTaskSaga(action) {
  const taskId = action.payload;
  const tasksById = yield select(selectTasksById);
  const taskData = tasksById[taskId];
  if (!taskData) return;

  try {
    yield put(deleteTaskOptimistic(taskId));
    yield call(retryCall, mockApi.deleteTask, [taskId], 1);
    yield put(deleteTaskSuccess(taskId));
  } catch (err) {
    yield put(deleteTaskRollback(taskId, taskData));
    yield put(deleteTaskFailure(err.message, taskId));
    yield put(setError('tasks', `Failed to delete task: ${err.message}`));
  }
}

export function* watchFetchTasks() {
  yield takeLatest(FETCH_TASKS_REQUEST, fetchTasksSaga);
}
export function* watchFetchUsers() {
  yield takeLatest(FETCH_USERS_REQUEST, fetchUsersSaga);
}
export function* watchFetchProjects() {
  yield takeLatest(FETCH_PROJECTS_REQUEST, fetchProjectsSaga);
}
export function* watchCreateTask() {
  yield takeEvery(CREATE_TASK_REQUEST, createTaskSaga);
}
export function* watchUpdateTask() {
  yield takeEvery(UPDATE_TASK_REQUEST, updateTaskSaga);
}
export function* watchDeleteTask() {
  yield takeEvery(DELETE_TASK_REQUEST, deleteTaskSaga);
}