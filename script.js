// =====================================================
// BoiGhor - প্লেইন HTML / CSS / JavaScript ভার্সন
// (translations.js আগে লোড হয়, তাই categoryKeys,
//  conditionKeys আর translations এখানে সরাসরি পাওয়া যায়)
// =====================================================

// ---------- শুরুর ডিফল্ট বই ----------
const defaultBooks = [
  { id: 1, title: "পদার্থবিজ্ঞান ১ম পত্র", author: "গাজী আজমল", type: "sell", category: "school", condition: "good", description: "HSC পদার্থবিজ্ঞান, কয়েকটা পাতায় হাইলাইট করা আছে।", price: 350, negotiable: true, owner: "রাফি - 01711000001", sold: false },
  { id: 2, title: "Higher Math", author: "S. U. Ahmed", type: "sell", category: "school", condition: "like_new", description: "Almost never used.", price: 400, negotiable: false, owner: "নীলা - 01711000002", sold: false },
  { id: 3, title: "Organic Chemistry", author: "Morrison & Boyd", type: "sell", category: "university", condition: "old", description: "Cover is a bit torn, pages are fine.", price: 600, negotiable: true, owner: "মিম - 01711000003", sold: false },
  { id: 4, title: "Introduction to Algorithms", author: "Cormen", type: "exchange", category: "university", condition: "good", description: "CSE book.", want: "Operating System Concepts", owner: "তানভীর - 01711000004", sold: false },
  { id: 5, title: "হাজার বছর ধরে", author: "জহির রায়হান", type: "exchange", category: "story", condition: "good", description: "", want: "Any story book", owner: "সুমি - 01711000005", sold: false },
  { id: 6, title: "C Programming Notes", author: "Own class notes", type: "pdf", category: "university", description: "Class notes, free for everyone.", pdf: "#", owner: "আরিফ", sold: false },
  { id: 7, title: "গল্পগুচ্ছ", author: "রবীন্দ্রনাথ ঠাকুর", type: "pdf", category: "story", description: "Public domain book.", pdf: "#", owner: "Admin", sold: false },
];

// ---------- localStorage থেকে ডাটা পড়া ----------
function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (e) {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    alert("Storage full! ছবি ছোট করুন বা কিছু বই মুছুন।");
  }
}

// ---------- অ্যাপের স্টেট (React-এর useState-এর বদলে) ----------
let books = load("boiGhorBooks2", defaultBooks);
let stats = load("boiGhorStats2", { exchanged: 12, sold: 25 });
let users = load("boiGhorUsers", []);
let user = load("boiGhorUser", null);
let lang = localStorage.getItem("boiGhorLang") || "bn";
let theme = localStorage.getItem("boiGhorTheme") || "light";

let search = "";
let filter = "all";
let category = "all";
let sort = "new";
let maxPrice = "";

// ---------- ছোট হেল্পার ফাংশন ----------
function t() {
  return translations[lang];
}

// ইউজারের লেখা টেক্সট HTML-এ বসানোর আগে নিরাপদ করা
function esc(value) {
  return String(value === undefined || value === null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// PDF লিংক শুধু http/https হলেই চলবে
function safeLink(url) {
  return /^https?:\/\//i.test(url || "") ? url : "#";
}

// ছবি শুধু data:image বা http(s) হলেই চলবে
function safeImage(src) {
  return /^(data:image\/|https?:\/\/)/i.test(src || "") ? src : "";
}

const $ = (id) => document.getElementById(id);

// ---------- থিম ও ভাষা ----------
function applyTheme() {
  localStorage.setItem("boiGhorTheme", theme);
  document.documentElement.setAttribute("data-theme", theme);
}

function applyLang() {
  localStorage.setItem("boiGhorLang", lang);
  document.documentElement.lang = lang;
}

// ---------- স্ট্যাটিক টেক্সট বসানো (data-i18n) ----------
function renderStaticText() {
  const tr = t();

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = tr[el.dataset.i18n];
  });

  $("hero-name").textContent = tr.siteName;
  $("search").placeholder = tr.searchPlaceholder;
  $("max-price").placeholder = tr.maxPrice;
}

