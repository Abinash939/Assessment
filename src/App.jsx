import React from 'react';
import { Provider } from 'react-redux';
import store from './store';
import TaskDashboard from './components/TaskDashboard';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
  return (
    <Provider store={store}>
      <ErrorBoundary>
        <div className="App">
          <TaskDashboard />
        </div>
      </ErrorBoundary>
    </Provider>
  );
}

export default App;
