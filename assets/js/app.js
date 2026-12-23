/* ============================================================
 * 环球欢迎页 —— 按国家展示不同内容 + 二维码访问
 * 纯前端实现：IP 地理定位（多源容错）+ 手动切换 + 本地二维码生成
 * ============================================================ */

/* ---------- 国家/地区内容库（可随意增删改） ---------- */
/* 字段说明：
 *   nameZh/nameEn 名称；flag 旗帜 emoji；greeting 本地语言问候；
 *   welcome 欢迎语；capital 首都；currency 货币；languages 语言；
 *   timezone IANA 时区（用于显示实时当地时间）；fact 小知识；tip 到访提示
 */
const COUNTRY_DATA = {
  CN: { nameZh:'中国', nameEn:'China', flag:'🇨🇳', greeting:'你好', welcome:'欢迎来到我们的网站！', capital:'北京', currency:'人民币 (CNY ¥)', languages:'中文（普通话）', timezone:'Asia/Shanghai', fact:'中国是四大文明古国之一，拥有长城、故宫等世界文化遗产。', tip:'全国统一使用北京时间（UTC+8）。' },
  US: { nameZh:'美国', nameEn:'United States', flag:'🇺🇸', greeting:'Hello', welcome:'Welcome to our website!', capital:'华盛顿特区', currency:'美元 (USD $)', languages:'英语', timezone:'America/New_York', fact:'美国是典型的移民国家，汇聚了世界各地的美食与文化。', tip:'美国本土横跨东部、中部、山区、太平洋四个时区。' },
  GB: { nameZh:'英国', nameEn:'United Kingdom', flag:'🇬🇧', greeting:'Hello', welcome:'Welcome to our website!', capital:'伦敦', currency:'英镑 (GBP £)', languages:'英语', timezone:'Europe/London', fact:'“大本钟”其实指的是钟楼里那口最大的铜钟的名字。', tip:'英国使用格林尼治时间（GMT/UTC+0），夏季实行夏令时。' },
  JP: { nameZh:'日本', nameEn:'Japan', flag:'🇯🇵', greeting:'こんにちは', welcome:'ようこそ、当サイトへ！', capital:'东京', currency:'日元 (JPY ¥)', languages:'日语', timezone:'Asia/Tokyo', fact:'日本新干线时速可达 320 公里，以准点闻名世界。', tip:'日本全国统一使用日本时间（UTC+9）。' },
  KR: { nameZh:'韩国', nameEn:'South Korea', flag:'🇰🇷', greeting:'안녕하세요', welcome:'우리 사이트에 오신 것을 환영합니다!', capital:'首尔', currency:'韩元 (KRW ₩)', languages:'韩语', timezone:'Asia/Seoul', fact:'韩语（训民正音）创制于 1443 年，是一套科学设计的表音文字。', tip:'韩国使用韩国时间（UTC+9）。' },
  FR: { nameZh:'法国', nameEn:'France', flag:'🇫🇷', greeting:'Bonjour', welcome:'Bienvenue sur notre site !', capital:'巴黎', currency:'欧元 (EUR €)', languages:'法语', timezone:'Europe/Paris', fact:'法国是全球接待国际游客最多的国家之一，埃菲尔铁塔是它的标志。', tip:'法国使用中欧时间（UTC+1），夏季实行夏令时。' },
  DE: { nameZh:'德国', nameEn:'Germany', flag:'🇩🇪', greeting:'Hallo', welcome:'Willkommen auf unserer Website!', capital:'柏林', currency:'欧元 (EUR €)', languages:'德语', timezone:'Europe/Berlin', fact:'慕尼黑啤酒节每年吸引数百万人，是世界上最盛大的民间节日。', tip:'德国使用中欧时间（UTC+1）。' },
  ES: { nameZh:'西班牙', nameEn:'Spain', flag:'🇪🇸', greeting:'¡Hola!', welcome:'¡Bienvenido a nuestro sitio web!', capital:'马德里', currency:'欧元 (EUR €)', languages:'西班牙语', timezone:'Europe/Madrid', fact:'西班牙的番茄节（La Tomatina）每年要扔掉上百吨番茄。', tip:'西班牙使用中欧时间（UTC+1）。' },
  IT: { nameZh:'意大利', nameEn:'Italy', flag:'🇮🇹', greeting:'Ciao', welcome:'Benvenuto sul nostro sito!', capital:'罗马', currency:'欧元 (EUR €)', languages:'意大利语', timezone:'Europe/Rome', fact:'意大利拥有世界上最多的世界遗产之一，罗马斗兽场距今已有近两千年。', tip:'意大利使用中欧时间（UTC+1）。' },
  BR: { nameZh:'巴西', nameEn:'Brazil', flag:'🇧🇷', greeting:'Olá', welcome:'Bem-vindo ao nosso site!', capital:'巴西利亚', currency:'雷亚尔 (BRL R$)', languages:'葡萄牙语', timezone:'America/Sao_Paulo', fact:'巴西的亚马逊雨林被称为“地球之肺”，是全球生物多样性最丰富的地区。', tip:'巴西国土辽阔，横跨多个时区。' },
  RU: { nameZh:'俄罗斯', nameEn:'Russia', flag:'🇷🇺', greeting:'Привет', welcome:'Добро пожаловать на наш сайт!', capital:'莫斯科', currency:'卢布 (RUB ₽)', languages:'俄语', timezone:'Europe/Moscow', fact:'俄罗斯横跨 11 个时区，是世界上面积最大的国家。', tip:'莫斯科时间比世界标准时间快 3 小时（UTC+3）。' },
  IN: { nameZh:'印度', nameEn:'India', flag:'🇮🇳', greeting:'नमस्ते', welcome:'हमारी वेबसाइट पर स्वागत है!', capital:'新德里', currency:'印度卢比 (INR ₹)', languages:'印地语、英语', timezone:'Asia/Kolkata', fact:'印度的泰姬陵是世界七大奇迹之一，被誉为“大理石之梦”。', tip:'印度全国统一使用印度时间（UTC+5:30）。' },
  AU: { nameZh:'澳大利亚', nameEn:'Australia', flag:'🇦🇺', greeting:"G'day", welcome:'Welcome to our website!', capital:'堪培拉', currency:'澳元 (AUD A$)', languages:'英语', timezone:'Australia/Sydney', fact:'澳大利亚拥有袋鼠、考拉等独特野生动物，这里季节与北半球相反。', tip:'澳大利亚东部使用东八区以东的时间，注意时差。' },
  CA: { nameZh:'加拿大', nameEn:'Canada', flag:'🇨🇦', greeting:'Hello', welcome:'Welcome to our website!', capital:'渥太华', currency:'加元 (CAD C$)', languages:'英语、法语', timezone:'America/Toronto', fact:'加拿大的枫糖浆产量占世界绝大部分，枫叶是其象征。', tip:'加拿大横跨多个时区。' },
  AE: { nameZh:'阿联酋', nameEn:'United Arab Emirates', flag:'🇦🇪', greeting:'مرحبا', welcome:'أهلاً بك على موقعنا!', capital:'阿布扎比', currency:'迪拉姆 (AED)', languages:'阿拉伯语', timezone:'Asia/Dubai', fact:'阿联酋的哈利法塔高 828 米，是目前世界第一高楼。', tip:'阿联酋使用海湾标准时间（UTC+4）。' },
  SA: { nameZh:'沙特阿拉伯', nameEn:'Saudi Arabia', flag:'🇸🇦', greeting:'مرحبا', welcome:'أهلاً بك في موقعنا!', capital:'利雅得', currency:'里亚尔 (SAR)', languages:'阿拉伯语', timezone:'Asia/Riyadh', fact:'沙特拥有大片沙漠，麦加是伊斯兰教的第一圣城。', tip:'沙特使用阿拉伯标准时间（UTC+3）。' },
  TR: { nameZh:'土耳其', nameEn:'Turkey', flag:'🇹🇷', greeting:'Merhaba', welcome:'Sitemize hoş geldiniz!', capital:'安卡拉', currency:'里拉 (TRY ₺)', languages:'土耳其语', timezone:'Europe/Istanbul', fact:'土耳其横跨欧亚两洲，伊斯坦布尔是唯一地跨两大洲的城市。', tip:'土耳其使用土耳其时间（UTC+3）。' },
  NL: { nameZh:'荷兰', nameEn:'Netherlands', flag:'🇳🇱', greeting:'Hallo', welcome:'Welkom op onze website!', capital:'阿姆斯特丹', currency:'欧元 (EUR €)', languages:'荷兰语', timezone:'Europe/Amsterdam', fact:'荷兰以风车、郁金香和低地围海造田闻名于世。', tip:'荷兰使用中欧时间（UTC+1）。' },
  CH: { nameZh:'瑞士', nameEn:'Switzerland', flag:'🇨🇭', greeting:'Grüezi', welcome:'Willkommen auf unserer Website!', capital:'伯尔尼', currency:'瑞士法郎 (CHF)', languages:'德语、法语、意大利语', timezone:'Europe/Zurich', fact:'瑞士以精密钟表、银行业和阿尔卑斯山风光著称。', tip:'瑞士使用中欧时间（UTC+1）。' },
  SE: { nameZh:'瑞典', nameEn:'Sweden', flag:'🇸🇪', greeting:'Hej', welcome:'Välkommen till vår webbplats!', capital:'斯德哥尔摩', currency:'克朗 (SEK kr)', languages:'瑞典语', timezone:'Europe/Stockholm', fact:'宜家（IKEA）、Spotify 等知名品牌都来自瑞典。', tip:'瑞典使用中欧时间（UTC+1）。' },
  MX: { nameZh:'墨西哥', nameEn:'Mexico', flag:'🇲🇽', greeting:'¡Hola!', welcome:'¡Bienvenido a nuestro sitio web!', capital:'墨西哥城', currency:'比索 (MXN $)', languages:'西班牙语', timezone:'America/Mexico_City', fact:'墨西哥是玉米和巧克力的故乡，亡灵节色彩斑斓。', tip:'墨西哥主要使用中部时间。' },
  SG: { nameZh:'新加坡', nameEn:'Singapore', flag:'🇸🇬', greeting:'你好', welcome:'欢迎来到我们的网站！', capital:'（城市国家）', currency:'新元 (SGD S$)', languages:'英语、华语、马来语、淡米尔语', timezone:'Asia/Singapore', fact:'新加坡以整洁的城市环境和多元美食闻名，鱼尾狮是它的标志。', tip:'新加坡使用新加坡时间（UTC+8）。' },
  TH: { nameZh:'泰国', nameEn:'Thailand', flag:'🇹🇭', greeting:'สวัสดี', welcome:'ยินดีต้อนรับสู่เว็บไซต์ของเรา!', capital:'曼谷', currency:'泰铢 (THB ฿)', languages:'泰语', timezone:'Asia/Bangkok', fact:'泰国被称为“微笑之国”，大皇宫与金碧辉煌的寺庙是旅游胜地。', tip:'泰国使用印度支那时间（UTC+7）。' },
  ID: { nameZh:'印度尼西亚', nameEn:'Indonesia', flag:'🇮🇩', greeting:'Halo', welcome:'Selamat datang di situs kami!', capital:'雅加达', currency:'印尼盾 (IDR Rp)', languages:'印尼语', timezone:'Asia/Jakarta', fact:'印尼是世界上最大的群岛国家，拥有超过 17000 个岛屿。', tip:'印尼横跨三个时区。' },
};