// ---------- নেভবারের ডান দিক ----------
function renderNav() {
  const tr = t();

  let html = `
    <button class="toggle-btn" id="lang-btn" title="Language">${lang === "bn" ? "EN" : "বাংলা"}</button>
    <button class="toggle-btn" id="theme-btn" title="Dark / Light">${theme === "light" ? "🌙" : "☀️"}</button>
  `;

  if (user) {
    html += `
      <span class="user-name">${esc(tr.hello)}, ${esc(user.name)}</span>
      <button class="toggle-btn" id="logout-btn">${esc(tr.logout)}</button>
    `;
  } else {
    html += `
      <button class="toggle-btn" id="signin-btn">${esc(tr.signIn)}</button>
      <button class="toggle-btn" id="signup-btn">${esc(tr.signUp)}</button>
    `;
  }

  html += `<button class="signin-btn" id="add-nav-btn">${esc(tr.addBookNav)}</button>`;

  $("nav-right").innerHTML = html;

  $("lang-btn").onclick = () => {
    lang = lang === "bn" ? "en" : "bn";
    applyLang();
    renderAll();
  };

  $("theme-btn").onclick = () => {
    theme = theme === "light" ? "dark" : "light";
    applyTheme();
    renderNav();
  };

  if (user) {
    $("logout-btn").onclick = handleLogout;
  } else {
    $("signin-btn").onclick = () => openAuth("login");
    $("signup-btn").onclick = () => openAuth("signup");
  }

  $("add-nav-btn").onclick = openAddForm;
}

// ---------- কাউন্টার ----------
function renderStats() {
  const tr = t();
  const availableCount = books.filter((b) => !b.sold).length;
  const pdfCount = books.filter((b) => b.type === "pdf").length;

  $("stats").innerHTML = `
    <div><b>${availableCount}</b> ${esc(tr.totalBooks)}</div>
    <div><b>${stats.exchanged}</b> ${esc(tr.exchanged)}</div>
    <div><b>${stats.sold}</b> ${esc(tr.sold)}</div>
    <div><b>${pdfCount}</b> ${esc(tr.pdfs)}</div>
  `;
}

// ---------- ট্যাব ----------
function renderTabs() {
  const tr = t();
  const tabs = [
    { key: "all", label: tr.tabAll },
    { key: "sell", label: tr.tabSell },
    { key: "exchange", label: tr.tabExchange },
    { key: "pdf", label: tr.tabPdf },
  ];

  $("tabs").innerHTML = tabs
    .map(
      (tab) =>
        `<button class="${filter === tab.key ? "tab on" : "tab"}" data-tab="${tab.key}">${esc(tab.label)}</button>`
    )
    .join("");
}

// ---------- ফিল্টারের ড্রপডাউন ----------
function renderFilters() {
  const tr = t();

  $("category-select").innerHTML =
    `<option value="all">${esc(tr.allCategories)}</option>` +
    categoryKeys
      .map((k) => `<option value="${k}">${esc(tr.categories[k])}</option>`)
      .join("");
  $("category-select").value = category;

  $("sort-select").innerHTML = `
    <option value="new">${esc(tr.sortNew)}</option>
    <option value="low">${esc(tr.sortLow)}</option>
    <option value="high">${esc(tr.sortHigh)}</option>
  `;
  $("sort-select").value = sort;
}

