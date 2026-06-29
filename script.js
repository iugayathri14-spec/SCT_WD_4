let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// DOM Elements
const taskInput = document.getElementById('taskInput');
const categoryInput = document.getElementById('categoryInput');
const dateInput = document.getElementById('dateInput');
const timeInput = document.getElementById('timeInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const totalTasks = document.getElementById('totalTasks');
const pendingTasks = document.getElementById('pendingTasks');
const completedTasks = document.getElementById('completedTasks');

// Set today's date as default
dateInput.valueAsDate = new Date();

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  updateStats();
  renderTasks();
}

// Add new task
function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    alert('Please enter a task name');
    return;
  }

  const task = {
    id: Date.now(),
    text: text,
    category: categoryInput.value,
    date: dateInput.value,
    time: timeInput.value,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(task);
  taskInput.value = '';
  dateInput.valueAsDate = new Date();
  timeInput.value = '';
  saveTasks();
}

// Toggle task completion
function toggleComplete(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
  }
}

// Delete task
function deleteTask(id) {
  if (confirm('Are you sure you want to delete this task?')) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
  }
}

// Edit task
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const taskEl = document.getElementById(`task-${id}`);
  taskEl.classList.add('edit-mode');
  taskEl.innerHTML = `
    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} disabled>
    <div class="task-content">
      <input type="text" class="task-text-input" id="edit-text-${id}" value="${task.text}">
      <div class="task-meta-inputs">
        <select id="edit-cat-${id}">
          <option value="Study" ${task.category==='Study'?'selected':''}>Study</option>
          <option value="Playing" ${task.category==='Playing'?'selected':''}>Playing</option>
          <option value="Exercise" ${task.category==='Exercise'?'selected':''}>Exercise</option>
          <option value="Sleeping" ${task.category==='Sleeping'?'selected':''}>Sleeping</option>
          <option value="Other" ${task.category==='Other'?'selected':''}>Other</option>
        </select>
        <input type="date" id="edit-date-${id}" value="${task.date}">
        <input type="time" id="edit-time-${id}" value="${task.time}">
      </div>
    </div>
    <div class="task-actions">
      <button class="icon-btn btn-save" data-id="${id}" title="Save">✓</button>
      <button class="icon-btn btn-cancel" title="Cancel">✕</button>
    </div>
  `;

  taskEl.querySelector('.btn-save').addEventListener('click', () => saveEdit(id));
  taskEl.querySelector('.btn-cancel').addEventListener('click', cancelEdit);
}

// Save edited task
function saveEdit(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const newText = document.getElementById(`edit-text-${id}`).value.trim();
  if (!newText) {
    alert('Task name cannot be empty');
    return;
  }

  task.text = newText;
  task.category = document.getElementById(`edit-cat-${id}`).value;
  task.date = document.getElementById(`edit-date-${id}`).value;
  task.time = document.getElementById(`edit-time-${id}`).value;
  saveTasks();
}

// Cancel edit mode
function cancelEdit() {
  renderTasks();
}

// Set active filter
function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
  renderTasks();
}

// Format date for display
function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Format time for display
function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${m} ${ampm}`;
}

// Render tasks to DOM
function renderTasks() {
  let filteredTasks = tasks;

  if (currentFilter === 'pending') {
    filteredTasks = tasks.filter(t => !t.completed);
  } else if (currentFilter === 'completed') {
    filteredTasks = tasks.filter(t => t.completed);
  } else if (currentFilter !== 'all') {
    filteredTasks = tasks.filter(t => t.category === currentFilter);
  }

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div style="font-size: 1rem; font-weight: 500; margin-bottom: 0.5rem;">No tasks found</div>
        <div style="font-size: 0.875rem;">Add a new task to get started</div>
      </div>
    `;
    return;
  }

  taskList.innerHTML = filteredTasks.map(task => `
    <div class="task-item ${task.completed ? 'completed' : ''}" id="task-${task.id}">
      <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
      <div class="task-content">
        <div class="task-text">${task.text}</div>
        <div class="task-meta">
          <span class="task-category ${task.category}">${task.category}</span>
          ${task.date ? `<span class="task-datetime">📅 ${formatDate(task.date)}</span>` : ''}
          ${task.time ? `<span class="task-datetime">⏰ ${formatTime(task.time)}</span>` : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="icon-btn btn-edit" data-id="${task.id}" title="Edit">✏</button>
        <button class="icon-btn btn-delete" data-id="${task.id}" title="Delete">🗑</button>
      </div>
    </div>
  `).join('');

  // Add event listeners to dynamic elements
  document.querySelectorAll('.task-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => toggleComplete(Number(e.target.dataset.id)));
  });
  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', (e) => editTask(Number(e.target.dataset.id)));
  });
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', (e) => deleteTask(Number(e.target.dataset.id)));
  });
}

// Update statistics display
function updateStats() {
  totalTasks.textContent = tasks.length;
  pendingTasks.textContent = tasks.filter(t => !t.completed).length;
  completedTasks.textContent = tasks.filter(t => t.completed).length;
}

// Event Listeners
document.getElementById('addTaskBtn').addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', (e) => setFilter(e.target.dataset.filter));
});

// Initialize
updateStats();
renderTasks();