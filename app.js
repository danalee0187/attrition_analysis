// ───── 1. 컬럼 이름과 값의 한글 표시 (바꾸고 싶으면 여기만 수정) ─────
const SAT = { 1: "낮음", 2: "보통", 3: "높음", 4: "매우 높음" };
const YN = { Yes: "예", No: "아니오", Y: "예" };
const GROUPS = {
  "개인": {
    Age: ["나이"], Gender: ["성별", { Female: "여성", Male: "남성" }],
    MaritalStatus: ["결혼 여부", { Single: "미혼", Married: "기혼", Divorced: "이혼" }],
    Education: ["학력", { 1: "전문대 미만", 2: "전문대", 3: "학사", 4: "석사", 5: "박사" }],
    EducationField: ["전공", { "Life Sciences": "생명과학", Medical: "의학", Marketing: "마케팅", "Technical Degree": "기술", "Human Resources": "인사", Other: "기타" }],
    DistanceFromHome: ["통근 거리"], Over18: ["18세 이상", YN]
  },
  "직무": {
    Department: ["부서", { Sales: "영업", "Research & Development": "연구개발", "Human Resources": "인사" }],
    JobRole: ["직무", { "Sales Executive": "영업 담당", "Research Scientist": "연구원", "Laboratory Technician": "실험 기사", "Manufacturing Director": "제조 디렉터", "Healthcare Representative": "헬스케어 담당", Manager: "매니저", "Sales Representative": "영업 사원", "Research Director": "연구 디렉터", "Human Resources": "인사 담당" }],
    JobLevel: ["직급"], OverTime: ["야근 여부", { Yes: "야근 함", No: "야근 안 함" }],
    BusinessTravel: ["출장", { "Non-Travel": "없음", Travel_Rarely: "가끔", Travel_Frequently: "자주" }],
    StandardHours: ["기준 근무시간"], EmployeeCount: ["직원 수(고정값)"], EmployeeNumber: ["사번"]
  },
  "보상": {
    MonthlyIncome: ["월 소득"], PercentSalaryHike: ["급여 인상률(%)"], StockOptionLevel: ["스톡옵션 단계"],
    DailyRate: ["일 급여 단가"], HourlyRate: ["시간 급여 단가"], MonthlyRate: ["월 급여 단가"]
  },
  "경력": {
    TotalWorkingYears: ["총 경력(년)"], YearsAtCompany: ["근속연수"], YearsInCurrentRole: ["현 직무 기간(년)"],
    YearsSinceLastPromotion: ["마지막 승진 후(년)"], YearsWithCurrManager: ["현 관리자와(년)"],
    NumCompaniesWorked: ["이전 회사 수"], TrainingTimesLastYear: ["작년 교육 횟수"]
  },
  "만족 · 평가": {
    JobSatisfaction: ["직무 만족도", SAT], EnvironmentSatisfaction: ["환경 만족도", SAT],
    RelationshipSatisfaction: ["관계 만족도", SAT], JobInvolvement: ["직무 몰입도", SAT],
    WorkLifeBalance: ["워라밸", { 1: "나쁨", 2: "보통", 3: "좋음", 4: "매우 좋음" }],
    PerformanceRating: ["성과평가", { 3: "3점", 4: "4점" }],
    Attrition: ["퇴사 여부", { Yes: "퇴사", No: "재직" }]
  }
};
const NOTES = {
  EmployeeNumber: "직원을 구분하는 번호라서 분석에는 쓰지 않습니다.",
  EmployeeCount: "모든 직원의 값이 같아서 분석에는 쓰지 않습니다.",
  StandardHours: "모든 직원의 값이 같아서 분석에는 쓰지 않습니다.",
  Over18: "모든 직원의 값이 같아서 분석에는 쓰지 않습니다.",
  PerformanceRating: "3점과 4점만 있어 낮은 평가를 받은 직원은 비교할 수 없습니다.",
  PercentSalaryHike: "전원이 11% 이상 인상된 데이터입니다.",
  MonthlyIncome: "통화 단위는 데이터에 없습니다.",
  DistanceFromHome: "거리 단위는 데이터에 없습니다.",
  YearsSinceLastPromotion: "갓 입사한 직원도 0~1년으로 들어가므로 근속연수와 함께 봐야 합니다."
};
// 숫자 컬럼을 나눌 구간 (각 구간의 시작값). 없으면 값 그대로 보여줍니다.
const BINS = {
  Age: [18, 25, 30, 35, 40, 45, 50], MonthlyIncome: [1000, 3000, 6000, 9000, 12000, 15000],
  DailyRate: [100, 400, 700, 1000, 1300], HourlyRate: [30, 45, 60, 75, 90], MonthlyRate: [2000, 7000, 12000, 17000, 22000],
  DistanceFromHome: [1, 3, 6, 11, 21], PercentSalaryHike: [11, 13, 15, 19],
  TotalWorkingYears: [0, 3, 6, 9, 12, 18, 25], YearsAtCompany: [0, 3, 6, 11, 21],
  YearsInCurrentRole: [0, 1, 3, 6, 11], YearsSinceLastPromotion: [0, 1, 2, 5, 11], YearsWithCurrManager: [0, 1, 3, 6, 11]
};

// ───── 2. 데이터 준비 ─────
const COLS = window.HR_DATA.columns;
const DATA = window.HR_DATA.rows.map(r => Object.fromEntries(COLS.map((c, i) => [c, r[i]])));
const META = {};
for (const [group, cols] of Object.entries(GROUPS))
  for (const [key, [name, labels]] of Object.entries(cols)) META[key] = { name, labels, group };

const FILTERS = ["Department", "JobLevel", "OverTime", "Gender"];
const state = { filter: {}, q: "", status: "", sort: null, asc: true, page: 0 };

