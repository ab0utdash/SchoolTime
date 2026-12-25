const approvedWeeks={"5a":"41f9d9f672e106eaefb1e525b9fee1761c1acfb748d7630b7c8f24d63ef750c8","5b":"bcd28a624c0e9e4fd22bb33872663a929af2904aafee461221141ce221fc69ac","5c":"c64e10436635ec850f4cb8593f43b4d7903bdac9c7be3b51a98912af6c912a93","6a":"3ac4fd05b3ba4ca737b7dad66274fd61b56302521d805f61c9da7fb633a99db2","6b":"750cdeddb3acb5336aa9cb71d7d96db517daf624d9a6b8efeb4c24250676810b","6c":"a83cbe1f3331c3faa38f16e6714867ecf2a18bd52f8be4bdecdaae3e5c5dd820","6d":"81bf945425703b11a8f3cda103166865fdee5f193f1e2a75bd03e64b4bd86317","7a":"c6fcf48f356a1225f5d262829ac4e750d52df15ba780d6c606de9b3de919d3a6","7b":"afb8a63b0c77bd3c82943862cfc8b70a68396c9caae4ed9a7eae66f50fc2ab7d","7c":"125d7bdd12ad2f21e9dcc04b10f1c199a1c3a05a3ed0fbe2d17f92952b6f0e3f","7d":"9c1b08c9bba7facafedc5b01e097af9276814c7fccd276cf19a387cbcc7c278a","8a":"9a6253490db95b275da3f4bb28a44677c6211daf0de0bdf32d347d7a38c6eff0","8b":"7dc09a49eadc7533479027247462da6d73d5c8f8707b54cc16a2c5357489a11a","8c":"76205cba50f8d328dd727447f010a7403404cc4cc036c652e1e300eb5e9bcb7a","8d":"6c4190e5bf5f56998de2ba850b48e90614bdfe12f993288e4a828b5da0bf273a","9a":"28851eba6bc75cf38e76defd27761e97081c385b15aae8dd260d5e1a54c5f287","9b":"953b29439e61b3bb2fc4b125f45e71b0e82275833abee5818fa211d3bb8100a9","9c":"906f2c42cd1dbedd8dab1886b46427b3df5cd5e8fe6afd2972ef3347746e2c01","9d":"b3cf9ac230f9588638e285f8b0aef1a755d1a83f1a239590557603e323c36cfe","9e":"d598f448f66249ec6b3fb41a43c7c6ea4b80a0698f4f4d294b73dd62e8026e32","10a":"acb41a217925516eb3bcc0140fd379f1bd993d5d83b1fe2718d7f6a35bd2f027","10b":"3cdffdfe97016b8eb20693d604f5ec4098180a02b5c815c9510e6dcd96dbc6e8","10c":"4b2defd79b045515d37b7710fed71b8b319cb52ad5722b5e6f60c2bf9df3daa6"};
// The public site receives a single selected class in the invitation fragment.
// Verify the precise, bounded payload before decompressing and using it.
async function readClassLink(cls,encoded){
 if(!Object.hasOwn(approvedWeeks,cls)||typeof encoded!=='string'||!/^[A-Za-z0-9_-]{1,2048}$/.test(encoded))throw Error('INVITE');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(encoded));
 if(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==approvedWeeks[cls])throw Error('INVITE');
 const bytes=Uint8Array.from(atob(encoded.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
 return JSON.parse(await new Response(stream).text())
}
function clearClassLinks(){
 for(const cls of Object.keys(courseDirectory))delete courseDirectory[cls];
 savedTimetables.clear();delete data.classLinks
}
async function openClassLink(){
 const link=location.hash.slice(1);
 if(!link.startsWith('class='))return;
 history.replaceState(null,'',location.pathname+location.search);
 const [cls,encoded]=link.slice(6).split('.');
 try{
   const rows=await readClassLink(cls,encoded);
   open('<div class="eyebrow">SchoolTime · 11–17.01.2027</div><h2>'+
     t('Расписание класса ','Stundenplan für ','Розклад класу ',"Timetable for class ")+esc(cls)+'</h2><p>'+
     t('Сохрани неделю на этом устройстве и выбери свои курсы. Если у тебя уже есть расписание из IServ, оно останется в приоритете.','Speichere die Woche auf diesem Gerät und wähle deine Kurse. Bereits importierte Wochen haben Vorrang.','Збережи тиждень на цьому пристрої та обери свої курси. Раніше імпортовані дані мають пріоритет.',"Save the week on this device and choose your courses. Any timetable you’ve already imported from IServ will still take priority.")+'</p><div class="actions">'+
     btn('acceptClass',t('Принять и выбрать курсы','Übernehmen und Kurse wählen','Прийняти й обрати курси',"Accept and choose courses"),'primary')+btn('close',t('Отмена','Abbrechen','Скасувати',"Cancel"),'secondary')+'</div>');
   dialog.querySelector('[data-act="acceptClass"]').onclick=e=>{
     e.stopPropagation();
     data.classLinks={...data.classLinks,[cls]:encoded};
     courseDirectory[cls]=rows;savedTimetables.delete(cls);
     clearSharedTeachers(data.profiles[cls]);
     if(!save())return;
     draft=getProfile(cls);step=1;editDay=0;wizard()
   }
 }catch{
   open('<h2>SchoolTime</h2><p>'+t('Не удалось открыть приглашение. Открой полную ссылку в актуальной версии Safari или Chrome.','Der Link konnte nicht geöffnet werden. Öffne den vollständigen Link in einer aktuellen Version von Safari oder Chrome.','Не вдалося відкрити запрошення. Відкрий повне посилання в оновленому Safari або Chrome.',"The invitation could not be opened. Open the full link in an up-to-date version of Safari or Chrome.")+'</p>'+btn('close','OK','primary'))
 }
}
async function restoreClassLinks(){
 await Promise.all(Object.entries(data.classLinks||{}).map(async ([cls,encoded])=>{
   try{const rows=await readClassLink(cls,encoded);courseDirectory[cls]=rows}catch{}
 }));
 Object.values(data.profiles).forEach(clearSharedTeachers);
 resetDay();render();
 window.addEventListener('hashchange',openClassLink);
 await openClassLink()
}
