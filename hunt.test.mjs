import assert from "node:assert/strict";
import { test } from "node:test";
import {
  loadState, parseStation, resetAllTeams, resetTeam, routeForTeam, selectTeam,
  storageKey, submitAnswer, viewFor
} from "../docs/hunt.mjs";

const routes = [
  [1, 2, 3, 4, 5, 6], [2, 3, 4, 5, 1, 6], [3, 4, 5, 1, 2, 6],
  [4, 5, 1, 2, 3, 6], [5, 1, 2, 3, 4, 6]
];
const answers = ["YUSUF", "SEHATI", "MAZMUR", "TERANG", "JALAN", "BERSYUKUR"];
const landmarks = [/rak buku/i, /banner natal/i, /microwave/i, /belakang monitor/i, /area tangga/i, /kotak persembahan/i];
const scan = (pos) => parseStation(`?pos=${pos}`);
const start = parseStation("");

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key)
  };
}

for (const [index, route] of routes.entries()) {
  const team = index + 1;
  test(`Tim ${team}: enam jawaban benar membuka pos sesuai rute dan finis di Pos 6`, () => {
    const storage = memoryStorage();
    selectTeam(storage, team);
    assert.deepEqual(routeForTeam(team), route);
    assert.match(viewFor(loadState(storage), start).clue, landmarks[route[0] - 1]);

    for (const [step, pos] of route.entries()) {
      const before = viewFor(loadState(storage), scan(pos));
      assert.equal(before.status, "question");
      assert.equal(before.step, step);
      assert.ok(before.question);
      assert.equal(before.clue, undefined);
      assert.equal(submitAnswer(storage, team, scan(pos), ` ${answers[pos - 1].toLowerCase()} `), "accepted");

      const after = viewFor(loadState(storage), scan(pos));
      assert.equal(after.step, step + 1);
      if (step + 1 < route.length) {
        assert.equal(after.status, "completed");
        assert.match(after.clue, landmarks[route[step + 1] - 1]);
      } else {
        assert.deepEqual(after, { status: "finished", step: 6 });
      }
    }
  });
}

test("lima tim mengunjungi pos berbeda pada tiap putaran sebelum final", () => {
  const actual = routes.map((_, index) => routeForTeam(index + 1));
  for (let step = 0; step < 5; step++) {
    assert.equal(new Set(actual.map((route) => route[step])).size, 5);
  }
  assert.ok(actual.every((route) => route[5] === 6));
});

test("lima pos belum berarti finis dan membuka petunjuk ke Pos 6", () => {
  const storage = memoryStorage();
  selectTeam(storage, 1);
  for (let pos = 1; pos <= 5; pos++) submitAnswer(storage, 1, scan(pos), answers[pos - 1]);
  const view = viewFor(loadState(storage), start);
  assert.equal(view.status, "home");
  assert.equal(view.step, 5);
  assert.match(view.clue, /kotak persembahan/i);
});

test("Pos 6 dan pos yang belum giliran menolak jawaban benar sekalipun", () => {
  const storage = memoryStorage();
  selectTeam(storage, 4);
  for (const pos of [1, 2, 3, 5, 6]) {
    const gate = viewFor(loadState(storage), scan(pos));
    assert.equal(gate.status, "wrong-station");
    assert.equal(gate.question, undefined);
    assert.match(gate.clue, /belakang monitor/i);
    assert.equal(submitAnswer(storage, 4, scan(pos), answers[pos - 1]), "wrong-station");
  }
  assert.equal(loadState(storage).steps[3], 0);
});

test("URL kosong, pos tidak valid, dan parameter ganda tidak membuka formulir", () => {
  const storage = memoryStorage();
  selectTeam(storage, 1);
  assert.equal(submitAnswer(storage, 1, start, "YUSUF"), "home");
  for (const query of ["?pos=", "?pos=0", "?pos=7", "?pos=01", "?pos=1.0", "?pos=NaN", "?pos=1&pos=1", "?pos=1&pos=6"]) {
    assert.equal(submitAnswer(storage, 1, parseStation(query), "YUSUF"), "invalid", query);
  }
  assert.equal(loadState(storage).steps[0], 0);
});

test("parameter URL `team` dan `reset` tidak mengganti tim atau menghapus progres", () => {
  const storage = memoryStorage();
  selectTeam(storage, 2);
  submitAnswer(storage, 2, scan(2), "SEHATI");
  const shared = parseStation("?pos=3&team=5&reset=1");
  assert.equal(viewFor(loadState(storage), shared).status, "question");
  assert.equal(loadState(storage).team, 2);
  assert.equal(loadState(storage).steps[1], 1);
});

