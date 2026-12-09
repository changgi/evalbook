/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 평가표": "01 — Assessment",
"02 — 판정": "02 — Verdict",
"03 — 지표": "03 — Indicators",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"1-1 기본계획": "1-1 Master plan",
"10행 · 20열": "10 rows · 20 columns",
"2-1 지도·감독": "2-1 Supervision",
"2-3 국가기록원 이관": "2-3 National Archives transfer",
"75–90점": "75–90",
"75점 미만": "below 75",
"90점 미만": "below 90",
"90점 이상": "90 and above",
"CSV 저장": "Save CSV",
"Evalbook 홈": "Evalbook home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT License",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"가장 낮은 행": "Lowest row",
"규칙": "Rules",
"근거": "Evidence",
"근거 없음": "No evidence",
"근거 충족": "Supported",
"근거·점수·실적": "Evidence · score · performance",
"근거가 있나": "does it hold up",
"근거자료": "Evidence",
"기록관리 평가 자체평가표의 지표마다 지표 구조, 실적값, 근거자료, 자체점수, 목표·전년, 감점·가점, 검토·확인, 공개·환류를 여덟 신호로 판정하고, 근거 없는 지표와 배점을 넘는 점수를 짚는 정적 페이지입니다. 평가표를 저장하거나 어디로 보내지 않습니다.": "Evalbook judges every indicator of a records management self-assessment on frame, performance, evidence, self-score, target and prior year, deductions, review, and disclosure — and points out indicators with no evidence and scores above their points. It never stores or sends the assessment.",
"기록관리 평가 자체평가표의 지표마다 지표 구조, 실적값, 근거자료, 자체점수, 목표·전년, 감점·가점, 검토·확인, 공개·환류를 여덟 신호로 판정합니다. 근거자료 번호가 없는 지표, 배점을 넘는 자체점수, 실적값이 빈 정량지표, 검토일이 빠진 자체평가표를 행 번호로 짚고 고칠 순서를 남깁니다. 자체평가표는 저장되지도 전송되지도 않습니다.": "For every indicator in a records management self-assessment, Evalbook judges eight signals: frame, performance value, evidence, self-score, target and prior year, deductions, review, and disclosure. Indicators missing an evidence reference, a self-score above the points, a quantitative indicator with no performance, and an assessment missing review dates are listed with row numbers and an order to fix. The assessment is neither stored nor sent.",
"기록관리 평가 판정": "Records management evaluation",
"기록관리 평가는 3개 분야(기록관리 업무기반·업무추진·기타)에 10~16개 지표를 두고 100점으로 매깁니다. 정량 지표와 정성 지표가 섞여 있고, 기관 유형마다 지표와 배점이 다릅니다. 이 도구는 적힌 배점을 더해 100점이 되는지, 지표마다 배점과 구분이 있는지를 먼저 봅니다.": "The evaluation uses three areas (records foundation, delivery, other) with 10–16 indicators and 100 points. Quantitative and qualitative indicators are mixed, and indicators and points differ by institution type. This tool first adds the points written to see whether they make 100, and checks that every indicator has points and a type.",
"낮음": "Low",
"내 평가표 넣기": "Try my own assessment",
"높음": "High",
"막대 하나가 지표 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 지표부터 고치면 평가표 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "Each bar is one indicator and its length is that row's score. Fixing the lowest-scoring indicators first raises the whole assessment fastest. Rows below 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 지표ID, 분야, 구분, 지표명, 배점, 실적값, 단위, 목표, 전년실적, 자체점수, 근거자료, 근거번호, 근거일자, 감점, 감점사유, 담당자, 검토자, 검토일, 개선계획, 공개여부. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — indicator ID, area, type, indicator, points, performance, unit, target, prior year, self-score, evidence, evidence ref, evidence date, deduction, deduction reason, owner, reviewer, reviewed, improvement plan, disclosure. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 지표 하나마다 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 구분은 정량·정성 가운데 하나로, 배점·자체점수·감점은 숫자로 적습니다. 근거자료에는 증빙 이름을, 근거번호에는 쪽이나 항목을 적어 주세요. 공개 여부는 공개·부분공개·비공개 가운데 하나로 적습니다. 자체평가표는 브라우저 안에서만 읽습니다.": "One header line and one line per indicator. Commas and tabs are both accepted, and a table copied from a spreadsheet can be pasted in. Write type as quantitative or qualitative, and points, self-score and deduction as numbers. Name the evidence and where in it, and set disclosure to public, partial or closed. The assessment is read inside the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문제 유형 필터": "Issue filter",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"배점": "Points",
"배점 합": "Point total",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 평가표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛부처)의 가상 자체평가표이며, 실제 기관의 평가 결과와 관계가 없습니다.": "A pasted assessment is read only inside the browser, and nothing is stored when the check finishes. A report or CSV is created only when you save it yourself. Every sample belongs to a fictional institution (the Hanbit Ministry); no real evaluation result is involved.",
"비우기": "Clear",
"사용 안내": "How to use",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"실적 빈칸": "No performance",
"실적값": "Performance value",
"심각도 필터": "Severity filter",
"어느 지표부터 다시 볼까": "Which indicator to revisit first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"이 도구는 브라우저에서 평가표를 판정합니다. JavaScript를 켜 주세요.": "This tool checks the assessment in your browser. Please turn on JavaScript.",
"이 도구는 자체평가표에 적힌 글자만 셉니다. 증빙이 실제로 있는지, 실적이 사실인지, 자체점수가 타당한지 열어 보지 않습니다. 기관 유형과 연도에 따라 지표와 배점이 달라지므로, 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts only what the assessment says. It does not open the evidence, check whether the performance is true, or judge whether the self-score is fair. Indicators and points differ by institution type and year, so a low score means “a person should look again”, not “this is wrong”. This page is not an audit or legal advice.",
"이 자체평가,": "Does this",
"이 평가표는 실적을 증빙으로 받쳐 놨나": "self-assessment hold up",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"자체점수": "Self-score",
"자체평가 점수": "Self-assessment score",
"자체평가에는 증빙이 붙는다": "A self-assessment carries evidence",
"자체평가표": "Self-assessment",
"자체평가표 넣기로 바로 가기": "Skip to the assessment input",
"전송": "sent",
"전체": "All",
"점수 초과": "Over score",
"점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 지표만 분모로 셉니다. 정성 지표에게 수치 실적을 묻지 않고, 감점이 없는 지표에게 감점 사유를 묻지 않습니다. 해당되는 지표 가운데 몇 개가 갖춰졌는지를 봅니다.": "The score is the sum of eight signals. Each signal counts only the indicators it applies to: a qualitative indicator is not asked for numbers, and an indicator with no deduction is not asked for a reason. The score looks at how many of the applicable indicators are complete.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 평가표를 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same assessment back in and note how the score and the number of flagged rows moved.",
"주요 섹션": "Main sections",
"지적": "findings",
"지적 19건": "19 findings",
"지표": "Indicator",
"지표 구조": "Indicator frame",
"지표 수": "Indicators",
"지표 하나에 한 줄이면 됩니다": "One line per indicator is enough",
"지표마다 그 숫자가 나온 조건(지표 수, 배점 합, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 실적의 내용을 판정하지 않고, 사람이 다시 볼 지표와 자리를 정리할 뿐입니다.": "Each row carries the conditions under which its number was reached — how many indicators, the point total, the rules and their basis. This report does not judge the performance; it only lists what a person should look at again and in what order.",
"지표별": "By indicator",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Run the check",
"평가는 100점, 지표는 10~16개": "100 points, 10–16 indicators",
"평가표": "Assessment",
"평가표 파일 고르기": "Choose an assessment file",
"평가표는 남지 않는다": "The assessment is not kept",
"표본 · 한빛부처 2026년 기록관리 평가 자체평가표": "Sample · Hanbit Ministry, 2026 records management self-assessment",
"표본 — 갖춘 평가표": "Sample — a complete assessment",
"표본 — 근거·점수가 빠진 평가표": "Sample — evidence and scores missing",
"표본 자체평가표 판정 요약": "Sample self-assessment verdict summary",
"표본 지표": "sample indicators",
"피평가기관은 자체평가 결과와 실적(증빙) 자료를 제출하고, 국가기록원이 이를 확인·평가합니다. 그래서 지표마다 실적값과 근거자료가 짝을 이뤄야 합니다. 이 도구는 실적값·단위·목표·전년 실적, 근거자료 이름·위치·일자, 배점 안의 자체점수, 담당자·검토자·검토일을 함께 셉니다.": "The assessed institution submits its self-assessment and its performance evidence, and the National Archives verifies and evaluates it. So every indicator needs its performance and its evidence together. This tool counts the performance value, unit, target and prior-year value, the evidence name, location and date, a self-score within the points, and the owner, reviewer and review date.",
"할 일": "To do",
"행 평균": "Row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Evalbook — does this self-assessment hold up";
  var META_EN = {"og:locale": "en_US", "og:title": "Does this self-assessment hold up", "og:description": "Indicator frame, performance, evidence, self-score, target, deductions, review and disclosure in eight signals. The assessment is never sent.", "twitter:title": "Evalbook — does this self-assessment hold up", "twitter:description": "Indicators with no evidence reference, self-scores above their points, and quantitative indicators with no performance, caught row by row.", "description": "Judge a records management self-assessment on indicator frame, performance, evidence, self-score, target and prior year, deductions, review and disclosure in eight signals, and see which indicators lack the evidence behind their claims. The assessment never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
