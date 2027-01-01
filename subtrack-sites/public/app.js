import { addDays, addPeriod, CATEGORIES, daysLeft, inferCategory, normalizeProfileUrl, resolveCategory, saveLocalJson, totalCents, todaySofia } from './domain.js';
const $ = id => document.getElementById(id);
const en=new URLSearchParams(location.search).get('lang')==='en'||(!location.search.includes('lang=')&&localStorage.getItem('language')==='en');
try{localStorage.setItem('language',en?'en':'bg');}catch{}
const tr=(bg,english)=>en?english:bg, locale=tr('bg-BG','en-GB');
const dictionary={
  "SubTrack — Твоите абонаменти, подредени.": "SubTrack — Your subscriptions in one place.",
  "ЛИЧНО ПРОСТРАНСТВО": "PERSONAL SPACE",
  "Моите абонаменти": "My subscriptions",
  "По-малко изненади.": "Fewer surprises.",
  "Повече контрол върху": "More control over",
  "месечните ти разходи.": "your monthly spending.",
  "Твоите финанси. На едно място.": "Your finances in one place.",
  "Език": "Language",
  "☾ Тъмна": "☾ Dark",
  "Лично пространство": "Personal space",
  "Добре дошли в SubTrack": "Welcome to SubTrack",
  "Следете месечните разходи и предстоящите плащания. Добавете абонамент с цена и дата, за да видите кога да го подновите или отмените.": "Track monthly expenses and upcoming payments. Add a subscription with its price and expiry date to see when to renew or cancel.",
  "Пробвайте напомняне": "Preview a reminder",
  "Симулация без изпращане на имейл. Изберете след колко дни изтича примерният план. Системата проверява активните планове всеки ден от петия до последния ден преди изтичането.": "Choose how many days are left on a sample plan. We check active plans daily in the last five days before expiry. This preview sends no email.",
  "Оставащи дни": "Days left",
  "ЯСЕН ПОГЛЕД ВЪРХУ РАЗХОДИТЕ": "SPENDING OVERVIEW",
  "Всички планове, дати и плащания. Без да изпускаш нищо.": "Keep track of every plan, date and payment.",
  "＋ Добави абонамент": "＋ Add subscription",
  "Общо на месец": "Monthly total",
  "Само активните ти абонаменти": "Active subscriptions only",
  "Активни абонаменти": "Active subscriptions",
  "плана": "plans",
  "Няма неактивни абонаменти": "No inactive subscriptions",
  "Изтичат скоро": "Expiring soon",
  "В следващите 5 дни": "In the next 5 days",
  "Твоите планове": "Your plans",
  "Показани 0 от 0": "Showing 0 of 0",
  "Търси": "Search",
  "Име на абонамент": "Subscription name",
  "Търсене по име": "Search by name",
  "Покажи": "Show",
  "Филтриране по статус": "Filter by status",
  "Всички": "All",
  "Активни": "Active",
  "Неактивни": "Inactive",
  "Изтичат до 5 дни": "Expiring within 5 days",
  "Изтичат до 30 дни": "Expiring within 30 days",
  "С изтекла дата": "Expired",
  "Категория": "Category",
  "Филтриране по категория": "Filter by category",
  "Развлечение": "Entertainment",
  "Софтуер": "Software",
  "Облак": "Cloud",
  "Фитнес": "Fitness",
  "Комуникация": "Communication",
  "Обучение": "Education",
  "Друго": "Other",
  "Подреди": "Sort",
  "Подреждане на абонаментите": "Sort subscriptions",
  "Най-скоро изтичащи": "Expiring first",
  "По име": "Name",
  "Най-висока цена": "Highest price",
  "Нулирай": "Reset",
  "АБОНАМЕНТ": "SUBSCRIPTION",
  "МЕСЕЧНА ЦЕНА": "MONTHLY PRICE",
  "ВАЛИДЕН ДО": "VALID UNTIL",
  "СТАТУС": "STATUS",
  "＋ Добави нов абонамент": "＋ Add another subscription",
  "ⓘ Неактивните планове не участват в общата сума.": "ⓘ Inactive plans are excluded from the total.",
  "Общо: 0,00 € / месец": "Total: €0.00 / month",
  "Напомняне точно навреме.": "A reminder right on time.",
  "След потвърждение получаваш имейл с името и цената на плана през всеки от последните 5 дни преди изтичане.": "Once verified, you’ll receive the plan name and price by email on each of the five days before expiry.",
  "Имейл услугата още не е свързана.": "Email service unavailable.",
  "Имейл за известия": "Reminder email",
  "Запази": "Save",
  "Получавай напомняния по имейл": "Receive email reminders",
  "Изпращаме напомняния само за активни планове.": "Only active plans trigger reminders.",
  "Код от имейла": "Email code",
  "Потвърди": "Confirm",
  "Нов код": "New code",
  "Малко ред. Повече спокойствие.": "Less clutter. More peace of mind.",
  "Цени в EUR · Месечни планове": "Prices in EUR · Monthly plans",
  "Нов абонамент": "New subscription",
  "Затвори": "Close",
  "Име на абонамента": "Subscription name",
  "Например Spotify": "For example, Spotify",
  "Месечна цена (€)": "Monthly price (€)",
  "Валиден до": "Valid until",
  "Бърз период от днес": "Quick period from today",
  "Бърз избор на период": "Quick date options",
  "1 седм.": "1 wk",
  "1 мес.": "1 mo",
  "3 мес.": "3 mo",
  "6 мес.": "6 mo",
  "1 г.": "1 yr",
  "2 г.": "2 yrs",
  "Автоматично": "Automatic",
  "Автоматично: Друго": "Automatic: Other",
  "Линк към профила (по избор)": "Profile link (optional)",
  "Активен абонамент": "Active subscription",
  "Запази абонамента": "Save subscription",
  "Вход в SubTrack": "Sign in to SubTrack",
  "Вход": "Sign in",
  "Регистрация": "Register",
  "Потребителско име": "Username",
  "Парола": "Password",
  "Име от 3 до 32 знака и парола от поне 12 знака. Запази паролата си. Имейлът е по избор и служи само за напомняния.": "Choose a username of 3–32 characters and a password of at least 12 characters. Keep your password safe. Email is optional and used only for reminders.",
  "Моите досегашни абонаменти →": "Open my existing subscriptions →",
  "Разгледай демото →": "Explore the demo →",
  "Демо данните се пазят само в този браузър.": "Demo data stays in this browser.",
  "Имейли не се изпращат в демо режим.": "The demo sends no emails.",
  "Изтриване на абонамент": "Delete subscription",
  "Да изтрия ли „": "Delete “",
  "Отказ": "Cancel",
  "Изтрий абонамента": "Delete subscription",
  "Връзката не е успешна.": "Connection failed.",
  "план": "plan",
  "1 неактивен абонамент": "1 inactive subscription",
  "Демо · само в този браузър": "Exit demo",
  "Изход ↗": "Sign out ↗",
  "Демо режим — не се изпращат имейли.": "Demo mode — no emails are sent.",
  "Имейл напомнянията са изключени.": "Email reminders are off.",
  "Известията са настроени. Проверка всеки ден.": "Verified. We check your plans daily.",
  "Добави имейл за известия.": "Add an email for reminders.",
  "Няма планове по избраните филтри.": "No plans match your filters.",
  "Да започнем с първия ти абонамент.": "Start with your first subscription.",
  "Промени избора или покажи всички.": "Change the filters or show all plans.",
  "Добави услуга, цена и дата — ние ще сметнем останалото.": "Add a service, price and date. We’ll calculate the rest.",
  "Покажи всички": "Show all",
  "Избрана ръчно": "Manual category",
  "Определена автоматично": "Automatic category",
  "Месечен абонамент · ": "Monthly subscription · ",
  "Към профила": "Open profile",
  "Отвори профила за ": "Open profile for ",
  "/ мес.": "/ mo",
  "Датата е изтекла": "Expired",
  "Изтича днес": "Expires today",
  "Изтича утре": "Expires tomorrow",
  "● Активен": "● Active",
  "○ Неактивен": "○ Inactive",
  "Промени статуса на ": "Change status for ",
  "Редактирай ": "Edit ",
  "Изтрий ": "Delete ",
  "Ръчно: ": "Manual: ",
  "Автоматично: ": "Automatic: ",
  "Добави към избраната дата": "Add to selected date",
  "Редактиране на абонамент": "Edit subscription",
  "Изтриването не успя. Опитай отново.": "Could not delete. Try again.",
  "Абонаментът е изтрит.": "Subscription deleted.",
  "Днес": "Today",
  "2 седм.": "2 wks",
  "30 дни": "30 days",
  "90 дни": "90 days",
  "Задай днешната дата": "Set today’s date",
  "Добави 1 седмица": "Add 1 week",
  "Добави 2 седмици": "Add 2 weeks",
  "Добави 30 дни": "Add 30 days",
  "Добави 90 дни": "Add 90 days",
  "Добави 1 месец": "Add 1 month",
  "Добави 1 година": "Add 1 year",
  "Добави 2 години": "Add 2 years",
  "Въведи цена с до два знака след запетаята.": "Enter a price with up to two decimal places.",
  "Максималната цена е 1 000 000 €.": "Maximum price is €1,000,000.",
  "Въведи име.": "Enter a name.",
  "Абонаментът не е запазен. Опитай отново.": "Subscription not saved. Try again.",
  "Абонаментът е запазен.": "Subscription saved.",
  "Настройките за напомняния са запазени.": "Reminder settings saved.",
  "Изтичат до 14 дни": "Expiring within 14 days",
  "Изтичат до 90 дни": "Expiring within 90 days",
  "Активни първо": "Active first",
  "Най-късно изтичащи": "Expiring last",
  "Най-ниска цена": "Lowest price",
  "По категория": "Category"
};
const t=s=>en?dictionary[s]||s:s;
document.documentElement.lang=tr('bg','en');
if(en){
  const tree=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(tree.nextNode()){
    const n=tree.currentNode,key=n.data.trim();
    if(Object.hasOwn(dictionary,key))n.data=n.data.replace(key,t(key));
  }
  document.title=t(document.title);
  for(const attr of ['aria-label','placeholder'])for(const el of document.querySelectorAll('['+attr+']'))el.setAttribute(attr,t(el.getAttribute(attr)));
}
function paint(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.querySelectorAll('.theme').forEach(b=>{
    b.textContent=dark?tr('☀ Светла','☀ Light'):t('☾ Тъмна');
    b.onclick=()=>{localStorage.setItem('appearance',dark?'light':'dark');paint(!dark);};
  });
}
paint(localStorage.getItem('appearance')==='dark');
document.querySelectorAll('.lang').forEach(b=>{
  b.textContent=tr('EN','БГ');
  b.onclick=()=>{localStorage.setItem('language',tr('en','bg'));location.search='?lang='+tr('en','bg')+(demo?'&demo=1':registering?'&register=1':'');};
});
const errors={
  format:tr('Името трябва да съдържа 3–32 букви, цифри, точки, тирета или долни черти. Паролата трябва да е 12–128 знака.','Use 3–32 letters, digits, dots, underscores or hyphens and a password of 12–128 characters.'),
  taken:tr('Името е заето. Избери друго.','Username taken. Choose another.'),
  credentials:tr('Грешно име или парола.','Invalid username or password.'),
  slow:tr('Изчакай минута преди нов код. При много опити изчакай 15 минути.','Wait a minute for a new code, or 15 minutes after repeated attempts.'),
  expired:tr('Влез отново в профила си.','Sign in again.'),
  address:tr('Провери имейл адреса.','Check your email address.'),
  code:tr('Невалиден или изтекъл код.','Invalid or expired code.'),
  failed:tr('Неуспешна заявка. Опитай отново.','Request failed. Try again.')
};
let subscriptions=[], email='', demo=false, editing=null, auth='', verified=false, emailConfigured=false;
let remindersEnabled = true;
let viewKey = 'subtrack-view-v1';
const money = cents => new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'}).format(cents/100);
function notify(text,error=false){ $('message').textContent=text; $('message').className=error?'error':''; }
async function api(path,method='GET',data){
  const response=await fetch('/api/'+path,{method,headers:{'X-SubTrack-Session':auth,...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});
  const result=await response.json(); if(!response.ok) throw new Error(errors[result.error]||errors.failed); return result;
}
function persist(){saveLocalJson(localStorage,'subtrack-demo-v1',{subscriptions,email,remindersEnabled});}
function persistView(){
  try { localStorage.setItem(viewKey,JSON.stringify({search:$('search').value,filter:$('filter').value,category:$('category-filter').value,sort:$('sort').value})); } catch {}
}
function restoreView(){
  try {
    const saved=JSON.parse(localStorage.getItem(viewKey)||'null');
    if(!saved) return;
    $('search').value=typeof saved.search==='string'?saved.search:'';
    for(const [id,value] of [['filter',saved.filter],['category-filter',saved.category],['sort',saved.sort]]) {
      if([...$(id).options].some(option=>option.value===value)) $(id).value=value;
    }
  } catch {}
}
function resetView(){
  $('search').value='';
  $('filter').value='all';
  $('category-filter').value='all';
  $('sort').value='expires';
  persistView();
  render();
}
async function load(){if(!demo){const data=await api('data');subscriptions=data.subscriptions;verified=data.verified;viewKey='subtrack-view:'+ (data.username||'@owner');restoreView();email=data.email;remindersEnabled=data.remindersEnabled ?? true;emailConfigured=data.emailConfigured;}render();}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function render(){
  const total=totalCents(subscriptions), active=subscriptions.filter(s=>s.active), inactive=subscriptions.length-active.length;
  const soonCount=active.filter(s=>daysLeft(s.expires)>=0&&daysLeft(s.expires)<=5).length;
  $('total').textContent=money(total);$('count').replaceChildren(document.createTextNode(active.length),node('span','',active.length===1?t('план'):t('плана')));
  $('inactive').textContent=inactive===1?t('1 неактивен абонамент'):tr(`${inactive} неактивни абонамента`,`${inactive} inactive subscriptions`);
  $('soon').replaceChildren(document.createTextNode(soonCount),node('span','',soonCount===1?t('план'):t('плана')));
  $('badge').textContent=subscriptions.length;$('footer-total').textContent=tr(`Общо: ${money(total)} / месец`,`Total: ${money(total)} / month`);
  $('email').value=email;$('mode').textContent=demo?tr('Изход от демото','Exit demo'):t('Изход ↗');
  $('reminders-enabled').checked = remindersEnabled;
  $('verification').hidden=demo||!email||verified;
  $('email-state').textContent = demo ? t('Демо режим — не се изпращат имейли.')
    : email&&!verified ? tr('Потвърди имейла, за да включиш напомнянията. Натисни „Нов код“, ако нямаш код.','Verify your email to receive reminders. Select New code if you need one.') : !remindersEnabled ? t('Имейл напомнянията са изключени.')
    : !emailConfigured ? t('Имейл услугата още не е свързана.')
    : email ? t('Известията са настроени. Проверка всеки ден.') : t('Добави имейл за известия.');
  const filter=$('filter').value,category=$('category-filter').value,sort=$('sort').value,query=$('search').value.trim().toLocaleLowerCase(locale);
  $('reset-view').hidden=!query&&filter==='all'&&category==='all'&&sort==='expires';
  const filtered=subscriptions.filter(s=>{
    const days=daysLeft(s.expires);
    return filter==='all'||(filter==='active'&&s.active)||(filter==='inactive'&&!s.active)||(filter==='expiring'&&s.active&&days>=0&&days<=5)||(filter==='expiring14'&&s.active&&days>=0&&days<=14)||(filter==='expiring30'&&s.active&&days>=0&&days<=30)||(filter==='expiring90'&&s.active&&days>=0&&days<=90)||(filter==='expired'&&s.active&&days<0);
  }).filter(s=>category==='all'||resolveCategory(s)===category).filter(s=>!query||s.name.toLocaleLowerCase(locale).includes(query));
  const visible=[...filtered].sort((a,b)=>{
    if(sort==='name') return a.name.localeCompare(b.name,locale);
    if(sort==='price') return b.cents-a.cents;
    if(sort==='priceAsc') return a.cents-b.cents;
    if(sort==='expiresDesc') return b.expires.localeCompare(a.expires);
    if(sort==='activeFirst') return Number(b.active)-Number(a.active)||a.expires.localeCompare(b.expires);
    if(sort==='category') return CATEGORIES.indexOf(resolveCategory(a))-CATEGORIES.indexOf(resolveCategory(b))||a.name.localeCompare(b.name,locale);
    return a.expires.localeCompare(b.expires);
  });
  $('visible-count').textContent=tr(`Показани ${visible.length} от ${subscriptions.length}`,`Showing ${visible.length} of ${subscriptions.length}`);
  $('list').replaceChildren();
  if(!visible.length){
    const empty=node('div','empty');
    empty.append(node('strong','',subscriptions.length?t('Няма планове по избраните филтри.'):t('Да започнем с първия ти абонамент.')),document.createTextNode(subscriptions.length?t('Промени избора или покажи всички.'):t('Добави услуга, цена и дата — ние ще сметнем останалото.')));
    if(subscriptions.length){const reset=node('button','reset-filters',t('Покажи всички'));reset.type='button';reset.onclick=resetView;empty.append(reset);}
    $('list').append(empty);
  }
  visible.forEach(s=>{
    const row=node('div','subscription-row'),plan=node('div','plan'),details=node('div');
    const category=resolveCategory(s),categoryMode=s.category?t('Избрана ръчно'):t('Определена автоматично');
    const categoryChip=node('button','category-chip',t(category));
    categoryChip.type='button';
    categoryChip.title=tr(`Филтрирай по ${category}. ${categoryMode}.`,`Filter by ${t(category)}. ${categoryMode}.`);
    categoryChip.setAttribute('aria-label',tr(`Филтрирай по ${category}. ${categoryMode}.`,`Filter by ${t(category)}. ${categoryMode}.`));
    categoryChip.onclick=()=>{
      $('category-filter').value=category;
      persistView();
      render();
    };
    details.append(node('b','',s.name),node('small','',t('Месечен абонамент · ')),categoryChip);plan.append(node('div','plan-icon',s.name.charAt(0).toLocaleUpperCase()),details);
    if (s.profile_url) {
      try {
        const profile = node('a', 'profile-link', t('Към профила'));
        profile.href = normalizeProfileUrl(s.profile_url);
        // Open in the browser's main page so sites that reject framing can load.
        profile.target = '_top';
        profile.referrerPolicy = 'no-referrer';
        profile.setAttribute('aria-label', t('Отвори профила за ') + s.name);
        details.append(profile);
      } catch { /* Ignore invalid links from older local data. */ }
    }
    const price=node('div','price',money(s.cents));price.append(node('small','',t('/ мес.')));
    const date=node('div','date',new Intl.DateTimeFormat(locale,{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s.expires)));
    const days=daysLeft(s.expires);if(s.active&&days<=30)date.append(node('small',days<0?'expired':'',days<0?t('Датата е изтекла'):days===0?t('Изтича днес'):days===1?t('Изтича утре'):tr(`След ${days} дни`,`In ${days} days`)));
    const status=node('button','status'+(s.active?'':' off'),s.active?t('● Активен'):t('○ Неактивен'));status.title=t('Промени статуса на ')+s.name;status.setAttribute('aria-pressed',String(s.active));
    status.onclick=()=>mutate(async()=>{const updated={...s,active:!s.active};if(!demo)await api('subscriptions/'+s.id,'PUT',updated);subscriptions=subscriptions.map(item=>item.id===s.id?updated:item);});
    const actions=node('div','actions'),edit=node('button','','✎'),del=node('button','','×');edit.setAttribute('aria-label',t('Редактирай ')+s.name);del.setAttribute('aria-label',t('Изтрий ')+s.name);
    edit.onclick=()=>openEditor(s);
    del.onclick=()=>{
      pendingDeletion=s.id;
      $('delete-name').textContent=s.name;
      $('delete-error').textContent='';
      $('delete-dialog').showModal();
    };
    actions.append(edit,del);row.append(plan,price,date,status,actions);$('list').append(row);
  });
}
let busy=false;
let pendingDeletion=null;
async function mutate(action, onError = error => notify(demo?tr(error.message,'Browser storage unavailable.'):error.message, true)) {
  if (busy) return false;
  busy = true;
  document.querySelectorAll('button').forEach(button => button.disabled = true);
  const previousSubscriptions = subscriptions;
  const previousEmail = email;
  const previousRemindersEnabled = remindersEnabled;
  try {
    await action();
    if (demo) persist();
  } catch (error) {
    subscriptions = previousSubscriptions;
    email = previousEmail;
    remindersEnabled = previousRemindersEnabled;
    onError(error);
    return false;
  } finally {
    busy = false;
    document.querySelectorAll('button').forEach(button => button.disabled = false);
  }
  render();
  return true;
}
function updateCategoryHint(){
  $('category-hint').textContent=$('category').value?t('Ръчно: ')+t($('category').value):t('Автоматично: ')+t(inferCategory($('name').value));
}
function openEditor(s){
  editing=s?.id||null;
  document.querySelector('.period-label').textContent=t('Добави към избраната дата');
  $('profile-url').value=s?.profile_url||'';
  $('dialog-title').textContent=s?t('Редактиране на абонамент'):t('Нов абонамент');
  $('name').value=s?.name||'';
  $('price').value=s?(s.cents/100).toFixed(2):'';
  $('expires').value=s?.expires||todaySofia();
  $('category').value=s?.category||'';
  $('active').checked=s?.active??true;
  $('form-error').textContent='';
  updateCategoryHint();
  $('editor').showModal();
}
$('delete-cancel').onclick=()=>$('delete-dialog').close();
$('delete-dialog').addEventListener('cancel', event => {
  if (busy) event.preventDefault();
});
$('delete-form').onsubmit=async event=>{
  event.preventDefault();
  if (busy || !pendingDeletion) return;
  const id=pendingDeletion;
  $('delete-error').textContent='';
  const saved=await mutate(async()=>{
    if (!demo) await api('subscriptions/'+id,'DELETE');
    subscriptions=subscriptions.filter(subscription=>subscription.id!==id);
  },()=>{
    $('delete-error').textContent=t('Изтриването не успя. Опитай отново.');
  });
  if (saved) {
    pendingDeletion=null;
    $('delete-dialog').close();
    $('add').focus();
    notify(t('Абонаментът е изтрит.'));
  }
};
$('add').onclick=$('add-bottom').onclick=()=>openEditor();$('close').onclick=()=>$('editor').close();
$('reset-view').onclick=resetView;
for(const id of ['filter','category-filter','sort']) $(id).onchange=()=>{persistView();render();};
$('search').oninput=()=>{persistView();render();};
$('name').addEventListener('input',updateCategoryHint);$('category').addEventListener('change',updateCategoryHint);
$('category-hint').setAttribute('role','status');$('category-hint').setAttribute('aria-live','polite');
$('category').setAttribute('aria-describedby','category-hint');
$('visible-count').setAttribute('role','status');$('visible-count').setAttribute('aria-live','polite');$('visible-count').setAttribute('aria-atomic','true');
const todayButton=node('button','',t('Днес'));todayButton.type='button';todayButton.dataset.today='';document.querySelector('[data-days="7"]').before(todayButton);
const fourteenDays=node('button','',t('2 седм.'));fourteenDays.type='button';fourteenDays.dataset.days='14';document.querySelector('[data-period="1"]').before(fourteenDays);
const thirtyDays=node('button','',t('30 дни'));thirtyDays.type='button';thirtyDays.dataset.days='30';document.querySelector('[data-period="1"]').before(thirtyDays);
const ninetyDays=node('button','',t('90 дни'));ninetyDays.type='button';ninetyDays.dataset.days='90';document.querySelector('[data-period="3"]').before(ninetyDays);
document.querySelectorAll('[data-period],[data-days],[data-today]').forEach(button => {
  button.setAttribute('aria-label',button.dataset.today!==undefined?t('Задай днешната дата'):button.dataset.days==='7'?t('Добави 1 седмица'):button.dataset.days==='14'?t('Добави 2 седмици'):button.dataset.days==='30'?t('Добави 30 дни'):button.dataset.days==='90'?t('Добави 90 дни'):button.dataset.period==='1'?t('Добави 1 месец'):button.dataset.period==='12'?t('Добави 1 година'):button.dataset.period==='24'?t('Добави 2 години'):tr(`Добави ${button.dataset.period} месеца`,`Add ${button.dataset.period} months`));
  button.onclick=()=>{const base=$('expires').value||todaySofia();$('expires').value=button.dataset.today!==undefined ? todaySofia() : button.dataset.days ? addDays(base,Number(button.dataset.days)) : addPeriod(base,Number(button.dataset.period));};
});
$('subscription-form').onsubmit = async event => {
  event.preventDefault();
  if (busy) return;
  const errorMessage = $('form-error');
  errorMessage.textContent = '';
  const raw = $('price').value.replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    errorMessage.textContent = t('Въведи цена с до два знака след запетаята.');
    return;
  }
  const cents = Math.round(Number(raw) * 100);
  if (!Number.isSafeInteger(cents) || cents > 100000000) {
    errorMessage.textContent = t('Максималната цена е 1 000 000 €.');
    return;
  }
  const item = { name: $('name').value.trim(), cents, expires: $('expires').value, active: $('active').checked, category: $('category').value };
  if (!item.name) {
    errorMessage.textContent = t('Въведи име.');
    return;
  }

  try {
    item.profile_url = normalizeProfileUrl($('profile-url').value);
  } catch (error) {
    errorMessage.textContent = tr(error.message,'Enter a valid http:// or https:// profile link.');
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
    errorMessage.textContent = t('Абонаментът не е запазен. Опитай отново.');
  });
  if (saved) {
    $('editor').close();
    notify(t('Абонаментът е запазен.'));
  }
};
$('editor').addEventListener('cancel', event => {
  if (busy) event.preventDefault();
});
$('filter').add(new Option(t('Изтичат до 14 дни'),'expiring14'),$('filter').querySelector('[value="expiring30"]'));
$('filter').add(new Option(t('Изтичат до 90 дни'),'expiring90'),$('filter').querySelector('[value="expired"]'));
$('sort').add(new Option(t('Активни първо'),'activeFirst'));$('sort').add(new Option(t('Най-късно изтичащи'),'expiresDesc'));$('sort').add(new Option(t('Най-ниска цена'),'priceAsc'));$('sort').add(new Option(t('По категория'),'category'));
$('email-form').onsubmit=async e=>{
  e.preventDefault();
  const address=$('email').value.trim(),enabled=$('reminders-enabled').checked;
  const feedback=$('mail-result');
  feedback.textContent='';
  await mutate(async()=>{
    const r=demo?{}:await api('settings','PUT',{email:address,remindersEnabled:enabled,lang:en?'en':'bg'});
    email=address; remindersEnabled=enabled;verified=!!r.verified;
    $('code').value='';
    feedback.textContent=r.deliveryFailed?tr('Адресът е запазен, но кодът не е изпратен. Провери настройките на Resend.','Address saved, but delivery failed. Check Resend settings.'):
      r.sent?tr('Кодът е изпратен. Въведи го до 15 минути.','Code sent. Enter it within 15 minutes.'):t('Настройките за напомняния са запазени.');
  },err=>feedback.textContent=demo?errors.failed:err.message);
};
$('resend').onclick=()=>{$('reminders-enabled').checked=true;$('email-form').requestSubmit();};
$('verification').onsubmit=async e=>{
  e.preventDefault();
  await mutate(async()=>{
    await api('verify','POST',{code:$('code').value});
    verified=true;$('code').value='';
    $('mail-result').textContent=tr('Имейлът е потвърден.','Email verified.');
  },err=>$('mail-result').textContent=err.message);
};
let registering=false;
function tab(signup){
  registering=signup;
  $('sign-in').setAttribute('aria-pressed',String(!signup));
  $('sign-up').setAttribute('aria-pressed',String(signup));
  $('access-title').textContent=signup?tr('Създай профил','Create an account'):t('Вход в SubTrack');
  $('enter').textContent=signup?tr('Създай профил','Create account'):t('Вход');
  $('rules').hidden=!signup;
  $('registration-note').textContent=tr('Регистрацията е без имейл и без профил в ChatGPT.','No email or ChatGPT account required.');
  $('password').autocomplete=signup?'new-password':'current-password';
  $('login-error').textContent='';
}
$('sign-up').onclick=()=>tab(true);
$('sign-in').onclick=()=>tab(false);
async function enter(path,body){
  if(busy)return;
  busy=true;
  $('login-error').textContent='';
  try{
    auth=(await api(path,'POST',body)).token;
    sessionStorage.setItem('subtrack-session',auth);
    await load();
    $('login-form').reset();
    $('login').close();
    history.replaceState(null,'',location.pathname);
  }catch(e){$('login-error').textContent=e.message;}
  finally{busy=false;}
}
$('login-form').onsubmit=e=>{
  e.preventDefault();
  enter(registering?'register':'login',{username:$('username').value,password:$('password').value});
};
$('owner').onclick=()=>enter('owner');
$('demo').onclick=()=>{
  if(busy)return;
  demo=true;
  viewKey='subtrack-view-demo';
  try{
    const saved=JSON.parse(localStorage.getItem('subtrack-demo-v1')||'null');
    if(saved){subscriptions=saved.subscriptions;email=saved.email;remindersEnabled=saved.remindersEnabled??true;}
    else subscriptions=['Spotify','Blizzard','Netflix'].map((name,i)=>({id:crypto.randomUUID(),name,cents:[1000,1299,1599][i],active:i!==2,expires:addDays(todaySofia(),[3,12,24][i])}));
  }catch{}
  $('login-form').reset();$('login').close();restoreView();render();
  notify(tr('Демо режим · Данните остават в този браузър.','Demo · Data stays in this browser.'));
};
$('mode').onclick=async()=>{
  if(!demo){
    try{await api('logout','POST');}catch{}
    sessionStorage.removeItem('subtrack-session');
  }
  location.replace(location.pathname);
};
$('login').addEventListener('cancel',e=>e.preventDefault());
function previewNotice(){
 const n=Number($('trialDays').value);
 $('trialResult').textContent=tr('Оставащи дни · ','Days left · ')+n+'\n'+(n>0&&n<=5?tr('Cinema изтича на ','Cinema expires on ')+addDays(todaySofia(),n)+tr('. Цена 9,99 € на месец.','. Price €9.99 per month.'):n===0?tr('Изтича днес. Няма ново писмо.','Expires today. No new reminder.'):tr('Още е рано за писмо.','Too early for a reminder.'));
}
$('trialDays').oninput=previewNotice;
previewNotice();
async function start(){
  const params=new URLSearchParams(location.search);
  if(params.has('demo'))return $('demo').click();
  auth=sessionStorage.getItem('subtrack-session')||'';
  if(auth)try{await load();return;}catch{}
  tab(params.has('register'));
  $('login').showModal();
  try{$('owner').hidden=!(await api('owner')).available;}catch{}
}
start();