// ---------- বইয়ের কার্ড ----------
function bookCardHTML(book) {
  const tr = t();
  const img = safeImage(book.image);

  const cover = img
    ? `<img class="cover-img" src="${esc(img)}" alt="${esc(book.title)}" />`
    : `<div class="cover-ph ph-${esc(book.type)}">${esc(book.title)}</div>`;

  let condBadge = "";
  if (book.condition && book.type !== "pdf") {
    condBadge = `<span class="badge cond-badge">${esc(tr.conditions[book.condition])}</span>`;
  }

  let categoryLine = "";
  if (book.category) {
    categoryLine = `<p class="meta">${esc(tr.categories[book.category])}</p>`;
  }

  let typeInfo = "";
  if (book.type === "sell") {
    typeInfo = `
      <p class="price">৳${esc(book.price)}</p>
      ${
        book.negotiable
          ? `<span class="badge neg">${esc(tr.negotiable)}</span>`
          : `<span class="badge non">${esc(tr.nonNegotiable)}</span>`
      }
    `;
  } else if (book.type === "exchange") {
    typeInfo = `<p class="meta">${esc(tr.want)}: <b>${esc(book.want)}</b></p>`;
  } else if (book.type === "pdf") {
    typeInfo = `<p class="price">${esc(tr.free)}</p>`;
  }

  let actions = "";
  if (book.sold) {
    actions += `<span class="meta">${esc(tr.finished)}</span>`;
  } else {
    if (book.type === "sell") {
      actions += `
        <button class="act-main" data-action="contact" data-id="${book.id}">${esc(tr.buy)}</button>
        <button class="act-alt" data-action="sold" data-id="${book.id}">${esc(tr.markSold)}</button>
      `;
    }
    if (book.type === "exchange") {
      actions += `<button class="act-main" data-action="exchange" data-id="${book.id}">${esc(tr.doExchange)}</button>`;
    }
    if (book.type === "pdf") {
      actions += `
        <a href="${esc(safeLink(book.pdf))}" target="_blank" rel="noreferrer">
          <button class="act-main">${esc(tr.download)}</button>
        </a>
      `;
    }
  }
  actions += `<button class="act-alt" data-action="delete" data-id="${book.id}">${esc(tr.del)}</button>`;

  return `
    <div class="${book.sold ? "card sold-card" : "card"}" data-id="${book.id}">
      ${cover}
      <div class="card-body">
        <div class="tags">
          <span class="badge type-badge">${esc(tr.types[book.type])}</span>
          ${condBadge}
        </div>

        <h3>${esc(book.title)}</h3>
        <p class="meta">${esc(book.author)}</p>
        ${categoryLine}
        ${typeInfo}

        <div class="actions">${actions}</div>
      </div>
    </div>
  `;
}

// ---------- বইয়ের লিস্ট (ফিল্টার + সর্ট) ----------
function renderBooks() {
  const tr = t();

  let shownBooks = books.filter((book) => {
    const text = (book.title + " " + book.author).toLowerCase();
    const matchSearch = text.includes(search.toLowerCase());
    const matchType = filter === "all" || book.type === filter;
    const matchCategory = category === "all" || book.category === category;
    const matchPrice =
      maxPrice === "" || book.type !== "sell" || Number(book.price) <= Number(maxPrice);
    return matchSearch && matchType && matchCategory && matchPrice;
  });

  if (sort === "low") {
    shownBooks = [...shownBooks].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  }
  if (sort === "high") {
    shownBooks = [...shownBooks].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  }

  $("grid").innerHTML =
    shownBooks.length === 0
      ? `<p class="empty">${esc(tr.empty)}</p>`
      : shownBooks.map(bookCardHTML).join("");

  renderStats();
}

// সবকিছু আবার আঁকা (ভাষা বদলালে)
function renderAll() {
  renderStaticText();
  renderNav();
  renderTabs();
  renderFilters();
  renderBooks();
}

// ---------- বইয়ের কাজ (কিনতে চাই, sold, exchange, delete) ----------
function saveBooks() {
  save("boiGhorBooks2", books);
}

function saveStats() {
  save("boiGhorStats2", stats);
}

function contactSeller(book) {
  alert(t().sellerAlert + ":\n" + book.owner);
}

function markSold(id) {
  books = books.map((b) => (b.id === id ? { ...b, sold: true } : b));
  stats = { ...stats, sold: stats.sold + 1 };
  saveBooks();
  saveStats();
  renderBooks();
}

function doExchange(book) {
  const tr = t();
  const ok = window.confirm(tr.contactLabel + ": " + book.owner + "\n\n" + tr.exchangeConfirm);
  if (ok) {
    books = books.map((b) => (b.id === book.id ? { ...b, sold: true } : b));
    stats = { ...stats, exchanged: stats.exchanged + 1 };
    saveBooks();
    saveStats();
    renderBooks();
  }
}

