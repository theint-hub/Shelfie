function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let items = loadItems() || [
  {
    id: 1,
    type: "movie",
    title: "Amélie",
    creator: "Jean-Pierre Jeunet",
    status: "want",
    rating: "🤍🤍🤍🤍🤍",
    notes: "",
  },
  {
    id: 2,
    type: "book",
    title: "Piranesi",
    creator: "Susanna Clarke",
    status: "progress",
    rating: "💗💗🤍🤍🤍",
    notes: "Started on a friend’s recommendation!",
  },
  {
    id: 3,
    type: "movie",
    title: "Kiki's Delivery Service",
    creator: "Hayao Miyazaki",
    status: "done",
    rating: "💗💗💗💗💗",
    notes: "Comfort rewatch every autumn 🍂",
  },
];

const STATUS = {
  want: "📌 Want to",
  progress: "👀 In progress",
  done: "✅ Finished",
};

let editId = null;
let currentType = "all";
let currentStatus = "all";
let searchText = "";

const cardGrid = document.getElementById("grid");
const btn = document.getElementById("add-btn");
const tabs = document.getElementById("active-tab");
const statusFilter = document.getElementById("status-filter");
const search = document.getElementById("search-title");

statusFilter.addEventListener("change", (e) => {
  currentStatus = e.target.value;
  render();
});

search.addEventListener("input", (e) => {
  searchText = e.target.value.trim().toLowerCase();
  render();
});

function updateStats() {
  const total = items.length;
  const movie = items.filter((i) => i.type === "movie").length;
  const book = items.filter((i) => i.type === "book").length;
  const done = items.filter((i) => i.status === "done").length;

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-films").textContent = movie;
  document.getElementById("stat-books").textContent = book;
  document.getElementById("stat-done").textContent = done;
}

