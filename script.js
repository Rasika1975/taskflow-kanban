const STATUSES = ["todo", "doing", "done"];

let tasks = [
  { id: 1, title: "Design authentication wireframes", priority: "high", status: "todo" },
  { id: 2, title: "Set up starter JSON data", priority: "medium", status: "todo" },
  { id: 3, title: "Build responsive Kanban grid", priority: "high", status: "doing" },
  { id: 4, title: "Refine glassmorphism card UI", priority: "low", status: "doing" },
  { id: 5, title: "Initialize Git repository", priority: "medium", status: "done" },
  { id: 6, title: "Configure CSS colour variables", priority: "low", status: "done" }
];

const form = document.getElementById("add-task-form");
const titleInput = document.getElementById("task-title-input");
const priorityInput = document.getElementById("task-priority-input");
const board = document.getElementById("board");

// Render all columns and update counts from the tasks array
function render() {
  STATUSES.forEach((status) => {
    const listEl = document.getElementById(`list-${status}`);
    const countEl = document.getElementById(`count-${status}`);

    const columnTasks = tasks.filter((task) => task.status === status);
    listEl.innerHTML = "";
    countEl.textContent = columnTasks.length;

    columnTasks.forEach((task) => {
      const card = document.createElement("article");
      card.className = "task-card";
      card.dataset.id = task.id;

      const currentIndex = STATUSES.indexOf(task.status);
      const isFirst = currentIndex === 0;
      const isLast = currentIndex === STATUSES.length - 1;

      card.innerHTML = `
        <div class="card-top">
          <span class="priority-badge priority-${task.priority}">${task.priority}</span>
        </div>
        <h3 class="task-title" title="Double-click to edit">${escapeHtml(task.title)}</h3>
        <div class="task-actions">
          <div class="move-buttons">
            <button type="button" class="btn-action" data-action="move-left" data-id="${task.id}" ${isFirst ? "disabled" : ""}>← Left</button>
            <button type="button" class="btn-action" data-action="move-right" data-id="${task.id}" ${isLast ? "disabled" : ""}>Right →</button>
          </div>
          <button type="button" class="btn-action btn-delete" data-action="delete" data-id="${task.id}">Delete</button>
        </div>
      `;

      listEl.appendChild(card);
    });
  });
}

// Prevent HTML injection when rendering user input
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Add new task
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return; // Ignore empty titles

  tasks.push({
    id: Date.now(),
    title,
    priority: priorityInput.value,
    status: "todo"
  });

  titleInput.value = "";
  priorityInput.value = "medium";
  render();
});

// Event delegation for Move Left, Move Right, and Delete buttons
board.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const taskId = Number(button.dataset.id);
  const taskIndex = tasks.findIndex((t) => t.id === taskId);
  if (taskIndex === -1) return;

  if (action === "move-left" || action === "move-right") {
    const currentStatusIndex = STATUSES.indexOf(tasks[taskIndex].status);
    const nextIndex = action === "move-left" ? currentStatusIndex - 1 : currentStatusIndex + 1;

    if (nextIndex >= 0 && nextIndex < STATUSES.length) {
      tasks[taskIndex].status = STATUSES[nextIndex];
      render();
    }
  } else if (action === "delete") {
    const confirmed = confirm(`Are you sure you want to delete "${tasks[taskIndex].title}"?`);
    if (confirmed) {
      tasks.splice(taskIndex, 1);
      render();
    }
  }
});

// Stretch Goal: Double-click task title to edit
board.addEventListener("dblclick", (event) => {
  const titleEl = event.target.closest(".task-title");
  if (!titleEl) return;

  const card = titleEl.closest(".task-card");
  const taskId = Number(card.dataset.id);
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;

  const updatedTitle = prompt("Edit task title:", task.title);
  if (updatedTitle !== null && updatedTitle.trim() !== "") {
    task.title = updatedTitle.trim();
    render();
  }
});

// Initial render
render();