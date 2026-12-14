const themeBtn = document.getElementById("themeBtn");
const saved = localStorage.getItem("yuta-theme");
if (saved === "light") document.body.classList.add("light");

function updateIcon() {
  if (!themeBtn) return;
  themeBtn.textContent = document.body.classList.contains("light") ? "☀" : "☾";
}
updateIcon();

themeBtn?.addEventListener("click", () => {
  document.body.classList.toggle("light");
  localStorage.setItem("yuta-theme", document.body.classList.contains("light") ? "light" : "dark");
  updateIcon();
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Кнопка копирования ника.
const copyNickBtn = document.getElementById("copyNickBtn");
copyNickBtn?.addEventListener("click", async () => {
  const originalText = "Скопировать ник";
  try {
    await navigator.clipboard.writeText("Yakuza");
    copyNickBtn.innerHTML = "Скопировано ✓";
  } catch {
    copyNickBtn.textContent = "Ник: Yakuza";
  }
  window.setTimeout(() => {
    copyNickBtn.innerHTML = `${originalText} <span>⧉</span>`;
  }, 1800);
});

// Плавное появление секций при прокрутке.
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.10 });

  document.querySelectorAll(".section").forEach(section => {
    section.classList.add("reveal");
    observer.observe(section);
  });
}

// Простой локальный чат без помощника и автоматических ответов.
// Для переписки между разными посетителями потребуется подключить сервер.
const chatPanel = document.getElementById("chatPanel");
const chatLauncher = document.getElementById("chatLauncher");
const chatClose = document.getElementById("chatClose");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatName = document.getElementById("chatName");
const chatMessages = document.getElementById("chatMessages");
const chatStorageKey = "vcm-chat-messages";
const chatNameKey = "vcm-chat-name";

let chatHistory = [];
try {
  const storedMessages = JSON.parse(localStorage.getItem(chatStorageKey) || "[]");
  if (Array.isArray(storedMessages)) chatHistory = storedMessages;
} catch {
  chatHistory = [];
}

if (chatName) chatName.value = localStorage.getItem(chatNameKey) || "Гость";

function setChatOpen(isOpen) {
  if (!chatPanel || !chatLauncher) return;
  chatPanel.classList.toggle("is-open", isOpen);
  chatPanel.setAttribute("aria-hidden", String(!isOpen));
  chatLauncher.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) window.setTimeout(() => chatInput?.focus(), 100);
}

chatLauncher?.addEventListener("click", () => {
  setChatOpen(!chatPanel.classList.contains("is-open"));
});
chatClose?.addEventListener("click", () => setChatOpen(false));

function renderChatMessages() {
  if (!chatMessages) return;
  chatMessages.replaceChildren();

  if (chatHistory.length === 0) {
    const empty = document.createElement("div");
    empty.className = "chat-empty";
    empty.textContent = "Пока сообщений нет. Напиши первым!";
    chatMessages.appendChild(empty);
    return;
  }

  chatHistory.forEach(item => {
    const entry = document.createElement("div");
    entry.className = "chat-entry";

    const meta = document.createElement("div");
    meta.className = "chat-meta";
    const author = document.createElement("strong");
    author.textContent = item.name || "Гость";
    const time = document.createElement("time");
    time.textContent = new Date(item.time).toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit"
    });
    meta.append(author, time);

    const bubble = document.createElement("div");
    bubble.className = "chat-message user-message";
    bubble.textContent = item.text;
    entry.append(meta, bubble);
    chatMessages.appendChild(entry);
  });

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatName?.addEventListener("change", () => {
  const name = chatName.value.trim().slice(0, 24) || "Гость";
  chatName.value = name;
  localStorage.setItem(chatNameKey, name);
});

chatForm?.addEventListener("submit", event => {
  event.preventDefault();
  const message = chatInput?.value.trim();
  if (!message) return;

  const name = (chatName?.value || "Гость").trim().slice(0, 24) || "Гость";
  if (chatName) chatName.value = name;
  localStorage.setItem(chatNameKey, name);

  chatHistory.push({ name, text: message, time: Date.now() });
  chatHistory = chatHistory.slice(-100);
  localStorage.setItem(chatStorageKey, JSON.stringify(chatHistory));
  renderChatMessages();
  chatInput.value = "";
  chatInput.focus();
});

