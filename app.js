const tarotDeck = [
  {
    key: "sun",
    name: { zh: "太阳", en: "The Sun" },
    upright: { zh: "积极、清晰、生命力增强。", en: "Positivity, clarity, and vitality." },
    reversedMeaning: { zh: "热情被短暂阴影遮住，需主动调光。", en: "Your warmth is dimmed; actively bring your light back." },
    support: { zh: "把今天分成 3 个可完成的小目标，完成后立即奖励自己。", en: "Split today into 3 tiny wins and reward yourself after each one." }
  },
  {
    key: "moon",
    name: { zh: "月亮", en: "The Moon" },
    upright: { zh: "情绪敏感，直觉增强，需辨别真实与投射。", en: "Heightened emotions and intuition; separate facts from projections." },
    reversedMeaning: { zh: "迷雾正在散去，适合把担忧写下来逐条核对。", en: "The fog is clearing—write worries down and validate them one by one." },
    support: { zh: "进行 4-7-8 呼吸三轮，帮助神经系统稳定。", en: "Do three cycles of 4-7-8 breathing to regulate your nervous system." }
  },
  {
    key: "star",
    name: { zh: "星星", en: "The Star" },
    upright: { zh: "希望回升，适合恢复节奏与长期规划。", en: "Hope returns; great time to rebuild rhythm and long-term plans." },
    reversedMeaning: { zh: "信念波动，先从最小行动恢复掌控感。", en: "Faith feels shaky; reclaim control with the smallest action first." },
    support: { zh: "写下一句鼓励自己的话，并在晚上复盘是否更有力量。", en: "Write one kind sentence to yourself and revisit it tonight." }
  },
  {
    key: "tower",
    name: { zh: "高塔", en: "The Tower" },
    upright: { zh: "突发变化促使重建，短期不适但长期有益。", en: "Sudden disruption pushes healthy restructuring." },
    reversedMeaning: { zh: "变化被延迟，压抑情绪可能积压成压力。", en: "Change is resisted; suppressed feelings may accumulate pressure." },
    support: { zh: "把“我不能控制的事”与“我能做的一步”分开写。", en: "List what you cannot control vs. one actionable step you can take." }
  },
  {
    key: "death",
    name: { zh: "死神", en: "Death" },
    upright: { zh: "旧模式结束，新阶段开启。", en: "An old cycle ends and a new phase begins." },
    reversedMeaning: { zh: "抗拒改变会放大焦虑，建议温和过渡。", en: "Resisting transition intensifies anxiety; transition gently." },
    support: { zh: "完成一次“断舍离”动作：删一件负担、留一件珍视。", en: "Do one release ritual: remove one burden, keep one cherished thing." }
  },
  {
    key: "temperance",
    name: { zh: "节制", en: "Temperance" },
    upright: { zh: "平衡、整合、内外节奏协调。", en: "Balance, integration, and inner-outer alignment." },
    reversedMeaning: { zh: "失衡提醒你暂停并重新安排精力。", en: "Imbalance asks for a pause and energy recalibration." },
    support: { zh: "设置番茄钟：25 分钟专注 + 5 分钟身体拉伸。", en: "Try pomodoro: 25 min focus + 5 min physical reset." }
  }
];

const positions = { zh: ["过去", "现在", "指引"], en: ["Past", "Present", "Guidance"] };

const i18n = {
  zh: {
    drawHint: "先点击“抽牌”，再从牌堆中依次选择 3 张牌。",
    pickHint: "请选择第 {n} 张牌",
    readyReveal: "已选满 3 张，点击“揭示牌义”翻牌。",
    analysisTitle: "情绪支持建议",
    historyTitle: "最近测算记录",
    noHistory: "还没有记录，先完成一次抽牌。",
    reminderOn: "已开启每日提醒（仅 Demo 提示）。",
    shared: "已复制分享文本。",
    commentSaved: "反馈已保存。"
  },
  en: {
    drawHint: "Click Draw first, then pick 3 cards from the deck.",
    pickHint: "Pick card #{n}",
    readyReveal: "3 cards selected. Click Reveal.",
    analysisTitle: "Emotional support guidance",
    historyTitle: "Recent reading history",
    noHistory: "No entries yet. Complete your first draw.",
    reminderOn: "Daily reminder is enabled (demo only).",
    shared: "Share text copied.",
    commentSaved: "Feedback saved."
  }
};