/* 未匹配到定制内容时使用的通用内容 */
const DEFAULT_DATA = {
  nameZh:'国际访客', nameEn:'International', flag:'🌍',
  greeting:'Hello', welcome:'Welcome to our website!',
  capital:'—', currency:'—', languages:'英语', timezone:'UTC',
  fact:'无论你来自哪个国家，都欢迎你的访问！',
  tip:'用页面上方的下拉框选择国家，可查看对应的本地化内容。',
};

/* ---------- 设备/认证标签（中国 → 华为 RRU；其余所有国家 → 泰国 NBTC 佛头标） ---------- */
const CERT_LABELS = {
  CN: {
    img: 'assets/img/huawei-rru-label.jpg',
    title: '📟 华为 RRU 设备标签',
    desc: '华为 RRU5909 射频拉远单元（Remote Radio Unit）机身上的设备铭牌：标注型号、电源额定值 -48V DC / 13A、整机约 15kg、IP65 防护等级，以及 CE / EAC 等认证标志与序列号条码。',
  },
  OTHER: {
    img: 'assets/img/nbtc-class-b.png',
    title: '🇹🇭 泰国 NBTC Class B 佛头标',
    desc: '泰国 NBTC（国家广播和电信委员会）对 Class B（中低风险）电信设备的合格标志：左侧为加冕的 Garuda（กสทช.）徽标，头部形似佛头，业内俗称“佛头标”；右侧为 CLASS B 等级与 NTC ID 编号。',
  },
};

