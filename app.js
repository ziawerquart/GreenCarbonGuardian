const TREE_MODELS = [
  { name: '刺槐', biomass: x => 0.04588 * Math.pow(x, 0.95405), carbonFactor: 0.5161, h: [2.9407, 5.2367], age: d => d * 1.6 + 2 },
  { name: '杨树', biomass: x => 0.015 * Math.pow(x, 1.032), carbonFactor: 0.4502, h: [8.8785, -13.313], age: d => d * 1.3 + 1 },
  { name: '悬铃木', biomass: x => 0.069 * Math.pow(x, 0.9133), carbonFactor: 0.467, h: [6.9218, -8.9466], age: d => d * 1.4 + 2 },
  { name: '国槐', biomass: x => 0.714 + 0.029 * x, carbonFactor: 0.502, h: [7.8542, -14.2641], age: d => d * 1.7 + 1 },
  { name: '栾树', biomass: x => 0.915 + 0.1 * x, carbonFactor: 0.4732, h: [3.8946, -3.5712], age: d => d * 1.5 + 1 },
  { name: '柏树', biomass: x => 3.0507 + 3.3947 * x + 12.531 * Math.pow(x, 0.733), carbonFactor: 0.5078, h: [3.6056, -2.3325], age: d => d * 2.1 + 3 },
  { name: '榆树', biomass: x => 0.1458 * Math.pow(x, 0.8191), carbonFactor: 0.4648, h: [5.75, -6.3], age: d => d * 1.9 + 2 },
  { name: '银杏', biomass: x => -0.684 + 0.09 * x, carbonFactor: 0.4523, h: [4.7074, -4.8919], age: d => d * 1.8 + 3 },
  { name: '油松', biomass: (x, d, h) => 0.06777 * Math.pow(d, 2.1805) * Math.pow(h, 0.4361), carbonFactor: 0.5184, h: [3.95, -2.8], age: d => d * 2.3 + 4 },
  { name: '栎树', biomass: (x, d, h) => 0.07509 * Math.pow(d, 2.32637) * Math.pow(h, 0.33015), carbonFactor: 0.4827, h: [4.1, -3.2], age: d => d * 2 + 2 }
];
const STORAGE_KEYS = {
  garden: 'green_guardian_garden_records',
  points: 'green_guardian_points',
  treeHistory: 'green_guardian_tree_history_',
  treeComments: 'green_guardian_tree_comments_'
};
const pointActions = {
  measure: { name: '测量树木', points: 10 },
  upload: { name: '上传树木照片', points: 5 },
  comment: { name: '发表评论', points: 3 },
  share: { name: '分享碳汇证书', points: 5 }
};
const readJSON = (k, fallback) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
};
const writeJSON = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const nowText = () => new Date().toLocaleString('zh-CN', { hour12: false });
const co2ToPhoneCharge = kg => Math.round(kg * 120);
const co2ToCarKm = kg => Math.round(kg * 4.2);
function calcCarbon(treeName, diameter) {
  const model = TREE_MODELS.find(t => t.name === treeName);
  if (!model) throw new Error('未知树种');
  const D = Number(diameter);
  const H = model.h[0] * Math.log(D) + model.h[1];
  const base = D * D * Math.max(H, 1);
  const biomass = model.biomass(base, D, H);
  const carbonKg = biomass * model.carbonFactor * 44 / 12;
  const age = model.age(D);
  return { H, biomass, carbonKg, age };
}
function addPoints(actionKey, extra = {}) {
  const action = pointActions[actionKey];
  if (!action) return;
  const data = readJSON(STORAGE_KEYS.points, { total: 0, history: [] });
  data.total += action.points;
  data.history.unshift({ action: action.name, points: action.points, date: nowText(), ...extra });
  writeJSON(STORAGE_KEYS.points, data);
}
function renderNav(active) {
  const items = [
    ['index.html', '计算'], ['health.html', '健康'], ['tree.html', '一树一码'], ['garden.html', '游园'], ['points.html', '积分']
  ];
  document.querySelector('.bottom-nav').innerHTML = items.map(([href, txt]) =>
    `<a class="${active === href ? 'active' : ''}" href="${href}">${txt}</a>`).join('');
}