const form = document.querySelector("#reading-form");
const drawBtn = document.querySelector("#draw-btn");
const revealBtn = document.querySelector("#reveal-btn");
const resetBtn = document.querySelector("#reset-btn");
const pickProgress = document.querySelector("#pick-progress");
const deckRoot = document.querySelector("#deck");
const cardsRoot = document.querySelector("#cards");
const template = document.querySelector("#card-template");
const support = document.querySelector("#support");
const historyRoot = document.querySelector("#history");
const drawHint = document.querySelector("#draw-hint");
const shareBtn = document.querySelector("#share-btn");
const copyBtn = document.querySelector("#copy-btn");
const saveCommentBtn = document.querySelector("#save-comment");
const commentList = document.querySelector("#comment-list");

const state = {
  reading: null,
  draftCards: [],
  selectedCards: [],
  activeIndex: 0,
  comments: JSON.parse(localStorage.getItem("tarot-comments") || "[]"),
  history: JSON.parse(localStorage.getItem("tarot-history") || "[]")
};

function pickCards(count = 6) {
  const shuffled = [...tarotDeck].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((card) => ({ ...card, isReversed: Math.random() < 0.35 }));
}

function currentLanguage() {
  return document.querySelector("#language").value;
}

function renderDeck() {
  deckRoot.innerHTML = "";
  state.draftCards.forEach((_, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "deck-card";
    btn.textContent = `CARD ${idx + 1}`;
    btn.disabled = state.selectedCards.length >= 3;
    btn.addEventListener("click", () => selectDeckCard(idx));
    deckRoot.append(btn);
  });
}

function selectDeckCard(index) {
  if (state.selectedCards.length >= 3) return;
  const picked = state.draftCards.splice(index, 1)[0];
  state.selectedCards.push(picked);
  renderDeck();
  updatePickStatus();
}

function updatePickStatus() {
  const lang = currentLanguage();
  const tag = i18n[lang];
  const count = state.selectedCards.length;
  pickProgress.textContent = `已选择 ${count} / 3`;
  if (count < 3) {
    drawHint.textContent = tag.pickHint.replace("{n}", String(count + 1));
    revealBtn.disabled = true;
    return;
  }
  drawHint.textContent = tag.readyReveal;
  revealBtn.disabled = false;
}

function renderCards(reading) {
  cardsRoot.innerHTML = "";
  reading.cards.forEach((card, index) => {
    const node = template.content.firstElementChild.cloneNode(true);
    const lang = reading.language;
    node.dataset.index = String(index);
    node.querySelector(".card-title").textContent = `${card.name[lang]} ${card.isReversed ? "(逆位)" : "(正位)"}`;
    node.querySelector(".card-position").textContent = positions[lang][index];
    node.querySelector(".card-meaning").textContent = card.isReversed ? card.reversedMeaning[lang] : card.upright[lang];
    node.addEventListener("click", () => setActiveCard(index));
    cardsRoot.append(node);
  });
  setActiveCard(0);
}

function revealCards() {
  cardsRoot.querySelectorAll(".tarot-card").forEach((node, idx) => {
    setTimeout(() => node.classList.add("revealed"), 130 * idx);
  });
}

function setActiveCard(index) {
  state.activeIndex = index;
  cardsRoot.querySelectorAll(".tarot-card").forEach((node, i) => {
    node.classList.toggle("active", i === index);
  });
}

function attachSwipeInteraction() {
  let startX = 0;
  cardsRoot.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].clientX;
  });
  cardsRoot.addEventListener("touchend", (e) => {
    const endX = e.changedTouches[0].clientX;
    const delta = endX - startX;
    if (Math.abs(delta) < 30) return;
    const len = state.reading?.cards.length || 0;
    if (!len) return;
    const next = delta < 0 ? Math.min(state.activeIndex + 1, len - 1) : Math.max(state.activeIndex - 1, 0);
    setActiveCard(next);
  });
}

