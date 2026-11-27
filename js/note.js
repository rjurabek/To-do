const STORAGE = {
  tasks: "tasks",
  current: "current",
  users: "users",
};

class Note {
  constructor() {
    this.allNotes = document.querySelector(".notes-tab__list");
    this.addButton = document.querySelector("#addbottom");
    this.addText = document.querySelector("#text");
    this.importantCheck = document.querySelector("#check");
    this.dateInput = document.querySelector("#date");
    this.editor = document.querySelector(".note-tab_back");
    this.editText = document.querySelector("#changer");
    this.editDate = document.querySelector("#changedate");
    this.saveEditButton = document.querySelector(".changebtn");
    this.cancelEditButton = document.querySelector(".removebtn");
    this.searchInput = document.querySelector("#searchtask");
    this.processList = document.querySelector("#processNotes");
    this.importantList = document.querySelector("#importantNotes");
    this.doneList = document.querySelector("#doneNotes");
    this.category = document.querySelector("#categoryItemsBlock");
    this.userPages = document.querySelector("#userPages");
    this.logoutButton = document.querySelector("#logout");
    this.profileButton = document.querySelector("#profile");
    this.permissionButton = document.querySelector("#permision");

    this.currentUser = this.readJSON(STORAGE.current, [])[0];
    if (!this.currentUser) {
      window.location.replace("/auth.html");
      return;
    }
    this.tasks = this.readJSON(STORAGE.tasks, []);
    this.editingId = null;
    this.draggedId = null;
    this.render();
    this.bindEvents();
    this.applyPermissions();
    this.showUser();
  }

