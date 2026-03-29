import { createStore, applyMiddleware, combineReducers, compose } from 'redux';
import createSagaMiddleware from 'redux-saga';
import entitiesReducer from './reducers/entitiesReducer';
import uiReducer from './reducers/uiReducer';
import optimisticReducer from './reducers/optimisticReducer';
import rootSaga from './sagas/rootSaga';

const rootReducer = combineReducers({
  entities: entitiesReducer,
  ui: uiReducer,
  optimistic: optimisticReducer
});

const sagaMiddleware = createSagaMiddleware();

const composeEnhancers =
  (typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__)
    ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__({ trace: true, traceLimit: 25 })
    : compose;

const store = createStore(
  rootReducer,
  composeEnhancers(applyMiddleware(sagaMiddleware))
);

sagaMiddleware.run(rootSaga);

export default store;