// ───── 3. 계산 도구 ─────
const $ = id => document.getElementById(id);
const num = (v, d = 0) => v.toLocaleString("ko-KR", { maximumFractionDigits: d });
const pct = v => (v * 100).toFixed(1) + "%";
const quits = rows => rows.filter(r => r.Attrition === "Yes").length;
const rate = rows => rows.length ? quits(rows) / rows.length : 0;
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const label = (key, v) => META[key].labels?.[v] ?? v;
const isNumber = key => typeof DATA[0][key] === "number" && !META[key].labels && key !== "JobLevel" && key !== "StockOptionLevel";
const filtered = () => DATA.filter(r => Object.entries(state.filter).every(([k, v]) => !v || String(r[k]) === v));

// 컬럼 하나를 그룹으로 나누기
function groupBy(rows, key) {
  const bins = BINS[key];
  if (bins) {
    return bins.map((lo, i) => {
      const hi = bins[i + 1];
      const name = hi === undefined ? `${num(lo)} 이상` : hi - lo === 1 ? `${num(lo)}` : `${num(lo)}~${num(hi - 1)}`;
      return { name, rows: rows.filter(r => r[key] >= lo && (hi === undefined || r[key] < hi)) };
    }).filter(g => g.rows.length);
  }
  const values = [...new Set(rows.map(r => r[key]))].sort((a, b) => typeof a === "number" ? a - b : 0);
  const groups = values.map(v => ({ name: String(label(key, v)), rows: rows.filter(r => r[key] === v) }));
  if (typeof values[0] !== "number") groups.sort((a, b) => b.rows.length - a.rows.length);
  return groups;
}

// ───── 4. 그림 조각 ─────
const tile = (name, value, hot) => `<div class="tile${hot ? " hot" : ""}"><span>${name}</span><b>${value}</b></div>`;
const card = (title, hint, body) => `<div class="card"><h2>${title}</h2><p class="hint">${hint}</p>${body}</div>`;
const few = n => n < 100 ? '<span class="few">인원 적음</span>' : "";

function rateBars(groups, avg) {
  const max = Math.max(...groups.map(g => rate(g.rows)), avg) * 1.05 || 1;
  return groups.map(g => {
    const r = rate(g.rows);
    return `<div class="row" data-tip="${g.name}\n${num(g.rows.length)}명 중 ${quits(g.rows)}명 퇴사">
      <span class="name">${g.name}</span>
      <div class="track"><div class="bar left" style="width:${r / max * 100}%"></div><div class="avg" style="left:${avg / max * 100}%"></div></div>
      <span class="val">${pct(r)} <small>${num(g.rows.length)}명</small></span></div>`;
  }).join("");
}

function countBars(groups) {
  const max = Math.max(...groups.map(g => g.rows.length));
  return `<div class="legend"><span><i style="background:var(--gray)"></i>재직</span><span><i style="background:var(--orange)"></i>퇴사</span></div>` +
    groups.map(g => {
      const q = quits(g.rows), s = g.rows.length - q;
      return `<div class="row" data-tip="${g.name}\n재직 ${num(s)}명 · 퇴사 ${num(q)}명">
        <span class="name">${g.name}</span>
        <div class="track"><div class="bar stay" style="width:${s / max * 100}%"></div><div class="bar left" style="width:${q / max * 100}%"></div></div>
        <span class="val">${num(g.rows.length)}명</span></div>`;
    }).join("");
}

// ───── 5. 화면 ─────
function head(tag, title, desc) { $("tag").textContent = tag; $("title").textContent = title; $("desc").textContent = desc; }

function overview(rows) {
  head("전체 요약", "한눈에 보기", "점선은 현재 조건의 평균 퇴사율입니다.");
  const avg = rate(rows);
  const chart = key => card(`${META[key].name}별 퇴사율`, "막대에 마우스를 올리면 인원이 보입니다", rateBars(groupBy(rows, key), avg));
  return `<div class="tiles">
      ${tile("직원 수", num(rows.length) + "명")}
      ${tile("퇴사자", num(quits(rows)) + "명")}
      ${tile("퇴사율", pct(avg), true)}
      ${tile("야근하는 직원 비율", pct(rows.filter(r => r.OverTime === "Yes").length / rows.length))}
      ${tile("월 소득 (중앙값)", num(median(rows.map(r => r.MonthlyIncome))))}
      ${tile("근속연수 (평균)", num(mean(rows.map(r => r.YearsAtCompany)), 1) + "년")}
    </div>
    <div class="grid">${["OverTime", "MonthlyIncome", "Department", "JobLevel", "Age", "YearsAtCompany"].map(chart).join("")}</div>`;
}

// 발표 자료 5장과 같은 구간을 씁니다
const PROFILE = [
  ["Age", "나이", [18, 25, 30, 35, 40, 45, 50], ["~24", "25~", "30~", "35~", "40~", "45~", "50~"]],
  ["MonthlyIncome", "월 소득", [0, 3000, 6000, 9000, 12000, 15000], ["~3천", "3천~", "6천~", "9천~", "1.2만~", "1.5만~"]],
  ["TotalWorkingYears", "총 경력(년)", [0, 3, 6, 9, 12, 18], ["0~2", "3~5", "6~8", "9~11", "12~17", "18+"]]
];

