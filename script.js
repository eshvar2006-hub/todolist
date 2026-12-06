"use strict";

// ---------- State: the one place the app's data lives ----------
const STORAGE_KEY = "todo-app.tasks.v1";
let tasks = loadTasks(); // array of { id, text, done }

// ---------- Elements ----------
const input = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const list = document.getElementById("task-list");
const emptyMsg = document.getElementById("empty");
const countEl = document.getElementById("count");
const clearBtn = document.getElementById("clear-btn");
const messageEl = document.getElementById("message");

// ---------- Storage ----------
// localStorage only holds text, so we convert the array with JSON.stringify
// when saving and JSON.parse when loading.
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];                       // first-time visitor: empty list
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter((t) => t && typeof t.id === "string" && typeof t.text === "string")
      .map((t) => ({ id: t.id, text: t.text, done: Boolean(t.done) }));
  } catch (err) {
    return [];                                 // corrupted data or storage blocked
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    showMessage("Could not save. Your tasks will be lost when you close this page.");
  }
}

// ---------- Actions: change the array, save, then redraw ----------
function addTask(text) {
  tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), text, done: false });
  update();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) task.done = !task.done;
  update();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  update();
}

function clearCompleted() {
  tasks = tasks.filter((t) => !t.done);
  update();
}

function update() {
  saveTasks();
  render();
}

// ---------- Rendering: rebuild the whole list from the array ----------
function render() {
  list.replaceChildren();

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task" + (task.done ? " done" : "");
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Mark complete: " + task.text);

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;              // textContent, never innerHTML, so user text can't inject code

    const del = document.createElement("button");
    del.type = "button";
    del.className = "delete-btn";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete task: " + task.text);

    li.append(checkbox, text, del);
    list.append(li);
  });

  const remaining = tasks.filter((t) => !t.done).length;
  const hasDone = tasks.some((t) => t.done);
  emptyMsg.hidden = tasks.length > 0;
  countEl.textContent = remaining === 1 ? "1 task left" : remaining + " tasks left";
  clearBtn.hidden = !hasDone;
}

function showMessage(text) {
  messageEl.textContent = text;
}

// ---------- Events ----------
function handleAdd() {
  const text = input.value.trim();
  if (!text) {
    showMessage("Type a task before adding it.");
    input.focus();
    return;
  }
  showMessage("");
  addTask(text);
  input.value = "";
  input.focus();
}

addBtn.addEventListener("click", handleAdd);

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") handleAdd();
});

input.addEventListener("input", () => showMessage(""));

// One listener on the list handles every checkbox and delete button (event delegation).
list.addEventListener("click", (event) => {
  const item = event.target.closest(".task");
  if (!item) return;
  const id = item.dataset.id;
  if (event.target.matches(".delete-btn")) deleteTask(id);
  else if (event.target.matches('input[type="checkbox"]')) toggleTask(id);
});

clearBtn.addEventListener("click", clearCompleted);

// ---------- Start ----------
render();
