import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseNumber, parseDate, kindOf, accessKind,
  classify, rowVerdict, gradeOf, bandOf, toCsv, has, AXES, VERSION, RULE_DATE, TOTAL_POINT, PENALTY,
} from "../assets/evalbook.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const run = (t) => analyze(t);
const row = (t, i = 0) => parseTable(t).rows[i];

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"가족사 비공개, 부분",2-1,10', ",")).toEqual(["가족사 비공개, 부분", "2-1", "10"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("지표명\t지표ID\n기본계획\t1-1");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("1-1");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("지표번호,평가분야,유형,지표,배점점수,실적,계량단위,목표값,전년값,자체평가점수,증빙,증빙번호,자료일자,감점점수,감점이유,담당,확인자,확인일,환류계획,결과공개\n1-1,업무기반,정량,기본계획,10,1,건,1,0,10,원문,p.12,2025-12-20,0,,김기록,박검토,2026-01-15,,공개");
    expect(t.rows[0].id).toBe("1-1");
    expect(t.rows[0].nameRaw).toBe("기본계획");
    expect(t.rows[0].pointRaw).toBe("10");
    expect(t.rows[0].reviewerRaw).toBe("박검토");
  });
});

describe("값 해석", () => {
  it("점수를 숫자로 읽는다", () => {
    expect(parseNumber("10")).toBe(10);
    expect(parseNumber("10점")).toBe(10);
    expect(parseNumber("9.5")).toBe(9.5);
    expect(parseNumber("1,200")).toBe(1200);
    expect(parseNumber("-2")).toBe(-2);
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("미정")).toBeNull();
    expect(parseNumber("높음")).toBeNull();
  });
  it("구분을 가른다", () => {
    expect(kindOf("정량")).toBe("quant");
    expect(kindOf("정성")).toBe("qual");
    expect(kindOf("Quantitative")).toBe("quant");
    expect(kindOf("Qualitative")).toBe("qual");
    expect(kindOf("")).toBeNull();
  });
  it("공개 여부를 가른다", () => {
    expect(accessKind("공개")).toBe("public");
    expect(accessKind("부분공개")).toBe("partial");
    expect(accessKind("비공개")).toBe("closed");
    expect(accessKind("미정")).toBe("unset");
    expect(accessKind("")).toBeNull();
  });
  it("날짜를 UTC로 읽는다", () => {
    expect(parseDate("2026-01-15").getUTCDate()).toBe(15);
    expect(parseDate("2026년 1월 15일")).not.toBeNull();
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("")).toBeNull();
  });
  it("없음 표기를 알아본다", () => {
    expect(has("미정")).toBe(false);
    expect(has("없음")).toBe(false);
    expect(has(" ")).toBe(false);
    expect(has("기본계획 원문")).toBe(true);
  });
});

describe("지표 상태", () => {
  it("배점·자체점수·실적 수치를 함께 본다", () => {
    const c = classify(row("지표ID,배점,실적값,자체점수,근거자료,공개여부\n1-1,10,86,9,이수 대장,공개"));
    expect(c.point).toBe(10);
    expect(c.score).toBe(9);
    expect(c.resultNum).toBe(86);
    expect(c.evidence).toBe(true);
    expect(c.access).toBe("public");
  });
});

