const STORAGE_KEY = "todo-app.tasks";

/** @type {{id:string, title:string, description:string, completed:boolean}[]} */
let tasks = [];

const listEl = document.getElementById("task-list");
const emptyStateEl = document.getElementById("empty-state");
const statsEl = document.getElementById("stats");
const templateEl = document.getElementById("task-template");
const todayEl = document.getElementById("today");
const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("input-title");
const descInput = document.getElementById("input-description");
const errorEl = document.getElementById("form-error");

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("No se pudieron leer las tareas guardadas:", err);
    tasks = [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error("No se pudieron guardar las tareas:", err);
  }
}

function generateId() {
  return crypto.randomUUID();
}

function findTask(id) {
  return tasks.find((t) => t.id === id);
}

function addTask(title, description) {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    errorEl.hidden = false;
    return false;
  }
  errorEl.hidden = true;
  tasks.unshift({
    id: generateId(),
    title: trimmedTitle,
    description: description.trim(),
    completed: false,
  });
  saveTasks();
  render();
  return true;
}

function deleteTask(id) {
  const task = findTask(id);
  if (!task) return;
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

function toggleCompleted(id) {
  const task = findTask(id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  render();
}

function editTask(id, newTitle, newDescription) {
  const trimmedTitle = newTitle.trim();
  if (!trimmedTitle) return;
  const task = findTask(id);
  if (!task) return;
  task.title = trimmedTitle;
  task.description = newDescription.trim();
  saveTasks();
  render();
}

function render() {
  listEl.innerHTML = "";
  emptyStateEl.hidden = tasks.length !== 0;
  const completedCount = tasks.filter((t) => t.completed).length;
  statsEl.textContent =
    tasks.length === 0
      ? "Sin tareas todavía."
      : `${tasks.length} tarea${tasks.length === 1 ? "" : "s"} · ${completedCount} completada${completedCount === 1 ? "" : "s"}`;
  tasks.forEach((task) => {
    listEl.appendChild(buildTaskElement(task));
  });
}

function buildTaskElement(task) {
  const node = templateEl.content.firstElementChild.cloneNode(true);
  node.dataset.id = task.id;
  node.classList.toggle("is-done", task.completed);
  const checkBtn = node.querySelector(".task__check");
  const titleEl = node.querySelector(".task__title");
  const titleInputEl = node.querySelector(".task__title-input");
  const descEl = node.querySelector(".task__description");
  const descInputEl = node.querySelector(".task__description-input");
  const editBtn = node.querySelector(".task__btn--edit");
  const deleteBtn = node.querySelector(".task__btn--delete");

  titleEl.textContent = task.title;
  descEl.textContent = task.description || "Sin descripción.";
  checkBtn.addEventListener("click", () => toggleCompleted(task.id));

  const toggleExpand = () => {
    const isHidden = descEl.hidden;
    descEl.hidden = !isHidden;
    titleEl.setAttribute("aria-expanded", String(isHidden));
  };
  titleEl.addEventListener("click", toggleExpand);
  titleEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleExpand();
    }
  });

  const startEdit = () => {
    titleInputEl.value = task.title;
    descInputEl.value = task.description;

    titleEl.hidden = true;
    descEl.hidden = true;
    titleInputEl.hidden = false;
    descInputEl.hidden = false;

    titleInputEl.focus();
    titleInputEl.select();
  };

  const finishEdit = () => {
    editTask(task.id, titleInputEl.value, descInputEl.value);
  };

  const scheduleFinish = () => {
    setTimeout(() => {
      const active = document.activeElement;
      if (active === titleInputEl || active === descInputEl) return;
      finishEdit();
    }, 0);
  };

  editBtn.addEventListener("click", startEdit);
  titleInputEl.addEventListener("blur", scheduleFinish);
  descInputEl.addEventListener("blur", scheduleFinish);

  titleInputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      descInputEl.focus();
    }
    if (e.key === "Escape") {
      titleInputEl.value = task.title;
      descInputEl.value = task.description;
      titleInputEl.blur();
    }
  });

  descInputEl.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      titleInputEl.value = task.title;
      descInputEl.value = task.description;
      descInputEl.blur();
    }
  });
  deleteBtn.addEventListener("click", () => deleteTask(task.id));
  
  return node;
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const wasAdded = addTask(titleInput.value, descInput.value);
  if (wasAdded) {
    titleInput.value = "";
    descInput.value = "";
    titleInput.focus();
  }
});

function init() {
  todayEl.textContent = new Date().toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  loadTasks();
  render();
}

document.addEventListener("DOMContentLoaded", init);