// 박스플롯: 상자 = 가운데 50%, 굵은 선 = 가운데 값, 점 = 멀리 떨어진 값
function boxStats(values) {
  const s = [...values].sort((a, b) => a - b);
  const q = p => { const i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
  const q1 = q(.25), med = q(.5), q3 = q(.75), reach = 1.5 * (q3 - q1);
  const inside = s.filter(v => v >= q1 - reach && v <= q3 + reach);
  return { q1, med, q3, lo: inside[0], hi: inside[inside.length - 1], out: [...new Set(s.filter(v => v < q1 - reach || v > q3 + reach))] };
}

function boxPlot(name, stay, left) {
  const all = [...stay, ...left], min = Math.min(...all), max = Math.max(...all);
  // 세로 눈금: 보기 좋은 간격(1, 2, 5 …)으로 4~5칸
  const rough = (max - min) / 5 || 1, unit = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map(m => m * unit).find(v => v >= rough);
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step || step;
  const y = v => (v - lo) / (hi - lo) * 100;
  const ticks = [];
  for (let v = lo; v <= hi; v += step) ticks.push(v);
  const one = (who, cls, values) => {
    const b = boxStats(values);
    const tip = `${who} · ${name}\n가운데 값 ${num(b.med)}\n가운데 50%: ${num(b.q1)} ~ ${num(b.q3)}`;
    return `<div class="vcol" data-tip="${tip}">
      <i class="whisker" style="bottom:${y(b.lo)}%;height:${y(b.hi) - y(b.lo)}%"></i>
      <i class="cap" style="bottom:${y(b.lo)}%"></i><i class="cap" style="bottom:${y(b.hi)}%"></i>
      <i class="box ${cls}" style="bottom:${y(b.q1)}%;height:${y(b.q3) - y(b.q1)}%"></i>
      <i class="median" style="bottom:${y(b.med)}%"></i>
      <b class="${cls}" style="bottom:${y(b.med)}%">${num(b.med)}</b>
      ${b.out.map(v => `<i class="dot ${cls}" style="bottom:${y(v)}%"></i>`).join("")}</div>`;
  };
  return `<div class="vplot"><h3>${name}</h3>
    <div class="varea">
      <div class="yaxis">${ticks.map(v => `<span style="bottom:${y(v)}%">${num(v)}</span>`).join("")}</div>
      <div class="vcols">${one("재직자", "stay", stay)}${one("퇴사자", "left", left)}</div>
    </div>
    <div class="xaxis"><span>재직자</span><span class="left">퇴사자</span></div></div>`;
}

function leavers(rows) {
  head("전체 요약", "퇴사자 그룹의 특징", "퇴사자는 어떤 구간에 몰려 있을까요? 재직자와 퇴사자의 분포를 위아래로 비교합니다.");
  const stay = rows.filter(r => r.Attrition === "No"), left = rows.filter(r => r.Attrition === "Yes");
  if (!stay.length || !left.length) return '<div class="note">비교하려면 재직자와 퇴사자가 모두 있어야 합니다. 필터를 바꿔 주세요.</div>';
  const charts = PROFILE.map(([key, name, lows, labels]) => {
    const share = group => lows.map((lo, i) => group.filter(r => r[key] >= lo && !(r[key] >= lows[i + 1])).length);
    const a = share(stay), b = share(left);
    const max = Math.max(...a.map(n => n / stay.length), ...b.map(n => n / left.length));
    const hist = (counts, total, who, cls) => `<p class="who ${cls}">${who}</p><div class="hist">${counts.map((n, i) =>
      `<div class="col" data-tip="${who} · ${name} ${labels[i]}\n${num(n)}명 (${pct(n / total)})"><i class="${cls}" style="height:${n / total / max * 100}%"></i></div>`).join("")}</div>
      <div class="axis">${labels.map(l => `<span>${l}</span>`).join("")}</div>`;
    const mid = `가운데 값: 재직자 ${num(median(stay.map(r => r[key])))} · <b>퇴사자 ${num(median(left.map(r => r[key])))}</b>`;
    return card(name, mid, hist(a, stay.length, "재직자", "stay") + hist(b, left.length, "퇴사자", "left"));
  }).join("");
  const all = !Object.values(state.filter).some(Boolean);
  // 핵심 문장은 전체 직원을 볼 때만 보여 줍니다 (필터를 걸면 다를 수 있음)
  const facts = [["젊음", "Age", "세"], ["낮은 소득", "MonthlyIncome", ""], ["짧은 경력", "TotalWorkingYears", "년"]].map(([word, key, unit]) =>
    `<div><span>${all ? word : META[key].name}</span><b>${num(median(left.map(r => r[key])))}${unit}</b><small>재직자 ${num(median(stay.map(r => r[key])))}${unit}</small></div>`).join("");
  const banner = `<div class="hero"><p>${all ? "퇴사자는 <u>왼쪽</u>에 몰려 있습니다" : "선택한 조건의 퇴사자"}</p>
    <h2>${all ? "더 젊고 · 소득이 낮고 · 경력이 짧습니다" : "재직자와 비교해 보세요"}</h2><div class="facts">${facts}</div><p class="how">큰 숫자는 퇴사자의 가운데 값(중앙값)입니다</p></div>`;
  return banner +
    `<div class="grid three">${charts}</div><p class="foot">세로 높이는 인원수가 아니라 각 그룹 안에서의 비율입니다. 막대에 마우스를 올리면 인원이 보입니다.</p>` +
    card("박스플롯으로 다시 비교", "상자 = 가운데 50% · 굵은 선과 숫자 = 가운데 값 · 점 = 멀리 떨어진 값. 퇴사자 상자가 더 아래에 있지만 꽤 겹칩니다.".replace(all ? "" : " 퇴사자 상자가 더 아래에 있지만 꽤 겹칩니다.", ""),
      `<div class="vplots">${PROFILE.map(([key, name]) => boxPlot(name, stay.map(r => r[key]), left.map(r => r[key]))).join("")}</div>`);
}

// ───── 퇴사 요소 분석 (숫자는 전체 직원 기준) ─────
// KMeans(야근을 뺀 11개 항목, random_state=42)와 랜덤포레스트 순위는 파이썬으로 계산한 값입니다
const KM = [["젊은 저연봉", 491, 13.4, 45.3], ["근속 짧은 40대", 416, 12.5, 31.7], ["장기근속 중간층", 353, 6.6, 20.6], ["고연봉 시니어", 210, 6.0, 10.0]];

function corr(value) {
  const x = DATA.map(value), y = DATA.map(r => r.Attrition === "Yes" ? 1 : 0);
  const mx = mean(x), my = mean(y);
  let a = 0, b = 0, c = 0;
  x.forEach((v, i) => { a += (v - mx) * (y[i] - my); b += (v - mx) ** 2; c += (y[i] - my) ** 2; });
  return a / Math.sqrt(b * c);
}

// [이름, 조건] 목록으로 퇴사율 막대를 그립니다
function compare(groups) {
  const list = groups.map(([name, test]) => { const g = DATA.filter(test); return { name, n: g.length, r: rate(g) }; });
  const max = Math.max(...list.map(g => g.r));
  return list.map(g => `<div class="cmp"><span>${g.name}<small>${num(g.n)}명</small></span>
    <div><i class="${g.r > rate(DATA) ? "hi" : ""}" style="width:${g.r / max * 100}%"></i></div><b>${pct(g.r)}</b></div>`).join("");
}

const HYPOTHESES = [
  ["우리가 세운 가설", [
    { q: "야근하는 직원이 더 많이 퇴사할 것이다", verdict: "yes", one: "야근하면 퇴사율이 약 3배", rank: 1,
      x: r => r.OverTime === "Yes" ? 1 : 0,
      groups: [["야근 안 함", r => r.OverTime === "No"], ["야근 함", r => r.OverTime === "Yes"]],
      more: () => `<h4>KMeans: 비슷한 직원끼리 묶고 비교</h4>
        <table><tr><th>유형</th><th>야근 안 함</th><th>야근 함</th></tr>${KM.map(([n, c, no, yes]) => `<tr><td>${n} (${c}명)</td><td>${no}%</td><td><b>${yes}%</b></td></tr>`).join("")}</table>
        <p>네 유형 모두 야근하는 쪽이 더 많이 퇴사했습니다. 의사결정나무가 직원을 나눈 첫 질문도 야근이었습니다.</p>` },
    { q: "승진이 밀린 직원이 더 많이 퇴사할 것이다", verdict: "half", one: "6년 이상 근속자에게서만 경향이 보임", rank: 29,
      x: r => r.YearsSinceLastPromotion,
      groups: [["근속 6년+ · 승진 1년 이내", r => r.YearsAtCompany >= 6 && r.YearsSinceLastPromotion <= 1],
        ["근속 6년+ · 승진 2~4년 전", r => r.YearsAtCompany >= 6 && r.YearsSinceLastPromotion >= 2 && r.YearsSinceLastPromotion <= 4],
        ["근속 6년+ · 승진 5년 이상 전", r => r.YearsAtCompany >= 6 && r.YearsSinceLastPromotion >= 5]],
      more: () => "<p>전체 직원으로 보면 승진이 최근인 사람이 오히려 더 많이 퇴사합니다(신입이 많이 떠나기 때문). 그래서 근속이 긴 직원끼리 비교했습니다. 랜덤포레스트에서는 영향이 작게 나왔습니다.</p>" },
    { q: "연봉 인상률이 높으면 덜 퇴사할 것이다", verdict: "no", one: "인상률이 올라가도 꾸준히 줄지 않음", rank: 17,
      x: r => r.PercentSalaryHike,
      groups: [["11~12%", r => r.PercentSalaryHike <= 12], ["13~14%", r => r.PercentSalaryHike >= 13 && r.PercentSalaryHike <= 14],
        ["15~18%", r => r.PercentSalaryHike >= 15 && r.PercentSalaryHike <= 18], ["19% 이상", r => r.PercentSalaryHike >= 19]],
      more: () => "<p>모든 직원이 11% 이상 인상된 데이터라, '인상이 소용없다'는 뜻은 아닙니다.</p>" }
  ]],
  ["함께 살펴본 요소", [
    { q: "월 소득이 낮으면 더 많이 퇴사할 것이다", verdict: "yes", one: "하위 25%의 퇴사율이 가장 높음", rank: 2,
      x: r => r.MonthlyIncome,
      groups: [["2,911 이하", r => r.MonthlyIncome <= 2911], ["~4,919", r => r.MonthlyIncome > 2911 && r.MonthlyIncome <= 4919],
        ["~8,379", r => r.MonthlyIncome > 4919 && r.MonthlyIncome <= 8379], ["8,379 초과", r => r.MonthlyIncome > 8379]],
      more: () => "<p>소득은 직급 · 경력과 함께 움직여서, 소득만의 영향이라고 말하기는 어렵습니다.</p>" },
    { q: "스톡옵션이 없으면 더 많이 퇴사할 것이다", verdict: "half", one: "없으면 높지만, 3단계에서 다시 오름", rank: 3,
      x: r => r.StockOptionLevel,
      groups: [0, 1, 2, 3].map(v => [v + "단계", r => r.StockOptionLevel === v]),
      more: () => "<p>3단계는 85명으로 적고 왜 다시 오르는지 설명하기 어려워 주요 가설에서 제외했습니다.</p>" },
    { q: "직무 만족도가 낮으면 더 많이 퇴사할 것이다", verdict: "half", one: "낮을수록 높지만 차이가 야근보다 작음", rank: 7,
      x: r => r.JobSatisfaction,
      groups: ["낮음", "보통", "높음", "매우 높음"].map((n, i) => [n, r => r.JobSatisfaction === i + 1]),
      more: () => "<p>예상할 수 있는 결과라 주요 가설로는 다루지 않았습니다.</p>" },
    { q: "통근 거리가 멀면 더 많이 퇴사할 것이다", verdict: "half", one: "멀수록 조금씩 높아지지만 약함", rank: 19,
      x: r => r.DistanceFromHome,
      groups: [["1~2", r => r.DistanceFromHome <= 2], ["3~7", r => r.DistanceFromHome > 2 && r.DistanceFromHome <= 7],
        ["8~14", r => r.DistanceFromHome > 7 && r.DistanceFromHome <= 14], ["15 이상", r => r.DistanceFromHome > 14]],
      more: () => "<p>거리의 단위는 데이터에 적혀 있지 않습니다.</p>" },
    { q: "성과평가가 높으면 덜 퇴사할 것이다", verdict: "no", one: "평가 3점과 4점의 퇴사율이 거의 같음", rank: 22,
      x: r => r.PerformanceRating,
      groups: [["3점", r => r.PerformanceRating === 3], ["4점", r => r.PerformanceRating === 4]],
      more: () => "<p>모든 직원이 3점 또는 4점이라 낮은 평가는 비교할 수 없습니다.</p>" }
  ]]
];
const VERDICT = { yes: "YES", half: "일부", no: "NO" };

function factors() {
  head("전체 요약", "퇴사 요소 분석", "상자를 누르면 확인한 방법과 결과가 펼쳐집니다. (전체 직원 기준)");
  let n = 0;
  const groups = HYPOTHESES.map(([title, list]) => `<h3 class="hgroup">${title}</h3>${list.map(h => {
    const c = corr(h.x);
    return `<details class="hyp ${h.verdict}"${n === 0 ? " open" : ""}>
      <summary><span class="badge">${VERDICT[h.verdict]}</span><span><b>가설 ${++n}. ${h.q}</b><small>${h.one}</small></span></summary>
      <div class="hbody"><div><h4>퇴사율 비교</h4>${compare(h.groups)}<p class="foot">주황 = 전체 평균 ${pct(rate(DATA))}보다 높음</p></div>
      <div><h4>다른 방법으로 확인</h4><ul><li>상관계수 <b>${c.toFixed(2)}</b> (0에 가까울수록 관계가 약함)</li><li>랜덤포레스트 중요도 <b>30개 중 ${h.rank}위</b></li></ul>${h.more()}</div></div>
    </details>`;
  }).join("")}`).join("");

  // 히트맵: 진할수록 퇴사와의 관계가 큼
  const heat = HYPOTHESES.flatMap(g => g[1]).map((h, i) => ({ i: i + 1, c: corr(h.x), name: ["야근", "승진 경과", "인상률", "월 소득", "스톡옵션", "직무 만족", "통근 거리", "성과평가"][i] }))
    .sort((a, b) => Math.abs(b.c) - Math.abs(a.c));
  const cells = heat.map(h => {
    const k = Math.min(Math.abs(h.c) / .25, 1);
    return `<div style="background:rgba(235,104,52,${(.08 + k * .92).toFixed(2)});color:${k > .55 ? "#fff" : "var(--ink)"}"><span>${h.name}</span><b>${h.c.toFixed(2)}</b></div>`;
  }).join("");
  return groups + card("한눈에 비교: 퇴사와의 상관계수", "진할수록 관계가 큼 · + 는 값이 클수록 퇴사가 많고, − 는 값이 클수록 적음 · 가장 큰 야근도 0.25로, 하나만으로 퇴사가 정해지지는 않습니다", `<div class="heat">${cells}</div>`);
}

// ───── 경영진 보고서 (A4 1장, 숫자는 전체 직원 기준) ─────
function report() {
  head("보고", "경영진 보고", "");
  const ot = DATA.filter(r => r.OverTime === "Yes"), noOt = DATA.filter(r => r.OverTime === "No");
  const low = ot.filter(r => r.MonthlyIncome <= 2911);
  const table = (cols, heads, rows) => `<table><colgroup>${cols.map(w => `<col style="width:${w}%">`).join("")}</colgroup>
    <tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
  const kpi = (value, name, note) => `<div><b>${value}</b><span>${name}</span><small>${note}</small></div>`;
  return `<button class="print" onclick="window.print()">인쇄 · PDF로 저장</button>
  <article class="sheet">
    <div class="meta"><span>수신: 경영진</span><span>보고: 인사팀</span><span>작성일: 2026. 12. 28.</span></div>
    <h2 class="rtitle">퇴사 원인 분석 및 개선 방안 보고</h2>

    <div class="summary"><b>보고 요약</b><ul>
      <li>전체 퇴사율 <strong>${pct(rate(DATA))}</strong>, 야근 직원은 <strong>${pct(rate(ot))}</strong>로 야근하지 않는 직원(${pct(rate(noOt))})의 약 ${Math.round(rate(ot) / rate(noOt))}배</li>
      <li><strong>야근 부담 완화, 승진 기준 공개, 퇴사 사유 관리</strong> 3개 과제의 추진 승인을 요청함</li></ul></div>

    <h3>1. 현황</h3>
    <div class="kpis">
      ${kpi(pct(rate(DATA)), "전체 퇴사율", `${num(DATA.length)}명 중 ${num(quits(DATA))}명`)}
      ${kpi(pct(rate(ot)), "야근 직원 퇴사율", `야근 안 함 ${pct(rate(noOt))}`)}
      ${kpi(pct(rate(low)), "야근 + 소득 하위 25%", `${num(low.length)}명 중 ${num(quits(low))}명`)}
    </div>

    <h3>2. 원인 분석</h3>
    ${table([17, 14, 69], ["검토 요인", "결과", "근거"], [
      ["야근", "<b class='y'>관련 뚜렷</b>", "<span class='line'>비슷한 직원끼리 묶어 비교해도 4개 유형 모두 야근자의 퇴사율이 높음</span><span class='line'>예측 모형에서 30개 항목 중 중요도 1위</span>"],
      ["승진 정체", "일부 확인", "<span class='line'>근속 6~10년: 승진 1년 이내 9.0% → 2~4년 14.3% → 5년 이상 18.3%</span><span class='line'>근속 5년 이하는 뚜렷하지 않음</span>"],
      ["연봉 인상률", "관련 미확인", "<span class='line'>인상률 구간별 14~18%로 오르내림</span><span class='line'>전 직원이 11% 이상 인상된 자료임</span>"]])}

    <h3>3. 개선 방안</h3>
    ${table([17, 40, 12, 14, 17], ["과제", "추진 내용", "주관", "기한", "성과지표"], [
      ["<b>야근 부담 완화</b><br>저연봉 주니어", "1:1 면담으로 야근 이유 확인<br>원인별 대책: 인력 보충, 저축휴가 · 유연근무<br>야근 사전 승인제, 승인분 수당 · 휴가 보상", "인사팀<br>팀장", "면담 1개월<br>시행 3개월", "대상 퇴사율<br>야근 시간"],
      ["<b>승진 정체 해소</b><br>장기근속자", "승진 기준 정리 및 공개<br>팀장 평가 · 소통 교육<br>팀장이 결과와 이유를 직접 설명", "인사팀<br>팀장", "공개 · 교육<br>3개월", "대상 퇴사율<br>면담 실시율"],
      ["<b>퇴사 사유 관리</b><br>모든 퇴사자", "Exit Interview 질문 정교화<br>인사팀이 면담, 사유 분류 · 기록<br>분석 결과 경영진 공유", "인사팀", "시작 2개월<br>보고 6개월마다", "면담 참여율<br>사유 기록률"]])}

    <h3>4. 의사결정 요청 사항</h3>
    <ol class="asks">
      <li>야근 대상자 면담 실시 및 원인별 대책에 필요한 <b>인력 · 수당 예산 검토</b></li>
      <li><b>승진 기준 공개</b>와 팀장 평가 · 소통 교육 실시</li>
      <li><b>Exit Interview 개편</b> 및 6개월 단위 정기 보고 체계 도입</li>
    </ol>

    <h3>5. 기대 효과와 유의 사항</h3>
    <ul class="asks">
      <li><b>기대 효과:</b> 채용 · 교육 비용 감소, 팀 안정, 퇴사 사유 자료 확보</li>
      <li><b>유의 사항:</b> IBM의 분석 연습용 <b>가상 데이터</b>이며 퇴사 시점 · 사유 정보가 없음. 확인한 것은 관련성이며 원인을 증명한 것은 아님</li>
    </ul>
  </article>`;
}

// ───── 액션 플랜 (내용을 바꾸려면 여기만 수정) ─────
const PLANS = [
  {
    problem: "야근으로 인한 근무 부담",
    target: "야근하는 저연봉 주니어",
    owner: ["인사팀 (주관)", "팀장"],
    todo: [["인사팀", "대상자 1:1 면담으로 야근 이유 확인"], ["팀장", "업무가 많으면 인력 보충 요청, 특정 시기에 몰리면 저축휴가 · 유연근무제 적용"], ["팀장", "수당 · 휴가로 보상, 사전 신청 · 승인제로 필요성 확인"]],
    due: [["2주 안", "대상자 명단, 면담 일정"], ["1개월 안", "면담 완료, 원인 정리"], ["3개월 안", "원인별 대책 시행"]],
    check: "대상 그룹 퇴사율, 1인당 야근 시간",
    now: () => rate(DATA.filter(r => r.OverTime === "Yes" && r.MonthlyIncome <= 2911)),
    nowText: "야근 + 소득 하위 25%의 퇴사율"
  },
  {
    problem: "승진 정체",
    target: "승진이 오래 밀린 장기근속자",
    owner: ["인사팀 (기준 · 교육)", "팀장 (설명 · 면담)"],
    todo: [["인사팀", "승진 기준 정리와 공개"], ["인사팀", "팀장 교육: 제대로 평가하는 방법, 납득할 수 있게 설명하는 소통"], ["팀장", "승진 결과와 이유, 다음 과제를 직접 설명"]],
    due: [["1개월 안", "승진 기준 정리"], ["3개월 안", "기준 공개, 팀장 교육"], ["다음 승진 발표 후 2주 안", "대상자 면담"]],
    check: "대상 그룹 퇴사율, 면담 실시율",
    now: () => rate(DATA.filter(r => r.YearsAtCompany >= 6 && r.YearsSinceLastPromotion >= 5)),
    nowText: "근속 6년 이상 + 승진 5년 이상 밀린 직원의 퇴사율",
    compare: () => `같은 근속 6년 이상의 나머지 직원은 ${pct(rate(DATA.filter(r => r.YearsAtCompany >= 6 && r.YearsSinceLastPromotion < 5)))}`
  },
  {
    problem: "퇴사 사유 데이터 부족 (분석의 한계)",
    target: "모든 퇴사자",
    owner: ["인사팀"],
    todo: [["인사팀", "Exit Interview 질문지 정교화 (야근 · 보상 · 승진 · 관계 · 성장)"], ["인사팀", "직속 팀장이 아닌 인사팀이 면담 진행"], ["인사팀", "사유를 분류해 기록하고 분석, 경영진에게 공유"]],
    due: [["1개월 안", "질문지 · 분류 기준 확정"], ["2개월 안", "새 방식으로 면담 시작"], ["6개월마다", "사유 분석과 보고"]],
    check: "면담 참여 비율, 사유가 기록된 비율",
    now: () => null,
    nowText: "지금은 기록이 없음 → 시행하면서 측정 시작"
  }
];

// 단순한 선 그림 아이콘
const ICON = {
  task: '<path d="M9 4h6v3H9z"/><path d="M9 5H6v15h12V5h-3M9 12h6M9 16h4"/>',
  owner: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',
  check: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  flag: '<path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;

// 문제 3개를 나란히 놓아 한 화면에 보여 줍니다
function plan() {
  head("전체 요약", "액션 플랜", "");
  const cols = PLANS.map(p => {
    const v = p.now();
    const miles = p.due.map(([when, what], k) => `<li>
      <span class="dot">${k === p.due.length - 1 ? icon("flag") : ""}</span><b>${when}</b><small>${what}</small></li>`).join("");
    const cell = (name, label, body) => `<div class="pcell"><h3>${icon(name)}${label}</h3>${body}</div>`;
    return `<section class="card pcol">
      <div class="problem"><span>문제 정의</span><h2>${p.problem.replace(" (", "<br>(")}</h2><p>대상: ${p.target}</p></div>
      <ol class="miles">${miles}</ol>
      ${cell("task", "해야 할 일", `<ul>${p.todo.map(([who, what]) => `<li><em>${who}</em> ${what}</li>`).join("")}</ul>`)}
      ${cell("owner", "해결 주체", `<p>${p.owner.join("<br>")}</p>`)}
      ${cell("check", "추후 결과 확인", `<p>${p.check}</p><div class="now">${v === null ? "" : `<b>${pct(v)}</b>`}<small>${v === null ? "" : "지금 "}${p.nowText}${p.compare ? "<br>" + p.compare() : ""}</small></div>`)}
    </section>`;
  }).join("");
  requestAnimationFrame(fitPlan);
  return `<div class="plans">${cols}</div><p class="foot">데드라인은 시행 시작일부터 센 기간 · 퇴사율은 가상 데이터 전체 직원 기준</p>`;
}

// 창 크기에 맞춰 줄여서 한 화면에 담습니다. 너무 좁으면(60% 미만) 위아래로 쌓습니다
function fitPlan() {
  const box = document.querySelector(".plans");
  if (!box) return;
  box.className = "plans";
  box.style.zoom = 1;
  const width = box.parentElement.clientWidth;
  if (width < 1090 * .55) { box.classList.add("narrow"); return; }
  box.classList.add("fit");
  const room = innerHeight - (box.getBoundingClientRect().top + scrollY) - 40;
  box.style.zoom = Math.max(.55, Math.min(width / box.offsetWidth, room / box.offsetHeight, 1.2));
}
addEventListener("resize", fitPlan);

const SOON = {  };

function column(rows, key) {
  const m = META[key];
  head(m.group, m.name, `원본 컬럼명: ${key}`);
  const groups = groupBy(rows, key), values = rows.map(r => r[key]);
  const note = NOTES[key] ? `<div class="note">${NOTES[key]}</div>` : "";
  let tiles;
  if (isNumber(key) && key !== "EmployeeNumber") {
    const stay = rows.filter(r => r.Attrition === "No").map(r => r[key]);
    const left = rows.filter(r => r.Attrition === "Yes").map(r => r[key]);
    tiles = tile("평균", num(mean(values), 1)) + tile("중앙값", num(median(values), 1)) +
      tile("최소 ~ 최대", `${num(Math.min(...values))} ~ ${num(Math.max(...values))}`) +
      tile("재직자 중앙값", stay.length ? num(median(stay), 1) : "-") +
      tile("퇴사자 중앙값", left.length ? num(median(left), 1) : "-", true);
  } else {
    const top = [...groups].sort((a, b) => b.rows.length - a.rows.length)[0];
    const big = groups.filter(g => g.rows.length >= 30);
    const worst = [...(big.length ? big : groups)].sort((a, b) => rate(b.rows) - rate(a.rows))[0];
    tiles = tile("값의 종류", num(new Set(values).size) + "가지") +
      (key === "EmployeeNumber" ? "" : tile("가장 많은 값", top.name) + tile("퇴사율이 가장 높은 값", `${worst.name} ${pct(rate(worst.rows))}`, true));
  }
  if (key === "EmployeeNumber") return note + `<div class="tiles">${tiles}</div>`;

  const table = `<div class="card scroll"><h2>표로 보기</h2><table><tr><th>${m.name}</th><th>인원</th><th>비중</th><th>퇴사</th><th>퇴사율</th></tr>
    ${groups.map(g => `<tr><td>${g.name}${few(g.rows.length)}</td><td>${num(g.rows.length)}</td><td>${pct(g.rows.length / rows.length)}</td><td>${quits(g.rows)}</td><td class="quit">${pct(rate(g.rows))}</td></tr>`).join("")}
    </table></div>`;
  const rateCard = key === "Attrition" ? "" : card("퇴사율", `점선 = 평균 ${pct(rate(rows))}`, rateBars(groups, rate(rows)));
  return note + `<div class="tiles">${tiles}</div><div class="grid">${card("인원 분포", "몇 명이 있는지", countBars(groups))}${rateCard}</div>${table}`;
}

function tableRows(rows) {
  const q = state.q.trim().toLowerCase();
  let out = rows.filter(r => (!state.status || r.Attrition === state.status) &&
    (!q || COLS.some(c => String(label(c, r[c])).toLowerCase() === q) || String(r.EmployeeNumber) === q ||
      ["Department", "JobRole", "EducationField"].some(c => String(label(c, r[c])).includes(q))));
  if (state.sort) out = [...out].sort((a, b) => {
    const x = a[state.sort], y = b[state.sort];
    return (typeof x === "number" ? x - y : String(x).localeCompare(y)) * (state.asc ? 1 : -1);
  });
  return out;
}
const tableCols = () => ["EmployeeNumber", "Attrition", ...COLS.filter(c => c !== "EmployeeNumber" && c !== "Attrition")];

function dataTable(rows) {
  const out = tableRows(rows), size = 50, pages = Math.max(1, Math.ceil(out.length / size));
  state.page = Math.min(state.page, pages - 1);
  const cols = tableCols();
  const opt = (v, t) => `<option value="${v}"${state.status === v ? " selected" : ""}>${t}</option>`;
  return `<div class="card">
    <div class="tools">
      <input type="search" id="q" placeholder="사번, 부서, 직무 검색" value="${state.q.replace(/"/g, "&quot;")}">
      <select id="status">${opt("", "재직 + 퇴사")}${opt("No", "재직만")}${opt("Yes", "퇴사만")}</select>
      <button id="csv">CSV 내려받기</button>
      <span>${num(out.length)}명 · 제목을 누르면 정렬</span>
      <span style="margin-left:auto"><button id="prev"${state.page ? "" : " disabled"}>이전</button> ${state.page + 1} / ${pages} <button id="next"${state.page < pages - 1 ? "" : " disabled"}>다음</button></span>
    </div>
    <div class="scroll"><table><tr>${cols.map(c => `<th class="sort" data-col="${c}">${META[c].name}${state.sort === c ? (state.asc ? " ▲" : " ▼") : ""}</th>`).join("")}</tr>
      ${out.slice(state.page * size, (state.page + 1) * size).map(r => `<tr>${cols.map(c => `<td${c === "Attrition" && r[c] === "Yes" ? ' class="quit"' : ""}>${label(c, r[c])}</td>`).join("")}</tr>`).join("")}
    </table></div></div>`;
}

function download(rows) {
  const cols = tableCols();
  const csv = "\ufeff" + [cols.map(c => META[c].name), ...tableRows(rows).map(r => cols.map(c => label(c, r[c])))]
    .map(line => line.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "HR_데이터.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

// ───── 6. 메뉴, 필터, 화면 그리기 ─────
const page = () => decodeURIComponent(location.hash.slice(1)) || "overview";

function buildMenu() {
  const link = (id, name, soon) => `<a href="#${id}">${name}${soon ? "<em>준비 중</em>" : ""}</a>`;
  const fold = (name, body, cls = "") => `<details class="${cls}"><summary>${name}</summary><div>${body}</div></details>`;
  $("nav").innerHTML =
    link("report", "경영진 보고") +
    fold("전체 요약", link("overview", "한눈에 보기") + link("leavers", "퇴사자 그룹의 특징") + link("factors", "퇴사 요소 분석") + link("plan", "액션 플랜"), "top-menu") +
    fold("전체 데이터", link("data", "표로 보기") +
      Object.entries(GROUPS).map(([g, cols]) => fold(g, Object.entries(cols).map(([k, [name]]) => link(k, name)).join(""))).join(""), "top-menu");
}

// 지금 보는 화면이 들어 있는 메뉴는 펼쳐 둡니다
function markMenu() {
  document.querySelectorAll("#nav a").forEach(a => {
    const on = a.hash === "#" + page();
    a.classList.toggle("on", on);
    if (on) for (let d = a.closest("details"); d; d = d.parentElement.closest("details")) d.open = true;
  });
}

function buildFilters() {
  $("filters").innerHTML = FILTERS.map(k => {
    const values = [...new Set(DATA.map(r => r[k]))].sort();
    return `<label>${META[k].name}<select data-filter="${k}"><option value="">전체</option>
      ${values.map(v => `<option value="${v}">${label(k, v)}</option>`).join("")}</select></label>`;
  }).join("") + `<button id="reset">초기화</button><span class="count" id="count"></span>`;
  $("filters").querySelectorAll("select").forEach(s => s.onchange = () => { state.filter[s.dataset.filter] = s.value; state.page = 0; render(); });
  $("reset").onclick = () => { state.filter = {}; buildFilters(); render(); };
}

function render() {
  const rows = filtered(), p = page();
  $("count").textContent = `지금 보는 직원 ${num(rows.length)}명 / 전체 ${num(DATA.length)}명`;
  markMenu();
  $("tip").hidden = true;
  if (p === "data") head("원본 자료", "전체 데이터", `${COLS.length}개 컬럼을 모두 볼 수 있습니다.`);
  $("filters").hidden = p in SOON || p === "plan" || p === "factors" || p === "report";
  if (p in SOON) { head(SOON[p][0], SOON[p][1], ""); $("view").innerHTML = '<div class="card soon">준비 중입니다</div>'; return; }
  if (!rows.length && p !== "plan" && p !== "factors" && p !== "report") { $("view").innerHTML = '<div class="note">조건에 맞는 직원이 없습니다. 필터를 바꿔 주세요.</div>'; return; }
  $("view").innerHTML = p === "data" ? dataTable(rows) : p === "report" ? report() : p === "plan" ? plan() : p === "factors" ? factors() : p === "leavers" ? leavers(rows) : META[p] ? column(rows, p) : overview(rows);
  if (p !== "data") return;

  $("q").onchange = e => { state.q = e.target.value; state.page = 0; render(); };
  $("status").onchange = e => { state.status = e.target.value; state.page = 0; render(); };
  $("csv").onclick = () => download(rows);
  $("prev").onclick = () => { state.page--; render(); };
  $("next").onclick = () => { state.page++; render(); };
  document.querySelectorAll("th.sort").forEach(th => th.onclick = () => {
    state.asc = state.sort === th.dataset.col ? !state.asc : true;
    state.sort = th.dataset.col; render();
  });
}

document.addEventListener("mousemove", e => {
  const el = e.target.closest("[data-tip]"), tip = $("tip");
  tip.hidden = !el;
  if (!el) return;
  tip.textContent = el.dataset.tip;
  tip.style.left = Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8) + "px";
  tip.style.top = e.clientY + 14 + "px";
});
window.addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
buildMenu();
buildFilters();
render();
