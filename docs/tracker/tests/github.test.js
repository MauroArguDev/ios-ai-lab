const test = require("node:test");
const assert = require("node:assert/strict");
const GitHubCheck = require("../github.js");

const REGISTRO = `# Registro

| Fecha | Prueba | Nota | Temas débiles |
| --- | --- | --- | --- |
| 2026-11-19 | Simulacro base de Swift senior | 3.4/10 | COW |
| 2026-12-06 | Quiz 2 | 7,5/10 | inout |
| 2026-12-12 | Prueba de paso de la Fase 1 | Aprobada | |
`;

const repo = { owner: "me", name: "lab", branch: "main", registro: "registro.md" };
const commit = (sha, message, date) => ({ sha, commit: { message, author: { date } } });

function fakeFetch(routes) {
  const calls = [];
  const impl = async url => {
    calls.push(url);
    const route = Object.keys(routes).find(key => url.includes(key));
    if (!route) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => routes[route] };
  };
  return { impl, calls };
}

test("registro rows are parsed with their scores", () => {
  const rows = GitHubCheck.parseRegistro(REGISTRO);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[1], { date: "2026-12-06", test: "Quiz 2", scoreText: "7,5/10", score: 7.5 });
  assert.equal(rows[2].score, null);
});

test("a test passes only with the same date, test and score", () => {
  const rows = GitHubCheck.parseRegistro(REGISTRO);
  assert.equal(GitHubCheck.checkTest(rows, { date: "2026-12-06", label: "Quiz 2", score: 7.5 }).ok, true);
  assert.equal(GitHubCheck.checkTest(rows, { date: "2026-12-06", label: "Quiz 2", score: 8 }).reason, "score");
  assert.equal(GitHubCheck.checkTest(rows, { date: "2026-12-07", label: "Quiz 2", score: 7.5 }).reason, "missing");
  assert.equal(GitHubCheck.checkTest(rows, { date: "2026-12-12", label: "prueba de paso de la fase 1", score: null }).ok, true);
});

test("only study commits from that local day count", () => {
  const { since, until } = GitHubCheck.dayRange("2026-12-06");
  const inside = new Date(Date.parse(since) + 3600000).toISOString();
  const commits = [
    commit("a", "week-02: TransactionLog with COW", inside),
    commit("b", "bank: answer question 4", inside),
    commit("c", "chore: tracker tweak", inside),
    commit("d", "week-02: late", until)
  ];
  assert.deepEqual(GitHubCheck.studyCommits(commits, "2026-12-06").map(c => c.sha), ["a", "b"]);
});

test("study commits are collected from main and open pull requests of the same repo", async () => {
  const day = new Date(Date.parse(GitHubCheck.dayRange("2026-12-06").since) + 7200000).toISOString();
  const { impl, calls } = fakeFetch({
    "sha=main": [commit("a", "week-02: tests", day)],
    "pulls?": [{ head: { ref: "week-02", repo: { full_name: "me/lab" } } }, { head: { ref: "x", repo: { full_name: "other/lab" } } }],
    "sha=week-02": [commit("a", "week-02: tests", day), commit("b", "week-02: notes", day)]
  });
  const found = await GitHubCheck.fetchStudyCommits(repo, "2026-12-06", impl);
  assert.deepEqual(found.map(c => c.sha), ["a", "b"]);
  assert.equal(calls.some(url => url.includes("sha=x")), false);
});

test("network errors become readable messages", async () => {
  const offline = async () => { throw new TypeError("Failed to fetch"); };
  await assert.rejects(GitHubCheck.fetchRegistro(repo, offline), e => e.kind === "offline");
  const limited = async () => ({ ok: false, status: 403 });
  await assert.rejects(GitHubCheck.fetchRegistro(repo, limited), e => /60 por hora/.test(GitHubCheck.errorMessage(e)));
});

test("registro is decoded from the contents API as UTF-8", async () => {
  const content = Buffer.from(REGISTRO, "utf8").toString("base64");
  const { impl } = fakeFetch({ "contents/registro.md": { content } });
  const rows = await GitHubCheck.fetchRegistro(repo, impl);
  assert.equal(rows[0].test, "Simulacro base de Swift senior");
});
