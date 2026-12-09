/*!
 * evalbook.js — 기록관리 평가 자체평가표 판정의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기록물 관리에 관한 법률」 제9조(중앙기록물관리기관) — 국가기록원은 공공기관의
 *    기록관리에 관한 평가계획을 수립·시행한다.
 *  · 같은 법 시행령 제63조(기록관리 평가) — 매년 1월 31일까지 평가계획을 수립·시행하고
 *    평가항목·평가지표를 사전 통보하며, 기관은 전년도 기록관리현황을 제출한다. 평가 결과는
 *    국가기록관리위원회 심의를 거쳐 국무회의에 보고되고 공표된다.
 *  · 국가기록원 기록관리 평가 계획 — 3개 분야(업무기반·업무추진·기타) 10~16개 지표,
 *    100점, 5등급(가~마) 절대평가. 피평가기관이 자체평가 결과와 실적(증빙)을 제출하면
 *    국가기록원이 확인·평가한다.
 *
 * 이 도구는 자체평가표에 적힌 사실만 센다. 증빙의 진위나 실적의 내용을 열어 보지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const TOTAL_POINT = 100;
export const PLAN_RATIO = 0.6;

export const AXES = [
  { key: "frame", ko: "지표 구조", en: "Indicator frame", max: 12 },
  { key: "result", ko: "실적값", en: "Performance value", max: 16 },
  { key: "evidence", ko: "근거자료", en: "Evidence", max: 16 },
  { key: "score", ko: "자체점수", en: "Self-score", max: 14 },
  { key: "target", ko: "목표·전년", en: "Target & prior year", max: 12 },
  { key: "deduct", ko: "감점·가점", en: "Deductions", max: 10 },
  { key: "review", ko: "검토·확인", en: "Review", max: 10 },
  { key: "open", ko: "공개·환류", en: "Disclosure & feedback", max: 10 },
];

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set)$/i;

const COLS = {
  id: ["지표id", "지표번호", "번호", "id", "indicator id"],
  field: ["분야", "평가분야", "영역", "field", "area"],
  kind: ["구분", "지표구분", "유형", "kind", "type"],
  name: ["지표명", "지표", "이름", "name", "indicator"],
  point: ["배점", "점수배점", "배점점수", "point", "points", "weight"],
  result: ["실적값", "실적", "성과값", "result", "performance"],
  unit: ["단위", "계량단위", "unit"],
  target: ["목표", "목표값", "target", "goal"],
  prev: ["전년실적", "전년값", "전년", "previous", "prior year"],
  score: ["자체점수", "자체평가점수", "점수", "score", "self-score", "self score"],
  evidence: ["근거자료", "증빙", "근거", "evidence"],
  evno: ["근거번호", "근거위치", "증빙번호", "evidence no", "evidence ref"],
  evdate: ["근거일자", "근거일", "자료일자", "evidence date"],
  deduct: ["감점", "감점점수", "deduction"],
  reason: ["감점사유", "감점이유", "사유", "reason", "deduction reason"],
  owner: ["담당자", "담당", "owner"],
  reviewer: ["검토자", "확인자", "reviewer"],
  reviewdate: ["검토일", "확인일", "검토일자", "review date", "reviewed"],
  plan: ["개선계획", "개선", "환류계획", "improvement", "plan"],
  open: ["공개여부", "공개", "결과공개", "access", "disclosure"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.id === undefined && map.name === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      fieldRaw: pick("field"),
      kindRaw: pick("kind"),
      nameRaw: pick("name"),
      pointRaw: pick("point"),
      resultRaw: pick("result"),
      unitRaw: pick("unit"),
      targetRaw: pick("target"),
      prevRaw: pick("prev"),
      scoreRaw: pick("score"),
      evidenceRaw: pick("evidence"),
      evnoRaw: pick("evno"),
      evdateRaw: pick("evdate"),
      deductRaw: pick("deduct"),
      reasonRaw: pick("reason"),
      ownerRaw: pick("owner"),
      reviewerRaw: pick("reviewer"),
      reviewdateRaw: pick("reviewdate"),
      planRaw: pick("plan"),
      openRaw: pick("open"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export const has = (raw) => Boolean(norm(raw) && !NONE.test(low(raw)));

export function parseNumber(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(s.toLowerCase())) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const v = Number(m[0]);
  return Number.isFinite(v) ? v : null;
}

export function kindOf(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/정성|qualitative|qual|서술/.test(s)) return "qual";
  if (/정량|quantitative|quant|수치/.test(s)) return "quant";
  return null;
}

export function accessKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/부분|일부|partial/.test(s)) return "partial";
  if (/비공개|closed|private/.test(s)) return "closed";
  if (/공개|public|open/.test(s)) return "public";
  if (NONE.test(s) || /미정|미확인/.test(s)) return "unset";
  return null;
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(s)) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

/* 자체평가표 한 줄의 상태 */
export function classify(row) {
  const kind = kindOf(row.kindRaw);
  const point = parseNumber(row.pointRaw);
  const score = parseNumber(row.scoreRaw);
  const deduct = parseNumber(row.deductRaw);
  const resultNum = parseNumber(row.resultRaw);
  const access = accessKind(row.openRaw);
  const evidence = has(row.evidenceRaw);
  return { kind, point, score, deduct, resultNum, access, evidence };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export const PENALTY = {
  id_missing: 2, field_missing: 3, point_missing: 10, kind_missing: 2,
  result_missing: 12, result_notnumber: 6, unit_missing: 3, result_thin: 6,
  evidence_missing: 14, evno_missing: 5, evdate_missing: 3, evdate_stale: 3,
  score_missing: 10, score_over: 10, zero_reason_missing: 5,
  target_missing: 4, prev_missing: 2,
  deduct_reason_missing: 5, deduct_value_missing: 3,
  owner_missing: 4, reviewer_missing: 4, reviewdate_missing: 3,
  open_unset: 4, plan_low: 6,
};

const STALE_BEFORE = Date.UTC(2024, 11, 9);

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  let pointTotal = 0;
  let pointCount = 0;

  for (const r of rows) {
    const c = classify(r);
    for (const a of AXES) applicable[a.key]++;
    if (c.point !== null && c.point > 0) { pointTotal += c.point; pointCount++; }

    /* 1 — 지표 구조 */
    if (!r.id) { flag("frame", r.i); add("id_missing", "low", r.i); }
    if (!has(r.fieldRaw)) { flag("frame", r.i); add("field_missing", "med", r.i); }
    if (c.point === null || c.point <= 0) { flag("frame", r.i); add("point_missing", "high", r.i, { sample: r.pointRaw }); }
    if (c.kind === null) { flag("frame", r.i); add("kind_missing", "low", r.i, { sample: r.kindRaw }); }

    /* 2 — 실적값 */
    if (!has(r.resultRaw)) {
      flag("result", r.i);
      add("result_missing", "high", r.i);
    } else if (c.kind === "qual") {
      if (norm(r.resultRaw).length < 60) { flag("result", r.i); add("result_thin", "med", r.i, { sample: r.resultRaw.slice(0, 20) }); }
    } else if (c.resultNum === null) {
      flag("result", r.i);
      add("result_notnumber", "med", r.i, { sample: r.resultRaw });
    }
    if (c.kind !== "qual" && c.resultNum !== null && !has(r.unitRaw)) { flag("result", r.i); add("unit_missing", "low", r.i); }

    /* 3 — 근거자료 */
    if (!c.evidence) {
      flag("evidence", r.i);
      add("evidence_missing", "high", r.i);
    } else {
      if (!has(r.evnoRaw)) { flag("evidence", r.i); add("evno_missing", "med", r.i); }
      const d = parseDate(r.evdateRaw);
      if (!d) { flag("evidence", r.i); add("evdate_missing", "low", r.i); }
      else if (d.getTime() < STALE_BEFORE) { flag("evidence", r.i); add("evdate_stale", "low", r.i, { sample: r.evdateRaw }); }
    }

    /* 4 — 자체점수 */
    if (c.score === null) {
      flag("score", r.i);
      add("score_missing", "high", r.i);
    } else {
      if (c.point !== null && c.point > 0 && c.score > c.point) { flag("score", r.i); add("score_over", "high", r.i, { sample: `${r.scoreRaw} > ${r.pointRaw}` }); }
      if (c.score === 0 && !has(r.reasonRaw)) { flag("score", r.i); add("zero_reason_missing", "med", r.i); }
    }

    /* 5 — 목표·전년 (정량 지표만) */
    if (c.kind !== "qual") {
      if (parseNumber(r.targetRaw) === null) { flag("target", r.i); add("target_missing", "med", r.i); }
      if (parseNumber(r.prevRaw) === null) { flag("target", r.i); add("prev_missing", "low", r.i); }
    }

    /* 6 — 감점·가점 */
    const deduct = c.deduct === null ? 0 : c.deduct;
    const reason = has(r.reasonRaw);
    if (deduct > 0 && !reason) { flag("deduct", r.i); add("deduct_reason_missing", "high", r.i); }
    if (reason && deduct <= 0) { flag("deduct", r.i); add("deduct_value_missing", "low", r.i, { sample: r.reasonRaw }); }

    /* 7 — 검토·확인 */
    if (!has(r.ownerRaw)) { flag("review", r.i); add("owner_missing", "med", r.i); }
    if (!has(r.reviewerRaw)) { flag("review", r.i); add("reviewer_missing", "med", r.i); }
    if (!parseDate(r.reviewdateRaw)) { flag("review", r.i); add("reviewdate_missing", "low", r.i); }

    /* 8 — 공개·환류 */
    if (c.access === null || c.access === "unset") { flag("open", r.i); add("open_unset", "med", r.i, { sample: r.openRaw }); }
    if (c.score !== null && c.point !== null && c.point > 0 && c.score < c.point * PLAN_RATIO && !has(r.planRaw)) {
      flag("open", r.i);
      add("plan_low", "high", r.i);
    }
  }

  /* 배점 합 */
  if (pointCount > 0 && pointTotal !== TOTAL_POINT) {
    add("point_total", "med", null, { total: round1(pointTotal) });
  }

  /* 식별자 중복 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) continue;
    const key = low(r.id);
    if (!ids.has(key)) ids.set(key, []);
    ids.get(key).push(r.i);
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("frame", i); add("id_dup", "med", i); }
  }

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const raw of rows) {
    let lost = 0;
    for (const f of findings) {
      if (!f.rows.includes(raw.i)) continue;
      if (PENALTY[f.code]) lost += PENALTY[f.code];
    }
    const c = classify(raw);
    let verdict = "ready";
    const codeSet = findings.filter((f) => f.rows.includes(raw.i)).map((f) => f.code);
    if (codeSet.includes("evidence_missing") || codeSet.includes("score_over") || codeSet.includes("score_missing") || codeSet.includes("result_missing")) verdict = "gap";
    else if (lost > 0) verdict = "thin";
    rowScore.push({
      i: raw.i,
      title: raw.nameRaw ? raw.nameRaw.slice(0, 30) : (raw.id || `#${raw.i}`),
      point: c.point,
      self: c.score,
      lost: round1(lost),
      score: Math.max(0, round1(100 - lost)),
      verdict,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const classes = rows.map(classify);
  const stats = {
    rows: rows.length,
    quant: classes.filter((c) => c.kind !== "qual").length,
    qual: classes.filter((c) => c.kind === "qual").length,
    pointTotal: round1(pointTotal),
    selfTotal: round1(classes.reduce((s, c) => s + (c.score || 0), 0)),
    evidenceGap: classes.filter((c) => !c.evidence).length,
    scoreOver: classes.filter((c) => c.score !== null && c.point !== null && c.score > c.point).length,
    openUnset: classes.filter((c) => c.access === null || c.access === "unset").length,
    planMissing: rows.filter((r) => {
      const c = classify(r);
      return c.score !== null && c.point !== null && c.point > 0 && c.score < c.point * PLAN_RATIO && !has(r.planRaw);
    }).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, lost = 0, codes = []) {
  if (codes.includes("evidence_missing") || codes.includes("score_over") || codes.includes("score_missing") || codes.includes("result_missing")) return "gap";
  if (lost > 0) return "thin";
  return "ready";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Indicator ID", "Area", "Type", "Indicator", "Points", "Performance", "Unit", "Target", "Prior year", "Self-score", "Evidence", "Evidence ref", "Evidence date", "Deduction", "Deduction reason", "Owner", "Reviewer", "Reviewed", "Improvement plan", "Disclosure", "Verdict", "Row score"]
    : ["행", "지표ID", "분야", "구분", "지표명", "배점", "실적값", "단위", "목표", "전년실적", "자체점수", "근거자료", "근거번호", "근거일자", "감점", "감점사유", "담당자", "검토자", "검토일", "개선계획", "공개여부", "판정", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0, verdict: "gap" };
    const cells = [
      String(row.i), row.id, row.fieldRaw, row.kindRaw, row.nameRaw, row.pointRaw, row.resultRaw,
      row.unitRaw, row.targetRaw, row.prevRaw, row.scoreRaw, row.evidenceRaw, row.evnoRaw,
      row.evdateRaw, row.deductRaw, row.reasonRaw, row.ownerRaw, row.reviewerRaw,
      row.reviewdateRaw, row.planRaw, row.openRaw, rs.verdict, rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
