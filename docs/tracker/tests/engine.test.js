const test = require("node:test");
const assert = require("node:assert/strict");
const PLAN = require("../plan-data.js");
const Engine = require("../engine.js");

const stateWith = changes => ({ ...Engine.emptyState(), ...changes });
const slotOn = (schedule, date) => schedule.slots.find(s => s.date === date);
const schedule = (state, today = "2026-12-07") => Engine.computeSchedule(PLAN, state, today);

test("dates stay on the local calendar day", () => {
  assert.equal(Engine.weekday("2026-12-05"), 6);
  assert.equal(Engine.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(Engine.diffDays("2027-03-01", "2027-02-28"), 1);
  assert.equal(Engine.startOfWeek("2026-12-06"), "2026-11-30");
  assert.equal(Engine.todayISO(new Date(2026, 11, 5, 23, 30)), "2026-12-05");
});

test("every base session has a unique id and week sessions start on Monday", () => {
  const sessions = Engine.expandPlan(PLAN);
  assert.equal(new Set(sessions.map(s => s.id)).size, sessions.length);
  for (const week of PLAN.weeks) assert.equal(Engine.weekday(week.start), 1, `week ${week.week}`);
});

test("with no changes, each session lands on its base date and rest days stay empty", () => {
  const s = schedule(Engine.emptyState());
  assert.equal(slotOn(s, "2026-12-07").session.id, "s-2026-12-07");
  assert.equal(slotOn(s, "2026-12-25").status, "blocked");
  assert.equal(slotOn(s, "2026-12-26").session.id, "s-2026-12-26");
  assert.equal(slotOn(s, "2027-12-05").session.id, "s-2027-12-05");
  assert.equal(s.metrics.delayDays, 0);
});

test("a missed day pushes the rest of the plan one day", () => {
  const s = schedule(stateWith({ log: { "2026-12-07": { status: "missed" } } }), "2026-12-08");
  assert.equal(slotOn(s, "2026-12-07").session, null);
  assert.equal(slotOn(s, "2026-12-08").session.id, "s-2026-12-07");
  assert.equal(s.metrics.delayDays, 1);
});

test("a missed day with skip keeps the plan on its dates", () => {
  const state = stateWith({
    log: { "2026-12-07": { status: "missed" } },
    events: [{ type: "skip", sessionId: "s-2026-12-07" }]
  });
  const s = schedule(state, "2026-12-08");
  assert.equal(slotOn(s, "2026-12-08").session.id, "s-2026-12-08");
  assert.equal(s.skipped[0].id, "s-2026-12-07");
  assert.equal(s.metrics.delayDays, 0);
});

test("a repeat goes right after its source and the plan moves one day", () => {
  const source = Engine.expandPlan(PLAN).find(x => x.id === "s-2026-12-07");
  const state = stateWith({
    log: { "2026-12-07": { status: "done", sessionId: "s-2026-12-07" } },
    events: [{ type: "repeat", afterId: "s-2026-12-07", session: Engine.makeRepeat(source, "r-1") }]
  });
  const s = schedule(state, "2026-12-08");
  assert.equal(slotOn(s, "2026-12-08").session.id, "r-1");
  assert.equal(slotOn(s, "2026-12-09").session.id, "s-2026-12-08");
  assert.equal(s.metrics.delayDays, 1);
});

test("a topic repeat placed before the next session lands on the next free day", () => {
  const topic = PLAN.topics.find(t => t.id === "p1-arc");
  const missedToday = stateWith({ log: { "2026-12-07": { status: "missed" } } });
  const placement = Engine.nextDayPlacement(schedule(missedToday, "2026-12-07"), "2026-12-07");
  assert.deepEqual(placement, { beforeId: "s-2026-12-07" });

  const state = { ...missedToday, events: [{ type: "repeat", ...placement, session: Engine.makeTopicRepeat(topic, 1, "r-2") }] };
  const s = schedule(state, "2026-12-07");
  assert.equal(slotOn(s, "2026-12-08").session.id, "r-2");
  assert.equal(slotOn(s, "2026-12-09").session.id, "s-2026-12-07");
});

test("days already done keep their session when an earlier day is marked missed", () => {
  const state = stateWith({
    log: {
      "2026-12-08": { status: "missed" },
      "2026-12-09": { status: "done", sessionId: "s-2026-12-09" }
    }
  });
  const s = schedule(state, "2026-12-10");
  assert.equal(slotOn(s, "2026-12-09").session.id, "s-2026-12-09");
  assert.equal(slotOn(s, "2026-12-10").session.id, "s-2026-12-08");
});

test("a minimum day counts for the streak but does not consume a session", () => {
  const state = stateWith({
    log: {
      "2026-12-07": { status: "done", sessionId: "s-2026-12-07" },
      "2026-12-08": { status: "minimum" }
    }
  });
  const s = schedule(state, "2026-12-09");
  assert.equal(slotOn(s, "2026-12-09").session.id, "s-2026-12-08");
  assert.equal(s.metrics.streak, 2);
  assert.equal(s.metrics.weekHours, 2.5);
});

test("a blocked range consumes no sessions and moves phase projections", () => {
  const state = stateWith({ events: [{ type: "block", from: "2026-12-07", to: "2026-12-13", reason: "Enfermedad" }] });
  const s = schedule(state, "2026-12-14");
  assert.equal(slotOn(s, "2026-12-14").session.id, "s-2026-12-07");
  assert.equal(s.metrics.phases[0].slipDays, 7);
});

test("past days without a log are flagged, not assumed missed", () => {
  const s = schedule(Engine.emptyState(), "2026-12-10");
  assert.deepEqual(s.metrics.unlogged, ["2026-12-07", "2026-12-08", "2026-12-09"]);
  assert.equal(s.metrics.delayDays, 0);
});

test("test outcomes use each type's pass mark", () => {
  const quiz = { type: "quiz" };
  const simulacro = { type: "simulacro" };
  const systemDesign = { type: "simulacro", passMark: 7 };
  assert.equal(Engine.testOutcome(PLAN, quiz, { score: 7 }).passed, true);
  assert.equal(Engine.testOutcome(PLAN, quiz, { score: 6 }).passed, false);
  assert.deepEqual(Engine.testOutcome(PLAN, simulacro, { rubric: [8, 8, 7, 7, 8] }), { score: 7.6, passed: false });
  assert.equal(Engine.testOutcome(PLAN, systemDesign, { rubric: [8, 8, 7, 7, 8] }).passed, true);
  assert.equal(Engine.testOutcome(PLAN, { type: "gate", phase: 2 }, { checks: { 0: true, 1: true } }).passed, false);
});

test("an extra session after a done day catches up a missed day", () => {
  const state = stateWith({
    log: {
      "2026-12-07": { status: "missed" },
      "2026-12-08": { status: "done", sessionId: "s-2026-12-07", extra: { sessionId: "s-2026-12-08" } }
    }
  });
  const s = schedule(state, "2026-12-09");
  assert.equal(slotOn(s, "2026-12-08").extra.id, "s-2026-12-08");
  assert.equal(slotOn(s, "2026-12-09").session.id, "s-2026-12-09");
  assert.equal(s.metrics.delayDays, 0);
  assert.equal(s.metrics.doneCount, 2);
  assert.equal(Engine.hoursOf(state.log["2026-12-08"]), 4);
});

test("an extra session on time moves the plan one day earlier", () => {
  const doneOnly = stateWith({ log: { "2026-12-07": { status: "done", sessionId: "s-2026-12-07" } } });
  assert.equal(Engine.nextExtraSession(schedule(doneOnly), "2026-12-07").id, "s-2026-12-08");

  const state = stateWith({ log: { "2026-12-07": { status: "done", sessionId: "s-2026-12-07", extra: { sessionId: "s-2026-12-08" } } } });
  const s = schedule(state, "2026-12-08");
  assert.equal(slotOn(s, "2026-12-08").session.id, "s-2026-12-09");
  assert.equal(s.metrics.delayDays, -1);
  assert.equal(s.metrics.phases[3].slipDays, -1);
});

test("tests of an extra session are listed on the day it was taken", () => {
  const state = stateWith({ log: { "2026-12-11": { status: "done", sessionId: "s-2026-12-11", extra: { sessionId: "s-2026-12-12" } } } });
  const s = schedule(state, "2026-12-11");
  const quiz = Engine.listTests(PLAN, s, state).find(t => t.key === "s-2026-12-12#0");
  assert.equal(quiz.slot.date, "2026-12-11");
  assert.equal(quiz.session.id, "s-2026-12-12");
});
