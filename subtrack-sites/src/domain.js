export function todaySofia(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sofia', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = type => parts.find(p => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export function daysLeft(date, today = todaySofia()) { return Math.round((Date.parse(date) - Date.parse(today)) / 86400000); }
export function addPeriod(date, months) {
  const [year, month, day] = String(date).split('-').map(Number);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day) || !Number.isInteger(months)) throw new Error('Невалиден период.');
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}
export function addDays(date, days) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date)) || !Number.isInteger(days)) throw new Error('Невалиден период.');
  const target = new Date(date + 'T00:00:00Z');
  if (Number.isNaN(target.getTime()) || target.toISOString().slice(0, 10) !== date) throw new Error('Невалиден период.');
  target.setUTCDate(target.getUTCDate() + days);
  return target.toISOString().slice(0, 10);
}
export const CATEGORIES = ['Развлечение', 'Софтуер', 'Облак', 'Фитнес', 'Комуникация', 'Обучение', 'Друго'];
const CATEGORY_RULES = [
  ['Софтуер', ['m365 basic', 'm365 personal', 'm365 family', 'm365 premium', 'microsoft copilot pro', 'copilot for microsoft 365', 'adobe creative cloud all apps', 'adobe photoshop plan', 'adobe lightroom plan', 'adobe illustrator plan', 'github copilot pro', 'github copilot business', 'github copilot enterprise']],
  ['Развлечение', ['netflix', 'spotify', 'youtube premium', 'youtube music', 'disney plus', 'hulu', 'amazon prime video', 'prime video', 'amazon music unlimited', 'apple music', 'apple tv plus', 'hbo max', 'max ad free', 'max ultimate', 'max with ads', 'paramount plus', 'peacock', 'deezer', 'tidal', 'crunchyroll', 'funimation', 'xbox game pass', 'game pass core', 'game pass ultimate', 'pc game pass', 'playstation plus', 'ps plus', 'nintendo switch online', 'ea play', 'ubisoft plus', 'audible plus', 'audible premium plus', 'dazn', 'f1 tv pro', 'nba league pass', 'ufc fight pass', 'qq music', 'kugou music', 'kuwo music', 'tencent music', 'ximalaya vip', 'siriusxm', 'sirius xm', 'siriusxm platinum', 'siriusxm music and entertainment', 'pandora plus', 'pandora premium', 'iqiyi vip', 'iqiyi premium', 'tencent video vip', 'wetv vip', 'youtube tv', 'espn plus', 'sling tv', 'dish tv', 'fubo tv', 'fubo pro', 'fubo elite', 'fubo latino', 'discovery plus', 'amc plus', 'curiosity stream'], ['max', 'youtube', 'disney', 'hbo', 'audible', 'iqiyi', 'fubo', 'fubotv', 'starz', 'britbox', 'mubi', 'shudder', 'curiositystream']],
  ['Софтуер', ['microsoft 365', 'office 365', 'adobe creative cloud', 'adobe acrobat pro', 'adobe photography plan', 'github copilot', 'github team', 'github enterprise', 'google workspace business starter', 'google workspace business standard', 'google workspace business plus', 'google workspace enterprise standard', 'google workspace enterprise plus', 'gemini enterprise', 'atlassian cloud standard', 'atlassian cloud premium', 'jira standard', 'jira premium', 'jira enterprise', 'confluence standard', 'confluence premium', 'confluence enterprise', 'asana starter', 'asana advanced', 'asana enterprise', 'asana enterprise plus', 'chatgpt plus', 'chatgpt pro', 'chatgpt', 'notion', 'canva pro', 'canva', 'jetbrains', 'grammarly premium', 'grammarly pro', 'figma professional', 'figma organization', 'claude pro', 'claude max', 'claude team', 'perplexity pro', 'midjourney', '1password', 'bitwarden premium', 'lastpass premium', 'lastpass families', 'lastpass business', 'lastpass business max', 'dashlane premium', 'dashlane friends and family', 'dashlane business', 'keeper unlimited', 'keeper family', 'keeper business', 'roboform premium', 'roboform everywhere', 'roboform family', 'roboform business', 'nordvpn', 'expressvpn', 'surfshark', 'norton 360', 'norton antivirus plus', 'avast premium security', 'avast one premium', 'avg internet security', 'avg ultimate', 'avira prime', 'ccleaner professional', 'mcafee plus', 'mcafee total protection', 'mcafee livesafe', 'eset home security essential', 'eset home security premium', 'eset home security ultimate', 'eset nod32 antivirus', 'eset internet security', 'kaspersky premium', 'kaspersky plus', 'kaspersky standard', 'kaspersky vpn secure connection', 'kaspersky antivirus', 'malwarebytes premium security', 'malwarebytes premium', 'malwarebytes privacy vpn'], ['adobe', 'github', 'google workspace', 'gemini enterprise', 'atlassian', 'jira', 'confluence', 'asana', 'lastpass', 'dashlane', 'keeper', 'roboform', 'norton', 'avast', 'avg', 'avira', 'ccleaner', 'mcafee', 'eset', 'kaspersky', 'malwarebytes']],
  ['Облак', ['icloud plus', 'google one', 'dropbox plus', 'dropbox professional', 'dropbox family', 'dropbox business', 'microsoft onedrive', 'onedrive personal', 'onedrive family', 'pcloud premium', 'pcloud premium plus', 'pcloud family', 'mega pro', 'box personal pro', 'box business', 'box business plus', 'box enterprise', 'backblaze personal backup', 'backblaze computer backup', 'backblaze business backup', 'idrive personal', 'idrive team', 'idrive business', 'sync com solo professional', 'sync com teams standard', 'sync com teams unlimited'], ['icloud', 'dropbox', 'onedrive', 'pcloud', 'mega', 'box', 'backblaze', 'idrive', 'sync com']],
  ['Фитнес', ['strava subscription', 'strava individual plan', 'strava family plan', 'fitbit premium', 'peloton all access membership', 'peloton app plus', 'peloton app one', 'peloton guide membership', 'freeletics coach', 'freeletics training coach', 'myfitnesspal premium', 'myfitnesspal premium plus', 'apple fitness plus', 'garmin connect plus', 'zwift membership', 'zwift monthly membership', 'centr monthly', 'centr annual', 'les mills plus', 'gym', 'fitness', 'фитнес', 'зала'], ['strava', 'fitbit', 'peloton', 'freeletics', 'myfitnesspal', 'zwift', 'centr']],
  ['Комуникация', ['zoom pro', 'zoom workplace pro', 'zoom workplace business', 'zoom workplace business plus', 'zoom workplace enterprise', 'zoom phone pro', 'zoom rooms', 'slack pro', 'slack business plus', 'slack enterprise grid', 'microsoft teams essentials', 'microsoft teams premium', 'microsoft teams phone standard', 'microsoft teams rooms pro', 'discord nitro', 'discord nitro basic', 'discord nitro monthly', 'discord nitro annual', 'telegram premium', 'telegram premium monthly', 'telegram premium annual', 'viber plus', 'viber plus monthly', 'viber plus annual', 'webex meet', 'webex suite', 'webex calling professional', 'webex webinars'], ['zoom', 'slack', 'microsoft teams', 'discord', 'telegram', 'viber', 'webex']],
  ['Обучение', ['coursera plus', 'coursera plus monthly', 'coursera plus annual', 'udemy personal plan', 'super duolingo', 'super duolingo family plan', 'duolingo max', 'duolingo max family plan', 'duolingo family plan', 'skillshare annual membership', 'skillshare monthly membership', 'masterclass standard', 'masterclass plus', 'masterclass premium', 'babbel app', 'babbel self study', 'babbel group plan', 'linkedin learning', 'brilliant premium', 'rosetta stone lifetime', 'rosetta stone 3 month', 'rosetta stone 12 month', 'codecademy pro', 'pluralsight', 'datacamp', 'обучение', 'курс'], ['coursera', 'udemy', 'duolingo', 'skillshare', 'masterclass', 'babbel', 'rosetta stone']],
];
function normalizeServiceName(name) {
  return String(name || '').normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('bg-BG')
    .replace(/\+/g, ' plus ').replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
export function inferCategory(name) {
  const value = normalizeServiceName(name);
  const padded = ` ${value} `;
  return CATEGORY_RULES.find(([, aliases, exact = []]) =>
    exact.includes(value) || aliases.some(alias => padded.includes(` ${alias} `))
  )?.[0] || 'Друго';
}
export function resolveCategory(subscription) {
  return CATEGORIES.includes(subscription?.category) ? subscription.category : inferCategory(subscription?.name);
}
export function validateSubscription(value) {
  const name = String(value.name || '').trim();
  const expires = String(value.expires || '');
  if (!name || name.length > 120) throw new Error('Името трябва да е между 1 и 120 символа.');
  if (!Number.isSafeInteger(value.cents) || value.cents < 0 || value.cents > 100000000) throw new Error('Въведи валидна цена до 1 000 000 €.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expires) || !Number.isFinite(Date.parse(expires)) || new Date(expires).toISOString().slice(0,10) !== expires || expires < '2000-01-01' || expires > '2100-12-31') throw new Error('Въведи валидна дата между 2000 и 2100 г.');
  if (typeof value.active !== 'boolean') throw new Error('Невалиден статус.');
  const category = value.category === undefined ? undefined : String(value.category);
  if (category !== undefined && category !== '' && !CATEGORIES.includes(category)) throw new Error('Избери валидна категория.');
  const profileUrl = value.profile_url === undefined ? undefined : normalizeProfileUrl(value.profile_url);
  return { name, cents: value.cents, expires, active: value.active, category, profileUrl };
}
export function normalizeProfileUrl(value) {
  const input = String(value ?? '').trim();
  if (!input) return '';
  const url = URL.parse(input);
  if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.href.length > 2048) {
    throw new Error('Въведи валиден линк към профила, започващ с https:// или http://.');
  }
  return url.href;
}
export function totalCents(items) { return items.reduce((total,s) => total + (s.active ? s.cents : 0),0); }
export function saveLocalJson(storage, key, value) {
  try { storage.setItem(key, JSON.stringify(value)); }
  catch { throw new Error('Промените не могат да се запазят в този браузър. Провери дали локалното хранилище е разрешено.'); }
}