renderChatMessages();

// Небольшие дополнительные интерактивности.
const toast = document.getElementById("siteToast");
let toastTimer;
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

// Полоса показывает, насколько далеко пользователь прокрутил страницу.
const scrollProgress = document.getElementById("scrollProgress");
function updateScrollProgress() {
  if (!scrollProgress) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  scrollProgress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
}
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

// Подсветка пункта меню в зависимости от открытого раздела.
const navLinks = [...document.querySelectorAll('.nav nav a[href^="#"]')];
const navSections = navLinks
  .map(link => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
if ("IntersectionObserver" in window && navSections.length) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-25% 0px -60% 0px", threshold: 0 });
  navSections.forEach(section => navObserver.observe(section));
}

// Переключение акцентного цвета сайта с сохранением выбора.
const accentBtn = document.getElementById("accentBtn");
const accentThemes = [
  { name: "фиолетовый", main: "#9b5cff", second: "#3f8cff" },
  { name: "синий", main: "#438cff", second: "#42d6c5" },
  { name: "розовый", main: "#ff5fa2", second: "#9b5cff" },
  { name: "зелёный", main: "#55c98b", second: "#42a5ff" }
];
let accentIndex = Number(localStorage.getItem("vcm-accent-index") || 0);
if (!Number.isInteger(accentIndex) || accentIndex < 0 || accentIndex >= accentThemes.length) accentIndex = 0;
function applyAccent() {
  const theme = accentThemes[accentIndex];
  document.documentElement.style.setProperty("--accent", theme.main);
  document.documentElement.style.setProperty("--accent2", theme.second);
  document.body.style.setProperty("--accent", theme.main);
  document.body.style.setProperty("--accent2", theme.second);
  if (accentBtn) accentBtn.setAttribute("aria-label", `Сменить цвет сайта. Сейчас ${theme.name}`);
}
applyAccent();
accentBtn?.addEventListener("click", () => {
  accentIndex = (accentIndex + 1) % accentThemes.length;
  localStorage.setItem("vcm-accent-index", String(accentIndex));
  applyAccent();
  showToast(`Цвет сайта изменён: ${accentThemes[accentIndex].name}`);
});

// Копирование адреса страницы.
const copyLinkBtn = document.getElementById("copyLinkBtn");
copyLinkBtn?.addEventListener("click", async () => {
  const pageUrl = window.location.href.split("#")[0];
  try {
    await navigator.clipboard.writeText(pageUrl);
    showToast("Ссылка на сайт скопирована!");
  } catch {
    const helper = document.createElement("textarea");
    helper.value = pageUrl;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    showToast(copied ? "Ссылка на сайт скопирована!" : "Не удалось скопировать ссылку.");
  }
});

// Кнопка выбирает случайный факт и раскрывает его.
const randomFactBtn = document.getElementById("randomFactBtn");
randomFactBtn?.addEventListener("click", () => {
  const facts = [...document.querySelectorAll(".fact-item")];
  if (!facts.length) return;
  const chosen = facts[Math.floor(Math.random() * facts.length)];
  facts.forEach(fact => { fact.open = fact === chosen; });
  document.getElementById("facts")?.scrollIntoView({ behavior: "smooth", block: "start" });
  showToast(`Случайный факт: ${chosen.querySelector("summary span")?.textContent || "готово"}`);
});

// Раскрыть/свернуть все факты и описания языков.
const factItems = [...document.querySelectorAll(".fact-item")];
document.getElementById("factsExpandBtn")?.addEventListener("click", () => {
  factItems.forEach(item => { item.open = true; });
  showToast("Все факты раскрыты");
});
document.getElementById("factsCloseBtn")?.addEventListener("click", () => {
  factItems.forEach(item => { item.open = false; });
  showToast("Факты свёрнуты");
});
const skillItems = [...document.querySelectorAll(".skill-more")];
const skillsExpandBtn = document.getElementById("skillsExpandBtn");
skillsExpandBtn?.addEventListener("click", () => {
  const shouldOpen = skillItems.some(item => !item.open);
  skillItems.forEach(item => { item.open = shouldOpen; });
  skillsExpandBtn.textContent = shouldOpen ? "Свернуть всё −" : "Раскрыть всё ＋";
});