test("pemain harus memilih satu tim yang valid sebelum mengisi jawaban", () => {
  const storage = memoryStorage();
  for (const invalid of [0, 6, -1, 1.5, "1", NaN]) {
    selectTeam(storage, invalid);
    assert.deepEqual(routeForTeam(invalid), []);
  }
  assert.equal(viewFor(loadState(storage), scan(1)).status, "choose-team");
  assert.equal(submitAnswer(storage, null, scan(1), "YUSUF"), "choose-team");
});

test("jawaban kosong, sebagian, atau kode cadangan tidak membuka petunjuk", () => {
  const storage = memoryStorage();
  selectTeam(storage, 1);
  for (const value of ["", "  ", "YUSU", "BUKAN YUSUF", "POS1-PM-701", null]) {
    assert.equal(submitAnswer(storage, 1, scan(1), value), "wrong-answer");
  }
  assert.deepEqual(loadState(storage).steps, [0, 0, 0, 0, 0]);
  assert.equal(viewFor(loadState(storage), scan(1)).clue, undefined);
});

test("kirim ulang, tab lama, dan memindai ulang menghasilkan satu kenaikan progres", () => {
  const storage = memoryStorage();
  selectTeam(storage, 2);
  const sameQR = scan(2);
  assert.equal(submitAnswer(storage, 2, sameQR, "SEHATI"), "accepted");
  assert.equal(submitAnswer(storage, 2, sameQR, "SEHATI"), "completed");
  assert.equal(viewFor(loadState(storage), scan(2)).step, 1);
  assert.match(viewFor(loadState(storage), scan(2)).clue, /microwave/i);
});

test("pindah tim memisahkan progres dan menolak submit dari tampilan tim sebelumnya", () => {
  const storage = memoryStorage();
  selectTeam(storage, 1);
  submitAnswer(storage, 1, scan(1), "YUSUF");
  selectTeam(storage, 2);
  assert.equal(submitAnswer(storage, 1, scan(2), "SEHATI"), "team-changed");
  assert.deepEqual(loadState(storage).steps, [1, 0, 0, 0, 0]);
  submitAnswer(storage, 2, scan(2), "SEHATI");
  selectTeam(storage, 1);
  assert.equal(viewFor(loadState(storage), scan(2)).status, "question");
  assert.deepEqual(loadState(storage).steps, [1, 1, 0, 0, 0]);
});

test("reset satu tim menghapus progres dan petunjuk lama milik tim tersebut", () => {
  const storage = memoryStorage();
  selectTeam(storage, 1);
  submitAnswer(storage, 1, scan(1), "YUSUF");
  selectTeam(storage, 2);
  submitAnswer(storage, 2, scan(2), "SEHATI");

  resetTeam(storage, 2);
  assert.deepEqual(loadState(storage), { team: 2, steps: [1, 0, 0, 0, 0] });
  assert.match(viewFor(loadState(storage), scan(3)).clue, /banner natal/i);
});

test("reset semua tim hanya menghapus penyimpanan permainan ini", () => {
  const storage = memoryStorage();
  storage.setItem("unrelated", "keep");
  selectTeam(storage, 5);
  submitAnswer(storage, 5, scan(5), "JALAN");
  resetAllTeams(storage);
  assert.deepEqual(loadState(storage), { team: null, steps: [0, 0, 0, 0, 0] });
  assert.equal(storage.getItem("unrelated"), "keep");
});

test("progres rusak atau salah tipe tidak membuka pos", () => {
  const storage = memoryStorage();
  storage.setItem(storageKey, "{broken");
  assert.deepEqual(loadState(storage), { team: null, steps: [0, 0, 0, 0, 0] });
  storage.setItem(storageKey, JSON.stringify({ team: 1, steps: [6.5, -1, "6", 99, null] }));
  assert.deepEqual(loadState(storage), { team: 1, steps: [0, 0, 0, 0, 0] });
  assert.equal(viewFor(loadState(storage), scan(6)).status, "wrong-station");
});

test("gagal simpan tidak melaporkan jawaban tercatat atau memberi petunjuk berikutnya", () => {
  const storage = memoryStorage();
  selectTeam(storage, 1);
  const failure = new Error("Storage unavailable");
  storage.setItem = () => { throw failure; };
  assert.throws(() => submitAnswer(storage, 1, scan(1), "YUSUF"), failure);
  assert.equal(viewFor(loadState(storage), scan(1)).status, "question");
  assert.equal(loadState(storage).steps[0], 0);
});
