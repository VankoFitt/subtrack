import { daysLeft, totalCents, todaySofia } from './domain.js';
const $ = id => document.getElementById(id);
let subscriptions=[], email='', demo=false, editing=null, auth='', emailConfigured=false;
const money = cents => new Intl.NumberFormat('bg-BG',{style:'currency',currency:'EUR'}).format(cents/100);
function notify(text,error=false){ $('message').textContent=text; $('message').className=error?'error':''; }
async function api(path,method='GET',data){
  const response=await fetch('/api/'+path,{method,headers:{Authorization:'Basic '+auth,...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});
  const result=await response.json(); if(!response.ok) throw new Error(result.error || 'Връзката не е успешна.'); return result;
}
function persist(){localStorage.setItem('subtrack-demo-v1',JSON.stringify({subscriptions,email}));}
async function load(){if(!demo){const data=await api('data');subscriptions=data.subscriptions;email=data.email;emailConfigured=data.emailConfigured;}render();}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function render(){
  const total=totalCents(subscriptions), active=subscriptions.filter(s=>s.active), inactive=subscriptions.length-active.length;
  $('total').textContent=money(total);$('count').replaceChildren(document.createTextNode(active.length),node('span','', 'плана'));
  $('inactive').textContent=`${inactive} неактивни абонамента`;
  $('soon').replaceChildren(document.createTextNode(active.filter(s=>daysLeft(s.expires)>=0&&daysLeft(s.expires)<=5).length),node('span','','плана'));
  $('badge').textContent=subscriptions.length;$('footer-total').textContent=`Общо: ${money(total)} / месец`;
  $('email').value=email;$('mode').textContent=demo?'Демо · само в този браузър':'Изход ↗';
  $('email-state').textContent=demo?'Демо режим — не се изпращат имейли.':emailConfigured?(email?'Известията са настроени. Проверка всеки ден.':'Добави имейл, за да включиш известията.'):'Нужно е свързване на имейл услуга в Cloudflare.';
  const filter=$('filter').value,visible=subscriptions.filter(s=>filter==='all'||s.active===(filter==='active'));
  $('list').replaceChildren();
  if(!visible.length){const empty=node('div','empty');empty.append(node('strong','',subscriptions.length?'Няма планове с този статус.':'Да започнем с първия ти абонамент.'),document.createTextNode(subscriptions.length?'Избери друг филтър.':'Добави услуга, цена и дата — ние ще сметнем останалото.'));$('list').append(empty);}
  visible.forEach(s=>{
    const row=node('div','subscription-row'),plan=node('div','plan'),details=node('div');
    details.append(node('b','',s.name),node('small','','Месечен абонамент'));plan.append(node('div','plan-icon',s.name.charAt(0).toLocaleUpperCase()),details);
    const price=node('div','price',money(s.cents));price.append(node('small','','/ мес.'));
    const date=node('div','date',new Intl.DateTimeFormat('bg-BG',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s.expires)));
    const days=daysLeft(s.expires);if(s.active&&days<=5)date.append(node('small',days<0?'expired':'',days<0?'Датата е изтекла':days===0?'Изтича днес':`След ${days} дни`));
    const status=node('button','status'+(s.active?'':' off'),s.active?'● Активен':'○ Неактивен');status.title='Промени статуса на '+s.name;status.setAttribute('aria-pressed',String(s.active));
    status.onclick=()=>mutate(async()=>{const updated={...s,active:!s.active};if(!demo)await api('subscriptions/'+s.id,'PUT',updated);subscriptions=subscriptions.map(item=>item.id===s.id?updated:item);});
    const actions=node('div','actions'),edit=node('button','','✎'),del=node('button','','×');edit.setAttribute('aria-label','Редактирай '+s.name);del.setAttribute('aria-label','Изтрий '+s.name);
    edit.onclick=()=>openEditor(s);del.onclick=()=>{if(confirm(`Да изтрия ли „${s.name}“?`))mutate(async()=>{if(!demo)await api('subscriptions/'+s.id,'DELETE');subscriptions=subscriptions.filter(x=>x.id!==s.id);});};
    actions.append(edit,del);row.append(plan,price,date,status,actions);$('list').append(row);
  });
}
let busy=false;
async function mutate(action, onError = error => notify(error.message, true)) {
  if (busy) return false;
  busy = true;
  document.querySelectorAll('button').forEach(button => button.disabled = true);
  const previousSubscriptions = subscriptions;
  const previousEmail = email;
  try {
    await action();
    if (demo) persist();
  } catch (error) {
    subscriptions = previousSubscriptions;
    email = previousEmail;
    onError(error);
    return false;
  } finally {
    busy = false;
    document.querySelectorAll('button').forEach(button => button.disabled = false);
  }
  render();
  return true;
}
function openEditor(s){editing=s?.id||null;$('dialog-title').textContent=s?'Редактиране на абонамент':'Нов абонамент';$('name').value=s?.name||'';$('price').value=s?(s.cents/100).toFixed(2):'';$('expires').value=s?.expires||todaySofia();$('active').checked=s?.active??true;$('form-error').textContent='';$('editor').showModal();}
$('add').onclick=$('add-bottom').onclick=()=>openEditor();$('close').onclick=()=>$('editor').close();$('filter').onchange=render;
$('subscription-form').onsubmit = async event => {
  event.preventDefault();
  if (busy) return;
  const errorMessage = $('form-error');
  errorMessage.textContent = '';
  const raw = $('price').value.replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    errorMessage.textContent = 'Въведи цена с до два знака след запетаята.';
    return;
  }
  const cents = Math.round(Number(raw) * 100);
  if (!Number.isSafeInteger(cents) || cents > 100000000) {
    errorMessage.textContent = 'Максималната цена е 1 000 000 €.';
    return;
  }
  const item = { name: $('name').value.trim(), cents, expires: $('expires').value, active: $('active').checked };
  if (!item.name) {
    errorMessage.textContent = 'Въведи име.';
    return;
  }

  const editingId = editing;
  const saved = await mutate(async () => {
    if (editingId) {
      if (!demo) await api('subscriptions/' + editingId, 'PUT', item);
      subscriptions = subscriptions.map(s => s.id === editingId ? { ...item, id: editingId } : s);
    } else {
      const id = demo ? crypto.randomUUID() : (await api('subscriptions', 'POST', item)).id;
      subscriptions = [...subscriptions, { ...item, id }];
    }
  }, () => {
    errorMessage.textContent = 'Абонаментът не е запазен. Опитай отново.';
  });
  if (saved) {
    $('editor').close();
    notify('Абонаментът е запазен.');
  }
};
$('editor').addEventListener('cancel', event => {
  if (busy) event.preventDefault();
});
$('email-form').onsubmit=e=>{e.preventDefault();mutate(async()=>{const next=$('email').value.trim();if(!demo)await api('settings','PUT',{email:next});email=next;notify(demo?'Имейлът е запазен локално. В демо режим не се изпращат известия.':'Имейл адресът е запазен.');});};
$('login-form').onsubmit=async e=>{e.preventDefault();auth=btoa('owner:'+$('password').value);try{await load();$('password').value='';$('login').close();notify('Добре дошъл в SubTrack.');}catch(e){$('login-error').textContent=e.message;}};
$('demo').onclick=()=>{demo=true;try{const saved=JSON.parse(localStorage.getItem('subtrack-demo-v1')||'null');if(saved){subscriptions=saved.subscriptions;email=saved.email;}}catch{}$('login').close();render();notify('Демо режим: данните се пазят в този браузър. Автоматичните имейли изискват настройване в Cloudflare.');};
$('mode').onclick=()=>{if(!demo){auth='';subscriptions=[];email='';render();}else{demo=false;subscriptions=[];email='';render();}$('login-error').textContent='';$('login').showModal();};
$('login').addEventListener('cancel',e=>e.preventDefault());
render();$('login').showModal();