/* ---------- 工具函数 ---------- */
const $ = (id) => document.getElementById(id);
const SESSION_KEY = 'global-site:manual-country';

function timeoutFetch(url, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(t));
}

/* ---------- 国家定位（多数据源容错） ---------- */
const GEO_PROVIDERS = [
  {
    name: 'IP 定位 · ipwho.is',
    run: async () => {
      const r = await timeoutFetch('https://ipwho.is/', 6000);
      const j = await r.json();
      if (j && j.success !== false && j.country_code) return { code: j.country_code, country: j.country };
      throw new Error('bad');
    },
  },
  {
    name: 'IP 定位 · ipapi.co',
    run: async () => {
      const r = await timeoutFetch('https://ipapi.co/json/', 6000);
      const j = await r.json();
      if (j && !j.error && j.country_code) return { code: j.country_code, country: j.country_name };
      throw new Error('bad');
    },
  },
  {
    name: 'IP 定位 · ip-api.com',
    run: async () => {
      const r = await timeoutFetch('http://ip-api.com/json/?fields=status,country,countryCode', 6000);
      const j = await r.json();
      if (j && j.status === 'success' && j.countryCode) return { code: j.countryCode, country: j.country };
      throw new Error('bad');
    },
  },
];

async function detectCountry() {
  for (const p of GEO_PROVIDERS) {
    try { return { ...(await p.run()), source: p.name }; } catch (_) { /* 换下一个源 */ }
  }
  return { code: null, source: '未能定位（使用通用内容）' };
}

