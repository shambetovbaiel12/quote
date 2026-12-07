const API_URL = "https://dummyjson.com/quotes?limit=0";

const quoteText = document.getElementById("quoteText");
const quoteCategory = document.getElementById("quoteCategory");
const authorName = document.getElementById("authorName");
const authorAvatar = document.getElementById("authorAvatar");
const quoteCard = document.getElementById("quoteCard");
const randomButton = document.getElementById("randomButton");
const authorButton = document.getElementById("authorButton");
const saveButton = document.getElementById("saveButton");
const apiStatus = document.getElementById("apiStatus");
const toast = document.getElementById("toast");
const drawer = document.getElementById("drawer");
const overlay = document.getElementById("overlay");
const savedList = document.getElementById("savedList");
const savedCount = document.getElementById("savedCount");

let quotes = [];
let currentQuote = null;
let toastTimer;
let savedQuotes = loadSaved();

const fallbackQuotes = [
  {id:"f1",quote:"The best way out is always through.",author:"Robert Frost"},
  {id:"f2",quote:"It always seems impossible until it's done.",author:"Nelson Mandela"},
  {id:"f3",quote:"Happiness depends upon ourselves.",author:"Aristotle"},
  {id:"f4",quote:"What we think, we become.",author:"Buddha"},
  {id:"f5",quote:"Do what you can, with what you have, where you are.",author:"Theodore Roosevelt"},
  {id:"f6",quote:"Not all those who wander are lost.",author:"J. R. R. Tolkien"},
  {id:"f7",quote:"The secret of getting ahead is getting started.",author:"Mark Twain"},
  {id:"f8",quote:"Everything you can imagine is real.",author:"Pablo Picasso"}
];

