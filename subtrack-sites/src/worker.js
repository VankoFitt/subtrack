import { daysLeft, todaySofia, validateSubscription } from './domain.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error,status=400)=>json({error},status);
const bytes=s=>new TextEncoder().encode(s);
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',bytes(s)));
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
async function passwordHash(password,salt){
  const key=await crypto.subtle.importKey('raw',bytes(password),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-512',salt:bytes(salt),iterations:100000},key,256));
}
function equal(a,b){
  if(!a||!b||a.length!==b.length)return false;
  let diff=0;
  for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
async function mail(env,email,subject,text,key){
  if(!env.RESEND_API_KEY||!env.EMAIL_FROM)throw Error('config');
  const response=await fetch('https://api.resend.com/emails',{method:'POST',
    headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':key},
    body:JSON.stringify({from:env.EMAIL_FROM,to:[email],subject,text})});
  if(!response.ok)throw Error('provider');
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
  const path=url.pathname.slice(5),method=request.method,now=Date.now();
  const q=(sql,...args)=>args.length?env.DB.prepare(sql).bind(...args):env.DB.prepare(sql);
  const siteId=request.headers.get('oai-authenticated-user-id');
  const owner=async()=>!!siteId&&!!(await q("SELECT 1 FROM settings WHERE id=1 AND email<>'' AND lower(email)=lower(?)",request.headers.get('oai-authenticated-user-email')||'').first());
  async function allowed(label,max){
    const bucket=await digest(label+':'+Math.floor(now/900000));
    const r=await q('INSERT INTO rate_limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits',bucket,now+900000).first();
    return r.hits<=max;
  }
  async function session(id){
    const token=random();
    await q('INSERT INTO sessions VALUES(?,?,?)',await digest(token),id,now+7*86400000).run();
    return json({token});
  }
  try{
    if(path==='reminders/run'&&method==='POST'){
      // Only the linked scheduler can read the single-use nonce via the private Sites database tools.
      if(siteId||request.headers.get('Origin')||request.headers.get('X-SubTrack-Job')!=='reminders')return fail('denied',403);
      const nonce=request.headers.get('X-SubTrack-Nonce')||'';
      if(!/^[a-f0-9]{64}$/.test(nonce))return fail('denied',403);
      const consumed=await q("UPDATE reminder_job SET nonce=lower(hex(randomblob(32))) WHERE id=1 AND nonce=?",nonce).run();
      if(!consumed.meta.changes)return fail('denied',403);
      if(!env.RESEND_API_KEY||!env.EMAIL_FROM)return fail('mail',503);
      try{await sendReminders(env);return json({ok:true});}catch{return fail('mail',502);}
    }
    if(method!=='GET'&&request.headers.get('Origin') !== url.origin)return fail('denied',403);
    if(path==='owner'&&method==='GET')return json({available:await owner()});
    if(path==='owner'&&method==='POST')return await owner()?await session('owner'):fail('denied',403);
    if((path==='register'||path==='login')&&method==='POST'){
      const {username,password}=await request.json();
      const name=typeof username==='string'?username.normalize('NFKC').trim().toLowerCase():'';
      if(!/^[\p{L}\p{N}_.-]{3,32}$/u.test(name)||typeof password!=='string'||password.length<12||password.length>128)return fail('format');
      if(!await allowed('user:'+name,10)||!await allowed('origin:'+(siteId||request.headers.get('cf-connecting-ip')||'guest'),35))return fail('slow',429);
      let user=await q('SELECT id,salt,password_hash FROM accounts WHERE username=?',name).first();
      const salt=user?.salt||random(), hash=await passwordHash(password,salt);
      if(path==='register'){
        const id=crypto.randomUUID();
        const r=await q('INSERT OR IGNORE INTO accounts(id,username,salt,password_hash) VALUES(?,?,?,?)',id,name,salt,hash).run();
        if(!r.meta.changes)return fail('taken',409);
        return await session(id);
      }
      if(!user||!equal(hash,user.password_hash))return fail('credentials',401);
      return await session(user.id);
    }
    const token=await digest(request.headers.get('X-SubTrack-Session')||'');
    const a=await q('SELECT a.* FROM accounts a JOIN sessions s ON a.id=s.account_id WHERE s.digest=? AND s.expires>?',token,now).first();
    if(!a||a.id==='owner'&&!await owner())return fail('expired',401);
    if(path==='logout'&&method==='POST'){
      await q('DELETE FROM sessions WHERE digest=?',token).run();
      return json({ok:true});
    }
    if(path==='data'&&method==='GET'){
      const {results}=await q('SELECT id,name,cents,expires,active,profile_url,category FROM subscriptions WHERE account_id=? ORDER BY rowid',a.id).all();
      return json({subscriptions:results.map(s=>({...s,active:!!s.active})),username:a.username,email:a.email,verified:!!a.verified,remindersEnabled:!!a.reminders_enabled,emailConfigured:!!(env.RESEND_API_KEY&&env.EMAIL_FROM)});
    }
    if(path==='settings'&&method==='PUT'){
      const {email,remindersEnabled=!!a.reminders_enabled,lang}=await request.json();
      if(typeof email!=='string'||email.length>254||email&&!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)||typeof remindersEnabled!=='boolean')return fail('address');
      const en=lang==='en',verified=email===a.email&&!!a.verified;
      const send=email&&!verified&&(email!==a.email||remindersEnabled);
      if(send&&(now-a.last_sent<60000||!await allowed('send:'+a.id,6)||!await allowed('target:'+email.toLowerCase(),6)))return fail('slow',429);
      const code=send?random().slice(0,10).toUpperCase():'';
      const updated=await q('UPDATE accounts SET email=?,verified=?,reminders_enabled=?,lang=?,code_hash=?,code_until=?,attempts=0,last_sent=? WHERE id=? AND last_sent=?',email,+verified,+remindersEnabled,en?'en':'bg',send?await digest(code):null,now+900000,send?now:a.last_sent,a.id,a.last_sent).run();
      if(!updated.meta.changes)return fail('slow',429);
      if(send){
        try{await mail(env,email,en?'SubTrack · Confirm your email':'SubTrack · Потвърди имейла си',
          code+'\n\n'+(en?'Enter this code in SubTrack within 15 minutes. If you did not request it, ignore this email.':'Въведи кода в SubTrack до 15 минути. Ако не си го поискал, игнорирай писмото.'),
          random());}catch{return json({verified:false,deliveryFailed:true});}
      }
      return json({verified,sent:!!send});
    }
    if(path==='verify'&&method==='POST'){
      const {code}=await request.json();
      if(!a.code_hash||a.code_until<=now||a.attempts>=5)return fail('code');
      const hash=await digest(String(code).trim().toUpperCase());
      if(!equal(hash,a.code_hash)){
        await q('UPDATE accounts SET attempts=attempts+1 WHERE id=? AND code_hash=?',a.id,a.code_hash).run();
        return fail('code');
      }
      const r=await q('UPDATE accounts SET verified=1,code_hash=NULL WHERE id=? AND code_hash=? AND attempts<5 AND code_until>?',a.id,hash,now).run();
      return r.meta.changes?json({verified:true}):fail('code');
    }
    const match=path.match(/^subscriptions\/([a-f0-9-]{36})$/);
    if((path==='subscriptions'&&method==='POST')||(match&&method==='PUT')){
      const s=validateSubscription(await request.json());
      if(!match){
        const id=crypto.randomUUID();
        await q('INSERT INTO subscriptions(id,name,cents,expires,active,profile_url,category,account_id) VALUES(?,?,?,?,?,?,?,?)',id,s.name,s.cents,s.expires,+s.active,s.profileUrl??'',s.category??'',a.id).run();
        return json({id},201);
      }
      const r=await q('UPDATE subscriptions SET name=?,cents=?,expires=?,active=?,profile_url=COALESCE(?,profile_url),category=COALESCE(?,category) WHERE id=? AND account_id=?',s.name,s.cents,s.expires,+s.active,s.profileUrl??null,s.category??null,match[1],a.id).run();
      return r.meta.changes?json({ok:true}):fail('missing',404);
    }
    if(match&&method==='DELETE'){
      await env.DB.batch([q('DELETE FROM reminders WHERE subscription_id IN (SELECT id FROM subscriptions WHERE id=? AND account_id=?)',match[1],a.id),q('DELETE FROM subscriptions WHERE id=? AND account_id=?',match[1],a.id)]);
      return json({ok:true});
    }
    return fail('missing',404);
  }catch{return fail('failed');}
 }
};
export async function sendReminders(env){
  const db=env.DB,today=todaySofia();
  await db.batch(['sessions','rate_limits'].map(t=>db.prepare('DELETE FROM '+t+' WHERE expires<=?').bind(Date.now())));
  const {results}=await db.prepare(`SELECT s.*,a.email,a.lang FROM subscriptions s JOIN accounts a ON a.id=s.account_id
    WHERE a.verified=1 AND a.reminders_enabled=1 AND a.email<>'' AND s.active=1 AND s.expires>? AND s.expires<=date(?, '+5 days')
    AND NOT EXISTS (SELECT 1 FROM reminders r WHERE r.subscription_id=s.id AND r.expires=s.expires AND r.days=CAST(julianday(s.expires)-julianday(?) AS INTEGER) AND r.recipient=a.email)
    ORDER BY s.account_id,s.expires,s.id`).bind(today,today,today).all();
  const groups=new Map();
  for(const s of results){
    const k=s.account_id+'/'+s.expires;
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(s);
  }
  let failed=false;
  for(const [key,due] of groups){
    const {email,lang,expires,account_id}=due[0],n=daysLeft(expires,today),en=lang==='en';
    if(!await db.prepare('SELECT 1 FROM accounts WHERE id=? AND verified=1 AND reminders_enabled=1 AND email=?').bind(account_id,email).first())continue;
    const when=en?'in '+n+(n===1?' day':' days'):'след '+n+(n===1?' ден':' дни');
    const subject='SubTrack · '+(en?'Expiring ':'Изтичащи абонаменти ')+when;
    const text=due.map(s=>s.name+' · €'+(s.cents/100).toFixed(2)+(en?' per month. Expires ':' на месец. Изтича ')+when+' ('+expires+').').join('\n\n');
    try{
      await mail(env,email,subject,text+'\n\nSubTrack',await digest(today+key+email+due.map(s=>s.id).join(',')));
      await db.batch(due.map(s=>db.prepare('INSERT OR IGNORE INTO reminders(subscription_id,expires,days,recipient) VALUES(?,?,?,?)').bind(s.id,expires,n,email)));
    }catch{failed=true;}
  }
  if(failed)throw Error('provider');
}