  readJSON(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  persist() {
    localStorage.setItem(STORAGE.tasks, JSON.stringify(this.tasks));
  }

  escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  taskStatus(task) {
    if (!task.inProcess) return "done";
    return task.important ? "important" : "inprocess";
  }

  createTaskElement(task) {
    const li = document.createElement("li");
    li.className = "notes-tab__list-item";
    li.id = String(task.id);
    li.draggable = true;
    const text = this.escapeHTML(task.Tasktext);
    const date = this.escapeHTML(task.Taskdate);
    const status = this.taskStatus(task);
    li.innerHTML = `
      <div class="notes-tab-item-text" data-status="${status}">
        <div class="status"></div><p class="tasktext">${text}</p>
      </div>
      <div class="notes-tab-item-bottoms">
        <div class="notes-tab-item-date">${date}</div>
        <button type="button" class="notes-tab-item-change">Edit</button>
        <button type="button" class="notes-tab-item-delete">Delete</button>
      </div>`;
    return li;
  }

  renderList(container, tasks) {
    container.replaceChildren(...tasks.map(task => this.createTaskElement(task)));
  }

  render() {
    const query = (this.searchInput?.value || "").trim().toLowerCase();
    const filtered = this.tasks.filter(task =>
      String(task.Tasktext || "").toLowerCase().includes(query)
    );
    this.renderList(this.allNotes, filtered);
    this.renderList(this.processList, this.tasks.filter(t => this.taskStatus(t) === "inprocess"));
    this.renderList(this.importantList, this.tasks.filter(t => this.taskStatus(t) === "important"));
    this.renderList(this.doneList, this.tasks.filter(t => this.taskStatus(t) === "done"));
    this.applyPermissions();
  }

  bindEvents() {
    this.addButton?.addEventListener("click", () => this.addTask());
    this.searchInput?.addEventListener("input", () => this.render());
    this.saveEditButton?.addEventListener("click", () => this.saveEdit());
    this.cancelEditButton?.addEventListener("click", () => this.closeEditor());

    // One delegated listener per list prevents duplicate handlers after rerendering.
    [this.allNotes, this.category].forEach(container => {
      container?.addEventListener("click", event => this.handleTaskClick(event));
      container?.addEventListener("dragstart", event => {
        const item = event.target.closest(".notes-tab__list-item");
        if (!item) return;
        this.draggedId = item.id;
        event.dataTransfer.setData("text/plain", item.id);
      });
    });

    [this.processList, this.importantList, this.doneList].forEach(zone => {
      zone?.addEventListener("dragover", event => event.preventDefault());
      zone?.addEventListener("drop", event => {
        event.preventDefault();
        const id = event.dataTransfer.getData("text/plain") || this.draggedId;
        this.moveTask(id, zone);
      });
    });

    this.logoutButton?.addEventListener("click", () => {
      localStorage.removeItem(STORAGE.current);
      window.location.href = "/auth.html";
    });
    this.profileButton?.addEventListener("click", () => {
      window.location.href = "/profile.html";
    });
    this.permissionButton?.addEventListener("click", () => {
      if (this.currentUser?.status === "admin") window.location.href = "/permision.html";
    });
  }

  handleTaskClick(event) {
    const item = event.target.closest(".notes-tab__list-item");
    if (!item) return;
    const task = this.tasks.find(entry => String(entry.id) === item.id);
    if (!task) return;

    if (event.target.closest(".notes-tab-item-delete")) {
      if (!this.currentUser.canDelete) return;
      this.tasks = this.tasks.filter(entry => String(entry.id) !== item.id);
      this.persist();
      this.render();
    } else if (event.target.closest(".notes-tab-item-change")) {
      if (!this.currentUser.canEdit) return;
      this.openEditor(task);
    } else if (event.target.closest(".notes-tab-item-text")) {
      task.inProcess = !task.inProcess;
      if (!task.inProcess) task.important = false;
      this.persist();
      this.render();
    }
  }

  addTask() {
    if (!this.currentUser.canAdd) return;
    const Tasktext = this.addText.value.trim();
    const Taskdate = this.dateInput.value;
    if (!Tasktext || !Taskdate) {
      alert("Please enter both a task description and a date.");
      return;
    }
    this.tasks.push({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      Tasktext,
      Taskdate,
      inProcess: true,
      important: this.importantCheck.checked,
    });
    this.addText.value = "";
    this.dateInput.value = "";
    this.importantCheck.checked = false;
    this.persist();
    this.render();
  }

  openEditor(task) {
    this.editingId = String(task.id);
    this.editText.value = task.Tasktext;
    this.editDate.value = task.Taskdate;
    this.editor.style.display = "block";
  }

  saveEdit() {
    if (!this.editingId || !this.currentUser.canEdit) return;
    const Tasktext = this.editText.value.trim();
    const Taskdate = this.editDate.value;
    if (!Tasktext || !Taskdate) {
      alert("Please enter both a task description and a date.");
      return;
    }
    const task = this.tasks.find(entry => String(entry.id) === this.editingId);
    if (task) {
      task.Tasktext = Tasktext;
      task.Taskdate = Taskdate;
      this.persist();
    }
    this.closeEditor();
    this.render();
  }

  closeEditor() {
    this.editingId = null;
    if (this.editor) this.editor.style.display = "none";
  }

  moveTask(id, destination) {
    const task = this.tasks.find(entry => String(entry.id) === String(id));
    if (!task) return;
    if (destination === this.processList) {
      task.inProcess = true;
      task.important = false;
    } else if (destination === this.importantList) {
      task.inProcess = true;
      task.important = true;
    } else if (destination === this.doneList) {
      task.inProcess = false;
      task.important = false;
    }
    this.persist();
    this.render();
  }

  applyPermissions() {
    if (!this.currentUser) return;
    if (this.addButton) this.addButton.style.display = this.currentUser.canAdd ? "" : "none";
    if (this.permissionButton) {
      this.permissionButton.style.display = this.currentUser.status === "admin" ? "" : "none";
    }
    document.querySelectorAll(".notes-tab-item-delete").forEach(button => {
      button.style.display = this.currentUser.canDelete ? "" : "none";
    });
    document.querySelectorAll(".notes-tab-item-change").forEach(button => {
      button.style.display = this.currentUser.canEdit ? "" : "none";
    });
  }

  showUser() {
    if (!this.userPages || document.querySelector("#userName")) return;
    const name = document.createElement("span");
    name.className = "notes-head-user__name";
    name.id = "userName";
    name.textContent = this.currentUser.login;
    this.userPages.before(name);
  }
}

new Note();