function loadSaved() {
  try { return JSON.parse(localStorage.getItem("quoteSpaceSaved") || "[]"); }
  catch { return []; }
}
function persistSaved() {
  localStorage.setItem("quoteSpaceSaved", JSON.stringify(savedQuotes));
}
function getCategory(quote) {
  const text = quote.toLowerCase();

  const rules = [
    { name: "Мотивация", words: ["impossible", "start", "started", "begin", "try", "can do", "ahead", "achieve", "success", "努力"] },
    { name: "Счастье", words: ["happiness", "happy", "joy", "smile", "laugh", "pleasure", "cheerful"] },
    { name: "Любовь", words: ["love", "heart", "beloved", "romance", "kindness", "care"] },
    { name: "Мудрость", words: ["think", "thought", "knowledge", "wisdom", "learn", "understand", "mind"] },
    { name: "Жизнь", words: ["life", "live", "world", "exist", "wander", "lost", "way out"] },
    { name: "Успех", words: ["success", "work", "goal", "dream", "future", "greatness", "努力"] },
    { name: "Смелость", words: ["fear", "brave", "courage", "dare", "strong", "strength"] },
    { name: "Творчество", words: ["imagine", "create", "art", "artist", "creative", "inspire"] },
    { name: "Время", words: ["time", "today", "tomorrow", "moment", "past", "present", "future"] },
    { name: "Дружба", words: ["friend", "together", "people", "human", "others", "help"] }
  ];

  for (const rule of rules) {
    if (rule.words.some(word => text.includes(word))) return rule.name;
  }
  return "Размышления";
}
function normalizeQuote(item) {
  return { id: String(item.id), quote: item.quote, author: item.author, category: getCategory(item.quote) };
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1900);
}
function renderQuote(item) {
  currentQuote = item;
  quoteText.textContent = item.quote;
  quoteCategory.textContent = item.category || getCategory(item.quote);
  item.category = item.category || getCategory(item.quote);
  authorName.textContent = item.author;
  authorAvatar.textContent = (item.author.trim()[0] || "?").toUpperCase();
  const isSaved = savedQuotes.some(q => q.id === item.id && q.quote === item.quote && q.author === item.author);
  saveButton.classList.toggle("saved", isSaved);
  saveButton.setAttribute("aria-label", isSaved ? "Удалить из сохранённых" : "Сохранить цитату");
}
function randomItem(list, excludedId) {
  if (!list.length) return null;
  let candidates = list.filter(q => String(q.id) !== String(excludedId));
  if (!candidates.length) candidates = list;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
function setLoading(loading) {
  randomButton.disabled = loading;
  randomButton.style.opacity = loading ? ".55" : "1";
}
function getRandomQuote() {
  const item = randomItem(quotes, currentQuote?.id);
  if (item) renderQuote(item);
}
function getAnotherByAuthor() {
  if (!currentQuote) return;
  const sameAuthor = quotes.filter(q => q.author.toLowerCase() === currentQuote.author.toLowerCase());
  const next = randomItem(sameAuthor, currentQuote.id);
  if (next) {
    renderQuote(next);
    showToast("Ещё одна цитата: " + currentQuote.author);
  } else {
    showToast("Других цитат этого автора в API нет");
  }
}
async function initialize() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("API request failed");
    const data = await response.json();
    if (!Array.isArray(data.quotes) || !data.quotes.length) throw new Error("No quotes returned");
    quotes = data.quotes.map(normalizeQuote);
    apiStatus.innerHTML = '<span class="status-dot"></span> LIVE QUOTES API';
    renderQuote(randomItem(quotes));
  } catch (error) {
    quotes = fallbackQuotes.map(item => ({...item, category: getCategory(item.quote)}));
    apiStatus.innerHTML = '<span class="status-dot"></span> OFFLINE · LOCAL QUOTES';
    apiStatus.classList.add("offline");
    renderQuote(randomItem(quotes));
  }
}
async function copyQuote(item) {
  if (!item) return;
  const text = `“${item.quote}” — ${item.author}`;
  try {
    await navigator.clipboard.writeText(text);
    showToast("Цитата скопирована!");
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); showToast("Цитата скопирована!"); }
    catch { showToast("Не удалось скопировать"); }
    area.remove();
  }
}
function toggleSave() {
  if (!currentQuote) return;
  const index = savedQuotes.findIndex(q => q.id === currentQuote.id && q.quote === currentQuote.quote && q.author === currentQuote.author);
  if (index >= 0) {
    savedQuotes.splice(index, 1);
    showToast("Удалено из сохранённых");
  } else {
    savedQuotes.unshift({...currentQuote});
    showToast("Цитата сохранена ♥");
  }
  persistSaved();
  renderQuote(currentQuote);
  renderSaved();
}
function renderSaved() {
  savedList.innerHTML = "";
  if (!savedQuotes.length) {
    savedList.innerHTML = '<div class="empty-state">Пока здесь тихо…<br>Сохрани цитату, которая тебе понравилась.</div>';
  } else {
    savedQuotes.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "saved-item";
      const category = document.createElement("span");
      category.className = "saved-category";
      category.textContent = item.category || getCategory(item.quote);
      item.category = item.category || getCategory(item.quote);
      const quote = document.createElement("p");
      quote.className = "saved-quote";
      quote.textContent = "“" + item.quote + "”";
      quote.title = "Нажми, чтобы скопировать";
      quote.addEventListener("click", () => copyQuote(item));
      const meta = document.createElement("div");
      meta.className = "saved-meta";
      const author = document.createElement("span");
      author.textContent = item.author;
      const remove = document.createElement("button");
      remove.className = "remove-saved";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "Удалить цитату");
      remove.addEventListener("click", () => {
        savedQuotes.splice(index, 1);
        persistSaved();
        renderSaved();
        if (currentQuote) renderQuote(currentQuote);
      });
      meta.append(author, remove);
      card.append(category, quote, meta);
      savedList.append(card);
    });
  }
  savedCount.textContent = `${savedQuotes.length} SAVED ${savedQuotes.length === 1 ? "QUOTE" : "QUOTES"}`;
}
function openDrawer() {
  drawer.classList.add("open");
  overlay.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}
function closeDrawer() {
  drawer.classList.remove("open");
  overlay.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}

randomButton.addEventListener("click", event => { event.stopPropagation(); getRandomQuote(); });
authorButton.addEventListener("click", event => { event.stopPropagation(); getAnotherByAuthor(); });
quoteCard.addEventListener("click", event => {
  if (event.target.closest("button")) return;
  copyQuote(currentQuote);
});
saveButton.addEventListener("click", event => { event.stopPropagation(); toggleSave(); });
document.getElementById("menuToggle").addEventListener("click", openDrawer);
document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
overlay.addEventListener("click", closeDrawer);
document.getElementById("clearSaved").addEventListener("click", () => {
  if (!savedQuotes.length) return;
  if (confirm("Удалить все сохранённые цитаты?")) {
    savedQuotes = [];
    persistSaved();
    renderSaved();
    if (currentQuote) renderQuote(currentQuote);
  }
});
document.addEventListener("keydown", event => { if (event.key === "Escape") closeDrawer(); });

renderSaved();
initialize();