function renderSupport(reading) {
  const lang = reading.language;
  const tag = i18n[lang];
  const suggestions = reading.cards.map((card) => `• ${card.support[lang]}`).join("<br>");
  support.innerHTML = `
    <h3>${tag.analysisTitle}</h3>
    <p><strong>心情标签:</strong> ${reading.mood}</p>
    <p><strong>问题:</strong> ${reading.question}</p>
    <p>${suggestions}</p>
  `;
}

function renderHistory(language = "zh") {
  const tag = i18n[language];
  historyRoot.innerHTML = `<h3>${tag.historyTitle}</h3>`;
  if (state.history.length === 0) {
    historyRoot.innerHTML += `<p>${tag.noHistory}</p>`;
    return;
  }
  state.history.slice().reverse().slice(0, 5).forEach((item) => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `<strong>${new Date(item.date).toLocaleString()}</strong> · ${item.mood}<br>${item.question}`;
    historyRoot.append(div);
  });
}

function renderComments() {
  commentList.innerHTML = "";
  state.comments.slice(-5).reverse().forEach((comment) => {
    const li = document.createElement("li");
    li.textContent = `${new Date(comment.date).toLocaleString()} - ${comment.content}`;
    commentList.append(li);
  });
}

function resetDrawState() {
  state.draftCards = [];
  state.selectedCards = [];
  deckRoot.innerHTML = "";
  cardsRoot.innerHTML = "";
  support.innerHTML = "";
  revealBtn.disabled = true;
  shareBtn.disabled = true;
  copyBtn.disabled = true;
  pickProgress.textContent = "已选择 0 / 3";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  drawBtn.disabled = false;
  resetDrawState();

  const language = currentLanguage();
  drawHint.textContent = i18n[language].drawHint;
  if (document.querySelector("#daily-notify").checked) {
    alert(i18n[language].reminderOn);
  }
});

drawBtn.addEventListener("click", () => {
  state.draftCards = pickCards(6);
  state.selectedCards = [];
  renderDeck();
  updatePickStatus();
  resetBtn.disabled = false;
});

revealBtn.addEventListener("click", () => {
  if (state.selectedCards.length !== 3) return;
  const language = currentLanguage();
  const reading = {
    language,
    date: document.querySelector("#reading-date").value,
    question: document.querySelector("#question").value,
    mood: document.querySelector("#mood-tag").value,
    cards: [...state.selectedCards]
  };

  state.reading = reading;
  state.history.push(reading);
  localStorage.setItem("tarot-history", JSON.stringify(state.history));

  renderCards(reading);
  revealCards();
  renderSupport(reading);
  renderHistory(language);
  shareBtn.disabled = false;
  copyBtn.disabled = false;
});

resetBtn.addEventListener("click", resetDrawState);

async function shareReading() {
  if (!state.reading) return;
  const text = `${state.reading.question}\n${state.reading.cards.map((c) => `${c.name[state.reading.language]} ${c.isReversed ? "逆位" : "正位"}`).join(" / ")}`;
  if (navigator.share) {
    await navigator.share({ title: "Tarot Mood Reading", text });
    return;
  }
  await navigator.clipboard.writeText(text);
  alert(i18n[state.reading.language].shared);
}

shareBtn.addEventListener("click", () => {
  shareReading().catch(() => {
    alert("分享失败，请重试。");
  });
});

copyBtn.addEventListener("click", async () => {
  if (!state.reading) return;
  await navigator.clipboard.writeText(JSON.stringify(state.reading, null, 2));
  alert(i18n[state.reading.language].shared);
});

saveCommentBtn.addEventListener("click", () => {
  const content = document.querySelector("#comment").value.trim();
  if (!content) return;
  const language = currentLanguage();
  state.comments.push({ date: new Date().toISOString(), content });
  localStorage.setItem("tarot-comments", JSON.stringify(state.comments));
  document.querySelector("#comment").value = "";
  renderComments();
  alert(i18n[language].commentSaved);
});

(() => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.querySelector("#reading-date").value = now.toISOString().slice(0, 16);
  renderHistory("zh");
  renderComments();
  attachSwipeInteraction();
})();
