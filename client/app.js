/**
 * SynQ UI Controller — Week 8 Product & UI/UX Lead
 * Includes a temporary Mock API layer so the UI is 100% functional
 * (Create, Read, Update, Delete + Loading/Empty/Success/Error states)
 * without being blocked by the backend.
 */

const MockAPI = {
  delay: (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms)),
  tasks: [
    {
      id: "task-1",
      title: "Design Database ERD Schema",
      priority: "HIGH",
      owner: "Rahma",
      dueDate: "2026-12-10",
      completed: true
    },
    {
      id: "task-2",
      title: "Build Responsive Project Cards",
      priority: "MEDIUM",
      owner: "Sohila",
      dueDate: "2026-12-15",
      completed: false
    },
    {
      id: "task-3",
      title: "Integrate GitHub Commit Evidence API",
      priority: "HIGH",
      owner: "Jana",
      dueDate: "2026-12-20",
      completed: false
    }
  ],

  async getTasks(simulateError = false) {
    await this.delay(500);
    if (simulateError) {
      throw new Error("API 404: Deliverables endpoint unreachable.");
    }
    return [...this.tasks];
  },

  async createTask(payload) {
    await this.delay(400);
    const newTask = {
      id: `task-${Date.now()}`,
      title: payload.title,
      priority: payload.priority,
      owner: payload.owner,
      dueDate: payload.dueDate,
      completed: false
    };
    this.tasks.unshift(newTask);
    return newTask;
  },

  async updateTask(id, updates) {
    await this.delay(350);
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("Task not found.");
    this.tasks[idx] = { ...this.tasks[idx], ...updates };
    return this.tasks[idx];
  },

  async deleteTask(id) {
    await this.delay(350);
    this.tasks = this.tasks.filter((t) => t.id !== id);
    return true;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const tasksContainer = document.getElementById("tasks-container");
  const loadingState = document.getElementById("loading-state");
  const errorState = document.getElementById("error-state");
  const errorMessage = document.getElementById("error-message");
  const emptyState = document.getElementById("empty-state");
  const toastContainer = document.getElementById("toast-container");

  const completionPercent = document.getElementById("completion-percent");
  const completionBar = document.getElementById("completion-bar");
  const completionSubtext = document.getElementById("completion-subtext");

  const retryBtn = document.getElementById("retry-btn");
  const openAddBtn = document.getElementById("open-add-modal-btn");
  const addFirstBtn = document.getElementById("add-first-btn");
  const switcherBtns = document.querySelectorAll(".switcher-btn");

  // Modal Elements
  const modal = document.getElementById("task-modal");
  const modalTitle = document.getElementById("modal-title");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const cancelModalBtn = document.getElementById("cancel-modal-btn");
  const taskForm = document.getElementById("task-form");
  const saveTaskBtn = document.getElementById("save-task-btn");

  const idInput = document.getElementById("task-id-input");
  const titleInput = document.getElementById("task-title-input");
  const priorityInput = document.getElementById("task-priority-input");
  const ownerInput = document.getElementById("task-owner-input");
  const dueInput = document.getElementById("task-due-input");

  let currentTasks = [];

  // Deterministic UI State Controller (Zero Stale States)
  function setUIState(state, message = "") {
    tasksContainer.classList.add("hidden");
    loadingState.classList.add("hidden");
    errorState.classList.add("hidden");
    emptyState.classList.add("hidden");

    if (state === "loading") {
      loadingState.classList.remove("hidden");
    } else if (state === "error") {
      if (message) errorMessage.textContent = message;
      errorState.classList.remove("hidden");
    } else if (state === "empty") {
      emptyState.classList.remove("hidden");
    } else {
      tasksContainer.classList.remove("hidden");
    }
  }

  function showToast(message, isError = false) {
    const toast = document.createElement("div");
    toast.className = `toast ${isError ? "toast--error" : ""}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function updateProgress(tasks) {
    const total = tasks.length;
    const done = tasks.filter((t) => t.completed).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    completionPercent.textContent = `${pct}%`;
    completionBar.value = pct;
    completionBar.textContent = `${pct}%`;
    completionSubtext.textContent = `${done} of ${total} deliverables verified`;
  }

  function formatDate(dateStr) {
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function renderTasks(tasks) {
    tasksContainer.innerHTML = "";
    updateProgress(tasks);

    if (tasks.length === 0) {
      setUIState("empty");
      return;
    }

    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-row";
      li.innerHTML = `
        <div class="task-row__left">
          <input type="checkbox" id="chk-${task.id}" class="task-check" ${task.completed ? "checked" : ""}>
          <label for="chk-${task.id}" class="task-name">${task.title}</label>
        </div>
        <div class="task-row__right">
          <span class="prio-tag ${task.priority === "HIGH" ? "prio--high" : "prio--medium"}">${task.priority}</span>
          <span class="task-owner">${task.owner}</span>
          <time class="task-due" datetime="${task.dueDate}">${formatDate(task.dueDate)}</time>
          <div class="task-actions">
            <button type="button" class="btn-icon" data-action="edit" data-id="${task.id}">Edit</button>
            <button type="button" class="btn-icon btn-icon--danger" data-action="delete" data-id="${task.id}">Delete</button>
          </div>
        </div>
      `;

      // Toggle Complete
      const checkbox = li.querySelector(".task-check");
      checkbox.addEventListener("change", async () => {
        checkbox.disabled = true;
        try {
          const updated = await MockAPI.updateTask(task.id, { completed: checkbox.checked });
          const idx = currentTasks.findIndex((t) => t.id === task.id);
          if (idx !== -1) currentTasks[idx] = updated;
          updateProgress(currentTasks);
          showToast(updated.completed ? "Deliverable marked complete!" : "Deliverable reopened.");
        } catch (err) {
          checkbox.checked = !checkbox.checked;
          showToast(err.message, true);
        } finally {
          checkbox.disabled = false;
        }
      });

      // Edit Button
      li.querySelector('[data-action="edit"]').addEventListener("click", () => openModal(task));

      // Delete Button
      const delBtn = li.querySelector('[data-action="delete"]');
      delBtn.addEventListener("click", async () => {
        delBtn.disabled = true;
        try {
          await MockAPI.deleteTask(task.id);
          currentTasks = currentTasks.filter((t) => t.id !== task.id);
          renderTasks(currentTasks);
          showToast("Deliverable deleted.");
        } catch (err) {
          delBtn.disabled = false;
          showToast(err.message, true);
        }
      });

      tasksContainer.appendChild(li);
    });

    setUIState("normal");
  }

  async function loadTasks(simulateError = false) {
    setUIState("loading");
    try {
      currentTasks = await MockAPI.getTasks(simulateError);
      renderTasks(currentTasks);
    } catch (err) {
      setUIState("error", err.message);
    }
  }

  // Modal Controls
  function openModal(task = null) {
    taskForm.reset();
    if (task) {
      modalTitle.textContent = "Edit Deliverable";
      idInput.value = task.id;
      titleInput.value = task.title;
      priorityInput.value = task.priority;
      ownerInput.value = task.owner;
      dueInput.value = task.dueDate;
    } else {
      modalTitle.textContent = "Add Deliverable";
      idInput.value = "";
      dueInput.value = "2026-12-25";
    }
    modal.classList.remove("hidden");
  }

  function closeModal() {
    modal.classList.add("hidden");
  }

  openAddBtn.addEventListener("click", () => openModal());
  addFirstBtn.addEventListener("click", () => openModal());
  closeModalBtn.addEventListener("click", closeModal);
  cancelModalBtn.addEventListener("click", closeModal);

  taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      title: titleInput.value.trim(),
      priority: priorityInput.value,
      owner: ownerInput.value.trim(),
      dueDate: dueInput.value
    };
    if (!payload.title || !payload.owner || !payload.dueDate) return;

    saveTaskBtn.disabled = true;
    saveTaskBtn.textContent = "Saving...";

    try {
      const existingId = idInput.value;
      if (existingId) {
        const updated = await MockAPI.updateTask(existingId, payload);
        const idx = currentTasks.findIndex((t) => t.id === existingId);
        if (idx !== -1) currentTasks[idx] = updated;
        showToast("Deliverable updated successfully!");
      } else {
        const created = await MockAPI.createTask(payload);
        currentTasks.unshift(created);
        showToast("Deliverable added successfully!");
      }
      closeModal();
      renderTasks(currentTasks);
      setActiveSwitcher("normal");
    } catch (err) {
      showToast(err.message, true);
    } finally {
      saveTaskBtn.disabled = false;
      saveTaskBtn.textContent = "Save Deliverable";
    }
  });

  // State Simulator Buttons (for QA / Demo)
  function setActiveSwitcher(mode) {
    switcherBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sim === mode);
    });
  }

  switcherBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.sim;
      setActiveSwitcher(mode);
      if (mode === "loading") setUIState("loading");
      else if (mode === "error") setUIState("error", "Simulated 404 API error. Click Retry to recover.");
      else if (mode === "empty") setUIState("empty");
      else renderTasks(currentTasks);
    });
  });

  retryBtn.addEventListener("click", () => {
    setActiveSwitcher("normal");
    loadTasks(false);
  });

  // Initial Load
  loadTasks();
});