/*!
 * app.js — Evalbook 화면. 셈은 evalbook.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classify, has, parseNumber } from "./evalbook.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `지표 ${NF.format(s.stats.rows)}개 · 배점 합 ${NF.format(s.stats.pointTotal)} · 자체점수 합 ${NF.format(s.stats.selfTotal)} · 근거 없음 ${NF.format(s.stats.evidenceGap)} · 공개 미정 ${NF.format(s.stats.openUnset)} · 규칙 ${s.ruleDate}`,
    empty: "자체평가표를 기다리는 중입니다.",
    noDoc: "판정할 자체평가표가 없습니다.",
    badHeader: "머리글에서 지표ID(또는 지표명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "자체평가표에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 증빙과 실적을 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      id_missing: { title: () => "지표ID가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 번호가 없습니다. 평가표와 지적을 맞추려면 지표번호가 필요합니다.` },
      field_missing: { title: () => "평가분야가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 분야(업무기반·업무추진·기타)가 없습니다. 분야가 없으면 배점 구조를 확인할 수 없습니다.` },
      point_missing: { title: () => "배점이 없습니다", text: (d) => `${NF.format(d.n)}개 지표의 배점이 비었거나 0입니다${d.sample ? ` (“${d.sample}”)` : ""}. 배점이 없으면 자체점수의 상한을 알 수 없습니다.` },
      kind_missing: { title: () => "정량·정성 구분이 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 구분이 없습니다. 구분이 없으면 실적값을 수치로 볼지 서술로 볼지 정할 수 없습니다.` },
      point_total: { title: () => "배점 합이 100점이 아닙니다", text: (d) => `적힌 배점을 더하면 ${d.total != null ? d.total : "—"}점입니다. 평가는 100점 기준이므로, 빠졌거나 겹친 지표가 없는지 확인하세요.` },
      result_missing: { title: () => "실적값이 없습니다", text: (d) => `${NF.format(d.n)}개 지표의 실적값이 비어 있습니다. 실적이 없으면 점수의 근거가 없습니다.` },
      result_notnumber: { title: () => "정량 지표인데 실적값이 수치가 아닙니다", text: (d) => `${NF.format(d.n)}개 지표의 실적값이 “${d.sample || "—"}”처럼 숫자로 읽히지 않습니다. 단위가 있는 수치로 적어 주세요.` },
      unit_missing: { title: () => "단위가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 실적값의 단위가 없습니다. 건·명·%·회 가운데 무엇인지 적어야 목표와 견줄 수 있습니다.` },
      result_thin: { title: () => "정성 지표의 서술이 짧습니다", text: (d) => `${NF.format(d.n)}개 정성 지표의 실적 서술이 60자에 못 미칩니다${d.sample ? ` (“${d.sample}…”)` : ""}. 무엇을 어떻게 했는지와 결과를 적어야 평가단이 판단할 수 있습니다.` },
      evidence_missing: { title: () => "근거자료가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 근거자료가 없습니다. 증빙 없이 적은 실적은 확인·평가 단계에서 인정되지 않습니다.` },
      evno_missing: { title: () => "근거 위치(번호·쪽)가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 근거자료는 있는데 어느 부분인지 적혀 있지 않습니다. 평가자가 다시 찾아야 합니다.` },
      evdate_missing: { title: () => "근거 일자가 없습니다", text: (d) => `${NF.format(d.n)}개 지표의 근거자료에 일자가 없습니다. 평가 기간 안의 자료인지 확인할 수 없습니다.` },
      evdate_stale: { title: () => "근거자료가 오래되었습니다", text: (d) => `${NF.format(d.n)}개 지표의 근거자료가 2년을 넘었습니다${d.sample ? ` (“${d.sample}”)` : ""}. 평가 대상 기간의 실적인지 다시 확인하세요.` },
      score_missing: { title: () => "자체점수가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 자체점수가 비어 있습니다. 자체평가는 지표마다 점수를 매겨 제출해야 합니다.` },
      score_over: { title: () => "배점을 넘는 자체점수입니다", text: (d) => `${NF.format(d.n)}개 지표의 자체점수가 배점보다 큽니다${d.sample ? ` (${d.sample})` : ""}. 확인 단계에서 조정됩니다.` },
      zero_reason_missing: { title: () => "0점인데 사유가 없습니다", text: (d) => `${NF.format(d.n)}개 지표가 0점인데 감점·미이행 사유가 없습니다. 왜 0점인지 남겨야 합니다.` },
      target_missing: { title: () => "목표값이 없습니다", text: (d) => `${NF.format(d.n)}개 정량 지표에 목표값이 없습니다. 목표가 없으면 실적의 달성 여부를 말할 수 없습니다.` },
      prev_missing: { title: () => "전년 실적이 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 전년 실적이 없습니다. 개선 폭을 보여 줄 수 없습니다.` },
      deduct_reason_missing: { title: () => "감점 사유가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 감점이 있는데 사유가 없습니다. 감점은 근거와 함께 남겨야 합니다.` },
      deduct_value_missing: { title: () => "감점 사유만 있고 점수가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 감점 사유는 있는데 감점 점수가 비어 있습니다${d.sample ? ` (“${d.sample}”)` : ""}. 몇 점을 감했는지 적어 주세요.` },
      owner_missing: { title: () => "담당자가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 담당자가 없습니다. 누구 실적인지 모르면 확인 과정에서 되돌아옵니다.` },
      reviewer_missing: { title: () => "검토자가 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 검토자가 없습니다. 기관 안에서 한 번 검토한 흔적이 있어야 합니다.` },
      reviewdate_missing: { title: () => "검토일이 없습니다", text: (d) => `${NF.format(d.n)}개 지표에 검토일이 없습니다. 언제 확인했는지 남겨야 이후 수정과 구분됩니다.` },
      open_unset: { title: () => "공개 여부가 정해지지 않았습니다", text: (d) => `${NF.format(d.n)}개 지표의 공개 여부가 비었거나 미정입니다. 평가 결과 공개 범위를 정해야 합니다.` },
      plan_low: { title: () => "낮은 점수인데 개선계획이 없습니다", text: (d) => `${NF.format(d.n)}개 지표가 배점의 60%에 못 미치는데 개선계획이 없습니다. 미흡 지표에는 다음 해 개선계획을 붙여야 합니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 증빙과 실적을 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      frame: "지표번호·분야·구분·배점을 빠짐없이 적고, 배점 합이 100점인지 확인합니다.",
      result: "지표마다 실적값을 수치와 단위로 적고, 정성 지표는 무엇을 어떻게 했는지 서술합니다.",
      evidence: "지표마다 근거자료 이름·위치·일자를 적고, 2년이 넘은 자료는 대상 기간 자료로 바꿉니다.",
      score: "배점 안에서 자체점수를 매기고, 0점에는 사유를 붙입니다.",
      target: "정량 지표마다 목표값과 전년 실적을 적어 달성 여부와 개선 폭을 보이게 합니다.",
      deduct: "감점은 점수와 사유를 함께 적습니다.",
      review: "담당자·검토자·검토일을 남겨 기관 안 검토 흔적을 만듭니다.",
      open: "공개 여부를 정하고, 배점의 60%에 못 미치는 지표에는 개선계획을 붙입니다.",
    },
    report: (r) => [
      `지표 ${NF.format(r.stats.rows)}개의 지표 구조, 실적값, 근거자료, 자체점수, 목표·전년, 감점·가점, 검토·확인, 공개·환류를 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `배점 합은 ${NF.format(r.stats.pointTotal)}점, 자체점수 합은 ${NF.format(r.stats.selfTotal)}점입니다. 근거자료가 비어 있는 지표는 ${NF.format(r.stats.evidenceGap)}개, 자체점수가 배점을 넘는 지표는 ${NF.format(r.stats.scoreOver)}개, 공개 여부가 정해지지 않은 지표는 ${NF.format(r.stats.openUnset)}개입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 자체평가표에 적힌 글자만 셉니다. 증빙이 실제로 있는지, 실적이 사실인지, 점수가 타당한지는 판정하지 못합니다. 기준은 「공공기록물 관리에 관한 법률」 제9조 및 같은 법 시행령 제63조(기록관리 평가)와 국가기록원의 기록관리 평가 계획(3개 분야·10~16개 지표·100점·5등급)입니다. 이 페이지는 감사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “근거 없음”은 근거자료가 비어 있는 지표, “점수 초과”는 자체점수가 배점보다 큰 지표, “실적 빈칸”은 실적값이 비어 있는 지표입니다.` : "—"),
    band: {
      ready: "그대로 제출해도 되는 자체평가표 — 남은 것은 증빙 대조",
      partial: "근거·점수를 보완할 지표가 있는 자체평가표 — 낮은 행부터",
      poor: "먼저 근거와 실적을 다시 볼 지표가 많은 자체평가표",
    },
    headers: { row: "행", name: "지표", point: "배점", self: "자체점수", evidence: "근거", verdict: "판정" },
    verdict: { ready: "근거 충족", thin: "보완 필요", gap: "근거 없음" },
    evYes: "있음",
    evNo: "없음",
    noValue: "—",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} indicators · points ${NF.format(s.stats.pointTotal)} · self-score ${NF.format(s.stats.selfTotal)} · no evidence ${NF.format(s.stats.evidenceGap)} · disclosure unset ${NF.format(s.stats.openUnset)} · rules ${s.ruleDate}`,
    empty: "Waiting for a self-assessment.",
    noDoc: "No self-assessment to check.",
    badHeader: "No indicator ID (or indicator name) column was found in the header. Put the column names on the first line.",
    emptyTable: "The assessment has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking evidence against performance.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      id_missing: { title: () => "No indicator ID", text: (d) => `${NF.format(d.n)} indicators have no number. A number is needed to line findings up with the assessment.` },
      field_missing: { title: () => "No area", text: (d) => `${NF.format(d.n)} indicators give no area (foundation, delivery, other). Without one the point structure cannot be checked.` },
      point_missing: { title: () => "No points", text: (d) => `${NF.format(d.n)} indicators have no points or zero${d.sample ? ` (“${d.sample}”)` : ""}. Without points the ceiling of the self-score is unknown.` },
      kind_missing: { title: () => "No quantitative/qualitative type", text: (d) => `${NF.format(d.n)} indicators give no type. Without one, performance cannot be read as a number or a narrative.` },
      point_total: { title: () => "Points do not add up to 100", text: (d) => `The points written add to ${d.total != null ? d.total : "—"}. The assessment is scored out of 100, so check for a missing or duplicated indicator.` },
      result_missing: { title: () => "No performance value", text: (d) => `${NF.format(d.n)} indicators leave performance empty. A score with no performance has no basis.` },
      result_notnumber: { title: () => "A quantitative indicator without a number", text: (d) => `${NF.format(d.n)} indicators give “${d.sample || "—"}”, which does not read as a number. Write a number with its unit.` },
      unit_missing: { title: () => "No unit", text: (d) => `${NF.format(d.n)} indicators give no unit. Without case, person, % or time, the value cannot be compared with the target.` },
      result_thin: { title: () => "A short qualitative narrative", text: (d) => `${NF.format(d.n)} qualitative indicators describe the work in under 60 characters${d.sample ? ` (“${d.sample}…”)` : ""}. Say what was done and what came of it.` },
      evidence_missing: { title: () => "No evidence", text: (d) => `${NF.format(d.n)} indicators name no evidence. Claims without evidence are not accepted at the verification stage.` },
      evno_missing: { title: () => "No evidence location", text: (d) => `${NF.format(d.n)} indicators name evidence but not where in it. The reviewer has to hunt for it.` },
      evdate_missing: { title: () => "No evidence date", text: (d) => `${NF.format(d.n)} indicators give no date for the evidence. Whether it falls in the assessment period cannot be checked.` },
      evdate_stale: { title: () => "Evidence is old", text: (d) => `${NF.format(d.n)} indicators rest on evidence older than two years${d.sample ? ` (“${d.sample}”)` : ""}. Check it is performance from the assessed period.` },
      score_missing: { title: () => "No self-score", text: (d) => `${NF.format(d.n)} indicators leave the self-score empty. A self-assessment must score every indicator.` },
      score_over: { title: () => "A self-score above the points", text: (d) => `${NF.format(d.n)} indicators score more than their points${d.sample ? ` (${d.sample})` : ""}. This is adjusted at verification.` },
      zero_reason_missing: { title: () => "Zero with no reason", text: (d) => `${NF.format(d.n)} indicators score zero without a reason. Say why.` },
      target_missing: { title: () => "No target", text: (d) => `${NF.format(d.n)} quantitative indicators give no target. Without one, attainment cannot be stated.` },
      prev_missing: { title: () => "No prior-year value", text: (d) => `${NF.format(d.n)} indicators give no prior-year performance, so improvement cannot be shown.` },
      deduct_reason_missing: { title: () => "A deduction with no reason", text: (d) => `${NF.format(d.n)} indicators carry a deduction with no reason. Deductions belong with their ground.` },
      deduct_value_missing: { title: () => "A reason with no deduction", text: (d) => `${NF.format(d.n)} indicators give a reason but no points deducted${d.sample ? ` (“${d.sample}”)` : ""}. State how many points.` },
      owner_missing: { title: () => "No owner", text: (d) => `${NF.format(d.n)} indicators name no owner. Without one the claim comes back at verification.` },
      reviewer_missing: { title: () => "No reviewer", text: (d) => `${NF.format(d.n)} indicators name no reviewer. The institution should show one internal review.` },
      reviewdate_missing: { title: () => "No review date", text: (d) => `${NF.format(d.n)} indicators give no review date. Without it later edits cannot be told apart.` },
      open_unset: { title: () => "Disclosure not set", text: (d) => `${NF.format(d.n)} indicators leave disclosure empty or unset. The scope of publication must be decided.` },
      plan_low: { title: () => "A low score with no improvement plan", text: (d) => `${NF.format(d.n)} indicators fall below 60% of their points without an improvement plan. Weak indicators need one for the next year.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking evidence against performance.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      frame: "Fill in indicator ID, area, type and points, and check the points add to 100.",
      result: "Give each indicator a performance value with its unit, and describe qualitative work in full.",
      evidence: "Name the evidence, its location and date, and replace anything older than two years.",
      score: "Score each indicator within its points, and give a reason for any zero.",
      target: "Give every quantitative indicator a target and its prior-year value.",
      deduct: "State a deduction together with its reason.",
      review: "Leave an owner, a reviewer and a review date.",
      open: "Set disclosure, and attach an improvement plan to indicators below 60% of their points.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} indicators were judged on frame, performance, evidence, self-score, target and prior year, deductions, review, and disclosure against eight signals, rules ${r.ruleDate}.`,
      `Points add to ${NF.format(r.stats.pointTotal)} and self-scores to ${NF.format(r.stats.selfTotal)}. ${NF.format(r.stats.evidenceGap)} indicators have no evidence, ${NF.format(r.stats.scoreOver)} score above their points, and ${NF.format(r.stats.openUnset)} leave disclosure unset.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the assessment says. It cannot judge whether the evidence exists, whether the performance is true, or whether the score is fair. The basis is Article 9 of the Public Records Management Act and Article 63 of its Enforcement Decree (records management evaluation), with the National Archives' evaluation scheme of three areas, 10–16 indicators, 100 points and five grades. This page is not an audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “No evidence” means the evidence field is empty, “over score” a self-score above the points, and “no performance” an empty performance value.` : "—"),
    band: {
      ready: "A self-assessment fit to submit — what remains is checking the evidence",
      partial: "Indicators needing evidence or score work — start with the lowest row",
      poor: "Many indicators need evidence and performance again",
    },
    headers: { row: "Row", name: "Indicator", point: "Points", self: "Score", evidence: "Evidence", verdict: "Verdict" },
    verdict: { ready: "supported", thin: "needs work", gap: "no evidence" },
    evYes: "yes",
    evNo: "no",
    noValue: "—",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function flagsOf(row) {
  const c = classify(row);
  return {
    evidence: !c.evidence,
    score: c.score !== null && c.point !== null && c.point > 0 && c.score > c.point,
    result: !has(row.resultRaw),
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classify(row);
    const rs = r.rowScore.find((x) => x.i === row.i) || { verdict: "gap" };
    const nameText = row.nameRaw ? (row.nameRaw.length > 26 ? row.nameRaw.slice(0, 26) + "…" : row.nameRaw) : "—";
    const label = row.id ? `${row.id} ${nameText}` : nameText;
    const cells = [
      [label, ""],
      [c.point === null ? t.noValue : String(c.point), c.point === null ? "bad" : ""],
      [c.score === null ? t.noValue : String(c.score), c.score === null || (c.point !== null && c.score > c.point) ? "bad" : ""],
      [c.evidence ? t.evYes : t.evNo, c.evidence ? "" : "bad"],
      [t.verdict[rs.verdict] || rs.verdict, rs.verdict === "gap" ? "bad" : rs.verdict === "ready" ? "ok" : ""],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Records management self-assessment — Evalbook" : "기록관리 평가 자체평가표 — Evalbook"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("evalbook-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("evalbook-assessment.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