function deleteBook(id) {
  if (window.confirm(t().deleteConfirm)) {
    books = books.filter((b) => b.id !== id);
    saveBooks();
    renderBooks();
  }
}

function addBook(newBook) {
  books = [newBook, ...books];
  saveBooks();
  closeModal();
  renderBooks();
}

// ---------- পপআপ খোলা / বন্ধ ----------
function closeModal() {
  $("modal-root").innerHTML = "";
}

// ---------- সাইন আপ / সাইন ইন ----------
function handleSignUp(newUser) {
  const exists = users.some((u) => u.email === newUser.email);
  if (exists) return "emailUsed";

  users = [...users, newUser];
  user = { name: newUser.name, phone: newUser.phone, email: newUser.email };
  save("boiGhorUsers", users);
  save("boiGhorUser", user);
  closeModal();
  renderNav();
  return null;
}

function handleSignIn(email, password) {
  const found = users.find((u) => u.email === email && u.password === password);
  if (!found) return "wrongLogin";

  user = { name: found.name, phone: found.phone, email: found.email };
  save("boiGhorUser", user);
  closeModal();
  renderNav();
  return null;
}

function handleLogout() {
  user = null;
  localStorage.removeItem("boiGhorUser");
  renderNav();
}

function openAddForm() {
  if (!user) {
    alert(t().loginNeeded);
    openAuth("login");
    return;
  }
  openAddBookForm();
}

// ---------- সাইন ইন / সাইন আপ ফর্ম ----------
function openAuth(mode) {
  const tr = t();
  const isSignUp = mode === "signup";

  $("modal-root").innerHTML = `
    <div class="modal">
      <form class="form" id="auth-form">
        <h2>${esc(isSignUp ? tr.signUp : tr.signIn)}</h2>

        ${
          isSignUp
            ? `
          <label>${esc(tr.authName)}</label>
          <input id="auth-name" required />

          <label>${esc(tr.authPhone)}</label>
          <input id="auth-phone" type="tel" placeholder="017XXXXXXXX" required />
        `
            : ""
        }

        <label>${esc(tr.authEmail)}</label>
        <input id="auth-email" type="email" required />

        <label>${esc(tr.authPassword)}</label>
        <input id="auth-password" type="password" required />

        ${
          isSignUp
            ? `
          <label>${esc(tr.authConfirm)}</label>
          <input id="auth-confirm" type="password" required />
        `
            : ""
        }

        <div id="auth-error"></div>

        <div class="form-btns">
          <button type="submit" class="save-btn">${esc(isSignUp ? tr.signUp : tr.signIn)}</button>
          <button type="button" class="cancel-btn" id="auth-cancel">${esc(tr.fCancel)}</button>
        </div>

        <p class="auth-switch">
          ${esc(isSignUp ? tr.haveAccount : tr.noAccount)}
          <span id="auth-switch">${esc(isSignUp ? tr.signIn : tr.signUp)}</span>
        </p>
      </form>
    </div>
  `;

  function showError(message) {
    $("auth-error").innerHTML = `<p class="error-text">${esc(message)}</p>`;
  }

  $("auth-cancel").onclick = closeModal;
  $("auth-switch").onclick = () => openAuth(isSignUp ? "login" : "signup");

  $("auth-form").onsubmit = (e) => {
    e.preventDefault();
    $("auth-error").innerHTML = "";

    const email = $("auth-email").value.trim().toLowerCase();
    const password = $("auth-password").value;

    if (isSignUp) {
      const name = $("auth-name").value;
      const phone = $("auth-phone").value;
      const confirm = $("auth-confirm").value;

      if (password.length < 6) return showError(tr.passShort);
      if (password !== confirm) return showError(tr.passMismatch);

      const err = handleSignUp({ name, phone, email, password });
      if (err) showError(tr[err]);
    } else {
      const err = handleSignIn(email, password);
      if (err) showError(tr[err]);
    }
  };
}