describe("점수와 등급", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69)).toBe("poor");
  });
  it("신호 여덟의 합이 100점", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES).toHaveLength(8);
    expect(TOTAL_POINT).toBe(100);
    expect(Object.keys(PENALTY).length).toBeGreaterThanOrEqual(20);
  });
  it("갖춘 표본은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings).toHaveLength(0);
    expect(r.stats.rows).toBe(10);
    expect(r.stats.pointTotal).toBe(100);
    expect(r.stats.qual).toBe(1);
    expect(r.stats.evidenceGap).toBe(0);
  });
  it("손본 표본은 근거·점수·실적을 짚는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(72);
    expect(r.grade).toBe("C");
    expect(r.findings).toHaveLength(19);
    expect(r.stats.highCount).toBe(7);
    expect(r.stats.medCount).toBe(7);
    expect(r.stats.lowCount).toBe(5);
    expect(r.stats.pointTotal).toBe(95);
    expect(r.stats.selfTotal).toBe(75);
    expect(r.stats.evidenceGap).toBe(2);
    expect(r.stats.scoreOver).toBe(1);
    expect(r.stats.openUnset).toBe(1);
    expect(r.stats.planMissing).toBe(1);
    expect(r.stats.avgRow).toBe(86.7);
    expect(r.stats.worst.score).toBe(59);
    const codes = r.findings.map((f) => f.code);
    for (const code of [
      "score_missing", "point_missing", "evidence_missing", "score_over", "result_missing",
      "plan_low", "deduct_reason_missing", "evno_missing", "open_unset", "owner_missing",
      "target_missing", "zero_reason_missing", "result_thin", "point_total",
      "reviewdate_missing", "evdate_missing", "unit_missing", "evdate_stale", "deduct_value_missing",
    ]) expect(codes).toContain(code);
    expect(r.findings.find((f) => f.code === "evidence_missing").rows).toEqual([3, 7]);
    expect(r.findings.find((f) => f.code === "score_over").rows).toEqual([5]);
    expect(r.findings.find((f) => f.code === "point_total").data.total).toBe(95);
    expect(r.axes.evidence).toBe(6.4);
    expect(r.axes.frame).toBe(10.8);
  });
  it("영문 표본도 같은 구조로 판정된다", () => {
    const bad = run(SAMPLE_BAD_EN);
    const clean = run(SAMPLE_CLEAN_EN);
    expect(bad.score).toBe(run(SAMPLE_BAD_KO).score);
    expect(bad.findings.length).toBe(19);
    expect(clean.score).toBe(100);
  });
  it("배점을 넘는 자체점수를 짚는다", () => {
    const t = "지표ID,구분,배점,실적값,단위,목표,전년실적,자체점수,근거자료,근거번호,근거일자,담당자,검토자,검토일,공개여부\n1-1,정량,10,4,회,4,4,12,결과,p.4,2026-01-08,김기록,박검토,2026-01-15,공개";
    const f = run(t).findings.find((x) => x.code === "score_over");
    expect(f).toBeTruthy();
    expect(f.severity).toBe("high");
  });
  it("정성 지표에는 목표를 묻지 않는다", () => {
    const t = "지표ID,구분,배점,실적값,자체점수,근거자료,근거번호,근거일자,담당자,검토자,검토일,공개여부\n3-1,정성,20,처리과 담당자와 함께 기록관리기준표를 전면 개편하고 이관 전 점검 절차를 표준화한 사례를 정리했습니다. 매월 점검 회의를 열어 이관 누락이 줄었습니다.,18,사례집,pp.1-12,2026-01-14,김기록,박검토,2026-01-15,부분공개";
    const codes = run(t).findings.map((f) => f.code);
    expect(codes).not.toContain("target_missing");
    expect(codes).not.toContain("evdate_missing");
  });
  it("배점 합이 100이 아니면 한 번만 짚는다", () => {
    const t = "지표ID,구분,배점,실적값,단위,목표,전년실적,자체점수,근거자료,근거번호,근거일자,담당자,검토자,검토일,공개여부\n1-1,정량,10,1,건,1,0,10,원문,p.12,2025-12-20,김기록,박검토,2026-01-15,공개\n1-2,정량,5,3,건,3,2,5,점검표,p.3,2026-01-05,김기록,박검토,2026-01-15,공개";
    const fs = run(t).findings.filter((f) => f.code === "point_total");
    expect(fs).toHaveLength(1);
    expect(fs[0].data.total).toBe(15);
    expect(fs[0].rows).toEqual([]);
  });
  it("감점은 점수와 사유를 함께 본다", () => {
    const base = "지표ID,구분,배점,실적값,단위,목표,전년실적,자체점수,근거자료,근거번호,근거일자,담당자,검토자,검토일,공개여부,감점,감점사유\n";
    const noReason = run(base + "1-1,정량,10,3,건,5,2,6,결과,p.9,2026-01-09,김기록,박검토,2026-01-15,공개,2,");
    expect(noReason.findings.map((f) => f.code)).toContain("deduct_reason_missing");
    const noValue = run(base + "1-1,정량,10,3,건,5,2,6,결과,p.9,2026-01-09,김기록,박검토,2026-01-15,공개,,제출 지연");
    expect(noValue.findings.map((f) => f.code)).toContain("deduct_value_missing");
  });
});

describe("행 판정과 내보내기", () => {
  it("행 판정 이름", () => {
    expect(rowVerdict(null, 0, [])).toBe("ready");
    expect(rowVerdict(null, 6, ["unit_missing"])).toBe("thin");
    expect(rowVerdict(null, 14, ["evidence_missing"])).toBe("gap");
    expect(rowVerdict(null, 10, ["score_over"])).toBe("gap");
  });
  it("CSV로 다시 낸다", () => {
    const r = run(SAMPLE_BAD_KO);
    const csv = toCsv(r);
    expect(csv.split("\n")[0]).toContain("지표ID");
    expect(csv.trim().split("\n")).toHaveLength(11);
    expect(toCsv(r, "en").split("\n")[0]).toContain("Indicator ID");
    expect(toCsv(r).split("\n")[1]).toContain("기본계획");
  });
  it("버전과 규칙 날짜", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(RULE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