/* ---------- 渲染 ---------- */
let clockTimer = null;

function startClock(timezone) {
  if (clockTimer) clearInterval(clockTimer);
  const el = $('localtime');
  const render = () => {
    try {
      el.textContent = new Intl.DateTimeFormat('zh-CN', {
        timeZone: timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }).format(new Date());
    } catch (_) { el.textContent = '—'; }
  };
  render();
  clockTimer = setInterval(render, 1000);
}

function renderCountry(code, sourceText, detectedName) {
  const data = COUNTRY_DATA[code] || DEFAULT_DATA;
  $('flag').textContent = data.flag;
  $('greeting').textContent = data.greeting;
  $('welcome').textContent = data.welcome;
  const zh = data.nameZh, en = data.nameEn;
  const hasLocal = zh && zh !== '国际访客';
  $('countryName').textContent = hasLocal ? `${zh} · ${en}` : (detectedName || en || '');
  $('cap').textContent = data.capital;
  $('currency').textContent = data.currency;
  $('languages').textContent = data.languages;
  $('timezone').textContent = data.timezone;
  $('fact').textContent = data.fact;
  $('tip').textContent = data.tip;
  $('detectSource').textContent = sourceText || '';
  startClock(data.timezone);

  // 设备/认证标签：中国显示华为 RRU 设备标签，其余所有国家（含未匹配到的）显示泰国 NBTC 佛头标
  const cert = code === 'CN' ? CERT_LABELS.CN : CERT_LABELS.OTHER;
  const certCard = $('certCard');
  certCard.hidden = false;
  $('certTitle').textContent = cert.title;
  $('certDesc').textContent = cert.desc;
  $('certImg').src = cert.img;
}

