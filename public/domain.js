export function todaySofia(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sofia', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = type => parts.find(p => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export function daysLeft(date, today = todaySofia()) { return Math.round((Date.parse(date) - Date.parse(today)) / 86400000); }
export function validateSubscription(value) {
  const name = String(value.name || '').trim();
  const expires = String(value.expires || '');
  if (!name || name.length > 120) throw new Error('Името трябва да е между 1 и 120 символа.');
  if (!Number.isSafeInteger(value.cents) || value.cents < 0 || value.cents > 100000000) throw new Error('Въведи валидна цена до 1 000 000 €.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expires) || !Number.isFinite(Date.parse(expires)) || new Date(expires).toISOString().slice(0,10) !== expires || expires < '2000-01-01' || expires > '2100-12-31') throw new Error('Въведи валидна дата между 2000 и 2100 г.');
  if (typeof value.active !== 'boolean') throw new Error('Невалиден статус.');
  return { name, cents: value.cents, expires, active: value.active };
}
export function totalCents(items) { return items.reduce((total,s) => total + (s.active ? s.cents : 0),0); }

export function parseBackup(value) {
  if (!value || value.format !== 'subtrack' || value.version !== 1 || !Array.isArray(value.subscriptions) || value.subscriptions.length > 500) {
    throw new Error('Избери SubTrack JSON архив с до 500 абонамента.');
  }
  return value.subscriptions.map(item => {
    if (!item || typeof item !== 'object') throw new Error('Невалиден абонамент в архива.');
    return validateSubscription(item);
  });
}
export function subscriptionKey(item) {
  return JSON.stringify([item.name.trim().toLocaleLowerCase('bg'), item.cents, item.expires, item.active]);
}
export function uniqueImports(items, existing) {
  const seen = new Set(existing.map(subscriptionKey));
  return items.filter(item => {
    const key = subscriptionKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
