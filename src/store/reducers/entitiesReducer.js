import {
  FETCH_TASKS_SUCCESS,
  CREATE_TASK_OPTIMISTIC, CREATE_TASK_SUCCESS, CREATE_TASK_ROLLBACK,
  UPDATE_TASK_OPTIMISTIC, UPDATE_TASK_SUCCESS, UPDATE_TASK_ROLLBACK,
  DELETE_TASK_OPTIMISTIC, DELETE_TASK_SUCCESS, DELETE_TASK_ROLLBACK,
  FETCH_USERS_SUCCESS,
  FETCH_PROJECTS_SUCCESS
} from '../actions/taskActions';

const initialState = {
  tasks: { byId: {}, allIds: [] },
  users: { byId: {}, allIds: [] },
  projects: { byId: {}, allIds: [] }
};

function normalize(arr) {
  const byId = {};
  const allIds = [];
  for (let i = 0; i < arr.length; i++) {
    byId[arr[i].id] = arr[i];
    allIds.push(arr[i].id);
  }
  return { byId, allIds };
}

const entitiesReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_TASKS_SUCCESS:
      return { ...state, tasks: normalize(action.payload) };

    case CREATE_TASK_OPTIMISTIC: {
      const t = action.payload;
      return {
        ...state,
        tasks: {
          byId: { ...state.tasks.byId, [t.id]: { ...t, _optimistic: true } },
          allIds: [...state.tasks.allIds, t.id]
        }
      };
    }

    case CREATE_TASK_SUCCESS: {
      const { task, tempId } = action.payload;
      const byId = { ...state.tasks.byId };
      delete byId[tempId];
      byId[task.id] = task;
      return {
        ...state,
        tasks: {
          byId,
          allIds: state.tasks.allIds.map(id => id === tempId ? task.id : id)
        }
      };
    }

    case CREATE_TASK_ROLLBACK: {
      const tid = action.payload;
      const byId = { ...state.tasks.byId };
      delete byId[tid];
      return {
        ...state,
        tasks: {
          byId,
          allIds: state.tasks.allIds.filter(id => id !== tid)
        }
      };
    }

    case UPDATE_TASK_OPTIMISTIC: {
      const { taskId, updates } = action.payload;
      const existing = state.tasks.byId[taskId];
      if (!existing) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          byId: { ...state.tasks.byId, [taskId]: { ...existing, ...updates, _optimistic: true } }
        }
      };
    }

    case UPDATE_TASK_SUCCESS:
      return {
        ...state,
        tasks: {
          ...state.tasks,
          byId: { ...state.tasks.byId, [action.payload.id]: action.payload }
        }
      };

    case UPDATE_TASK_ROLLBACK:
      return {
        ...state,
        tasks: {
          ...state.tasks,
          byId: { ...state.tasks.byId, [action.payload.taskId]: action.payload.originalData }
        }
      };

    case DELETE_TASK_OPTIMISTIC: {
      const id = action.payload;
      if (!state.tasks.byId[id]) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          byId: { ...state.tasks.byId, [id]: { ...state.tasks.byId[id], _deleting: true } }
        }
      };
    }

    case DELETE_TASK_SUCCESS: {
      const byId = { ...state.tasks.byId };
      delete byId[action.payload];
      return {
        ...state,
        tasks: { byId, allIds: state.tasks.allIds.filter(id => id !== action.payload) }
      };
    }

    case DELETE_TASK_ROLLBACK:
      return {
        ...state,
        tasks: {
          ...state.tasks,
          byId: { ...state.tasks.byId, [action.payload.taskId]: action.payload.taskData }
        }
      };

    case FETCH_USERS_SUCCESS:
      return { ...state, users: normalize(action.payload) };

    case FETCH_PROJECTS_SUCCESS:
      return { ...state, projects: normalize(action.payload) };

    default:
      return state;
  }
};

export default entitiesReducer;
