'use strict';
const Feedback=(()=>{
 const server='https://schooltime-class.successfulcoil6.chatgpt.site/api/feedback';
 const storage='st-feedback-v1';
 const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
 const owner=()=>Boolean(document.querySelector('script[src$="invitations.js"]'));
 let admin,offset=0;
 function forget(){try{localStorage.removeItem(storage)}catch{}}
 function key(){
  let k=localStorage.getItem(storage);
  if(!/^[a-f0-9]{64}$/.test(k||'')){k=random(32);localStorage.setItem(storage,k)}
  return k
 }
 async function api(op,args={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  try{
   const r=await fetch(owner()?'/api/feedback':server,{method:'POST',signal:controller.signal,credentials:owner()?'same-origin':'omit',cache:'no-store',referrerPolicy:'strict-origin',
    headers:{'Content-Type':'text/plain;charset=UTF-8',...(owner()?{'X-SchoolTime':'inbox'}:{})},
    body:JSON.stringify({op,...args,admin,key:admin||op==='feed'?undefined:key()})});
   if(!r.ok)throw r.status;
   return await r.json()
  }finally{clearTimeout(timer)}
 }
 function error(e){
  if(e===429)return t('Достигнут лимит сообщений. Попробуй позже.','Nachrichtenlimit erreicht. Versuche es später.','Досягнуто ліміту повідомлень. Спробуй пізніше.','Message limit reached. Try again later.');
  if(e===413)return t('Выбери другое изображение до 12 МБ.','Wähle ein anderes Bild bis 12 MB.','Обери інше зображення до 12 МБ.','Choose another image up to 12 MB.');
  if(e===400)return t('Проверь поля формы.','Prüfe deine Eingaben.','Перевір поля форми.','Check the form fields.');
  if(e===404||e===409)return t('Переписка изменилась. Обнови список.','Unterhaltung geändert. Liste aktualisieren.','Листування змінилося. Онови список.','Conversation changed. Refresh the list.');
  return t('Нет связи с сервисом отзывов. Попробуй ещё раз.','Feedback ist gerade nicht erreichbar. Bitte erneut versuchen.','Немає зв’язку із сервісом відгуків. Спробуй ще раз.','Cannot reach the feedback service. Please try again.')
 }
 const rating=()=>t('Оценить SchoolTime','SchoolTime bewerten','Оцінити SchoolTime','Rate SchoolTime');
 const idea=()=>t('Предложить идею','Idee vorschlagen','Запропонувати ідею','Suggest an idea');
 const inbox=()=>t('Входящие','Posteingang','Вхідні','Inbox');
 const mine=()=>t('Мои сообщения','Meine Nachrichten','Мої повідомлення','My messages');
 const send=()=>t('Отправить','Senden','Надіслати','Send');
 const shot=()=>t('Скриншот','Screenshot','Знімок екрана','Screenshot');
 const stage=i=>[t('Новое','Neu','Нове','New'),t('В работе','In Arbeit','У роботі','In progress'),t('Готово','Erledigt','Готово','Done')][i];
 const dateString=n=>new Date(n).toLocaleString(lang(),{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const author=x=>esc([x.name,x.schoolClass].filter(Boolean).join(' · ')||t('Анонимно','Anonym','Анонімно','Anonymous'));
 const title=x=>x.kind==='idea'?esc(x.title):'★ '+x.stars+' / 5';
 const action=(act,html,cls='soft')=>'<button type="button" class="'+cls+'" data-fb="'+act+'">'+html+'</button>';
 const hint=()=>t('Ответы доступны только здесь, в этом браузере или приложении. После сброса данных доступ к переписке пропадёт.','Antworten sind nur in diesem Browser oder dieser App verfügbar. Beim Zurücksetzen geht der Zugriff verloren.','Відповіді доступні тільки в цьому браузері або застосунку. Після скидання даних доступ зникне.','Replies are available only in this browser or app. Clearing data removes access.');
 const badge=i=>'<span class="fb-badge s'+i+'">'+stage(i)+'</span>';
 const publish=()=>t('Опубликовать отзыв','Bewertung veröffentlichen','Опублікувати відгук','Publish review');
 const notice=()=>t('Все увидят оценку и комментарий. Не указывай в тексте личные данные. Имя, класс, скриншот и переписка останутся закрытыми.','Alle sehen Sterne und Kommentar. Keine persönlichen Daten im Text angeben. Name, Klasse, Screenshot und Antworten bleiben privat.','Усі побачать оцінку й коментар. Не вказуй особистих даних у тексті. Ім’я, клас, скриншот і листування залишаться приватними.','Everyone can see the rating and comment. Leave personal details out of the text. Name, class, screenshot and replies stay private.');
 let seq=0;
 async function feed(offset=0){if(admin)return;
  const el=$('#reviews');if(!el)return;
  const n=++seq;
  try{
   const {items,total,average}=await api('feed',{offset});
   if(n!==seq||!el.isConnected)return;
   if(offset&&!items.length)return feed();
   el.innerHTML=total?'<p class="fine">★ '+average+' / 5 · '+t('Всего','Gesamt','Усього','Total')+' '+total+'</p>'+
    items.map(x=>'<article style="border-top:1px solid var(--line);padding:16px 0"><div class="fb-line"><strong style="color:var(--accent)" aria-label="'+x.stars+' / 5">'+'★'.repeat(x.stars)+'☆'.repeat(5-x.stars)+'</strong><small>'+new Date(x.created).toLocaleDateString(lang())+'</small></div>'+(x.body?'<div dir="auto" style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px;line-height:1.5">'+esc(x.body)+'</div>':'')+'</article>').join('')+
    '<div class="actions">'+(offset?action('olderBack','← '+t('Назад','Zurück','Назад','Back')):'')+(offset+10<total?action('older',t('Далее','Weiter','Далі','Next')+' →'):'')+'</div>':
    '<p class="fb-empty">'+t('Публичных отзывов пока нет','Noch keine öffentlichen Bewertungen','Публічних відгуків поки немає','No public reviews yet')+'</p>';
   el.querySelectorAll('button').forEach(b=>b.onclick=()=>feed(offset+(b.dataset.fb==='older'?10:-10)))
  }catch(e){if(n===seq)el.textContent=error(e)}
 }
 const editLabel=()=>t('Изменить отзыв','Bewertung ändern','Змінити відгук','Edit review');
 let current=null;
 function mount(){
  current=null;
  if(admin===undefined)admin=owner();
  const choice=(k,icon,name,sub)=>action(k,'<span class="fb-icon">'+ic(icon,28)+'</span><span><strong>'+name+'</strong><small>'+sub+'</small></span><span aria-hidden="true">›</span>','card fb-choice');
  main.innerHTML='<div class="pageTitle"><h1>'+t('Обратная связь','Feedback','Зворотний зв’язок','Feedback')+'</h1></div>'+
   (owner()?'<div class="toggle fb-mode">'+action('admin',inbox(),admin?'selected':'')+action('mine',mine(),admin?'':'selected')+'</div>':'')+
   (admin?'':'<div class="fb-choices">'+choice('rating','fbStar',rating(),t('От 1 до 5 звёзд, можно анонимно','1 bis 5 Sterne, auch anonym','Від 1 до 5 зірок, можна анонімно','1 to 5 stars, anonymously if you like'))+
   choice('idea','fbIdea',idea(),t('Что стоит добавить или изменить?','Was fehlt dir noch?','Що варто додати або змінити?','What should we add or change?'))+'</div>')+
   (admin?'':wrap('<div class="fb-line"><h2>'+t('Все отзывы','Alle Bewertungen','Усі відгуки','All reviews')+'</h2>'+action('reloadFeed',t('Обновить','Aktualisieren','Оновити','Refresh'),'link')+'</div><div id="reviews" aria-live="polite">…</div>','fb-list')+'<div style="height:var(--gap)"></div>')+
   wrap('<div class="fb-line"><h2>'+(admin?inbox():mine())+'</h2>'+action('refresh',t('Обновить','Aktualisieren','Оновити','Refresh'),'link')+'</div><div id="fbList" aria-live="polite"></div>'+(admin?'':'<p class="fine">'+hint()+'</p>'),'fb-list');
  main.querySelectorAll('[data-fb]').forEach(b=>b.onclick=()=>{
   const a=b.dataset.fb;
   if(a==='admin'||a==='mine'){admin=a==='admin';offset=0;mount()}
   else if(a==='refresh'){offset=0;list();feed()}
   else if(a==='reloadFeed')feed();else compose(a,a==='rating'?current:null)
  });
  list();feed()
 }
 let requestNo=0;
 async function list(){
  const el=$('#fbList'),request=++requestNo;if(!el)return;
  const rate=main.querySelector('[data-fb="rating"]');
  if(rate)rate.disabled=true;
  el.innerHTML='<p>…</p>';
  try{
   const result=await api('list',{offset});
   if(request!==requestNo||!el.isConnected)return;
   const {items,total,unread,average}=result;
   if(rate){
    current=result.rating||null;
    rate.disabled=false;
    rate.querySelector('strong').textContent=current?editLabel():rating();
    if(!rate.dataset.subtitle)rate.dataset.subtitle=rate.querySelector('small').textContent;
    rate.querySelector('small').textContent=current?'★ '+current.stars+' / 5':rate.dataset.subtitle
   }
   if(!items.length&&offset>0){offset=0;return list()}
   const stats=[t('Всего','Gesamt','Усього','Total')+' '+total,t('Непрочитанные','Ungelesen','Непрочитані','Unread')+' '+(unread||0)];
   if(admin&&average!=null)stats.push('★ '+t('Средняя оценка','Durchschnitt','Середня оцінка','Average rating')+' '+average+' / 5');
   el.innerHTML=(admin||total?'<p class="fine">'+stats.join(' &nbsp;·&nbsp; ')+'</p>':'')+
    (items.length?items.map(x=>action(x.id,'<span class="fb-preview"><strong>'+(x.unread?'<span class="fb-dot">● </span>':'')+title(x)+'</strong>'+(x.body?'<span>'+esc(x.body)+'</span>':'')+'<small>'+(admin?author(x)+' · ':'')+dateString(x.updated)+'</small></span>'+badge(x.stage),'fb-row')).join(''):'<p class="fb-empty">'+t('Сообщений пока нет','Noch keine Nachrichten','Повідомлень ще немає','No messages yet')+'</p>')+
    '<div class="actions">'+(offset?action('prev','← '+t('Назад','Zurück','Назад','Back')):'')+(offset+20<total?action('next',t('Далее','Weiter','Далі','Next')+' →'):'')+'</div>';
   el.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const k=b.dataset.fb;
    if(k==='prev'||k==='next'){offset+=k==='prev'?-20:20;return list()}
    thread(k)
   })
  }catch(e){if(request===requestNo)el.textContent=error(e)}
 }
 async function compress(file){
  if(!file?.size)return '';
  if(file.size>12582912||!/^image\/(png|jpeg|webp)$/.test(file.type))throw 413;
  const img=new Image(),url=URL.createObjectURL(file);
  try{
   img.src=url;await img.decode();
   const c=document.createElement('canvas');
   for(const max of [1200,900,640]){
    const scale=Math.min(1,max/Math.max(img.width,img.height));
    c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
    const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
    const uri=c.toDataURL('image/jpeg',.78);
    if(uri.length<440000&&uri.startsWith('data:image/jpeg;base64,'))return uri
   }
  }catch{throw 413}finally{URL.revokeObjectURL(url)}
  throw 413
 }
 function bindForm(handler){
  const f=dialog.querySelector('form'),submit=f.querySelector('[type=submit]'),err=f.querySelector('[role=alert]');
  f.onsubmit=async e=>{
   e.preventDefault();if(submit.disabled)return;
   const args=Object.fromEntries(new FormData(f));
   submit.disabled=true;err.textContent='';
   try{await handler(args,f)}catch(e){err.textContent=error(e)}finally{submit.disabled=false}
  }
 }
 const submit=label=>'<p class="fb-error" role="alert"></p><button class="primary" type="submit">'+label+'</button>';
 function compose(kind,old){
  const isIdea=kind==='idea',id=old?.id||random(16),optional=' ('+t('по желанию','optional','за бажанням','optional')+')';
  let stars=0;
  const field=(label,content,req=isIdea)=>'<label>'+label+(req?' *':optional)+content.replace('>',req?' required>':'>')+'</label>';
  open('<h2>'+(isIdea?idea():old?editLabel():rating())+'</h2><form class="fb-form">'+
    (isIdea?field(t('Название идеи','Titel','Назва ідеї','Idea title'),'<input name="title" maxlength="90">'):
     '<div class="fb-stars">'+[1,2,3,4,5].map(n=>'<button type="button" aria-label="'+n+' / 5" aria-pressed="false">'+ic('fbStar',32)+'</button>').join('')+'<output>– / 5</output></div>')+
    field(isIdea?t('Описание','Beschreibung','Опис','Description'):t('Комментарий','Kommentar','Коментар','Comment'),'<textarea name="body" maxlength="1600" rows="4"></textarea>')+
    '<div class="fb-pair">'+field(t('Имя или ник','Name oder Alias','Ім’я або нік','Name or nickname'),'<input name="name" maxlength="48" autocomplete="off">')+
    field(t('Класс','Klasse','Клас','Class'),'<select name="schoolClass"><option value="">—</option>'+Object.keys(paths).map(k=>'<option>'+esc(k)+'</option>').join('')+'</select>')+'</div>'+
    (old?.attached?'<label><input style="width:auto" type="checkbox" name="removeImage"> '+t('Удалить прежний скриншот','Bisherigen Screenshot entfernen','Видалити попередній знімок','Remove previous screenshot')+'</label>':'')+
    field(shot(),'<input name="image" type="file" accept="image/png,image/jpeg,image/webp">',false)+
    '<p class="fine">'+(isIdea?t('Сообщение увидит администратор SchoolTime. Не отправляй пароли и чужие данные.','Nur die SchoolTime-Administration erhält deine Nachricht. Keine Passwörter oder Daten anderer angeben.','Повідомлення побачить адміністратор SchoolTime. Не надсилай паролів і чужих даних.','Your message goes to the SchoolTime administrator. Leave out passwords and other people’s details.'):old&&old.published!==1?t('Отзыв останется скрытым.','Die Bewertung bleibt verborgen.','Відгук залишиться прихованим.','This review will stay hidden.'):notice())+'</p>'+submit(isIdea?send():old?t('Сохранить изменения','Änderungen speichern','Зберегти зміни','Save changes'):publish())+'</form>','fb-modal');
  const buttons=dialog.querySelectorAll('.fb-stars button');
  buttons.forEach((b,i)=>b.onclick=()=>{
   stars=i+1;
   buttons.forEach((btn,j)=>{btn.classList.toggle('filled',j<stars);btn.setAttribute('aria-pressed',j===i)});
   dialog.querySelector('output').textContent=stars+' / 5';
   dialog.querySelector('[role=alert]').textContent=''
  });
  if(old){
   for(const k of ['body','name','schoolClass'])dialog.querySelector('[name="'+k+'"]').value=old[k];
   buttons[old.stars-1].click()
  }
  bindForm(async(args,f)=>{
   if(!isIdea&&!stars){f.querySelector('[role=alert]').textContent=t('Выбери оценку','Wähle eine Bewertung','Обери оцінку','Choose a rating');return}
   const image=await compress(args.image);
   try{await api(old?'edit':'send',{...args,kind,id,stars,image,publish:!isIdea,updated:old?.updated})}
   catch(e){if(e===409)list();throw e}
   if(f.isConnected&&dialog.open)dialog.close();
   toast(old?t('Отзыв изменён','Bewertung aktualisiert','Відгук змінено','Review updated'):t('Спасибо! Сообщение отправлено.','Danke! Nachricht gesendet.','Дякуємо! Повідомлення надіслано.','Thanks! Message sent.'));
   offset=0;list();feed()
  })
 }
 async function thread(id){
  open('<p id="fbLoading">…</p>','fb-modal');
  const loading=$('#fbLoading');
  try{
   const x=await api('read',{id});list();
   if(!loading.isConnected||!dialog.open)return;
   const message=(who,time,body,extra,own)=>'<div class="fb-note'+(own?' own':'')+'"><small>'+who+' · '+dateString(time)+'</small><div dir="auto">'+esc(body)+'</div>'+extra+'</div>';
   const allow=admin||x.conversation.some(m=>m.admin);
   open('<h2>'+title(x)+'</h2>'+badge(x.stage)+
    message(author(x),x.created,x.body,x.image?'<img alt="'+shot()+'" src="'+esc(x.image)+'">':'',!admin)+
    x.conversation.map(m=>message(m.admin?'SchoolTime':author(x),m.time,m.note,m.stage===null?'':badge(m.stage),m.admin===admin)).join('')+
    (x.kind==='rating'&&(x.published===1||(!admin&&x.published===0))?'<p class="fine">'+(x.published===1?t('Отзыв виден всем','Bewertung ist öffentlich','Відгук бачать усі','Public review'):notice())+'</p>'+action('visibility',x.published===1?t('Скрыть отзыв','Bewertung ausblenden','Приховати відгук','Hide review'):publish())+'<div role="alert"></div>':'')+
    (allow?'<form class="fb-form">'+(admin?'<label>'+t('Статус','Status','Статус','Status')+'<select name="stage">'+[0,1,2].map(n=>'<option value="'+n+'" '+(n===x.stage?'selected':'')+'>'+stage(n)+'</option>').join('')+'</select></label>':'')+
    '<label>'+t('Ответ','Antwort','Відповідь','Reply')+'<textarea name="note" rows="3" maxlength="1200" '+(admin?'':'required')+'></textarea></label>'+submit(admin?t('Сохранить и отправить','Speichern und senden','Зберегти й надіслати','Save and send'):send())+'</form>':'')+
    '<div class="fb-delete">'+action('remove',t('Удалить переписку','Unterhaltung löschen','Видалити листування','Delete conversation'),'link')+'<div role="alert"></div></div>','fb-modal');
   const vis=dialog.querySelector('[data-fb=visibility]');
   if(vis)vis.onclick=async()=>{
    vis.disabled=true;
    try{await api('visibility',{id,publish:x.published===0});if(vis.isConnected)dialog.close();feed();list()}
    catch(e){vis.nextElementSibling.textContent=error(e);vis.disabled=false}
   };
   const del=dialog.querySelector('[data-fb=remove]');
   del.onclick=()=>{
    del.textContent=t('Удалить у обоих навсегда?','Für beide endgültig löschen?','Видалити для обох назавжди?','Permanently delete for both?');
    del.onclick=async()=>{
     del.disabled=true;
     try{await api('delete',{id});if(del.isConnected)dialog.close();list();feed()}
     catch(e){del.nextElementSibling.textContent=error(e);del.disabled=false}
    }
   };
   if(allow)bindForm(async(args,f)=>{
    if(!args.note.trim()&&(!admin||+args.stage===x.stage)){f.querySelector('[role=alert]').textContent=t('Напиши ответ или измени статус.','Schreibe eine Antwort oder ändere den Status.','Напиши відповідь або зміни статус.','Write a reply or change the status.');return}
    await api('post',{id,note:args.note,stage:+args.stage});
    if(f.isConnected&&dialog.open){dialog.close();toast(t('Отправлено','Gesendet','Надіслано','Sent'))}
    list()
   })
  }catch(e){loading.textContent=error(e)}
 }
 return {mount,forget}
})();
