'use strict';
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog');
let data={lang:0,dark:false,profiles:{},cls:''},tab='home',offset=0,weekday=0,preview=1,editDay=0,draft,step=0,mode='paste',timeout,first=Date.now();
try{Object.assign(data,JSON.parse(localStorage.getItem('SchoolTime2')||'{}'))}catch{}
const p=()=>data.profiles[data.cls], demo=()=>!p();
function save(){
 try{localStorage.setItem('SchoolTime2',JSON.stringify(data));return true}
 catch{toast(t('Не удалось сохранить. Проверь память браузера.','Speichern fehlgeschlagen. Browserspeicher prüfen.','Не вдалося зберегти. Перевір пам’ять браузера.',"Could not save. Check the available storage in your browser."));return false}
}
const t=(ru,de,ua,en)=>[ru,de,ua,en][data.lang],lang=()=>t("ru","de","uk","en");
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
const icons={
 home:'<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1"/>',
 grid:'<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="14" y="3" width="7" height="7.5" rx="2"/><rect x="3" y="14" width="7.5" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 settings:'<circle cx="12" cy="12" r="3.3"/><path d="M10 2h4l.7 2.5 2 .9 2.3-1.1L21.7 8l-1.6 2v3.8l1.6 2-2.7 3.8-2.3-1-2 .9L14 22h-4l-.7-2.5-2-.9-2.3 1-2.7-3.8 1.6-2V10L2.3 8 5 4.3l2.3 1.1 2-.9Z"/>',
 tune:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 moon:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 earth:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
 cap:'<path d="m2 9 10-5 10 5-10 5Zm4 2v5q6 5 12 0v-5m4-2v7"/>',
 math:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8m-8 5h.2m3.8 0h.2m3.8 0h.2M8 16h.2m3.8 0h.2m3.8 0h.2"/>',
 book:'<path d="M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 flask:'<path d="M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8"/>',
 leaf:'<path d="M21 3C14 7 4 3 4 13a7 7 0 0 0 7 7c9 0 10-10 10-17ZM3 21l11-11"/>',
 sport:'<circle cx="12" cy="12" r="9.5"/><path d="m4 6 14 14m-12-1L19 5M3 11q9 0 10 10m8-8q-8 0-10-10"/>',
 building:'<path d="m2 8 10-5 10 5v1H2ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18"/>',
 check:'<path d="m4 12 5 5L20 6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 share:'<path d="M8 10H4v11h16V10h-4M12 15V2m-5 5 5-5 5 5"/>',
 phone:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18h2"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16Q2 16 2 13V5q0-3 3-3h9q2 0 2 2"/>',
 pen:'<path d="m4 16-1 5 5-1L21 7l-4-4ZM13 7l4 4"/>',
 coffee:'<path d="M3 9h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm14 1h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2"/>'
};
function ic(name,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
const btn=(a,html,cl='',label='')=>'<button type="button" class="'+cl+'" data-act="'+a+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+html+'</button>';
const wrap=(html,cl='')=>'<section class="card '+cl+'">'+html+'</section>';
const fmt=(d,options)=>d.toLocaleDateString(lang(),options),cap=s=>s[0].toUpperCase()+s.slice(1);
const dateTitle=d=>cap(fmt(d,{weekday:'long',day:'numeric',month:'long'}));
const date=s=>new Date(s+'T12:00:00');
const demoTime=()=>new Date(+new Date('2027-01-11T10:37:00')+(Date.now()-first)% (17*60000));
function now(){return demo()?demoTime():berlinTime()}
function berlinTime(){
 const v=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date());
 let a=Object.fromEntries(v.map(x=>[x.type,x.value]));return new Date(+a.year,a.month-1,+a.day,+a.hour,+a.minute,+a.second)
}
const subjects={
 Mat:['Математика','Mathematik','Математика','Mathematics','math','blue'],
 Deu:['Немецкий','Deutsch','Німецька','German','book','orange'],
 Eng:['Английский','Englisch','Англійська','English','earth','purple'],
 Bio:['Биология','Biologie','Біологія','Biology','leaf','green'],
 Ge:['История','Geschichte','Історія','History','building','pink'],
 Sport:['Физкультура','Sport','Фізкультура','PE','sport','yellow'],
 PrTec1:['Техника','Technik','Техніка','Technology','settings','blue'],
 Ch:['Химия','Chemie','Хімія','Chemistry','flask','green'],
 Inf:['Информатика','Informatik','Інформатика','Computer science','grid','purple'],
 Ph:['Физика','Physik','Фізика','Physics','flask','blue'],
 KlaRa:['Классный час','Klassenrat','Класна година','Class council','book','blue'],
 BO:['Профориентация','Berufsorientierung','Профорієнтація','Careers','building','yellow'],
 Wirt:['Экономика','Wirtschaft','Економіка','Economics','building','yellow']
};
function subject(l){
 const code=l.subject.replace(/^[.*]+/,'').trim(),key=({english:'Eng',math:'Mat',german:'Deu'})[family(code)]||({Ma:'Mat',Che:'Ch',Phy:'Ph','BO /':'BO'})[code]||code;
 return Object.entries(subjects).find(([k,v])=>[k,...v.slice(0,4)].some(x=>normalize(x)===normalize(key)))?.[1]||[code,code,code,englishSubject(code),'book','purple']
}
const title=l=>l.parts?[...new Set(l.parts.map(title))].join(' / '):esc(subject(l)[data.lang]);
const badge=l=>'<span class="badge '+subject(l)[5]+'">'+ic(subject(l)[4],23)+'</span>';
const sample=['Mat Eng-G Bio Sport','Deu Ge Ch PrTec1','Bio Mat Eng-G','Eng-G Deu Inf','Ge Mat Wirt'].map(row=>row.split(' ').flatMap((subject,i)=>{const [teacher,room]=({Mat:['Demo','125'],Deu:['Demo','113'],'Eng-G':['Demo','105'],Bio:['Demo','123'],Ge:['Demo','110'],Sport:['Demo','100'],PrTec1:['Demo','120'],Ch:['Demo','106'],Ph:['Demo','123'],Inf:['Demo','111'],Wirt:['Demo','100']})[subject];return [[{subject,teacher,room}],[{subject,teacher,room}]]}));
const empty=()=>Array.from({length:5},()=>Array.from({length:8},()=>[]));
// A saved grid can contain only empty slots. Cancellations and events are data too.
function hasDayData(slots,i){
 return slots?.slice(0,2*pairCount(i)).some(items=>items.some(l=>l.subject?.trim()||l.holiday||l.event||l.cancelled||l.changed))||false
}
function hasWeekData(days){return days?.some(hasDayData)||false}
function getDay(d,profile=p()){
 const k=dayKey(d),i=d.getDay()-1,weekend=!isWeekday(d);
 const imported=profile?.weeks.find(w=>covers(w,d));
 const manual=hasWeekData(profile?.manual)?profile.manual:null;
 let week=hasWeekData(imported?.days)?imported:null;
 // Resolve only the selected day. Never mix individual pairs from different sources.
 if(profile&&!weekend&&covers(directoryPeriod,d)&&!hasDayData((week?.days||manual)?.[i],i)){
   week=directoryWeek(profile.cls)||week;
 }
 const days=profile?(week?.days||manual):sample;
 const off=holiday(k),raw=(weekend||(!week&&off))?[]:days?.[i]||[];
 const lessons=pairLessons(raw,i,profile?.groups||[]);
 return {lessons:lessons.filter(l=>!l.holiday),off:lessons.some(l=>l.holiday)||(!lessons.length&&off),week,known:!!days,weekend,emptyImport:!!imported&&week!==imported}
}
const state=l=>l.partial?t('Частичная отмена','Teilausfall','Часткове скасування',"Partly cancelled"):l.cancelled?t('Отменена','Entfällt','Скасовано',"Cancelled"):l.unknown?t('Уточни группу','Kurs prüfen','Уточни групу',"Check your group"):l.changed?t('Изменение','Änderung','Зміна',"Change"):'';
const room=l=>l.room?t('каб. ','Raum ','каб. ',"Room ")+esc(l.room):'';
const when=l=>times[l.n-1].join(' – ');
const info=l=>[esc(l.teacher),room(l)].filter(Boolean).join(' · ');
const until=(d,l,last=false)=>at(d,times[l.n-1][+last]);
function current(d,ls){return ls.find(l=>d>=until(d,l)&&d<until(d,l,true))}
const homeName=()=>t('Главная','Start','Головна',"Home"),calName=()=>t('Расписание','Stundenplan','Розклад',"Timetable"),widName=()=>t('Виджеты','Widgets','Віджети',"Widgets"),setName=()=>t('Настройки','Einstellungen','Налаштування',"Settings");
const setupName=()=>t('Настроить расписание','Stundenplan einrichten','Налаштувати розклад',"Set up timetable");
const importName=()=>t('Импорт','Import','Імпорт',"Import");
const addName=()=>t('Добавить виджет','Widget hinzufügen','Додати віджет',"Add widget");
const demoTag=()=>demo()?'<span class="demo">'+t('Демо','Demo','Демо',"Demo")+'</span>':'';
function header(){
 const nav=[['home',homeName()],['cal',calName()],['grid',widName()],['settings',setName()]];
 $('header').innerHTML='<div class="shell">'+btn('home','<img width="39" height="39" src="./logo.svg" alt="">SchoolTime','brand')+'<nav>'+nav.map(([a,b])=>btn(a,ic(a)+b,tab===a?'active':'')).join('')+'</nav><div class="tools">'+btn('lang',ic('earth',18)+t('RU','DE','UA',"EN")+ic('down',14),'language',t('Язык','Sprache','Мова','Language'))+btn('theme',ic(data.dark?'sun':'moon',21),'circle',t('Сменить тему','Design wechseln','Змінити тему',"Switch theme"))+'</div></div>';
}
function pageTitle(name,sub='',actions=''){
 return '<div class="pageTitle"><div><h1>'+name+demoTag()+'</h1><div class="subtitle">'+sub+'</div></div>'+actions+'</div>'
}
function configure(){return demo()?btn('setup',ic('tune',18)+setupName(),'primary'):btn('setup',ic('cap')+esc(data.cls)+ic('down',16),'secondary')}
function noLessons(day){return day.off?t('Каникулы','Ferien','Канікули',"School holidays"):day.weekend?t('Выходной','Wochenende','Вихідний',"Weekend"):!day.known?t('Нет расписания','Kein Stundenplan','Немає розкладу',"No timetable available"):t('Нет пар','Unterrichtsfrei','Пар немає',"No classes")}
function hero(d,day){
 const ls=day.lessons,l=current(d,ls),next=ls.find(x=>d<until(d,x)&&!x.cancelled);
 const active=l&&!l.cancelled&&!l.unknown;
 const end=l?until(d,l,true):next?until(d,next):null;
 const start=l?until(d,l):ls.filter(x=>d>=until(d,x,true)).map(x=>until(d,x,true)).pop();
 const mins=end?Math.ceil((end-d)/60000):0;
 let status=l?(state(l)||t('Идёт '+l.n+'-я пара',l.n+'. Doppelstunde','Триває '+l.n+['','-ша','-га','-тя','-та'][l.n]+' пара','Class '+l.n+' in progress')):t('Сегодня','Heute','Сьогодні',"Today");
 let name=l?title(l):!ls.length?noLessons(day):next?(start?t('Перемена','Pause','Перерва',"Break"):t('До пар','Vor Schulbeginn','До пар',"Before school")):t('На сегодня всё','Schulschluss','На сьогодні все',"Done for today");
 let details=l?[l.teacher&&ic('user',18)+esc(l.teacher),l.room&&ic('pin',18)+room(l),family(l.subject)&&ic('cap',19)+esc(l.subject)].filter(Boolean).map(x=>'<span>'+x+'</span>').join(''):'';
 let remaining=l?t('До конца пары','Bis Blockende','До кінця пари',"Time left"):t('До начала пары','Bis Unterrichtsbeginn','До початку пари',"Starts in");
 let count=end&&!l?.cancelled?'<div class="remain"><span>'+remaining+'</span><b>'+mins+t(' мин',' Min.',' хв'," min")+'</b></div>'+(start?'<div class="progress"><div style="width:'+Math.min(100,100*(d-start)/(end-start))+'%"></div></div>':''):'';
 if(!ls.length&&day.off&&Array.isArray(day.off))count='<b>'+t('По ','Bis ','До ',"Until ")+pretty(date(day.off[1]))+'</b>';
 if(!day.known&&!day.weekend&&!day.off)count=btn('import',importName(),'glass');
 return '<section class="hero"><img class="owl" src="./owl.svg" alt=""><div class="heroText"><div class="heroTop"><span class="live">'+(active?'<i></i>':'')+status+'</span>'+(l?'<span>'+ic('clock',16)+when(l)+'</span>':'')+'</div><h2>'+name+'</h2><div class="details">'+details+'</div>'+count+'</div></section>'
}
function nextCard(d,day){
 const next=day.lessons.find(x=>d<until(d,x)&&!x.cancelled);
 if(!next)return wrap('<div class="slot">'+ic('cal',26)+'<div><b>'+calName()+'</b><small>'+t('Посмотреть неделю','Woche ansehen','Переглянути тиждень',"View week")+'</small></div>'+btn('cal',ic('right'),'circle',calName())+'</div>','next');
 return wrap('<div class="eyebrow">'+t('Следующая пара','Nächste Doppelstunde','Наступна пара',"Next class")+'</div><div class="slot">'+badge(next)+'<div><h3>'+title(next)+'</h3><small>'+[info(next),state(next)].filter(Boolean).join(' · ')+'</small></div><b class="slotTime">'+ic('clock',18)+when(next)+'</b></div>','next')
}
function widgetAd(){
 return '<section class="ad"><div><h3>'+t('Расписание на экране','Plan auf dem Display','Розклад на екрані',"Timetable on your home screen")+'</h3><p>'+t('Выбери виджет для iPhone или Android.','Wähle ein Widget für iPhone oder Android.','Обери віджет для iPhone або Android.',"Choose a widget for iPhone or Android.")+'</p>'+btn('grid',ic('plus',18)+addName(),'soft')+'</div><div class="miniPhone" aria-hidden="true"><div class="island"></div><div class="micro"><b>SchoolTime</b><strong>10:10</strong><em></em></div><div class="apps"></div></div></section>'
}