// Поиск по списку друзей и локальное избранное.
const brothersGrid = document.getElementById("brothersGrid");
const brotherSearch = document.getElementById("brotherSearch");
const brothersCount = document.getElementById("brothersCount");
const brotherCards = brothersGrid ? [...brothersGrid.querySelectorAll(".brother-card")] : [];
const favoritesKey = "vcm-favorite-brothers";
let favoriteBrothers = [];
try {
  const savedFavorites = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
  if (Array.isArray(savedFavorites)) favoriteBrothers = savedFavorites;
} catch { favoriteBrothers = []; }

brotherCards.forEach(card => {
  const name = card.querySelector("b")?.textContent.trim() || "Друг";
  const favoriteBtn = document.createElement("button");
  favoriteBtn.type = "button";
  favoriteBtn.className = "favorite-btn";
  favoriteBtn.textContent = favoriteBrothers.includes(name) ? "★" : "☆";
  favoriteBtn.classList.toggle("is-favorite", favoriteBrothers.includes(name));
  favoriteBtn.setAttribute("aria-label", favoriteBrothers.includes(name) ? `Убрать ${name} из избранного` : `Добавить ${name} в избранное`);
  favoriteBtn.setAttribute("aria-pressed", String(favoriteBrothers.includes(name)));
  favoriteBtn.addEventListener("click", () => {
    const isFavorite = favoriteBrothers.includes(name);
    favoriteBrothers = isFavorite
      ? favoriteBrothers.filter(item => item !== name)
      : [...favoriteBrothers, name];
    localStorage.setItem(favoritesKey, JSON.stringify(favoriteBrothers));
    favoriteBtn.textContent = isFavorite ? "☆" : "★";
    favoriteBtn.classList.toggle("is-favorite", !isFavorite);
    favoriteBtn.setAttribute("aria-pressed", String(!isFavorite));
    favoriteBtn.setAttribute("aria-label", isFavorite ? `Добавить ${name} в избранное` : `Убрать ${name} из избранного`);
    showToast(isFavorite ? `${name} убран из избранного` : `${name} добавлен в избранное`);
  });
  card.appendChild(favoriteBtn);
});

function filterBrothers() {
  const query = (brotherSearch?.value || "").trim().toLocaleLowerCase("ru-RU");
  let visible = 0;
  brotherCards.forEach(card => {
    const name = card.querySelector("b")?.textContent.toLocaleLowerCase("ru-RU") || "";
    const matches = name.includes(query);
    card.classList.toggle("is-hidden", !matches);
    if (matches) visible += 1;
  });
  if (brothersCount) brothersCount.textContent = query ? `Найдено: ${visible} из ${brotherCards.length}` : `Всего: ${brotherCards.length}`;
  let emptyMessage = brothersGrid?.querySelector(".brothers-empty");
  if (!visible && query && brothersGrid) {
    if (!emptyMessage) {
      emptyMessage = document.createElement("div");
      emptyMessage.className = "brothers-empty";
      emptyMessage.textContent = "Никого не нашлось. Попробуй другое имя.";
      brothersGrid.appendChild(emptyMessage);
    }
  } else {
    emptyMessage?.remove();
  }
}
brotherSearch?.addEventListener("input", filterBrothers);
filterBrothers();

// Очистка истории локального чата.
const chatClear = document.getElementById("chatClear");
chatClear?.addEventListener("click", () => {
  if (!chatHistory.length) {
    showToast("История чата уже пустая");
    return;
  }
  if (!window.confirm("Удалить все сообщения из этого браузера?")) return;
  chatHistory = [];
  localStorage.removeItem(chatStorageKey);
  renderChatMessages();
  showToast("История чата очищена");
});

// Удобные клавиши: Esc закрывает чат, Ctrl/Cmd + K переводит к поиску друзей.
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && chatPanel?.classList.contains("is-open")) setChatOpen(false);
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("brothers")?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => brotherSearch?.focus(), 350);
  }
});