// ---------- বই যোগ করার ফর্ম ----------
function resizeImage(file, callback) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 400 / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      callback(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function openAddBookForm() {
  const tr = t();
  let image = "";

  $("modal-root").innerHTML = `
    <div class="modal">
      <form class="form" id="add-form">
        <h2>${esc(tr.formTitle)}</h2>

        <label>${esc(tr.fImage)}</label>
        <input type="file" id="f-image" accept="image/*" />
        <div id="f-preview"></div>

        <label>${esc(tr.fTitle)}</label>
        <input id="f-title" required />

        <label>${esc(tr.fAuthor)}</label>
        <input id="f-author" required />

        <label>${esc(tr.fType)}</label>
        <select id="f-type">
          <option value="sell">${esc(tr.fSellOpt)}</option>
          <option value="exchange">${esc(tr.types.exchange)}</option>
          <option value="pdf">${esc(tr.types.pdf)}</option>
        </select>

        <label>${esc(tr.fCategory)}</label>
        <select id="f-category">
          ${categoryKeys.map((k) => `<option value="${k}">${esc(tr.categories[k])}</option>`).join("")}
        </select>

        <div data-show="sell,exchange">
          <label>${esc(tr.fCondition)}</label>
          <select id="f-condition">
            ${conditionKeys
              .map((k) => `<option value="${k}" ${k === "good" ? "selected" : ""}>${esc(tr.conditions[k])}</option>`)
              .join("")}
          </select>
        </div>

        <div data-show="sell">
          <label>${esc(tr.fPrice)}</label>
          <input id="f-price" type="number" required />
          <label class="check">
            <input id="f-negotiable" type="checkbox" checked />
            ${esc(tr.fNegotiable)}
          </label>
        </div>

        <div data-show="exchange">
          <label>${esc(tr.fWant)}</label>
          <input id="f-want" required />
        </div>

        <div data-show="pdf">
          <label>${esc(tr.fPdf)}</label>
          <input id="f-pdf" required />
        </div>

        <label>${esc(tr.fDesc)}</label>
        <textarea id="f-desc" placeholder="${esc(tr.fDescHolder)}"></textarea>

        <label>${esc(tr.fOwner)}</label>
        <input id="f-owner" placeholder="Rahim - 017XXXXXXXX" required />

        <div class="form-btns">
          <button type="submit" class="save-btn">${esc(tr.fSave)}</button>
          <button type="button" class="cancel-btn" id="f-cancel">${esc(tr.fCancel)}</button>
        </div>
      </form>
    </div>
  `;

  // লগইন করা ইউজারের নাম-ফোন আগে থেকেই বসানো
  $("f-owner").value = user ? user.name + " - " + user.phone : "";

  // ধরন অনুযায়ী ফিল্ড দেখানো / লুকানো
  function updateFields() {
    const type = $("f-type").value;
    document.querySelectorAll("#add-form [data-show]").forEach((box) => {
      const visible = box.dataset.show.split(",").includes(type);
      box.hidden = !visible;
      // লুকানো ফিল্ডের required চেক যেন ফর্ম আটকে না দেয়
      box.querySelectorAll("input, select").forEach((el) => {
        el.disabled = !visible;
      });
    });
  }
  updateFields();
  $("f-type").onchange = updateFields;

  $("f-image").onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      resizeImage(file, (dataUrl) => {
        image = dataUrl;
        $("f-preview").innerHTML = `<img src="${dataUrl}" alt="preview" class="preview" />`;
      });
    }
  };

  $("f-cancel").onclick = closeModal;

  $("add-form").onsubmit = (e) => {
    e.preventDefault();
    const type = $("f-type").value;

    addBook({
      id: Date.now(),
      title: $("f-title").value,
      author: $("f-author").value,
      type,
      category: $("f-category").value,
      condition: type === "pdf" ? "good" : $("f-condition").value,
      description: $("f-desc").value,
      image,
      price: type === "sell" ? $("f-price").value : "",
      negotiable: type === "sell" ? $("f-negotiable").checked : true,
      want: type === "exchange" ? $("f-want").value : "",
      pdf: type === "pdf" ? $("f-pdf").value : "",
      owner: $("f-owner").value,
      sold: false,
    });
  };
}

