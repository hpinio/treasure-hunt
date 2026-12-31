const stations = [
  {
    title: "Pintu Masuk",
    clue: "Cari QR di rak buku atau rak amplop persembahan di pintu masuk.",
    question: "Aku dikenal sebagai pemimpi yang tetap setia meski dijual saudara-saudaranya dan dipenjara di Mesir. Siapakah aku? (Bonus: sebutkan satu sifat baiknya.)",
    answer: "YUSUF"
  },
  {
    title: "Sudut Sekolah Minggu",
    clue: "Cari QR di banner Natal di Sudut Sekolah Minggu.",
    question: "Ambil satu foto kelompok dengan pose kompak di depan banner Natal. Kirim foto ke grup panitia, lalu minta kata kunci kekompakan tim kepada panitia.",
    answer: "SEHATI"
  },
  {
    title: "Area Konsumsi",
    clue: "Cari QR di dekat microwave di Area Konsumsi.",
    question: "Kitab kumpulan nyanyian, doa, dan pujian di Perjanjian Lama disebut kitab apa?",
    answer: "MAZMUR"
  },
  {
    title: "Sudut Multimedia",
    clue: "Cari QR di belakang monitor komputer di Sudut Multimedia.",
    question: "Susun semua huruf acak ini menjadi satu kata yang berkaitan dengan Alkitab. Ketik kata yang sudah tersusun.",
    anagrams: [
      { letters: "AUSPLU", answer: "PAULUS" },
      { letters: "ETGRNA", answer: "TERANG" },
      { letters: "AKUBY", answer: "YAKUB" },
      { letters: "IRKYOE", answer: "YERIKO" },
      { letters: "SUUYN", answer: "YUNUS" }
    ]
  },
  {
    title: "Tangga Pintu Masuk",
    clue: "Cari QR di pintu masuk area tangga.",
    question: 'Yesaya 40:3: "Persiapkanlah di padang gurun ___ untuk TUHAN, luruskanlah di padang belantara ___ raya bagi Allah kita!" Ketik satu kata yang mengisi kedua bagian kosong. (Bonus: sebutkan satu sikap hati yang ingin tim luruskan menjelang tahun baru.)',
    answer: "JALAN"
  },
  {
    title: "Ruang Utama",
    clue: "Cari QR di kotak persembahan di Ruang Utama.",
    question: "Tulis satu kalimat ucapan syukur tim atas penyertaan tahun ini. Tunjukkan ke panitia dan minta kata kunci penutup.",
    answer: "BERSYUKUR"
  }
];

export const teamCount = stations.length - 1;
export const stationCount = stations.length;
export const storageKey = "hpinio.treasure-hunt.v1";

function challengeForTeam(station, team) {
  return station.anagrams?.[team - 1] ?? station;
}

function validNumber(value, max) {
  return Number.isInteger(value) && value >= 1 && value <= max;
}

export function parseStation(search) {
  const values = new URLSearchParams(search).getAll("pos");
  if (values.length === 0) return { kind: "home" };
  if (values.length === 1 && /^[1-6]$/.test(values[0])) {
    return { kind: "station", id: Number(values[0]) };
  }
  return { kind: "invalid" };
}

export function routeForTeam(team) {
  if (!validNumber(team, teamCount)) return [];
  const rotation = Array.from({ length: teamCount }, (_, step) =>
    ((team - 1 + step) % teamCount) + 1);
  return [...rotation, stationCount];
}

function initialState() {
  return { team: null, steps: Array(teamCount).fill(0) };
}

export function loadState(storage) {
  const raw = storage.getItem(storageKey);
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch (error) {
    if (error instanceof SyntaxError) return initialState();
    throw error;
  }
  const steps = Array.isArray(saved?.steps) ? saved.steps : [];
  return {
    team: validNumber(saved?.team, teamCount) ? saved.team : null,
    steps: Array.from({ length: teamCount }, (_, index) => {
      const step = steps[index];
      return validNumber(step, stationCount) ? step : 0;
    })
  };
}

function saveState(storage, state) {
  storage.setItem(storageKey, JSON.stringify(state));
}

export function selectTeam(storage, team) {
  if (!validNumber(team, teamCount)) return;
  const state = loadState(storage);
  saveState(storage, { ...state, team });
}

export function resetTeam(storage, team) {
  if (!validNumber(team, teamCount)) return;
  const state = loadState(storage);
  state.steps[team - 1] = 0;
  saveState(storage, state);
}

export function resetAllTeams(storage) {
  storage.removeItem(storageKey);
}

export function viewFor(state, scan) {
  if (!state.team) return { status: "choose-team", step: 0 };

  const route = routeForTeam(state.team);
  const step = state.steps[state.team - 1];
  if (step === stationCount) return { status: "finished", step };

  const next = route[step];
  const station = stations[next - 1];
  const context = { step, clue: station.clue };
  if (scan.kind === "invalid") return { ...context, status: "invalid" };
  if (scan.kind === "home") return { ...context, status: "home" };
  const scannedStep = route.indexOf(scan.id);
  if (scannedStep >= 0 && scannedStep < step) return { ...context, status: "completed" };
  if (scan.id !== next) return { ...context, status: "wrong-station" };
  const { letters } = challengeForTeam(station, state.team);
  return { step, status: "question", title: station.title, question: station.question, letters };
}

export function submitAnswer(storage, team, scan, answer) {
  const state = loadState(storage);
  if (team !== state.team) return "team-changed";

  const view = viewFor(state, scan);
  if (view.status !== "question") return view.status;
  const challenge = challengeForTeam(stations[scan.id - 1], team);
  if (typeof answer !== "string" || answer.trim().toUpperCase() !== challenge.answer) {
    return "wrong-answer";
  }

  state.steps[team - 1] += 1;
  saveState(storage, state);
  return "accepted";
}