function dayStrip(mon,i,act='day'){
 return '<div class="strip">'+Array.from({length:5},(_,j)=>{let d=plusDay(mon,j);return btn(act+j,'<span>'+cap(fmt(d,{weekday:'short'}).replace('.',''))+'</span><b>'+d.getDate()+'</b>',i===j?'chosen':'')}).join('')+'</div>'
}
function arrows(act,title){
 return '<div class="arrows">'+btn(act+'-',ic('left',18),'',t('Назад','Zurück','Назад',"Back"))+'<b>'+title+'</b>'+btn(act+'+',ic('right',18),'',t('Вперёд','Weiter','Вперед',"Next"))+'</div>'
}
function afterHoliday(d,profile){
 const range=holiday(dayKey(d));
 if(!range||!profile)return '';
 let next=plusDay(date(range[1]),1);
 while(!isWeekday(next)||holiday(dayKey(next)))next=plusDay(next,1);
 if(!getDay(next,profile).lessons.length)return '';
 return btn('date-'+dayKey(next),ic('cal',18)+t('Расписание на ','Stundenplan für den ','Розклад на ',"Timetable for ")+pretty(next),'soft')
}
function rows(d,n,source=p()){
 const day=getDay(d,source),{lessons:ls}=day,same=dayKey(d)===dayKey(n);
 if(!ls.length){
   let actions='';
   if(day.off&&source===p())actions=afterHoliday(d,source);
   if(!day.known&&!day.off&&!day.weekend)actions=btn('import',importName(),'soft')+btn('manual',t('Заполнить вручную','Manuell eintragen','Заповнити вручну',"Enter manually"),'secondary');
   return '<div class="empty">'+ic(day.known||day.off?'coffee':'cal',30)+'<h3>'+noLessons(day)+'</h3>'+actions+'</div>'
 }
 return '<div class="lessons">'+ls.map((l,i)=>{
 const previous=ls[i-1];
 const gap=previous&&l.n===previous.n+1?Math.round((until(d,l)-until(d,previous,true))/60000):0;
 const pause=gap?'<div class="pause">'+ic('coffee',15)+t('Перемена · '+gap+' мин','Pause · '+gap+' Min.','Перерва · '+gap+' хв','Break · '+gap+' min')+'</div>':'';
 let here=same&&current(n,[l]),done=same&&n>=until(n,l,true),details=[info(l),state(l)].filter(Boolean).join(' · ');
 if(l.parts)details=l.parts.map((x,j)=>[t((j+1)+'-я половина', (j+1)+'. Hälfte',j?'2-га половина':'1-ша половина',j?'Second half':'First half'),title(x),info(x),state(x)].filter(Boolean).join(' · ')).join('<br>');
 return pause+'<div class="lesson '+(here?'here ':'')+(l.cancelled?'cancel':'')+'"><span class="num">'+l.n+'</span>'+badge(l)+'<div class="lessonName"><b>'+title(l)+'</b><small>'+details+'</small></div><div class="time">'+times[l.n-1][0]+'<small>'+times[l.n-1][1]+'</small></div><span class="mark">'+(here?'<i></i>':done?ic('check',16):'')+'</span></div>'
 }).join('')+'</div>'
}
function schedule(n){
 const mon=plusDay(monday(n),offset*7);
 return wrap('<div class="line"><h2>'+calName()+'</h2>'+arrows('week',pretty(mon)+' – '+pretty(plusDay(mon,4)))+'</div>'+dayStrip(mon,weekday)+rows(plusDay(mon,weekday),n),'schedule')
}
function home(){
 const d=now(),day=getDay(d);
 return pageTitle(t('Сегодня','Heute','Сьогодні',"Today"),dateTitle(d)+' <span class="dot">·</span> '+t('Класс ','Klasse ','Клас ',"Class ")+esc(data.cls||'9a'),configure())+
 '<div class="dashboard"><div class="stack">'+hero(d,day)+nextCard(d,day)+widgetAd()+'</div>'+schedule(d)+'</div>'+sourceNote(getDay(plusDay(monday(d),offset*7+weekday)))
}
function sourceNote(day){
 if(demo())return '<p class="note">'+t('Пример расписания. Настрой свой класс, чтобы видеть свои пары.','Beispielplan. Wähle deine Klasse für deinen Stundenplan.','Приклад розкладу. Налаштуй свій клас, щоб бачити свої пари.',"This is a sample timetable. Choose your class to see your own lessons.")+'</p>';
 const source=day.week?.directory?'IServ · 11–17.01.2027':day.week?t('Данные от ','Daten vom ','Дані від ',"Updated ")+new Date(day.week.fetchedAt).toLocaleString(lang()):day.known?t('Ручное расписание','Manueller Plan','Ручний розклад',"Manual timetable"):t('Нет импорта на эту дату','Kein Import für diesen Tag','Немає імпорту на цю дату',"No import for this date");
 const notice=day.emptyImport&&day.known?t('В импорте этот день пуст. ','Der Tag ist im Import leer. ','В імпорті цей день порожній. ',"The imported timetable has no entries for this day. "):'';
 return '<div class="note">'+notice+source+' · '+btn('import',importName(),'link')+' · '+btn('manual',t('Редактор недели','Woche bearbeiten','Редактор тижня',"Edit weekly timetable"),'link')+'</div>'
}
function calendar(){
 let n=now(),mon=plusDay(monday(n),offset*7),selected=plusDay(mon,weekday);
 const changes=Array.from({length:5},(_,i)=>getDay(plusDay(mon,i)).lessons.filter(l=>state(l)).map(l=>'<p><b>'+pretty(plusDay(mon,i))+' · '+times[l.n-1][0]+'</b> '+title(l)+' · '+state(l)+'</p>')).flat();
 const hol=DAYS_OFF.filter(r=>r[1]>=dayKey(n)).slice(0,6);
 return pageTitle(calName(),t('Учебная неделя','Schulwoche','Навчальний тиждень',"School week")+' · '+isoWeek(mon)+' · '+mon.getFullYear(),configure())+'<div class="dashboard calendar">'+schedule(n)+'<div class="stack">'+
 wrap('<h2>'+t('Изменения за неделю','Änderungen der Woche','Зміни за тиждень',"Changes this week")+'</h2>'+(changes.join('')||'<p>'+t('В расписании нет отметок о заменах или отменах.','Im Stundenplan sind keine Änderungen markiert.','У розкладі немає позначок про зміни.',"No substitutions or cancellations are marked on this timetable.")+'</p>')+(!demo()?btn('manual',ic('pen',16)+t('Редактор недели','Woche bearbeiten','Редактор тижня',"Edit weekly timetable"),'soft'):''))
 +wrap('<h2>'+t('Каникулы','Ferien','Канікули',"School holidays")+'</h2><p>Niedersachsen</p>'+hol.map(([a,b],i)=>'<div class="holiday"><b>'+pretty(date(a))+ (a===b?'':' – '+pretty(date(b)))+'</b><span>'+(!i?(a<=dayKey(n)?t('Сейчас','Jetzt','Зараз',"Now"):Math.round((date(a)-date(dayKey(n)))/86400000)+t(' дн.',' Tage',' дн.'," days")):a.slice(0,4))+'</span></div>').join('')+'<a class="source" href="https://www.mk.niedersachsen.de/download/190058/Ferienuebersicht_2024_bis_2030.pdf" target="_blank" rel="noopener">Niedersächsisches Kultusministerium · PDF</a>')+'</div></div>'+sourceNote(getDay(selected))
}
function open(html,cl=''){
 dialog.className=cl;
 dialog.innerHTML=btn('close',ic('x'),'close',t('Закрыть','Schließen','Закрити',"Close"))+html;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function toast(msg){
 const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(timeout);timeout=setTimeout(()=>el.classList.remove('show'),4000)
}
const chooseClass=()=>t('Твой класс','Deine Klasse','Твій клас',"Your class");
const coursesName=()=>t('Мои курсы','Meine Kurse','Мої курси',"My courses");
const saveName=()=>t('Сохранить','Speichern','Зберегти',"Save");
const nextName=()=>t('Продолжить','Weiter','Продовжити',"Continue");
const backName=()=>t('Назад','Zurück','Назад',"Back");
const familyNames=()=>({english:t('Английский','Englisch','Англійська',"English"),math:t('Математика','Mathematik','Математика',"Mathematics"),profile:t('Профиль','Profil','Профіль',"Specialisation"),wpk:'WPKp',wpkk:'WPKk',wpm:'WPM',handwork:t('Текстиль / Труд','Textil / Werk','Текстиль / Праця','Textiles / Crafts'),practical:'HW / Tec',informatics:t('Информатика','Informatik','Інформатика',"Computer science"),german:t('Немецкий','Deutsch','Німецька',"German")});
const teacherName=()=>t('Учитель','Lehrer','Учитель',"Teacher");
const manualName=()=>t('Ввести вручную','Manuell eintragen','Ввести вручну',"Enter manually");
// OBS Alexanderstraße, IServ / Schueler. The directory is relative to each ISO week.
const classNumbers={
 '5a':'00004','5b':'00005','5c':'00006',
 '6a':'00007','6b':'00008','6c':'00009','6d':'00010',
 '7a':'00011','7b':'00012','7c':'00013','7d':'00014',
 '8a':'00015','8b':'00016','8c':'00017','8d':'00018',
 '9a':'00019','9b':'00020','9c':'00021','9d':'00022','9e':'00023',
 '10a':'00024','10b':'00025','10c':'00026'
};
const paths=Object.fromEntries(Object.entries(classNumbers).map(([cls,id])=>[cls,'c/c'+id+'.htm']));
// Correct old manual file selections without turning IServ on for offline profiles.
for(const [cls,profile] of Object.entries(data.profiles)){
 if(profile.file && Object.hasOwn(paths,cls))profile.file=paths[cls];
}
function getProfile(cls){
 const profile=JSON.parse(JSON.stringify(data.profiles[cls]||{cls,file:paths[cls]||'',groups:[],weeks:[],manual:null,saved:new Date().toISOString()}));
 for(const g of profile.groups)if(g.family==='wpk'&&family(g.subject)==='wpkk')g.family='wpkk';
 return profile
}
function classInput(){
 const groups=[5,6,7,8,9,10].map(grade=>Object.keys(paths).filter(cls=>parseInt(cls,10)===grade));
 const old=Object.keys(data.profiles).filter(cls=>!Object.hasOwn(paths,cls));
 if(old.length)groups.push(old);
 const grid=groups.map(row=>'<div class="classRow">'+row.map(cls=>'<label><input type="radio" name="schoolClass" value="'+esc(cls)+'" '+(cls===draft.cls?'checked':'')+'><span>'+esc(cls)+'</span></label>').join('')+'</div>').join('');
 return '<div class="classPicker" role="radiogroup" aria-label="'+chooseClass()+'">'+grid+'</div><label class="useSchool"><input type="checkbox" id="schoolSync" '+(draft.file?'checked':'')+'><span>'+t('Загружать расписание из IServ в Scriptable','Stundenplan in Scriptable aus IServ laden','Завантажувати розклад з IServ у Scriptable',"Load the IServ timetable in Scriptable")+'</span></label><small>'+t('Файл класса выберется автоматически. Для ручного расписания можно снять галочку.','Die Klassendatei wird automatisch gewählt. Für manuelle Pläne kannst du den Haken entfernen.','Файл класу обирається автоматично. Для ручного розкладу можна зняти позначку.',"The class file is selected automatically. Uncheck this option to enter your own timetable.")+'</small>'
}
function courseCatalog(profile){
 const raw=[];
 const directory=directoryWeek(profile.cls);
 const weeks=profile.weeks.slice().sort((a,b)=>String(b.start).localeCompare(String(a.start)));
 if(directory)weeks.push(directory);
 for(const week of weeks){
   week.days.forEach((slots,day)=>slots.slice(0,2*pairCount(day)).forEach((items,i)=>{
     const entries=teachingTeams(items).filter(x=>x.subject&&!x.event&&!x.holiday);
     for(const x of entries){
       raw.push({...x,subject:x.subject.replace(/^[\s.*]+/,'').replace(/^\?+|\?+$/g,'').trim(),
         parallel:entries.some(other=>other!==x&&courseKey(x.subject)===courseKey(other.subject)),
         week:week.start,day,pair:Math.floor(i/2),archived:!!week.directory});
     }
   }))
 }
 const unique=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de',{numeric:true}));
 const matching=subject=>raw.filter(x=>courseKey(x.subject)===courseKey(subject));
 const validTeacher=x=>normalize(x.teacher)&&!/^[-–—?\s]+$/.test(x.teacher);
 function latestEntries(subject){
   if(!subject)return [];
   const matched=matching(subject).filter(validTeacher);
   // A previous holiday import may contain only part of the class.
   const reference=matched.filter(x=>x.archived);
   const fromImport=matched.filter(x=>!x.archived&&(!reference.length||x.week>=directoryPeriod.start));
   const latest=fromImport.find(x=>!x.changed&&!x.cancelled)||fromImport[0];
   return latest?fromImport.filter(x=>x.week===latest.week):reference;
 }
 function shared(subject){
   const entries=latestEntries(subject);
   if(!entries.length||entries.some(x=>x.parallel))return null;
   // IServ may omit an absent co-teacher entirely from the updated week.
   if(!entries.some(x=>x.team?.length>1)){
     const reference=matching(subject).filter(x=>x.archived);
     if(reference.some(x=>x.parallel)||!reference.some(x=>x.team?.length>1))return null
   }
   const active=entries.filter(x=>!x.cancelled);
   const shown=active.length?active:entries;
   return {names:[...new Set(shown.flatMap(x=>x.teacher.split(' + ')))],rooms:unique(shown.map(x=>x.room))}
 }
 function candidates(subject){
   const entries=latestEntries(subject);
   // A shared session is attended by all groups. Only offer real alternatives.
   const pool=entries.some(x=>x.team?.length>1)?entries.filter(x=>x.parallel):entries;
   const byTeacher=new Map();
   for(const x of pool){
     const key=normalize(x.teacher);
     const rank=x.cancelled?2:x.changed?1:0;
     if(!byTeacher.has(key)||rank<byTeacher.get(key).rank){
       byTeacher.set(key,{name:x.teacher.trim(),changed:!!x.changed,cancelled:!!x.cancelled,archived:x.archived,rank,slots:[],rooms:[]})
     }
     const chosen=byTeacher.get(key);
     if(rank!==chosen.rank)continue;
     if(x.room&&!chosen.rooms.includes(x.room))chosen.rooms.push(x.room);
     const label=cap(fmt(plusDay(date(directoryPeriod.start),x.day),{weekday:'short'}))+' '+times[x.pair][0]+(x.room?' · '+x.room:'');
     if(!chosen.slots.includes(label))chosen.slots.push(label)
   }
   return Array.from(byTeacher.values()).sort((a,b)=>a.rank-b.rank||a.name.localeCompare(b.name,'de',{numeric:true}))
 }
 return {
   hasTeachers:raw.some(x=>validTeacher(x)&&!x.cancelled),
   unassigned(subject){const list=matching(subject);return list.length>0&&!list.some(validTeacher)},
   subjects(f){
     const found=raw.filter(x=>!f||family(x.subject)===f).map(x=>x.subject);
     const known=profile.groups.filter(x=>!f||x.family===f).map(x=>x.subject);
     const manual=(profile.manual||[]).flat(2).filter(x=>!f||family(x.subject)===f).map(x=>x.subject);
     const all=[...found,...known,...manual];
     return unique(all.filter((v,i)=>all.findIndex(w=>courseKey(w)===courseKey(v))===i));
   },
   candidates,shared,
   teachers(subject){
     const entries=latestEntries(subject);
     return entries.some(x=>x.team)?unique(entries.flatMap(x=>x.team||[x.teacher])):candidates(subject).map(x=>x.name)
   }
 }
}
function teacherChoice(candidates,previous='',auto=false){
 if(!auto&&previous&&(!candidates.length||candidates.some(x=>normalize(x.name)===normalize(previous))))return {teacher:previous,auto:false};
 const regular=candidates.filter(x=>!x.changed&&!x.cancelled);
 if(regular.length===1)return {teacher:regular[0].name,auto:true};
 return {teacher:'',auto:true};
}
function clearSharedTeachers(profile){
 if(!profile?.groups?.some(g=>g.teacher))return;
 const catalog=courseCatalog(profile);
 for(const g of profile.groups)if(g.teacher&&catalog.shared(g.subject))Object.assign(g,{teacher:'',auto:true,rooms:[]})
}
function syncTeachers(profile){
 const catalog=courseCatalog(profile);
 for(const g of profile.groups){
   if(catalog.shared(g.subject)){Object.assign(g,{teacher:'',auto:true,rooms:[]});continue}
   const choices=catalog.candidates(g.subject);
   Object.assign(g,teacherChoice(choices,g.teacher,g.auto));
   g.rooms=choices.find(x=>normalize(x.name)===normalize(g.teacher))?.rooms||[];
 }
}
function teacherField(catalog,label,subject,g={},status=''){
 const team=catalog.shared(subject);
 if(team){
   const note=t('Весь класс','Ganze Klasse','Увесь клас','Whole class');
   return '<div class="courseField teacher"><select hidden disabled data-auto="1" aria-label="'+esc(teacherName()+' · '+label)+'"><option value=""></option></select>'+
     '<div class="teamTeachers"><b>'+esc(team.names.join(' + '))+'</b><small>'+esc([note,...team.rooms].join(' · '))+'</small></div></div>'
 }
 const candidates=catalog.candidates(subject);
 const {teacher,auto}=teacherChoice(candidates,g.teacher,g.auto);
 const fieldName=teacherName()+' · '+label;
 const chosen=candidates.find(x=>normalize(x.name)===normalize(teacher));
 const blank=!subject?'—':candidates.length?t('Выбери','Auswählen','Обери',"Choose"):status==='loading'?t('Поиск…','Suche…','Пошук…',"Looking up…"):'—';
 const disabled=!candidates.length&&!teacher;
 const archived=candidates.some(x=>x.archived);
 const info=x=>[x.slots[0],x.cancelled?t('отмена','Ausfall','скасовано',"cancelled"):x.changed?t('изменение','Änderung','зміна',"changed"):''].filter(Boolean).join(' · ');
 const explanation=archived?'':
   chosen&&auto?t('Из расписания','Aus dem Plan','З розкладу',"From the timetable"):
   teacher&&!chosen?t('Сохранено ранее','Gespeichert','Збережено раніше',"Previously saved"):'';
 let problem='';
 if(subject&&!candidates.length&&!teacher){
   if(catalog.unassigned(subject))problem=t('В IServ учитель не указан','Keine Lehrkraft angegeben','В IServ вчителя не вказано',"No teacher listed in IServ");
   else if(status==='loading')problem=t('Ищу в IServ…','Suche in IServ…','Шукаю в IServ…',"Looking in IServ…");
   else if(status==='blocked')problem=t('IServ не открыл расписание','Kein Zugriff auf IServ','IServ не відкрив розклад',"Could not open the IServ timetable");
   else if(status==='missing')problem=t('Курса с учителем на этой неделе нет','Kein Eintrag für diese Woche','Немає запису цього тижня',"No teacher listed for this course this week");
   else problem=t('Нужна учебная неделя','Wochenplan benötigt','Потрібен розклад',"Choose a school week");
 }
 return '<div class="courseField teacher"><select aria-label="'+esc(fieldName)+'" data-auto="'+Number(auto&&!!chosen)+'" '+(disabled?'disabled':'')+'>'+
  '<option value="">'+blank+'</option>'+
  (teacher&&!chosen?'<option selected value="'+esc(teacher)+'">'+esc(teacher)+'</option>':'')+
  candidates.map(x=>'<option value="'+esc(x.name)+'" '+(chosen===x?'selected':'')+'>'+esc(x.name)+'</option>').join('')+
  '</select>'+(explanation?'<small>'+explanation+'</small>':'')+
  (problem?'<small role="status">'+problem+'</small>'+(status==='loading'||catalog.unassigned(subject)?'':btn('teacherHelp',t('Подключить','Verbinden','Підключити',"Connect"),'link helpLink')):'')+
  (candidates.length?'<div class="teacherHints">'+candidates.map(x=>'<button type="button" class="teacherPick" data-name="'+esc(x.name)+'" aria-pressed="'+(x===chosen)+'"><b>'+esc(x.name)+'</b><span>'+esc(info(x))+'</span></button>').join('')+'</div>':'')+'</div>'
}
function courseField(label,values,selected=''){
 const list=[...new Set([...values,selected].filter(Boolean))];
 return '<div class="courseField subject"><select aria-label="'+esc(label)+'"><option value="">'+t('Не выбран','Keine Auswahl','Не обрано',"Not selected")+'</option>'+
 list.map(x=>'<option value="'+esc(x)+'" '+(x===selected?'selected':'')+'>'+esc(x)+'</option>').join('')+
 '<option value="" data-custom="1">'+t('Свой вариант…','Eigene Angabe…','Свій варіант…',"Custom course…")+'</option></select><input hidden autocomplete="off" autocapitalize="off" placeholder="'+t('Код курса','Kurskürzel','Код курсу',"Course code")+'" aria-label="'+esc(label)+'" maxlength="42"></div>'
}
function schoolWeek(){
 let d=monday(berlinTime());
 // During school holidays offer the last completed teaching week.
 while([0,1,2,3,4].some(i=>holiday(dayKey(plusDay(d,i)))))d=plusDay(d,-7);
 return d;
}
function schoolLink(cls,mon){
 if(!Object.hasOwn(paths,cls))throw Error('CLASS');
 return base+String(isoWeek(mon)).padStart(2,'0')+'/'+paths[cls]
}
function schoolPanel(catalog){
 const help=t('Выбери курс. Если групп несколько, сверь учителя, кабинет и время.','Wähle deinen Kurs. Bei mehreren Gruppen helfen Lehrkraft, Raum und Uhrzeit.','Обери курс. Якщо груп кілька, звір учителя, кабінет і час.',"Choose your course. If there are several groups, check the teacher, room and time.");
 const available=!!paths[draft.cls];
 const week=schoolWeek();
 const file='<label class="courseUpload">'+ic('download',16)+t('Выбрать файл','Datei wählen','Обрати файл',"Choose file")+' · HTML / TXT / JSON<input type="file" id="courseFile" accept=".htm,.html,.json,.txt"></label>';
 return '<p class="fine">'+help+'</p><div class="catalogSource">'+ic('cal',16)+' IServ · '+esc(draft.cls)+' · '+(draft.weeks.length?t('с учётом импорта','inkl. Import','з імпортом',"Includes imported data"):directoryWeek(draft.cls)?'11–17.01.2027':t('Нужен импорт или ссылка класса','Import oder Klassenlink benötigt','Потрібен імпорт або посилання класу',"Import a timetable or open a class link"))+'</div><details class="otherWeek"><summary>'+t('Загрузить другую неделю','Andere Woche laden','Завантажити інший тиждень',"Load another week")+'</summary>'+
 (available?'<div class="schoolTools">'+btn('schoolLoad',ic('cal',17)+t('Загрузить из IServ','Aus IServ laden','Завантажити з IServ',"Load from IServ"),'primary')+
 '<input type="date" id="schoolDate" aria-label="'+t('День учебной недели','Tag der Schulwoche','День навчального тижня',"Date in the school week")+'" value="'+dayKey(week)+'"></div>':'')+
 '<div id="schoolStatus" class="fine" role="status"></div><details id="schoolOptions"><summary>'+t('Через Scriptable или файл','Über Scriptable oder Datei','Через Scriptable або файл',"Use Scriptable or a file")+'</summary>'+
 (available?'<p class="fine"><a id="openSchool" target="_blank" rel="noopener noreferrer" href="'+schoolLink(draft.cls,week)+'">'+t('Открыть расписание в IServ','Stundenplan in IServ öffnen','Відкрити розклад у IServ',"Open timetable in IServ")+'</a></p>'+
 '<p class="fine">'+t('На iPhone открой файл в Scriptable, запусти его и войди в IServ. Закрой окно входа, скопируй расписание и вернись сюда.','Am iPhone die Datei in Scriptable öffnen, starten und bei IServ anmelden. Anmeldefenster schließen, Plan kopieren und hierher zurückkehren.','На iPhone відкрий файл у Scriptable, запусти й увійди в IServ. Закрий вікно входу, скопіюй розклад і повернися сюди.',"On your iPhone, open the file in Scriptable, run it and sign in to IServ. Close the sign-in window, copy the timetable and return here.")+'</p>'+
 btn('schoolBridge',ic('download',16)+'SchoolTime-IServ','soft'):'')+
 '<div class="actions">'+btn('schoolPaste',ic('copy',16)+t('Вставить расписание','Plan einfügen','Вставити розклад',"Paste timetable"),'secondary')+'</div><div id="pasteBox" hidden><textarea rows="3" aria-label="SchoolTime JSON"></textarea>'+btn('acceptPaste',importName(),'soft')+'</div>'+file+'</details></details><div id="error" role="alert"></div>'
}
function selectedMonday(){
 const value=$('#schoolDate')?.value;
 return value?monday(date(value)):schoolWeek()
}
async function requestSchoolWeek(cls,mon){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{
   const response=await fetch(schoolLink(cls,mon),{mode:'cors',credentials:'include',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!response.ok)throw Error('ISERV');
   const file=await response.blob();
   const weeks=await parseImport(cls,file,'');
   if(weeks[0].start!==dayKey(mon))throw Error('WEEK');
   return weeks;
 }finally{clearTimeout(timer)}
}
async function courseImport(loader,live=false){
 const profile=draft,anchor=$('#schoolStatus'),valid=()=>dialog.open&&step===1&&draft===profile&&anchor.isConnected;
 if(anchor.dataset.busy)return;
 anchor.dataset.busy='1';$('#error').textContent='';
 anchor.textContent=t('Загрузка…','Laden…','Завантаження…',"Loading…");
 try{
   const weeks=await loader();
   if(!valid())return;
   profile.groups=readCourses();
   mergeWeeks(profile,weeks);
   wizard();
   $('.otherWeek').open=true;
   const found=weeks.some(w=>w.days.flat(2).some(x=>x.teacher&&!x.cancelled&&!x.event&&!x.holiday));
   $('#schoolStatus').textContent=found?t('Загружено · ','Geladen · ','Завантажено · ',"Loaded · ")+weeks.map(w=>pretty(date(w.start))+'–'+pretty(date(w.end))).join(', '):
     t('На этой неделе нет учителей. Выбери учебную неделю.','Keine Lehrkräfte gefunden. Wähle eine Unterrichtswoche.','Цього тижня немає вчителів. Обери навчальний тиждень.',"No teachers found for this week. Choose a school week.");
 }catch{
   if(!valid())return;
   anchor.textContent='';$('#schoolOptions').open=true;
   if(live)anchor.textContent=t('Прямая загрузка недоступна. Войди в IServ и повтори или перенеси расписание через Scriptable или файл.','Direktzugriff nicht möglich. In IServ anmelden und erneut versuchen oder Scriptable bzw. eine Datei nutzen.','Пряме завантаження недоступне. Увійди в IServ і повтори або перенеси розклад через Scriptable чи файл.',"Direct loading is unavailable. Sign in to IServ and try again, or import with Scriptable or a file.");
   else importError();
 }finally{delete anchor.dataset.busy}
}
function formCourses(){
 const labels=familyNames(),catalog=courseCatalog(draft);
 const row=(f,g,i)=>{
   const name=labels[f]||t('Другое','Weitere','Інше',"Other")+' '+(i+1);

   const subjects=catalog.subjects(f);
   const selected=g?.subject||(f&&subjects.length===1&&catalog.shared(subjects[0])?subjects[0]:'');
   return '<div class="course" data-family="'+f+'" data-label="'+esc(name)+'"><div class="subjectLabel">'+esc(name)+'</div><div class="teacherLabel">'+teacherName()+'</div>'+
    courseField(name,subjects,selected)+
    teacherField(catalog,name,selected,g)+'</div>'
 };
 const extra=draft.groups.filter(g=>!g.family);
 return schoolPanel(catalog)+
 '<div class="groupLabels"><b>'+t('Предмет','Fach','Предмет',"Subject")+'</b><b>'+t('Курс','Kurs','Курс',"Course")+'</b><b>'+teacherName()+'</b></div>'+
 Object.keys(labels).filter(f=>catalog.subjects(f).length).map(f=>row(f,draft.groups.find(g=>g.family===f))).join('')+
 '<details class="additional" '+(extra.length?'open':'')+'><summary>'+t('Другие предметы','Weitere Fächer','Інші предмети',"Other subjects")+'</summary>'+[0,1].map(i=>row('',extra[i],i)).join('')+'</details>';
}
function readCourses(){
 const catalog=courseCatalog(draft);
 return Array.from(dialog.querySelectorAll('.course')).map(r=>{
   const custom=r.querySelector('.subject input'),chooser=r.querySelector('.teacher select');
   const subject=custom.hidden?r.querySelector('.subject select').value:custom.value.trim();
   const rooms=catalog.candidates(subject).find(x=>x.name===chooser.value)?.rooms||[];
   return {subject,teacher:chooser.value,auto:chooser.dataset.auto==='1',family:r.dataset.family,rooms}
 }).filter(g=>g.subject)
}
function bindCourses(){
 let catalog=courseCatalog(draft);
 const profile=draft,day=$('#schoolDate');
 const active=()=>dialog.open&&step===1&&draft===profile&&day?.isConnected;
 const requests=new Map();
 function findWeek(mon){
   const key=dayKey(mon);
   const existing=profile.weeks.find(w=>w.start===key);
   if(existing)return Promise.resolve([existing]);
   if(!requests.has(key)){
     const task=requestSchoolWeek(profile.cls,mon).then(weeks=>{
       if(active()&&key===dayKey(selectedMonday())){
         mergeWeeks(profile,weeks);
         catalog=courseCatalog(profile);
         for(const row of dialog.querySelectorAll('.course')){
           const select=row.querySelector('.subject select');
           for(const code of catalog.subjects(row.dataset.family)){
             if(!Array.from(select.options).some(opt=>courseKey(opt.value)===courseKey(code))){
               select.add(new Option(code,code),select.options.length-1)
             }
           }
         }
       }
       return weeks
     });
     requests.set(key,task)
   }
   return requests.get(key)
 }
 const lookup=[];
 dialog.querySelectorAll('.course').forEach(row=>{
   const subject=row.querySelector('.subject select'),input=row.querySelector('.subject input');
   const refresh=(value,previous,status)=>row.querySelector('.teacher').outerHTML=teacherField(catalog,row.dataset.label,value,previous,status);
   const code=()=>input.hidden?subject.value:input.value.trim();
   let request=0;
   async function showTeachers(reset=false){
     const n=++request,value=code();
     const el=row.querySelector('.teacher select');
     const previous=reset?{}:{teacher:el.value,auto:el.dataset.auto==='1'};
     if(!value||catalog.shared(value)||catalog.unassigned(value)||catalog.candidates(value).length||!day||!draft.file){
       refresh(value,previous,'');return;
     }
     refresh(value,previous,'loading');
     const mon=selectedMonday();
     let result='missing';
     try{await findWeek(mon)}catch{result='blocked'}
     if(!active()||!row.isConnected||request!==n||dayKey(mon)!==dayKey(selectedMonday())||value!==code())return;
     refresh(value,previous,result)
   }
   lookup.push(showTeachers);
   subject.onchange=()=>{
     input.hidden=!subject.selectedOptions[0].hasAttribute('data-custom');
     input.value='';
     if(!input.hidden)input.focus();
     showTeachers(true)
   };
   input.oninput=()=>{request++;refresh(input.value.trim(),{},'')};
   input.onchange=()=>showTeachers(true);
   row.addEventListener('change',e=>{
     if(e.target.closest('.teacher')){
       request++;
       e.target.dataset.auto='0';
       row.querySelectorAll('.teacherPick').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.name===e.target.value)))
     }
   });
   row.addEventListener('click',e=>{
     const pick=e.target.closest('.teacherPick');
     if(!pick)return;
     const chooser=row.querySelector('.teacher select');
     chooser.value=pick.dataset.name;
     chooser.dispatchEvent(new Event('change',{bubbles:true}))
   });
   if(code()&&!catalog.candidates(code()).length&&!row.querySelector('.teacher select').value)showTeachers()
 });
 $('#courseFile').onchange=e=>{
   const f=e.target.files[0];if(!f)return;
   e.target.value='';courseImport(()=>parseImport(draft.cls,f,''))
 };
 if(day)day.onchange=()=>{
   $('#openSchool').href=schoolLink(draft.cls,selectedMonday());
   requests.clear();
   lookup.forEach(show=>show())
 }
}
function previewWeek(profile){
 const archived=hasWeekData(profile.manual)?null:directoryWeek(profile.cls);
 const imported=profile.weeks.filter(w=>hasWeekData(w.days)).at(-1);
 return archived&&(!imported||imported.start<archived.start)?archived:imported;
}
function wizard(){
 const title=[chooseClass(),coursesName(),t('Проверь настройки','Einstellungen prüfen','Перевір налаштування',"Review settings")][step];
 let summary='';
 if(step===2){
 const week=previewWeek(draft);
 summary='<h3>OBS Alexanderstraße · '+esc(draft.cls)+'</h3><p>'+(draft.groups.map(g=>esc(g.subject+' '+g.teacher)).join(' · ')||t('Все группы','Alle Gruppen','Усі групи',"All groups"))+'</p><p>'+(draft.file?'IServ · '+esc(draft.file):manualName()+' / '+importName())+'</p>';
 if(week?.directory)summary+='<p class="fine">'+t('Предпросмотр недели','Wochenvorschau','Перегляд тижня',"Week preview")+' · 11–17.01.2027</p>';
 if(week||draft.manual){let mon=week?date(week.start):monday(now());if(!week)while(holiday(dayKey(mon)))mon=plusDay(mon,7);summary+=dayStrip(mon,editDay,'pre')+rows(plusDay(mon,editDay),now(),draft)}
 else summary+='<p>'+t('После сохранения сможешь перенести неделю из Scriptable, импортировать HTML из IServ или заполнить расписание вручную.','Nach dem Speichern kannst du eine Woche aus Scriptable oder IServ (HTML) importieren oder den Plan manuell eintragen.','Після збереження перенеси тиждень зі Scriptable, імпортуй HTML з IServ або заповни розклад вручну.',"After saving, you can import a week from Scriptable, load an HTML file from IServ or enter your timetable manually.")+'</p>'
 }
 open('<div class="eyebrow">OBS Alexanderstraße · '+(step+1)+' / 3</div><h2>'+title+'</h2>'+(step===0?classInput():step===1?formCourses():summary)+'<div class="actions">'+(step?btn('back',backName(),'secondary'):'')+btn('advance',step===2?saveName():nextName(),'primary')+'</div>');
 if(step===1)bindCourses();
 if(!step)dialog.querySelectorAll('[name=schoolClass]').forEach(radio=>{
   radio.onchange=()=>{
     const profile=radio.value===draft.cls?draft:getProfile(radio.value);
     $('#schoolSync').checked=!!profile.file;
     $('#schoolSync').disabled=!paths[radio.value]&&!profile.file;
   }
 })
}
function advance(){
 if(step===0){
 const cls=$('[name=schoolClass]:checked').value;
 if(draft.cls!==cls)draft=getProfile(cls);
 draft.file=$('#schoolSync').checked?(paths[cls]||draft.file):'';
 }else if(step===1){
 draft.groups=readCourses()
 }else{
 data.cls=draft.cls;data.profiles[data.cls]=draft;
 if(!save())return;
 go('home');guide(true);return;
 }
 step++;wizard()
}
function setup(){step=editDay=0;draft=getProfile(data.cls||'9a');wizard()}