function render() {
  cardGrid.innerHTML = "";

  const visible = items.filter((task) => {
    const typeOk = currentType === "all" || task.type === currentType;
    const statusOk = currentStatus === "all" || task.status === currentStatus;
    const searchOk = task.title.toLowerCase().includes(searchText);
    return typeOk && statusOk && searchOk;
  });

  if (visible.length === 0) {
    cardGrid.innerHTML = `<p class="empty-text">Nothing here yet. Try another filter, or click "+ Add one".</p>`;
    updateStats();
    return;
  }

  visible.forEach((task) => {
    const item = document.createElement("div");
    item.className = "task-card";
    item.innerHTML = `
            <div class="card rounded-5"  data-id="${task.id}">
                <div class="card-body">
                    <div class="card-head">
                        <h5 class="card-title">${escapeHtml(task.title)}</h5>
                        <span class="type-badge type-${task.type}">${task.type === "movie" ? "🎬 FILM" : "📚 BOOK"}</span>
                    </div>
                    <p class="card-text">${escapeHtml(task.creator)}</p>
                    <p class="card-text">${escapeHtml(task.rating)}</p>
                    <p class="card-text">${escapeHtml(task.notes)}</p>
                    <div class="card-footer-row">
                        <span class="status-badge status-${task.status}">${STATUS[task.status]}</span>
                        <div class="card-actions">
                            <button type="button" class="btn btn-light btn-sm  rounded-pill py-1 px-2 edit-btn" aria-label="Edit">
                                <i class="fa-solid fa-pencil"></i>
                            </button>
                            <button type="button" class="btn btn-light btn-sm rounded-pill py-1 px-2 delete-btn" aria-label="Delete">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

    cardGrid.appendChild(item);
  });
  updateStats();
}
render();

cardGrid.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".delete-btn");
  if (deleteBtn) {
    const card = e.target.closest(".card");
    const deleteId = Number(card.dataset.id);
    items = items.filter((task) => task.id !== deleteId);
    render();
    saveItems(items);
    return;
  }

  const editBtn = e.target.closest(".edit-btn");
  if (editBtn) {
    if (document.getElementById("modal-root")) return;
    const card = e.target.closest(".card");
    const id = Number(card.dataset.id);
    const task = items.find((i) => i.id === id);

    btn.click();
    editId = task.id;
    document.getElementById("edit-title").innerText = "Edit entry ✏️";
    document.getElementById("title").value = task.title;
    document.getElementById("creator").value = task.creator;
    document.getElementById("status").value = task.status;
    document.getElementById("rating").value = task.rating;
    document.getElementById("notes").value = task.notes;
    document.querySelectorAll("#type-group .toggle-btn").forEach((i) => {
      i.classList.toggle("active", i.dataset.type === task.type);
    });
  }
});

tabs.addEventListener("click", (e) => {
  const clickTab = e.target.closest(".tab");
  if (!clickTab) return;

  const oldTab = tabs.querySelector(".is-active");
  oldTab.classList.remove("is-active");
  oldTab.setAttribute("aria-pressed", "false");
  clickTab.classList.add("is-active");
  clickTab.setAttribute("aria-pressed", "true");

  currentType = clickTab.dataset.type;
  render();
});

btn.addEventListener("click", () => {
  const open = document.getElementById("modal-root");
  if (open) {
    editId = null;
    open.remove();
    return;
  }
  const newGrid = document.createElement("div");
  newGrid.id = "modal-root";
  document.body.appendChild(newGrid);
  newGrid.innerHTML = `
    <div class="d-flex position-fixed justify-content-center
     align-items-center top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 p-3">
    <form class="modal-form" role="dialog" aria-modal="true" aria-labelledby="edit-title">
        <div class="card mx-auto p-4 rounded-5">
                <h5 class="card-title fs-3 fw-bold" id="edit-title">Add one ✨</h5>
                <div class="mb-2">
                    <span class="form-label d-block" id="type-label">Type</span>
                    <div class="type-toggle" id="type-group" role="group" aria-labelledby="type-label">
                        <button type="button" class="toggle-btn active" data-type="movie">🎬 Movies</button>
                        <button type="button" class="toggle-btn" data-type="book">📚 Books</button>
                    </div>
            </div>                
            
        <div class="mb-2">
            <label for="title" class="form-label">Title</label>
            <input type="text" class="form-control" id="title" placeholder="e.g. Ponyo">
        </div>
        <div class="mb-2">
            <label for="creator" class="form-label">Director/Author</label>
            <input type="text" class="form-control" id="creator" placeholder="Optional">
        </div>
        <div class="mb-2">
            <label for="status" class="form-label">Status</label>
            <select class="form-select" aria-label="status" id="status">
                <option value="want"  selected>📌 Want to</option>
                <option value="progress">👀 In progress</option>
                <option value="done">✅ Finished</option>
            </select>
        </div>
        <div class="mb-2">
            <label for="rating" class="form-label">Rating</label>
            <select class="form-select" aria-label="rating" id="rating">
                <option value="🤍🤍🤍🤍🤍" selected>No rating yet</option>
                <option value="💗🤍🤍🤍🤍">💗🤍🤍🤍🤍</option>
                <option value="💗💗🤍🤍🤍">💗💗🤍🤍🤍</option>
                <option value="💗💗💗🤍🤍">💗💗💗🤍🤍</option>
                <option value="💗💗💗💗🤍">💗💗💗💗🤍</option>
                <option value="💗💗💗💗💗">💗💗💗💗💗</option>
            </select>
        </div>
        <div class="mb-2">
            <label for="notes" class="form-label">Notes</label>
            <textarea class="form-control" placeholder="Thoughts, quotes, why it's on the list..." id="notes"></textarea>
        </div>
        <div class="ms-auto p-2">
            <button type="button" class="btn btn-light btn-sm  rounded-pill py-2 px-3" id="cancel-btn">Cancel</button>
            <button type="button" class="btn btn-sm  rounded-pill py-2 px-3 btn-save" id="save-btn">Save 🎀</button>
        </div>
        </div>
    </form>
   </div> 
    `;
  const typeGroup = document.getElementById("type-group");
  const cancelBtn = document.getElementById("cancel-btn");
  const saveBtn = document.getElementById("save-btn");
  const title = document.getElementById("title");
  const creator = document.getElementById("creator");
  const rating = document.getElementById("rating");
  const notes = document.getElementById("notes");
  const status = document.getElementById("status");
  const overlay = newGrid.firstElementChild;

  title.focus();

  overlay.addEventListener("click", (e) => {
    if (e.target !== overlay) return;
    editId = null;
    newGrid.remove();
  });

  typeGroup.addEventListener("click", (e) => {
    const click = e.target.closest(".toggle-btn");
    if (!click) return;
    typeGroup.querySelector(".active")?.classList.remove("active");
    click.classList.add("active");
  });

  cancelBtn.addEventListener("click", () => {
    editId = null;
    newGrid.remove();
  });

  saveBtn.addEventListener("click", () => {
    const titleText = title.value.trim();
    if (!titleText) {
      title.focus();
      return;
    }
    const selectedType = typeGroup.querySelector(".active").dataset.type;

    if (editId) {
      const task = items.find((a) => a.id === editId);
      task.type = selectedType;
      task.title = titleText;
      task.creator = creator.value;
      task.status = status.value;
      task.rating = rating.value;
      task.notes = notes.value;
    } else {
      items.push({
        id: Date.now(),
        type: selectedType,
        title: titleText,
        creator: creator.value,
        status: status.value,
        rating: rating.value,
        notes: notes.value,
      });
    }
    saveItems(items);
    editId = null;
    render();
    newGrid.remove();
  });
});
