import {
  loadState, parseStation, resetAllTeams, resetTeam, selectTeam, storageKey,
  submitAnswer, viewFor
} from "./hunt.mjs?v=1.1.2";

const scan = parseStation(location.search);
const teamSelect = document.getElementById("team");
const challenge = document.getElementById("challenge");
const answerInput = document.getElementById("answer");
const submitButton = document.getElementById("submit");
const resetTeamButton = document.getElementById("reset-team");
const resetAllButton = document.getElementById("reset-all");
const notice = document.getElementById("notice");
const feedback = document.getElementById("feedback");
const stationTitle = document.getElementById("station");
const question = document.getElementById("question");
const anagram = document.getElementById("anagram");
const clueBox = document.getElementById("clue");
const clueTitle = document.getElementById("clue-title");
const clueText = document.getElementById("clue-text");
const progress = document.getElementById("progress");
const score = document.getElementById("score");
const meter = document.getElementById("meter");
const resetMenu = document.getElementById("reset");

const messages = {
  "choose-team": "Pilih tim di HP yang akan dipakai untuk memindai semua QR.",
  home: "Pindai QR di lokasi pada petunjuk di bawah.",
  invalid: "Tautan pos tidak valid. Pindai lagi QR pada lokasi sesuai petunjuk.",
  completed: "Pos ini sudah tercatat selesai. Ikuti petunjuk berikutnya.",
  "wrong-station": "QR ini belum giliran tim kalian. Ikuti petunjuk di bawah untuk menuju pos yang benar.",
  question: "Selesaikan tantangan untuk membuka petunjuk berikutnya.",
  finished: "Selamat, Enam pos Selesai! Temui Haritian dan tunjukkan layar ini untuk mendapatkan harta karun."
};

const noticeTones = {
  completed: "success",
  finished: "success",
  invalid: "error",
  "wrong-station": "error"
};

let displayedTeam = null;
let busy = false;

function showFeedback(text = "") {
  feedback.textContent = text;
  feedback.hidden = !text;
}

function render(result) {
  const state = loadState(localStorage);
  const view = viewFor(state, scan);
  teamSelect.value = state.team ?? "";
  teamSelect.disabled = busy;
  progress.hidden = !state.team;
  resetMenu.hidden = !state.team;
  score.textContent = `${view.step} dari ${meter.max} pos selesai`;
  meter.value = view.step;

  const showQuestion = view.status === "question";
  challenge.hidden = !showQuestion;
  stationTitle.textContent = showQuestion ? `Pos ${scan.id} · ${view.title}` : "";
  question.textContent = view.question ?? "";
  anagram.textContent = view.letters?.split("").join(" ") ?? "";
  anagram.hidden = !view.letters;
  if (!showQuestion || displayedTeam !== state.team) answerInput.value = "";
  displayedTeam = state.team;

  clueTitle.textContent = view.step === 0 ? "Petunjuk awal" : "Petunjuk berikutnya";
  clueText.textContent = view.clue ?? "";
  clueBox.hidden = !view.clue;
  const teamChanged = result === "team-changed";
  notice.dataset.tone = teamChanged ? "error" : (noticeTones[view.status] ?? "info");
  notice.textContent = teamChanged
    ? "Tim di HP ini berubah. Periksa tim yang tampil, lalu mulai lagi dari petunjuknya."
    : messages[view.status];
  showFeedback(result === "wrong-answer" ? "Jawaban belum tepat. Coba lagi atau tanya panitia." : "");
}

function showStorageError() {
  showFeedback("Progres tidak bisa dibaca atau disimpan. Buka QR di browser utama yang mengizinkan penyimpanan situs, lalu coba lagi.");
}

function refresh() {
  if (busy) return;
  try {
    render();
  } catch {
    showStorageError();
  }
}

async function updateProgress(change) {
  if (busy) return;
  busy = true;
  teamSelect.disabled = true;
  submitButton.disabled = true;
  resetTeamButton.disabled = true;
  resetAllButton.disabled = true;
  try {
    // QR scans can open separate tabs. Read and update together under the same lock.
    const result = navigator.locks
      ? await navigator.locks.request(storageKey, change)
      : change();
    render(result);
    if (result === "wrong-answer") answerInput.focus();
  } catch {
    showStorageError();
  } finally {
    teamSelect.disabled = false;
    submitButton.disabled = false;
    resetTeamButton.disabled = false;
    resetAllButton.disabled = false;
    busy = false;
  }
}

teamSelect.addEventListener("change", () => {
  const team = Number(teamSelect.value);
  if (!team) {
    refresh();
    return;
  }
  updateProgress(() => selectTeam(localStorage, team));
});

challenge.addEventListener("submit", (event) => {
  event.preventDefault();
  const team = displayedTeam;
  const answer = answerInput.value;
  updateProgress(() => submitAnswer(localStorage, team, scan, answer));
});

resetTeamButton.addEventListener("click", () => {
  const team = displayedTeam;
  if (team && confirm(`Reset progres Tim ${team} di browser ini?`)) {
    updateProgress(() => {
      resetTeam(localStorage, team);
      challenge.reset();
      resetMenu.open = false;
    });
  }
});

resetAllButton.addEventListener("click", () => {
  if (confirm("Hapus progres semua tim di browser ini?")) {
    updateProgress(() => {
      resetAllTeams(localStorage);
      resetMenu.open = false;
    });
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) refresh();
});
window.addEventListener("pageshow", refresh);
refresh();