function guide(after=false){
 open('<div class="eyebrow">SchoolTime · '+esc(data.cls)+'</div><h2>'+(after?t('Настройки сохранены','Gespeichert','Налаштування збережено',"Settings saved"):t('Как подключить расписание','Plan verbinden','Як підключити розклад',"How to add your timetable"))+'</h2><p>'+t('Выбери удобный способ. Вернуться к этой инструкции можно в настройках.','Wähle einen Weg. Diese Anleitung findest du auch in den Einstellungen.','Обери зручний спосіб. Інструкція доступна і в налаштуваннях.',"Choose a method. You can reopen this guide in Settings.")+'</p>'+
 (getDay(date(directoryPeriod.start)).week?btn('date-'+directoryPeriod.start,ic('cal',18)+calName()+' · 11–17.01.2027','soft'):'')+
 (p().file?'<h3>iPhone · Scriptable</h3><p>'+t('Установи скрипт, войди в IServ и выбери «Копировать для сайта». Затем открой здесь «Импорт».','Skript installieren, bei IServ anmelden und „Für Website kopieren“ wählen. Dann hier den Import öffnen.','Встанови скрипт, увійди в IServ і вибери «Копіювати для сайту». Потім відкрий тут «Імпорт».',"Install the script, sign in to IServ and choose “Copy for website”. Then open “Import” here.")+'</p>'+btn('grid',ic('grid')+addName(),'primary'):'')+
 '<h3>'+t('На любом устройстве','Auf jedem Gerät','На будь-якому пристрої',"On any device")+'</h3><p>'+t('Загрузи сохранённую страницу недели из IServ или заполни свой шаблон. Сайт хранит данные только в этом браузере.','Gespeicherte IServ-Woche laden oder Wochenplan eintragen. Daten bleiben in diesem Browser.','Завантаж збережену сторінку тижня з IServ або заповни шаблон. Дані зберігаються лише в цьому браузері.',"Upload a saved IServ week or fill in a weekly template. Your data stays in this browser.")+'</p><div class="actions">'+btn('import',importName(),'primary')+btn('manual',manualName(),'secondary')+'</div><div class="actions">'+btn('install',ic('phone')+t('Сайт на главный экран','Website zum Home-Bildschirm','Сайт на головний екран',"Add to Home Screen"),'link')+'</div>'+(!p().file?btn('grid',addName(),'soft'):''))
}
// Edit one row per pair. If old saved halves differ, retain both in the editor.
function editorRows(day,raw){
 return times.slice(0,pairCount(day)).flatMap(([start,end],i)=>{
   const a=raw[2*i][0],b=raw[2*i+1][0];
   if(a&&b&&['subject','teacher','room'].some(k=>a[k]!==b[k])){
     return [a,b].map((item,part)=>({start,end,i:2*i+part,item,part:part+1}))
   }
   return [{start,end,i:2*i,item:a||b,part:0}]
 })
}
function updateManual(raw,i,part,field,value){
 const item={subject:'',teacher:'',room:'',...(raw[i][0]||(!part&&raw[i+1][0])),[field]:value.trim()};
 raw[i]=[item];
 if(!part)raw[i+1]=[{...item}];
}
function manual(){
 if(demo())return setup();
 const current=manual.draft[editDay],d=monday(now());
 open('<div class="eyebrow">'+esc(data.cls)+' · '+t('Каждую неделю','Jede Woche','Щотижня',"Every week")+'</div><h2>'+t('Редактор недели','Wochenplan','Редактор тижня',"Edit weekly timetable")+'</h2><p>'+t('Импортированные недели имеют приоритет. На каникулах шаблон скрыт. Чтобы удалить пару, очисти предмет.','Importierte Wochen haben Vorrang. In den Ferien bleibt die Vorlage ausgeblendet. Fach leeren, um die Doppelstunde zu entfernen.','Імпортовані тижні мають пріоритет. На канікулах шаблон приховано. Щоб прибрати пару, очисти предмет.',"Imported weeks take priority. The template is hidden during school holidays. Clear the subject to remove a class.")+'</p><div class="strip editorDays">'+Array.from({length:5},(_,i)=>btn('edit'+i,cap(fmt(plusDay(d,i),{weekday:'short'})),i===editDay?'chosen':'')).join('')+'</div><div class="editor"><b></b><b>'+t('Предмет','Fach','Предмет',"Subject")+'</b><b>'+teacherName()+'</b><b>'+t('Кабинет','Raum','Кабінет',"Room")+'</b>'+
 editorRows(editDay,current).map(({start,end,i,item,part})=>'<small>'+start+'<br>'+end+(part?' · '+part+'/2':'')+'</small>'+['subject','teacher','room'].map(k=>'<input aria-label="'+start+' '+end+' '+(part||'')+' '+k+'" data-i="'+i+'" data-part="'+part+'" data-field="'+k+'" maxlength="38" value="'+esc(item?.[k])+'">').join('')).join('')+'</div><div class="actions">'+btn('saveWeek',saveName(),'primary')+'</div>');
 dialog.querySelectorAll('input').forEach(el=>el.oninput=()=>updateManual(current,+el.dataset.i,+el.dataset.part,el.dataset.field,el.value))
}
function importDialog(){
 if(demo())return setup();
 open('<div class="eyebrow">OBS · '+esc(data.cls)+'</div><h2>'+importName()+'</h2><div class="toggle">'+['Scriptable','HTML / TXT / JSON'].map((m,i)=>btn('mode'+i,m,i===mode?'selected':'')).join('')+'</div>'+
 (mode===0?'<p>'+t('Запусти новый скрипт SchoolTime, нажми «Копировать для сайта» и вставь расписание ниже. Повторяй после обновления недели или замен.','Neues SchoolTime-Skript starten, „Für Website kopieren“ wählen und unten einfügen. Bei neuer Woche oder Änderungen wiederholen.','Запусти новий скрипт SchoolTime, вибери «Копіювати для сайту» й встав розклад нижче. Повторюй після оновлень.',"Run the new SchoolTime script, tap “Copy for website” and paste the timetable below. Repeat this for new weeks and schedule changes.")+'</p><textarea maxlength="1500000" rows="5" aria-label="JSON" placeholder=\'{"schooltime":2, …}\'></textarea>':
 '<p>'+t('Открой страницу именно своего класса в IServ. На компьютере сохрани её как «Только HTML» и выбери файл. Также подходит JSON, экспортированный из SchoolTime.','Die Seite deiner Klasse in IServ am Computer als „Nur HTML“ speichern und hier auswählen. Auch SchoolTime-JSON wird unterstützt.','Збережи сторінку свого класу в IServ на комп’ютері як «Лише HTML» і обери файл. Також підходить JSON із SchoolTime.',"Open your class timetable in IServ. On a computer, save the page as “HTML only” and select the file. You can also use a SchoolTime JSON export.")+'</p><input type="file" id="file" accept=".htm,.html,.json,.txt">')+
 '<p class="fine">'+t('Проверка идёт на устройстве. Пароль не нужен. Импорт заменит данные только для совпадающих недель.','Prüfung lokal, ohne Passwort. Nur übereinstimmende Wochen werden ersetzt.','Перевірка на пристрої, без пароля. Замінюються лише відповідні тижні.',"Files are checked on your device. No password is needed. Only matching weeks will be replaced.")+'</p><p id="error" role="alert"></p><div class="actions">'+btn('read',importName(),'primary')+btn('grid',widName(),'secondary')+'</div>')
}
function cleanWeek(w){
 const assert=x=>{if(!x)throw Error('FORMAT')},check=s=>{assert(typeof s==='string'&&s.length<=250);return s.trim()};
 const start=check(w.start),end=check(w.end);
 assert(/^\d{4}-\d\d-\d\d$/.test(start)&&dayKey(date(start))===start&&date(start).getDay()===1&&[4,5,6].some(i=>end===dayKey(plusDay(date(start),i))));
 assert(w.days.length===5);
 const days=w.days.map(d=>{assert(d.length===8);return d.map(ls=>{assert(ls.length<=50);return ls.map(it=>({subject:check(it.subject),teacher:check(it.teacher||''),room:check(it.room||''),changed:!!it.changed,cancelled:!!it.cancelled,holiday:!!it.holiday,event:!!it.event}))})});
 return {days,start,end,fetchedAt:new Date(w.fetchedAt||Date.now()).toISOString()}
}
async function parseImport(cls,f,str){
 if(f&&f.size<1500000){let b=await f.arrayBuffer();str=new TextDecoder().decode(b);if(str.includes('�'))str=new TextDecoder('windows-1252').decode(b);str=str.trim()}
 if(!str||str.length>1500000)throw Error('FORMAT');
 let weeks;
 if(str[0]==='{' ){
 let x=JSON.parse(str);if(x.schooltime!==2||x.className!==cls||!x.weeks.length||x.weeks.length>8)throw Error('FORMAT');weeks=x.weeks.map(cleanWeek)
 }else if(f){
 // Only parse timetable markup. Do not mount imported nodes or execute them.
 const safe=str.replace(/<\/?(?!table\b|tr\b|td\b|th\b|thead\b|tbody\b|tfoot\b|b\b|strong\b|strike\b|del\b|s\b|font\b|center\b|br\b)[^>]*>/gi,' ');
 weeks=[cleanWeek(parseUntis(safe,cls))]
 }else throw Error('FORMAT');
 return weeks
}
function mergeWeeks(profile,weeks){
 profile.weeks=[...profile.weeks.filter(a=>!weeks.some(b=>a.start===b.start)),...weeks].slice(-8);
 syncTeachers(profile)
}
function importError(){if($('#error'))$('#error').textContent=t('Проверь класс, даты и формат. Нужна таблица за неделю или экспорт SchoolTime.','Klasse, Datum und Format prüfen. Wochenplan oder SchoolTime-Export erforderlich.','Перевір клас, дати й формат. Потрібна таблиця тижня або експорт SchoolTime.',"Check the class, dates and file format. Choose a weekly timetable or a SchoolTime export.")
}
async function readImport(){
 try{
 const profile=p();
 const weeks=await parseImport(profile.cls,$('#file')?.files[0],$('textarea')?.value?.trim());
 if(profile!==p()||!dialog.open)return;
 mergeWeeks(profile,weeks);if(!save())return;
 go('cal');offset=Math.round((date(weeks.at(-1).start)-monday(now()))/604800000);weekday=0;render();
 open('<h2>'+t('Расписание загружено','Plan geladen','Розклад завантажено',"Timetable loaded")+'</h2><p>'+weeks.map(w=>pretty(date(w.start))+' – '+pretty(date(w.end))).join(', ')+'</p><div class="actions">'+btn('close',calName(),'primary')+btn('courses',coursesName(),'secondary')+'</div>')
 }catch{importError()}
}
function install(){
 open('<h2>'+t('На главный экран','Zum Home-Bildschirm','На головний екран',"Add to Home Screen")+'</h2><h3>iPhone · Safari</h3><p>'+ic('share',18)+' '+t('Открой сайт в Safari. Нажми «Поделиться» → «На экран Домой» → «Добавить».','In Safari öffnen. „Teilen“ → „Zum Home-Bildschirm“ → „Hinzufügen“.','Відкрий сайт у Safari. Натисни «Поділитися» → «На початковий екран» → «Додати».',"Open the site in Safari. Tap Share, then Add to Home Screen and Add.")+'</p><h3>Android · Chrome</h3><p>⋮ '+t('Меню → «Добавить на главный экран» → «Установить».','Menü → „Zum Startbildschirm hinzufügen“ → „Installieren“.','Меню → «Додати на головний екран» → «Встановити».',"Open the menu, select Add to Home screen and tap Install.")+'</p><p>'+t('Сначала добавь сайт, затем настрой его из новой иконки. Данные в Safari и отдельном приложении могут храниться раздельно.','Erst hinzufügen, dann über das neue Symbol einrichten. Safari und Web-App können getrennte Speicher verwenden.','Спершу додай сайт, потім налаштуй з нової іконки. Safari та вебзастосунок можуть зберігати дані окремо.',"Add the site first, then open its new icon to set it up. Safari and the installed app may store their data separately.")+'</p>'+btn('close','OK','primary'))
}
let widgetOS='',exportMonday=null;
function firstExportWeek(){
 let d=berlinTime();
 if(!isWeekday(d))d=plusDay(monday(d),7);
 const start=monday(d);
 if(calendarEvents(start,p()).length)return start;
 const weeks=[...p().weeks,directoryPeriod].map(w=>w.start).sort();
 const upcoming=weeks.find(key=>key>dayKey(start)&&calendarEvents(date(key),p()).length);
 if(upcoming)return date(upcoming);
 if(hasWeekData(p().manual)){
   let mon=start;
   while(holiday(dayKey(mon)))mon=plusDay(mon,7);
   return mon;
 }
 return start
}
function deviceCard(os,name,detail){
 const screen='<span class="deviceArt" aria-hidden="true"><span><i></i><b></b><em></em></span></span>';
 return btn('device-'+os,screen+'<span class="deviceCopy"><strong>'+name+'</strong><small>'+detail+'</small></span>','device '+os)
}
function widgets(){
 const android=t('Другие (Android)','Andere (Android)','Інші (Android)',"Other (Android)");
 if(!widgetOS)return pageTitle(widName(),t('Выбери свой телефон','Wähle dein Smartphone','Обери свій телефон',"Choose your phone"))+
   '<div class="devices">'+deviceCard('ios','iPhone (iOS)',t('Виджет через Scriptable','Widget mit Scriptable','Віджет через Scriptable',"Widget with Scriptable"))+
   deviceCard('android',android,t('Виджет календаря или ярлык','Kalender-Widget oder Verknüpfung','Віджет календаря або ярлик',"Calendar widget or shortcut"))+'</div>';
 const title=pageTitle(widName(),widgetOS==='ios'?'iPhone (iOS)':android,
   btn('grid',ic('phone')+t('Сменить телефон','Gerät wechseln','Змінити телефон',"Change phone"),'secondary'));
 return title+(widgetOS==='ios'?iphoneWidgets():androidWidgets())
}
function androidWidgets(){
 const shortcut=wrap('<h2>'+t('Ярлык SchoolTime','SchoolTime-Verknüpfung','Ярлик SchoolTime',"SchoolTime shortcut")+'</h2>'+
   '<p>'+t('Открывай расписание одним нажатием. Нужен только телефон.','Öffne den Stundenplan mit einem Tippen. Dein Smartphone reicht aus.','Відкривай розклад одним дотиком. Потрібен лише телефон.',"Open your timetable with one tap. All you need is your phone.")+'</p>'+
   '<div class="androidPreview"><img width="66" height="66" src="./i192.png" alt="">SchoolTime</div>'+
   '<ol><li>'+t('Открой эту страницу в Chrome на Android.','Öffne diese Seite in Chrome auf Android.','Відкрий цю сторінку у Chrome на Android.',"Open this page in Chrome on Android.")+'</li><li>'+
   t('Нажми ⋮ и выбери «Установить и создать ярлык» или «Добавить на главный экран».','Tippe auf ⋮ und dann auf „Zum Startbildschirm hinzufügen“ oder „Installieren und Verknüpfung erstellen“.','Натисни ⋮ та вибери «Установити й створити ярлик» або «Додати на головний екран».',"Tap ⋮ and choose “Install and create shortcut” or “Add to Home screen”.")+'</li><li>'+
   t('Нажми «Установить» или «Создать ярлык» и подтверди добавление.','Wähle „Installieren“ oder „Verknüpfung erstellen“ und bestätige.','Вибери «Установити» або «Створити ярлик» і підтвердь додавання.',"Choose “Install” or “Create shortcut” and confirm.")+'</li></ol>');
 let picker=btn('setup',ic('cap')+setupName(),'primary');
 if(p()){
   const mon=exportMonday||(exportMonday=firstExportWeek());
   const events=calendarEvents(mon,p());
   picker='<div class="androidWeek"><b>'+esc(data.cls)+'</b>'+arrows('exportWeek',pretty(mon)+' – '+pretty(plusDay(mon,4))+' · '+mon.getFullYear())+'</div>'+
     (events.length?btn('ics',ic('download',17)+t('Скачать неделю','Woche herunterladen','Завантажити тиждень',"Download week")+' (.ics)','primary'):
     '<p>'+t('За эту неделю нет пар для экспорта. Выбери другую или загрузи расписание.','Keine Termine für diese Woche. Wechsle die Woche oder importiere einen Plan.','Цього тижня немає пар для експорту. Обери інший тиждень або завантаж розклад.',"No classes to export for this week. Choose another week or import your timetable.")+'</p>'+btn('import',importName(),'soft'))
 }
 const calendar=wrap('<h2>'+t('Виджет Google Календаря','Google Kalender-Widget','Віджет Google Календаря',"Google Calendar widget")+'</h2><p>'+
 t('Пары видны прямо на экране. Для импорта понадобится компьютер.','Sieh die Stunden direkt auf dem Startbildschirm. Zum Import brauchst du einen Computer.','Пари видно на головному екрані. Для імпорту потрібен комп’ютер.',"See classes on your home screen. You’ll need a computer for the import.")+'</p><ol><li>'+
 t('Выбери свой класс и курсы, затем скачай расписание на одну неделю.','Wähle Klasse und Kurse und lade eine Woche herunter.','Обери свій клас і курси та завантаж розклад на один тиждень.',"Choose your class and courses, then download one week of your timetable.")+
 '<div class="weekDownload">'+picker+'</div></li><li>'+
 t('На компьютере открой ','Öffne am Computer ','На комп’ютері відкрий ',"On a computer, open ")+'<a href="https://calendar.google.com/calendar/u/0/r/settings/export" target="_blank" rel="noopener noreferrer">'+t('Google Календарь','Google Kalender','Google Календар',"Google Calendar")+'</a>'+
 t('. В настройках выбери «Импорт и экспорт», укажи файл .ics и свой личный календарь. Нажми «Импорт».','. Wähle in den Einstellungen „Importieren & Exportieren“, die ICS-Datei und deinen privaten Kalender. Klicke auf „Importieren“.','. У налаштуваннях обери «Імпорт і експорт», файл .ics та особистий календар. Натисни «Імпортувати».',". In Settings, choose “Import & export”. Select the .ics file and your personal calendar, then click “Import”.")+'</li><li>'+
 t('На телефоне открой Google Календарь с тем же аккаунтом. Проверь, что пары появились.','Öffne Google Kalender auf dem Telefon mit demselben Konto und prüfe die Termine.','На телефоні відкрий Google Календар із тим самим обліковим записом і перевір, чи з’явилися пари.',"Open Google Calendar on your phone with the same account and check that your classes are there.")+'</li><li>'+
 t('Удерживай пустое место на главном экране. Открой «Виджеты», найди «Календарь» и перетащи «Расписание» на экран.','Halte eine freie Stelle auf dem Startbildschirm gedrückt. Wähle unter „Widgets“ den Kalender und ziehe die Terminübersicht auf den Bildschirm.','Утримуй порожнє місце на головному екрані. Відкрий «Віджети», знайди «Календар» і перетягни «Розклад» на екран.',"Touch and hold an empty spot on the home screen. Open Widgets, find Calendar and drag the Schedule widget to your screen.")+'</li></ol><p class="fine">'+
 t('Файл содержит пары, кабинеты и коды учителей. Замены не синхронизируются. При изменениях поправь события вручную.','Die Datei enthält Stunden, Räume und Lehrerkürzel. Änderungen musst du im Kalender selbst nachtragen.','Файл містить пари, кабінети й коди вчителів. Заміни не синхронізуються. Змінюй події вручну.',"The file includes classes, rooms and teacher codes. Changes do not sync automatically. Update events manually.")+'</p>','guide');
 return '<div class="dashboard widgets">'+calendar+shortcut+'</div>'
}
function iphoneWidgets(){
 const names=[t('Маленький','Klein','Малий',"Small"),t('Средний','Mittel','Середній',"Medium"),t('Большой','Groß','Великий',"Large")];
 const d=now(),ls=getDay(d).lessons,lesson=current(d,ls)||ls[0],next=ls.find(x=>x.n>lesson?.n);
 const mock='<div class="mock s'+preview+'"><div class="line"><b>SchoolTime</b><span>'+esc(data.cls||'9a')+'</span></div><div class="mockBody"><div><small>'+ (lesson?when(lesson):pretty(d))+'</small><h3>'+(lesson?title(lesson):noLessons(getDay(d)))+'</h3><span>'+(lesson?info(lesson):'')+'</span></div>'+(preview===1&&next?'<div><small>'+when(next)+'</small><b>'+title(next)+'</b><br>'+info(next)+'</div>':'')+'</div>'+(preview===2?ls.map(l=>'<div class="mockRow">'+times[l.n-1][0]+' · '+title(l)+' '+room(l)+'</div>').join(''):'')+'</div>';
 return '<div class="dashboard widgets">'+wrap('<h2>'+t('Размер виджета','Widgetgröße','Розмір віджета',"Widget size")+'</h2><div class="toggle">'+names.map((x,i)=>btn('size'+i,x,preview===i?'selected':'')).join('')+'</div><div class="preview">'+mock+'</div><p>'+t('Пример компоновки. Один скрипт для трёх размеров. Размер выбирается на iPhone.','Layoutbeispiel. Ein Skript für alle drei Größen. Größe am iPhone auswählen.','Приклад вигляду. Один скрипт для трьох розмірів. Розмір обери на iPhone.',"One script works with all three sizes. Preview the layout here and select the size on your iPhone.")+'</p>')+
 wrap('<h2>'+addName()+'</h2>'+steps()+'<p class="fine">'+t('Если в расписании есть пара с двумя учителями, выбери «Проверить пару» в Scriptable. Откроется пример без изменения даты на телефоне.','Bei Unterricht mit zwei Lehrkräften kannst du in Scriptable „Stunde testen“ wählen. Das Datum auf dem iPhone bleibt gleich.','Якщо в розкладі є пара з двома вчителями, вибери «Перевірити пару» у Scriptable. Дата на телефоні залишиться без змін.','If two teachers share a class, select “Preview class” in Scriptable to see it without changing the date on your phone.')+'</p><p class="fine">'+t('После изменения курсов замени скрипт в Scriptable. Чтобы обновить данные на сайте, запусти скрипт и выбери «Копировать для сайта», затем «Импорт» на сайте.','Nach Kursänderungen Skript ersetzen. Zum Aktualisieren das Skript starten, „Für Website kopieren“ wählen und auf der Website importieren.','Після зміни курсів заміни скрипт. Для оновлення сайту запусти скрипт і вибери «Копіювати для сайту», потім «Імпорт» на сайті.',"Replace the script in Scriptable after changing courses. To update the website, run the script, choose “Copy for website”, then select “Import” here.")+'</p>'+btn('import',importName(),'link'),'guide')+'</div>'
}
function steps(){
 const ready=!demo()&&(p().file||p().manual||p().weeks.length);
 return '<ol><li><a href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener">'+t('Установи Scriptable','Scriptable installieren','Встанови Scriptable',"Install Scriptable")+'</a></li><li>'+t('Сохрани скрипт, открой его в «Файлах» и выбери Scriptable. Если файл не открывается, скопируй код и вставь в новый скрипт через «+».','Skript speichern und in „Dateien“ mit Scriptable öffnen. Alternativ Code kopieren und über „+“ in ein neues Skript einfügen.','Збережи скрипт, відкрий у «Файлах» через Scriptable. Або скопіюй код і встав у новий скрипт через «+».',"Save the script, open it in Files and select Scriptable. If it won’t open, copy the code and tap + in Scriptable to create a new script.")+'<div class="actions">'+(ready?btn('download',ic('download',17)+t('Скачать скрипт','Skript laden','Завантажити скрипт',"Download script"),'primary')+btn('copy',ic('copy',17)+t('Код','Code','Код',"Code"),'secondary'):btn(demo()?'setup':'guide',setupName(),'primary'))+'</div></li><li>'+t('Запусти скрипт. Если указан путь к расписанию, войди в IServ в открывшемся окне и закрой окно. Без пути доступна только сохранённая копия.','Skript starten. Bei hinterlegtem Pfad in IServ anmelden und Fenster schließen. Ohne Pfad steht nur die gespeicherte Kopie bereit.','Запусти скрипт. Якщо вказано шлях, увійди в IServ та закрий вікно. Без шляху доступна лише збережена копія.',"Run the script. If a class file is configured, sign in to IServ and close the sign-in window. Otherwise the script uses only the saved timetable.")+'</li><li>'+t('Удерживай фон экрана iPhone → «Править» → «Добавить виджет» → Scriptable. Выбери размер.','Auf dem iPhone Hintergrund gedrückt halten → Bearbeiten → Widget hinzufügen → Scriptable. Größe wählen.','Утримуй фон екрана iPhone → «Змінити» → «Додати віджет» → Scriptable. Обери розмір.',"Touch and hold an empty spot on the Home Screen. Tap Edit, then Add Widget. Find Scriptable and choose a size.")+'<div class="visual"><span>'+ic('plus')+' '+widName()+'</span>'+ic('right',16)+'<span>'+ic('grid')+' Scriptable</span></div></li><li>'+t('Удерживай виджет → «Изменить виджет» → Script → SchoolTime.','Widget gedrückt halten → Widget bearbeiten → Script → SchoolTime.','Утримуй віджет → «Змінити віджет» → Script → SchoolTime.',"Touch and hold the widget, tap Edit Widget and select SchoolTime under Script.")+'<div class="visual"><span>Script</span>'+ic('right',16)+'<span>'+ic('check',16)+' SchoolTime</span></div></li></ol>'
}
function settings(){
 const item=(act,icon,name,detail='')=>btn(act,ic(icon,22)+'<div><b>'+name+'</b><small>'+detail+'</small></div>'+ic('right',17),'item');
 return pageTitle(setName(),'OBS Alexanderstraße')+'<div class="dashboard">'+wrap('<h2>'+calName()+'</h2>'+item('setup','cap',chooseClass(),esc(data.cls)||setupName())+item('courses','tune',coursesName(),p()?.groups.map(g=>esc(g.subject+' '+g.teacher)).join(' · ')||'')+item('import','download',importName(),'Scriptable · HTML · TXT · JSON')+item('manual','pen',manualName())+(!demo()&&p().weeks.length?item('export','share',t('Экспорт недель','Wochen exportieren','Експорт тижнів',"Export weeks"),'JSON')+item('clearWeeks','x',t('Убрать импорт','Import entfernen','Прибрати імпорт',"Remove imports")):'')+(!demo()?item('guide','book',t('Инструкция','Anleitung','Інструкція',"Guide")):''))+
 '<div class="stack">'+wrap('<h2>SchoolTime</h2>'+item('lang','earth',t('Язык','Sprache','Мова',"Language"),t('Русский','Deutsch','Українська',"English"))+item('theme',data.dark?'sun':'moon',t('Сменить тему','Design wechseln','Змінити тему',"Switch theme"))+item('install','phone',t('Установить сайт','Website installieren','Встановити сайт',"Install website"))+item('grid','grid',addName()))+wrap('<p>'+t('Данные хранятся только в этом браузере. На другом устройстве потребуется повторная настройка. Делись адресом сайта, а не персональным скриптом.','Daten bleiben in diesem Browser. Andere Geräte separat einrichten. Teile nur die Website, nicht dein Skript.','Дані лише в цьому браузері. На іншому пристрої налаштуй знову. Ділись адресою сайту, а не скриптом.',"Your data stays in this browser. Set up other devices separately. Share the website address and keep your personal script private.")+'</p>'+btn('reset',t('Сбросить все данные','Alle Daten löschen','Скинути всі дані',"Reset all data"),'link danger'))+'</div></div>'
}
function download(content,name,type){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function getScript(profile){
 const content=bundle(profile),name='SchoolTime.scriptable';
 const code=JSON.parse(content).script;
 const type='application/octet-stream';
 let file,url;
 try{
   file=new File([content],name,{type});
   if(navigator.maxTouchPoints>0&&navigator.share&&navigator.canShare?.({files:[file]})){
     await navigator.share({files:[file]});
     return
   }
 }catch{}
 try{url=URL.createObjectURL(file||new Blob([content],{type}))}catch{}
 const help=t('На iPhone выбери Scriptable или «Сохранить в Файлы». Если файл не открывается, скопируй код ниже и вставь в новый скрипт через «+» в Scriptable.','Wähle Scriptable oder „In Dateien sichern“. Falls das nicht klappt, kopiere den Code in ein neues Skript über „+“ in Scriptable.','Вибери Scriptable або «Зберегти у Файли». Якщо файл не відкривається, скопіюй код нижче в новий скрипт через «+» у Scriptable.','Choose Scriptable or Save to Files on iPhone. If the file does not open, copy the code below into a new script using + in Scriptable.');
 open('<h2>SchoolTime · Scriptable</h2><p>'+help+'</p><div class="actions">'+
   (url?'<a class="primary" download="'+name+'" href="'+esc(url)+'">'+ic('download',16)+' '+name+'</a>':'')+
   btn('scriptCopy',t('Скопировать код','Code kopieren','Скопіювати код','Copy code'),'secondary')+
   '</div><p role="status"></p><textarea aria-label="SchoolTime" readonly spellcheck="false" rows="6"></textarea>');
 const field=dialog.querySelector('textarea'),status=dialog.querySelector('[role=status]');
 field.value=code;
 dialog.querySelector('[data-act=scriptCopy]').onclick=async()=>{
   try{await navigator.clipboard.writeText(code);status.textContent=t('Код скопирован','Code kopiert','Код скопійовано','Code copied')}
   catch{field.focus();field.select();status.textContent=t('Нажми «Скопировать» в меню выделения.','Wähle „Kopieren“ im Auswahlmenü.','Натисни «Скопіювати» в меню виділення.','Tap Copy in the selection menu.')}
 };
 if(url){
   dialog.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true});
   if(!navigator.maxTouchPoints)dialog.querySelector('a[download]').click()
 }
}
function render(){
 document.documentElement.lang=lang();document.documentElement.classList.toggle('dark',data.dark);
 header();main.innerHTML=({home,cal:calendar,grid:widgets,settings})[tab]();
}
function resetDay(){let d=now();weekday=isWeekday(d)?d.getDay()-1:0;offset=isWeekday(d)?0:1}
function go(a){dialog.close();if(a==='grid'){widgetOS='';exportMonday=null}tab=a;resetDay();render();window.scrollTo(0,0)}
document.addEventListener('click',async e=>{
 const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
 if(['home','cal','grid','settings'].includes(a))return go(a);
 if(a==='close')return dialog.close();
 if(a==='device-ios'||a==='device-android'){
   widgetOS=a.slice(7);render();window.scrollTo(0,0);
   const heading=main.querySelector('h1');heading.tabIndex=-1;heading.focus({preventScroll:true});return
 }
 if(a==='exportWeek+'||a==='exportWeek-'){
   exportMonday=plusDay(exportMonday,a.endsWith('+')?7:-7);render();
   main.querySelector('[data-act="'+a+'"]').focus({preventScroll:true});return
 }
 if(a==='ics'&&widgetOS==='android'&&p()&&exportMonday){
   const events=calendarEvents(exportMonday,p());
   if(events.length)download(calendarFile(events,data.cls),'SchoolTime-'+data.cls+'-'+dayKey(exportMonday)+'.ics','text/calendar;charset=utf-8');
   return
 }
 if(a==='setup')return setup();
 if(a==='advance')return advance();
 if(a==='back'){if(step===1)draft.groups=readCourses();step--;return wizard()}
 if(a==='teacherHelp'){
   const options=$('#schoolOptions');$('.otherWeek').open=true;options.open=true;
   options.querySelector('summary').focus();
   options.scrollIntoView({block:'center'});return;
 }
 if(a==='schoolLoad')return courseImport(()=>requestSchoolWeek(draft.cls,selectedMonday()),true);
 if(a==='schoolBridge')return download(schoolBundle(draft.cls,selectedMonday()),'SchoolTime-IServ.scriptable','application/octet-stream');
 if(a==='schoolPaste'){
   const box=$('#pasteBox');
   let str='';
   try{str=(await navigator.clipboard.readText()).trim()}catch{}
   if(!box.isConnected)return;
   if(str.startsWith('{')&&str.includes('"schooltime"'))return courseImport(()=>parseImport(draft.cls,null,str));
   box.hidden=false;box.querySelector('textarea').focus();return
 }
 if(a==='acceptPaste')return courseImport(()=>parseImport(draft.cls,null,$('#pasteBox textarea').value.trim()));
 if(a==='guide')return guide();
 if(a==='courses'){if(demo())return setup();draft=getProfile(data.cls);step=1;editDay=0;return wizard()}
 if(a==='install')return install();
 if(a==='manual'){if(demo())return setup();manual.draft=JSON.parse(JSON.stringify(p().manual||empty()));editDay=weekday;return manual()}
 if(a.startsWith('edit')){editDay=+a.slice(4);return manual()}
 if(a.startsWith('pre')){editDay=+a.slice(3);return wizard()}
 if(a==='saveWeek'){
 const days=manual.draft.map(d=>d.map(r=>r.filter(l=>l.subject)));
 p().manual=hasWeekData(days)?days:null;p().saved=new Date().toISOString();
 if(save()){dialog.close();tab='cal';weekday=editDay;render();window.scrollTo(0,0);toast(t('Шаблон сохранён','Vorlage gespeichert','Шаблон збережено',"Template saved"))}return
 }
 if(a.startsWith('date-')){
   const selected=date(a.slice(5));
   dialog.close();tab='cal';offset=Math.round((monday(selected)-monday(now()))/604800000);
   weekday=selected.getDay()-1;render();window.scrollTo(0,0);return
 }
 if(a==='import'){mode=0;return importDialog()}
 if(a.startsWith('mode')){mode=+a.slice(4);return importDialog()}
 if(a==='read')return readImport();
 if(a==='download')return getScript(p());
 if(a==='export')return download(JSON.stringify({schooltime:2,className:data.cls,weeks:p().weeks}),'SchoolTime.json','application/json');
 if(a==='copy'){const code=makeWidget(p());try{await navigator.clipboard.writeText(code);toast(t('Код скопирован','Code kopiert','Код скопійовано',"Code copied"))}catch{open('<h2>SchoolTime</h2><textarea readonly rows="9">'+esc(code)+'</textarea>');$('textarea').select()}return}
 if(a==='reset'||a==='clearWeeks')return open('<h2>'+ (a==='reset'?t('Удалить все профили и расписания на этом устройстве?','Alle lokalen Profile und Pläne löschen?','Видалити всі локальні профілі й розклади?',"Delete all profiles and timetables on this device?"):t('Удалить импортированные недели этого класса?','Importierte Wochen dieser Klasse löschen?','Видалити імпортовані тижні цього класу?',"Delete all imported weeks for this class?"))+'</h2><div class="actions">'+btn('close',backName(),'secondary')+btn(a==='reset'?'erase':'remove',t('Удалить','Löschen','Видалити',"Delete"),'primary')+'</div>');
 if(a==='erase'){clearClassLinks();data.profiles={};data.cls='';save();return go('home')}
 if(a==='remove'){p().weeks=[];save();return go('settings')}
 if(a==='lang')return open('<h2>'+t('Язык','Sprache','Мова',"Language")+'</h2>'+['Русский','Deutsch','Українська','English'].map((l,i)=>btn('lang'+i,l+(data.lang===i?ic('check'):''),'item')).join(''));
 if(a.startsWith('lang')){data.lang=+a.slice(4);save();dialog.close()}
 if(a==='theme'){data.dark=!data.dark;save()}
 if(a.startsWith('size'))preview=+a.slice(4);
 if(a.startsWith('day'))weekday=+a.slice(3);
 if(a==='week-')offset--;if(a==='week+')offset++;
 render()
});
Object.values(data.profiles).forEach(clearSharedTeachers);
restoreClassLinks();
let tick=dayKey(now())+hm(now());
setInterval(()=>{let n=now(),key=dayKey(n)+hm(n);if(tick!==key&&!dialog.open){if(tick.slice(0,10)!==dayKey(n))resetDay();tick=key;if(tab!=='settings')render()}},3000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});