/* ---------- 二维码 ---------- */
function renderQR(text) {
  const canvas = $('qrCanvas');
  const qr = qrcode(0, 'H');           // 0 = 自动选择版本，H = 最高容错
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  const quiet = 4;                      // 静区（便于扫描）
  const total = count + quiet * 2;
  const scale = Math.max(4, Math.floor(560 / total));
  const size = total * scale;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#111111';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
    }
  }
  $('qrText').textContent = text;
}

function currentUrl() {
  const input = $('qrUrl').value.trim();
  return input || window.location.href;
}

/* ---------- 初始化 ---------- */
function buildSelector() {
  const sel = $('countrySelect');
  const auto = document.createElement('option');
  auto.value = '__auto';
  auto.textContent = '自动检测（按来访 IP）';
  sel.appendChild(auto);

  const codes = Object.keys(COUNTRY_DATA).sort((a, b) =>
    COUNTRY_DATA[a].nameZh.localeCompare(COUNTRY_DATA[b].nameZh, 'zh'));
  for (const code of codes) {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = `${COUNTRY_DATA[code].flag} ${COUNTRY_DATA[code].nameZh} ${COUNTRY_DATA[code].nameEn}`;
    sel.appendChild(opt);
  }
}

async function applyAuto() {
  $('detectSource').textContent = '正在检测…';
  const result = await detectCountry();
  const manual = sessionStorage.getItem(SESSION_KEY);
  if (manual) return; // 检测期间用户已手动选择，放弃自动结果
  renderCountry(result.code, result.source, result.country);
}

function init() {
  buildSelector();

  // 二维码默认指向当前地址
  $('qrUrl').value = window.location.href;
  renderQR(currentUrl());

  // 事件绑定
  $('qrUrl').addEventListener('input', () => renderQR(currentUrl()));
  $('useCurrentUrl').addEventListener('click', () => {
    $('qrUrl').value = window.location.href;
    renderQR(currentUrl());
  });
  $('downloadQR').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'qrcode.png';
    a.href = $('qrCanvas').toDataURL('image/png');
    a.click();
  });
  $('copyUrl').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentUrl());
      $('copyUrl').textContent = '✅ 已复制';
      setTimeout(() => ($('copyUrl').textContent = '📋 复制网址'), 1500);
    } catch (_) {
      window.prompt('请手动复制网址：', currentUrl());
    }
  });
  $('countrySelect').addEventListener('change', (e) => {
    const v = e.target.value;
    if (v === '__auto') {
      sessionStorage.removeItem(SESSION_KEY);
      applyAuto();
    } else {
      sessionStorage.setItem(SESSION_KEY, v);
      const src = `手动选择 · ${COUNTRY_DATA[v] ? COUNTRY_DATA[v].nameZh : v}`;
      renderCountry(v, src);
    }
  });

  // 若本次会话已有手动选择，则恢复；否则自动检测
  const saved = sessionStorage.getItem(SESSION_KEY);
  if (saved && COUNTRY_DATA[saved]) {
    $('countrySelect').value = saved;
    renderCountry(saved, `手动选择 · ${COUNTRY_DATA[saved].nameZh}`);
  } else {
    applyAuto();
  }
}

document.addEventListener('DOMContentLoaded', init);