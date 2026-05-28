const input = document.getElementById("todo-input");
const addBtn = document.getElementById("add-btn");
const list = document.getElementById("todo-list");

const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");
const pageSizeSelect = document.getElementById("page-size");
const prevPageBtn = document.getElementById("prev-page");
const nextPageBtn = document.getElementById("next-page");
const pageInfo = document.getElementById("page-info");

// Load todos
const saved = localStorage.getItem("todos");
const todos = saved ? JSON.parse(saved) : [];

// UI state
let currentPage = 1;
let pageSize = 10;
let searchTerm = "";
let filterStatus = "all";

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function getFilteredTodos() {
  return todos.filter((todo) => {
    const matchesSearch = todo.text.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && !todo.completed) ||
      (filterStatus === "completed" && todo.completed);

    return matchesSearch && matchesStatus;
  });
}

function createTodoNode(todo) {
  const li = document.createElement("li");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;
  checkbox.addEventListener("change", () => {
    todo.completed = checkbox.checked;
    saveTodos();
    render();
  });

  const textSpan = document.createElement("span");
  textSpan.textContent = todo.text;
  textSpan.style.margin = "0 8px";

  if (todo.completed) {
    textSpan.style.textDecoration = "line-through";
  }

  textSpan.addEventListener("dblclick", () => {
    const newText = prompt("Edit todo", todo.text);
    if (newText !== null) {
      const trimmed = newText.trim();
      if (trimmed) {
        todo.text = trimmed;
        saveTodos();
        render();
      }
    }
  });

  const delBtn = document.createElement("button");
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", () => {
    const index = todos.findIndex((t) => t.id === todo.id);
    if (index !== -1) {
      todos.splice(index, 1);
      saveTodos();
      render();
    }
  });

  li.appendChild(checkbox);
  li.appendChild(textSpan);
  li.appendChild(delBtn);

  return li;
}

function render() {
  const filteredTodos = getFilteredTodos();
  const totalPages = Math.max(1, Math.ceil(filteredTodos.length / pageSize));

  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const start = (currentPage - 1) * pageSize;
  const pageItems = filteredTodos.slice(start, start + pageSize);

  list.innerHTML = "";

  pageItems.forEach((todo) => {
    list.appendChild(createTodoNode(todo));
  });

  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  prevPageBtn.disabled = currentPage === 1;
  nextPageBtn.disabled = currentPage === totalPages;
}

function addTodo() {
  const text = input.value.trim();
  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    text,
    completed: false,
    createdAt: new Date().toISOString()
  });

  input.value = "";
  currentPage = 1;
  saveTodos();
  render();
}

addBtn.addEventListener("click", addTodo);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTodo();
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  currentPage = 1;
  render();
});

statusFilter.addEventListener("change", () => {
  filterStatus = statusFilter.value;
  currentPage = 1;
  render();
});

pageSizeSelect.addEventListener("change", () => {
  pageSize = Number(pageSizeSelect.value);
  currentPage = 1;
  render();
});

prevPageBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    render();
  }
});

nextPageBtn.addEventListener("click", () => {
  currentPage++;
  render();
});

render();