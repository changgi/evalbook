/* 표본 — 모두 가상 기관(한빛부처)의 가상 자체평가표입니다. 실존 기관·평가 결과와 관계가 없습니다. */
/* Samples — a fictional self-assessment of the Hanbit Ministry, a fictional institution. */

const HEAD_KO = `지표ID,분야,구분,지표명,배점,실적값,단위,목표,전년실적,자체점수,근거자료,근거번호,근거일자,감점,감점사유,담당자,검토자,검토일,개선계획,공개여부`;

const BAD_KO = HEAD_KO + `
1-1,업무기반,정량,기록관리 기본계획 수립,10,1,건,1,0,10,기본계획 원문,p.12,2025-12-20,0,,김기록,박검토,2026-01-15,,공개
1-2,업무기반,정량,기록관리 시설·장비 구축,5,3,건,3,2,,시설 점검표,,2026-01-05,0,,김기록,박검토,2026-01-15,,공개
1-3,업무기반,정량,전담조직 및 인력배치,,2,명,3,2,4,,,미정,0,,김기록,박검토,2026-01-15,,공개
1-4,업무기반,정량,기록관리 교육 실시 및 이수,10,86,%,90,81,9,교육 이수 대장,2쪽,2026-01-10,0,,김기록,박검토,,공개
2-1,업무추진,정량,기록관리 지도·감독 실시,10,4,회,4,4,12,지도점검 결과,4쪽,,0,,,박검토,2026-01-15,,공개
2-2,업무추진,정량,처리과 기록물의 기록관 이관,10,92,,,88,9,이관 대장,p.7,2026-01-12,0,,김기록,박검토,2026-01-15,,공개
2-3,업무추진,정량,국가기록원으로 기록물 이관,10,,건,1,1,0,,,,0,,,박검토,2026-01-15,,공개
2-4,업무추진,정량,기록물 평가 및 폐기 절차 준수,10,12,건,10,11,10,폐기 심의록,p.21,2023-11-30,,제출 지연,김기록,박검토,2026-01-15,,공개
2-5,업무추진,정량,비공개기록물 재분류 실시,10,3,건,5,2,6,재분류 결과,,2026-01-09,2,,김기록,박검토,2026-01-15,,공개
3-1,기타,정성,기록관리 중점 추진 사례,20,사업 설명이 짧다,,,,15,추진 사례집,pp.1-4,2026-01-14,0,,김기록,박검토,2026-01-15,,부분공개`;

const CLEAN_KO = HEAD_KO + `
1-1,업무기반,정량,기록관리 기본계획 수립,10,1,건,1,0,10,기본계획 원문,p.12,2025-12-20,0,,김기록,박검토,2026-01-15,,공개
1-2,업무기반,정량,기록관리 시설·장비 구축,5,3,건,3,2,5,시설 점검표,p.3,2026-01-05,0,,김기록,박검토,2026-01-15,,공개
1-3,업무기반,정량,전담조직 및 인력배치,5,3,명,3,2,5,조직 현황,p.8,2026-01-06,0,,김기록,박검토,2026-01-15,,공개
1-4,업무기반,정량,기록관리 교육 실시 및 이수,10,92,%,90,84,10,교육 이수 대장,2쪽,2026-01-10,0,,김기록,박검토,2026-01-15,,공개
2-1,업무추진,정량,기록관리 지도·감독 실시,10,5,회,4,4,10,지도점검 결과,4쪽,2026-01-08,0,,김기록,박검토,2026-01-15,,공개
2-2,업무추진,정량,처리과 기록물의 기록관 이관,10,96,%,95,90,10,이관 대장,p.7,2026-01-12,0,,김기록,박검토,2026-01-15,,공개
2-3,업무추진,정량,국가기록원으로 기록물 이관,10,2,건,1,1,10,이관 확인서,p.2,2026-01-13,0,,김기록,박검토,2026-01-15,,공개
2-4,업무추진,정량,기록물 평가 및 폐기 절차 준수,10,14,건,10,12,10,폐기 심의록,p.21,2026-01-09,0,,김기록,박검토,2026-01-15,,공개
2-5,업무추진,정량,비공개기록물 재분류 실시,10,6,건,5,3,10,재분류 결과,p.9,2026-01-11,0,,김기록,박검토,2026-01-15,,공개
3-1,기타,정성,기록관리 중점 추진 사례,20,처리과 담당자와 함께 기록관리기준표를 전면 개편하고 이관 전 점검 절차를 표준화한 사례를 정리했습니다. 매월 점검 회의를 열어 이관 누락이 전년 대비 크게 줄었습니다.,,,,18,추진 사례집,pp.1-12,2026-01-14,0,,김기록,박검토,2026-01-15,,부분공개`;

