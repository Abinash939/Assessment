const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockUsers = [
  { id: '1', name: 'John Doe', email: 'john@company.com', projectIds: ['1', '2'] },
  { id: '2', name: 'Jane Smith', email: 'jane@company.com', projectIds: ['1'] },
  { id: '3', name: 'Mike Johnson', email: 'mike@company.com', projectIds: ['2', '3'] },
  { id: '4', name: 'Sarah Wilson', email: 'sarah@company.com', projectIds: ['1', '3'] },
];

const mockProjects = [
  { id: '1', name: 'E-commerce Platform', userIds: ['1', '2', '4'] },
  { id: '2', name: 'Mobile App', userIds: ['1', '3'] },
  { id: '3', name: 'Analytics Dashboard', userIds: ['3', '4'] },
];

let mockTasks = [
  {
    id: '1',
    title: 'Fix login bug',
    description: 'Users cannot login with special characters in password',
    taskType: 'Bug',
    priority: 'High',
    status: 'In Progress',
    assigneeId: '1',
    projectId: '1',
    dueDate: '2024-02-15',
    createdAt: '2024-01-10',
    severity: 'Medium',
    stepsToReproduce: '1. Enter password with @ symbol\n2. Click login\n3. Error appears',
    subtasks: [
      { id: 'sub1', title: 'Investigate password validation', completed: true },
      { id: 'sub2', title: 'Update validation regex', completed: false }
    ]
  },
  {
    id: '2',
    title: 'Add dark mode',
    description: 'Implement dark theme toggle',
    taskType: 'Feature',
    priority: 'Medium',
    status: 'Todo',
    assigneeId: '2',
    projectId: '1',
    dueDate: null,
    createdAt: '2024-01-12',
    businessValue: 'Improve user experience and reduce eye strain',
    acceptanceCriteria: [
      'Toggle switch in settings',
      'Persist theme preference',
      'All components support dark mode'
    ],
    subtasks: []
  }
];

const shouldFail = () => Math.random() < 0.1;

export const mockApi = {
  async fetchTasks(filters = {}) {
    await delay(800 + Math.random() * 400);
    if (shouldFail()) throw new Error('Failed to fetch tasks. Please try again.');

    let result = [...mockTasks];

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
        t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      );
    }

    return { success: true, data: result, total: result.length };
  },

  async createTask(taskData) {
    await delay(1000 + Math.random() * 500);
    if (shouldFail()) throw new Error('Failed to create task. Please try again.');

    const newTask = {
      ...taskData,
      id: `task_${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'Todo'
    };
    mockTasks.push(newTask);
    return { success: true, data: newTask };
  },

  async updateTask(taskId, updates) {
    await delay(600 + Math.random() * 400);
    if (shouldFail()) throw new Error('Failed to update task. Please try again.');

    const idx = mockTasks.findIndex(t => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');

    const updated = { ...mockTasks[idx], ...updates, updatedAt: new Date().toISOString() };
    mockTasks[idx] = updated;
    return { success: true, data: updated };
  },

  async deleteTask(taskId) {
    await delay(500 + Math.random() * 300);
    if (shouldFail()) throw new Error('Failed to delete task. Please try again.');

    const idx = mockTasks.findIndex(t => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');

    const deleted = mockTasks[idx];
    mockTasks.splice(idx, 1);
    return { success: true, data: deleted };
  },

  async fetchUsers() {
    await delay(300 + Math.random() * 200);
    if (shouldFail()) throw new Error('Failed to fetch users. Please try again.');
    return { success: true, data: mockUsers };
  },

  async fetchProjects() {
    await delay(200 + Math.random() * 300);
    if (shouldFail()) throw new Error('Failed to fetch projects. Please try again.');
    return { success: true, data: mockProjects };
  },

  async getProjectUsers(projectId) {
    await delay(100 + Math.random() * 200);
    const project = mockProjects.find(p => p.id === projectId);
    if (!project) throw new Error('Project not found');
    return {
      success: true,
      data: mockUsers.filter(u => project.userIds.includes(u.id))
    };
  }
};

export const TASK_TYPES = ['Bug', 'Feature', 'Enhancement', 'Research'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Todo', 'In Progress', 'Review', 'Done'];
export const BUG_SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];