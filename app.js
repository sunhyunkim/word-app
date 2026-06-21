const STORAGE_KEY = "todayWords";
const DATE_KEY = "todayWordsDate";

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function loadWords() {
  const savedDate = localStorage.getItem(DATE_KEY);
  if (savedDate !== getToday()) {
    localStorage.setItem(DATE_KEY, getToday());
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    return [];
  }
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveWords(words) {
  localStorage.setItem(DATE_KEY, getToday());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
}

const tabs = document.querySelectorAll(".tab");
const screens = document.querySelectorAll(".screen");
const wordForm = document.getElementById("word-form");
const englishInput = document.getElementById("english");
const meaningInput = document.getElementById("meaning");
const wordList = document.getElementById("word-list");
const wordCount = document.getElementById("word-count");
const clearAllBtn = document.getElementById("clear-all");

const testEmpty = document.getElementById("test-empty");
const testContent = document.getElementById("test-content");
const progressText = document.getElementById("progress-text");
const cardEnglish = document.getElementById("card-english");
const showMeaningBtn = document.getElementById("show-meaning");
const cardMeaning = document.getElementById("card-meaning");
const meaningArea = document.getElementById("meaning-area");
const answerButtons = document.getElementById("answer-buttons");
const wrongBtn = document.getElementById("wrong-btn");
const correctBtn = document.getElementById("correct-btn");
const testResult = document.getElementById("test-result");
const correctCountEl = document.getElementById("correct-count");
const totalCountEl = document.getElementById("total-count");
const retryBtn = document.getElementById("retry-btn");

let words = loadWords();
let testQueue = [];
let currentIndex = 0;
let correctCount = 0;

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    screens.forEach((s) => s.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`${tab.dataset.tab}-screen`).classList.add("active");

    if (tab.dataset.tab === "test") startTest();
  });
});

wordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const english = englishInput.value.trim();
  const meaning = meaningInput.value.trim();
  if (!english || !meaning) return;

  words.push({ id: Date.now(), english, meaning });
  saveWords(words);
  renderWordList();

  englishInput.value = "";
  meaningInput.value = "";
  englishInput.focus();
});

function renderWordList() {
  wordList.innerHTML = "";
  words.forEach((w) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span><strong>${escapeHtml(w.english)}</strong> <span class="meaning">- ${escapeHtml(w.meaning)}</span></span>
      <button aria-label="삭제" data-id="${w.id}">✕</button>
    `;
    li.querySelector("button").addEventListener("click", () => {
      words = words.filter((word) => word.id !== w.id);
      saveWords(words);
      renderWordList();
    });
    wordList.appendChild(li);
  });

  wordCount.textContent = words.length;
  clearAllBtn.hidden = words.length === 0;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

clearAllBtn.addEventListener("click", () => {
  if (confirm("오늘 단어를 전부 삭제할까요?")) {
    words = [];
    saveWords(words);
    renderWordList();
  }
});

function startTest() {
  testResult.hidden = true;
  meaningArea.hidden = false;

  if (words.length === 0) {
    testEmpty.hidden = false;
    testContent.hidden = true;
    return;
  }

  testEmpty.hidden = true;
  testContent.hidden = false;

  testQueue = [...words].sort(() => Math.random() - 0.5);
  currentIndex = 0;
  correctCount = 0;
  showCard();
}

function showCard() {
  answerButtons.hidden = true;
  showMeaningBtn.hidden = false;
  cardMeaning.hidden = true;

  const word = testQueue[currentIndex];
  progressText.textContent = `${currentIndex + 1} / ${testQueue.length}`;
  cardEnglish.textContent = word.english;
  cardMeaning.textContent = word.meaning;
}

showMeaningBtn.addEventListener("click", () => {
  showMeaningBtn.hidden = true;
  cardMeaning.hidden = false;
  answerButtons.hidden = false;
});

wrongBtn.addEventListener("click", () => nextCard(false));
correctBtn.addEventListener("click", () => nextCard(true));

function nextCard(isCorrect) {
  if (isCorrect) correctCount++;
  currentIndex++;

  if (currentIndex >= testQueue.length) {
    showResult();
  } else {
    showCard();
  }
}

function showResult() {
  meaningArea.hidden = true;
  answerButtons.hidden = true;
  testResult.hidden = false;
  correctCountEl.textContent = correctCount;
  totalCountEl.textContent = testQueue.length;
}

retryBtn.addEventListener("click", startTest);

renderWordList();