// ---------- বইয়ের বিস্তারিত পপআপ ----------
function openDetail(book) {
  const tr = t();
  const img = safeImage(book.image);

  const cover = img
    ? `<img class="detail-img" src="${esc(img)}" alt="${esc(book.title)}" />`
    : `<div class="detail-img cover-ph ph-${esc(book.type)}">${esc(book.title)}</div>`;

  let extra = "";
  if (book.type === "sell") {
    extra = `
      <p class="price">৳${esc(book.price)}</p>
      ${
        book.negotiable
          ? `<span class="badge neg">${esc(tr.negotiable)}</span>`
          : `<span class="badge non">${esc(tr.nonNegotiable)}</span>`
      }
    `;
  } else if (book.type === "exchange") {
    extra = `<p class="meta">${esc(tr.dWant)}: <b>${esc(book.want)}</b></p>`;
  } else if (book.type === "pdf") {
    extra = `<p class="price">${esc(tr.free)}</p>`;
  }

  $("modal-root").innerHTML = `
    <div class="modal" id="detail-backdrop">
      <div class="detail">
        <button class="close-btn" id="detail-close">✕</button>

        <div class="detail-grid">
          ${cover}

          <div>
            <span class="badge type-badge">${esc(tr.types[book.type])}</span>
            <h2>${esc(book.title)}</h2>
            <p class="meta">${esc(tr.dAuthor)}: ${esc(book.author)}</p>
            ${book.category ? `<p class="meta">${esc(tr.dCategory)}: ${esc(tr.categories[book.category])}</p>` : ""}
            ${
              book.condition && book.type !== "pdf"
                ? `<p class="meta">${esc(tr.dCondition)}: ${esc(tr.conditions[book.condition])}</p>`
                : ""
            }

            ${extra}

            ${book.description ? `<p class="desc">${esc(book.description)}</p>` : ""}

            <p class="contact-box">${esc(tr.dContact)}: <b>${esc(book.owner)}</b></p>

            ${
              book.type === "pdf"
                ? `<a href="${esc(safeLink(book.pdf))}" target="_blank" rel="noreferrer">
                     <button class="act-main">${esc(tr.download)}</button>
                   </a>`
                : ""
            }
          </div>
        </div>
      </div>
    </div>
  `;

  $("detail-close").onclick = closeModal;
  // কালো ব্যাকগ্রাউন্ডে ক্লিক করলে বন্ধ হবে
  $("detail-backdrop").onclick = (e) => {
    if (e.target.id === "detail-backdrop") closeModal();
  };
}

// ---------- ইভেন্ট জোড়া লাগানো ----------
function setupEvents() {
  $("search").addEventListener("input", (e) => {
    search = e.target.value;
    renderBooks();
  });

  $("max-price").addEventListener("input", (e) => {
    maxPrice = e.target.value;
    renderBooks();
  });

  $("category-select").addEventListener("change", (e) => {
    category = e.target.value;
    renderBooks();
  });

  $("sort-select").addEventListener("change", (e) => {
    sort = e.target.value;
    renderBooks();
  });

  $("add-main-btn").addEventListener("click", openAddForm);

  // ট্যাব ক্লিক
  $("tabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tab]");
    if (!btn) return;
    filter = btn.dataset.tab;
    renderTabs();
    renderBooks();
  });

  // কার্ডের ভেতরের সব ক্লিক এখানে ধরা হয়
  $("grid").addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");

    if (actionBtn) {
      const id = Number(actionBtn.dataset.id);
      const book = books.find((b) => b.id === id);
      if (!book) return;

      if (actionBtn.dataset.action === "contact") contactSeller(book);
      if (actionBtn.dataset.action === "sold") markSold(id);
      if (actionBtn.dataset.action === "exchange") doExchange(book);
      if (actionBtn.dataset.action === "delete") deleteBook(id);
      return;
    }

    // PDF ডাউনলোড বাটনে ক্লিক করলে বিস্তারিত খুলবে না
    if (e.target.closest(".actions")) return;

    const card = e.target.closest(".card");
    if (card) {
      const book = books.find((b) => b.id === Number(card.dataset.id));
      if (book) openDetail(book);
    }
  });
}

// ---------- শুরু ----------
applyTheme();
applyLang();
setupEvents();
renderAll();
