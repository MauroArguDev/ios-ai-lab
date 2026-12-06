const GitHubCheck = (() => {
  "use strict";

  const API = "https://api.github.com";
  const STUDY_COMMIT = /^(week-\d+|bank|log)\b/i;

  class CheckError extends Error {
    constructor(kind, status) {
      super(kind);
      this.kind = kind;
      this.status = status;
    }
  }

  const normalize = value => String(value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const pad = n => String(n).padStart(2, "0");
  const localISO = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

  function parseScore(text) {
    const match = String(text ?? "").replace(",", ".").match(/\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : null;
  }

  function parseRegistro(markdown) {
    return String(markdown ?? "").split("\n")
      .map(line => line.trim())
      .filter(line => line.startsWith("|"))
      .map(line => line.replace(/^\||\|$/g, "").split("|").map(cell => cell.trim()))
      .filter(cells => /^\d{4}-\d{2}-\d{2}$/.test(cells[0]))
      .map(([date, test, score]) => ({ date, test, scoreText: score ?? "", score: parseScore(score) }));
  }

  function checkTest(rows, { date, label, score }) {
    const sameTest = rows.filter(r => r.date === date && normalize(r.test).includes(normalize(label)));
    if (!sameTest.length) return { ok: false, reason: "missing" };
    if (score == null) return { ok: true, row: sameTest[0] };
    const row = sameTest.find(r => r.score != null && Math.abs(r.score - score) < 0.05);
    return row ? { ok: true, row } : { ok: false, reason: "score", row: sameTest[0] };
  }

  function dayRange(date) {
    const [y, m, d] = date.split("-").map(Number);
    return { since: new Date(y, m - 1, d).toISOString(), until: new Date(y, m - 1, d + 1).toISOString() };
  }

  function studyCommits(commits, date) {
    return commits.filter(c => STUDY_COMMIT.test(c.commit.message) && localISO(new Date(c.commit.author.date)) === date);
  }

  function decodeBase64(content) {
    const bytes = Uint8Array.from(atob(content.replace(/\s/g, "")), c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  async function getJSON(url, fetchImpl) {
    let response;
    try {
      response = await fetchImpl(url, { cache: "no-store" });
    } catch {
      throw new CheckError("offline");
    }
    if (response.status === 403 || response.status === 429) throw new CheckError("rate-limit", response.status);
    if (!response.ok) throw new CheckError("http", response.status);
    return response.json();
  }

  async function fetchRegistro(repo, fetchImpl = fetch) {
    const data = await getJSON(`${API}/repos/${repo.owner}/${repo.name}/contents/${repo.registro}?ref=${repo.branch}`, fetchImpl);
    return parseRegistro(decodeBase64(data.content));
  }

  async function fetchStudyCommits(repo, date, fetchImpl = fetch) {
    const base = `${API}/repos/${repo.owner}/${repo.name}`;
    const { since, until } = dayRange(date);
    const commitsOn = ref => getJSON(`${base}/commits?sha=${encodeURIComponent(ref)}&author=${repo.owner}&since=${since}&until=${until}&per_page=100`, fetchImpl);

    const found = new Map(studyCommits(await commitsOn(repo.branch), date).map(c => [c.sha, c]));
    const pulls = await getJSON(`${base}/pulls?state=open&per_page=30`, fetchImpl);
    for (const pull of pulls.filter(p => p.head.repo?.full_name === `${repo.owner}/${repo.name}`)) {
      for (const commit of studyCommits(await commitsOn(pull.head.ref), date)) found.set(commit.sha, commit);
    }
    return [...found.values()];
  }

  function errorMessage(error) {
    if (!(error instanceof CheckError)) return "No pude verificar con GitHub. No se guardó nada.";
    if (error.kind === "offline") return "No hay conexión con GitHub. Sin verificar no se puede registrar avance.";
    if (error.kind === "rate-limit") return "GitHub limitó las consultas (60 por hora). Espera unos minutos y vuelve a intentarlo.";
    if (error.status === 404) return "No encontré el repo o registro.md en GitHub.";
    return `GitHub respondió con un error (${error.status}). No se guardó nada.`;
  }

  return { STUDY_COMMIT, CheckError, parseScore, parseRegistro, checkTest, dayRange, studyCommits, fetchRegistro, fetchStudyCommits, errorMessage };
})();

if (typeof module !== "undefined") module.exports = GitHubCheck;
