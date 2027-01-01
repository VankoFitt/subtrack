import { parseBackup, uniqueImports } from '../public/domain.js';
import { daysLeft, todaySofia, validateSubscription } from './domain.js';
const json = (data, status=200) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}});
async function authenticated(request, env) {
  if (!env.APP_PASSWORD) return false;
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return false;
  try {
    const input = atob(header.slice(6));
    const actual = input.slice(input.indexOf(':')+1);
    const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
    const [a,b] = await Promise.all([hash(actual), hash(env.APP_PASSWORD)]);
    return a.reduce((v,x,i)=> v | (x ^ b[i]),0) === 0;
  } catch { return false; }
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (!env.APP_PASSWORD) return json({error:'Първо настрой APP_PASSWORD в Cloudflare.'},503);
    if (!await authenticated(request,env)) return json({error:'Невалидна парола.'},401);
    if (!['GET','HEAD'].includes(request.method) && request.headers.get('Origin') !== url.origin) return json({error:'Невалиден източник.'},403);
    try {
      if (url.pathname === '/api/data' && request.method === 'GET') {
        const {results} = await env.DB.prepare('SELECT * FROM subscriptions ORDER BY rowid').all();
        const settings = await env.DB.prepare('SELECT email FROM settings WHERE id=1').first();
        return json({subscriptions:results.map(s=>({...s,active:!!s.active})),email:settings.email,emailConfigured:!!(env.RESEND_API_KEY && env.EMAIL_FROM)});
      }
      if (url.pathname === '/api/import' && request.method === 'POST') {
        const raw = await request.text();
        if (new TextEncoder().encode(raw).length > 1000000) return json({error:'Архивът трябва да е до 1 MB.'},400);
        let items;
        try { items = parseBackup(JSON.parse(raw)); }
        catch (error) { return json({error:error instanceof SyntaxError ? 'Невалиден JSON архив.' : error.message},400); }
        const {results} = await env.DB.prepare('SELECT * FROM subscriptions ORDER BY rowid').all();
        const fresh = uniqueImports(items, results.map(item => ({...item, active:!!item.active})));
        if (fresh.length) await env.DB.batch(fresh.map(item => env.DB.prepare('INSERT INTO subscriptions(id,name,cents,expires,active) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),item.name,item.cents,item.expires,+item.active)));
        return json({added:fresh.length, skipped:items.length-fresh.length});
      }
      if (url.pathname === '/api/settings' && request.method === 'PUT') {
        const {email} = await request.json();
        if (typeof email !== 'string' || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return json({error:'Невалиден имейл.'},400);
        await env.DB.prepare('UPDATE settings SET email=? WHERE id=1').bind(email.trim()).run();
        return json({ok:true});
      }
      if (url.pathname === '/api/subscriptions' && request.method === 'POST') {
        const s = validateSubscription(await request.json()); const id = crypto.randomUUID();
        await env.DB.prepare('INSERT INTO subscriptions(id,name,cents,expires,active) VALUES(?,?,?,?,?)').bind(id,s.name,s.cents,s.expires,+s.active).run();
        return json({id},201);
      }
      const match = url.pathname.match(/^\/api\/subscriptions\/([a-f0-9-]{36})$/);
      if (match && request.method === 'PUT') {
        const s = validateSubscription(await request.json());
        const r = await env.DB.prepare('UPDATE subscriptions SET name=?,cents=?,expires=?,active=? WHERE id=?').bind(s.name,s.cents,s.expires,+s.active,match[1]).run();
        return r.meta.changes ? json({ok:true}) : json({error:'Абонаментът не е намерен.'},404);
      }
      if (match && request.method === 'DELETE') {
        await env.DB.batch([env.DB.prepare('DELETE FROM subscriptions WHERE id=?').bind(match[1]),env.DB.prepare('DELETE FROM reminders WHERE subscription_id=?').bind(match[1])]);
        return json({ok:true});
      }
      return json({error:'Невалиден адрес.'},404);
    } catch(e) { return json({error: e instanceof SyntaxError ? 'Невалидни данни.' : (e.message.startsWith('Въведи') || e.message.startsWith('Името') || e.message==='Невалиден статус.' ? e.message : 'Неуспешна операция. Провери базата данни.')},400); }
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(sendReminders(env)); }
};
export async function sendReminders(env) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return;
  const {email} = await env.DB.prepare('SELECT email FROM settings WHERE id=1').first();
  if (!email) return;
  const today = todaySofia();
  // Five grouped messages at most per run: keeps external calls inside the Free plan budget.
  const {results} = await env.DB.prepare(`SELECT s.* FROM subscriptions s WHERE active=1 AND expires>? AND expires<=date(?, '+5 days') AND NOT EXISTS (SELECT 1 FROM reminders r WHERE r.subscription_id=s.id AND r.expires=s.expires AND r.days=CAST(julianday(s.expires)-julianday(?) AS INTEGER) AND r.recipient=?)`).bind(today,today,today,email).all();
  for (let days=1; days<=5; days++) {
    const due = results.filter(s=>daysLeft(s.expires,today)===days);
    if (!due.length) continue;
    const keyBytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${today}/${days}/${email}/${due.map(s=>s.id).sort().join(',')}`));
    const key = Array.from(new Uint8Array(keyBytes),b=>b.toString(16).padStart(2,'0')).join('');
    const response = await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({from:env.EMAIL_FROM,to:[email],subject:`SubTrack: ${due.length===1 ? due[0].name : due.length+' subscriptions'} expires in ${days} day${days===1?'':'s'}`,text:`Hello,\n\n${due.map(s=>`Your ${s.name} subscription expires in ${days} day${days===1?'':'s'}, on ${s.expires}.\nPlan price: €${(s.cents/100).toFixed(2)} per month.`).join('\n\n')}\n\nPlease take a look.\n\nBest regards from SubTrack :)`})});
    if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
    await env.DB.batch(due.map(s=>env.DB.prepare('INSERT OR IGNORE INTO reminders(subscription_id,expires,days,recipient) VALUES(?,?,?,?)').bind(s.id,s.expires,days,email)));
  }
}