const HEAD_EN = `Indicator ID,Area,Type,Indicator,Points,Performance,Unit,Target,Prior year,Self-score,Evidence,Evidence ref,Evidence date,Deduction,Deduction reason,Owner,Reviewer,Reviewed,Improvement plan,Disclosure`;

const BAD_EN = HEAD_EN + `
1-1,Foundation,Quantitative,Records management master plan,10,1,case,1,0,10,Master plan text,p.12,2025-12-20,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
1-2,Foundation,Quantitative,Records facility and equipment,5,3,case,3,2,,Facility checklist,,2026-01-05,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
1-3,Foundation,Quantitative,Dedicated organisation and staff,,2,person,3,2,4,,,Unset,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
1-4,Foundation,Quantitative,Records training and completion,10,86,%,90,81,9,Training ledger,p.2,2026-01-10,0,,Kim Gi-rok,Park Geom-to,,Public
2-1,Delivery,Quantitative,Records guidance and supervision,10,4,time,4,4,12,Supervision results,p.4,,0,,,Park Geom-to,2026-01-15,,Public
2-2,Delivery,Quantitative,Transfer from offices to the records centre,10,92,,,88,9,Transfer ledger,p.7,2026-01-12,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
2-3,Delivery,Quantitative,Transfer to the National Archives,10,,case,1,1,0,,,,0,,,Park Geom-to,2026-01-15,,Public
2-4,Delivery,Quantitative,Appraisal and disposal procedure,10,12,case,10,11,10,Disposal minutes,p.21,2023-11-30,,Late submission,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
2-5,Delivery,Quantitative,Reclassification of closed records,10,3,case,5,2,6,Reclassification results,,2026-01-09,2,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
3-1,Other,Qualitative,Records management case study,20,Short description,,,,15,Case collection,pp.1-4,2026-01-14,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Partial`;

const CLEAN_EN = HEAD_EN + `
1-1,Foundation,Quantitative,Records management master plan,10,1,case,1,0,10,Master plan text,p.12,2025-12-20,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
1-2,Foundation,Quantitative,Records facility and equipment,5,3,case,3,2,5,Facility checklist,p.3,2026-01-05,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
1-3,Foundation,Quantitative,Dedicated organisation and staff,5,3,person,3,2,5,Organisation chart,p.8,2026-01-06,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
1-4,Foundation,Quantitative,Records training and completion,10,92,%,90,84,10,Training ledger,p.2,2026-01-10,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
2-1,Delivery,Quantitative,Records guidance and supervision,10,5,time,4,4,10,Supervision results,p.4,2026-01-08,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
2-2,Delivery,Quantitative,Transfer from offices to the records centre,10,96,%,95,90,10,Transfer ledger,p.7,2026-01-12,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
2-3,Delivery,Quantitative,Transfer to the National Archives,10,2,case,1,1,10,Transfer confirmation,p.2,2026-01-13,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
2-4,Delivery,Quantitative,Appraisal and disposal procedure,10,14,case,10,12,10,Disposal minutes,p.21,2026-01-09,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
2-5,Delivery,Quantitative,Reclassification of closed records,10,6,case,5,3,10,Reclassification results,p.9,2026-01-11,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Public
3-1,Other,Qualitative,Records management case study,20,The records team rewrote the retention schedule with the offices and standardised the checks made before every transfer. Monthly review meetings cut missed transfers sharply compared with the year before.,,,,18,Case collection,pp.1-12,2026-01-14,0,,Kim Gi-rok,Park Geom-to,2026-01-15,,Partial`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
