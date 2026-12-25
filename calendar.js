// One school week, interpreted in the school's time zone on every device.
function calendarInstant(d,minutes){
 const wall=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),0,minutes);
 const local=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(wall);
 const get=type=>Number(local.find(v=>v.type===type).value);
 return new Date(wall-(get('hour')*60+get('minute')-minutes)*60000)
}
function calendarEvents(mon,profile){
 const events=[];
 if(!profile)return events;
 const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
 for(let day=0;day<5;day++){
   const d=plusDay(mon,day);
   for(const pair of getDay(d,profile).lessons){
     const [start,end]=times[pair.n-1].map(minutes);
     (pair.parts||[pair]).forEach((part,i)=>{
       if(part.cancelled||part.holiday)return;
       const name=part.unknown?t('Уточни группу','Kurs prüfen','Уточни групу',"Check your group"):subject(part)[data.lang];
       const from=start+45*i,to=pair.parts?from+45:end;
       events.push({start:calendarInstant(d,from),end:calendarInstant(d,to),name,room:part.room||'',teacher:part.teacher||''});
     });
   }
 }
 return events
}
function calendarFile(events,cls){
 const utc=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const escapeText=s=>String(s).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[,;]/g,'\\$&');
 const stamp=utc(new Date());
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SchoolTime//Timetable//EN','CALSCALE:GREGORIAN'];
 for(const ev of events){
   lines.push('BEGIN:VEVENT','UID:'+utc(ev.start)+'-'+encodeURIComponent(cls)+'@schooltime.local','DTSTAMP:'+stamp,
     'DTSTART:'+utc(ev.start),'DTEND:'+utc(ev.end),'SUMMARY:'+escapeText(ev.name),'CLASS:PRIVATE');
   if(ev.room)lines.push('LOCATION:'+escapeText(ev.room));
   if(ev.teacher)lines.push('DESCRIPTION:'+escapeText(ev.teacher));
   lines.push('END:VEVENT');
 }
 lines.push('END:VCALENDAR');
 // Fold at 75 UTF-8 bytes without splitting a Unicode code point.
 const encoder=new TextEncoder();
 return lines.map(line=>{
   let n=0,s='';
   for(const c of line){
     const size=encoder.encode(c).length;
     if(n+size>75){s+='\r\n ';n=1}
     s+=c;n+=size
   }
   return s
 }).join('\r\n')+'\r\n'
}
