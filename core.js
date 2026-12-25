const base="https://obs-alex.eu/iserv/infodisplay/file/1796/infodisplay/0/OBS%20Infobildschirm/2018/Schueler/";
const times=[["08:15","09:45"],["10:10","11:40"],["12:00","13:30"],["14:15","15:45"]];
// Zero-based weekday, Monday = 0. Keep Untis and saved weeks in their original eight slots.
function pairCount(day){return day===0||day===1?4:day>=2&&day<=4?3:0}
function pairLessons(raw,day,groups){
 const pairs=[];
 const join=(a,b)=>[...new Set([a,b].filter(Boolean))].join(" / ");
 for(let j=0;j<pairCount(day);j++){
   const n=j+1;
   const a=selectLesson(raw[2*j]||[],n,groups);
   const b=selectLesson(raw[2*j+1]||[],n,groups);
   if(!a&&!b)continue;
   if(!a||!b){pairs.push(a||b);continue}
   if(a.holiday!==b.holiday&&(a.holiday||b.holiday)){pairs.push(a.holiday?b:a);continue}
   const staff=x=>x.teacher?.split(' + ').map(normalize).sort().join(' + ')||'';
   const same=staff(a)===staff(b)&&courseKey(a.subject)===courseKey(b.subject)&&
     normalize(a.room).replace(/\s+/g,'')===normalize(b.room).replace(/\s+/g,'')&&
     ['unknown','cancelled','changed'].every(k=>!!a[k]===!!b[k]);
   if(same){pairs.push(a);continue}
   pairs.push({n,parts:[a,b],subject:join(a.subject,b.subject),teacher:join(a.teacher,b.teacher),room:join(a.room,b.room),
     holiday:!!(a.holiday&&b.holiday),cancelled:!!(a.cancelled&&b.cancelled),partial:!!a.cancelled!==!!b.cancelled,
     changed:!!(a.changed||b.changed),unknown:!!(a.unknown||b.unknown)});
 }
 return pairs
}
const DAYS_OFF=[["2026-02-02","2026-02-03"],["2026-03-23","2026-04-07"],["2026-05-15","2026-05-15"],["2026-05-26","2026-05-26"],["2026-07-02","2026-08-12"],["2026-10-12","2026-10-24"],["2026-12-23","2027-01-09"],["2027-02-01","2027-02-02"],["2027-03-22","2027-04-03"],["2027-05-07","2027-05-07"],["2027-05-18","2027-05-18"],["2027-07-08","2027-08-18"],["2027-10-16","2027-10-30"],["2027-12-23","2028-01-08"],["2028-01-31","2028-02-01"],["2028-04-10","2028-04-22"],["2028-05-26","2028-05-26"],["2028-06-06","2028-06-06"],["2028-07-20","2028-08-30"],["2028-10-02","2028-10-02"],["2028-10-23","2028-11-04"],["2028-12-27","2029-01-06"],["2029-02-01","2029-02-02"],["2029-03-19","2029-04-03"],["2029-04-30","2029-04-30"],["2029-05-11","2029-05-11"],["2029-05-22","2029-05-22"],["2029-07-19","2029-08-29"],["2029-10-04","2029-10-05"],["2029-10-22","2029-11-02"],["2029-12-21","2030-01-05"],["2030-01-31","2030-02-01"],["2030-04-08","2030-04-23"],["2030-05-31","2030-05-31"],["2030-06-11","2030-06-11"],["2030-07-11","2030-08-21"]];
function holiday(key){return DAYS_OFF.find(r=>key>=r[0]&&key<=r[1])}
function courseKey(value){
 return normalize(value).replace(/^\?+|\?+$/g,'').replace(/[‐‑‒–—]/g,'-').replace(/^(?:ma|mat|math)[ -]?([ge])$/,'mat-$1')
   .replace(/^(eng|deu)[ -]?([ge])$/,'$1-$2')
}
function family(v) {
 const n=courseKey(v);
 if(/^pr(?:tec|wirt|gs|fra|kubi|inf|o)/.test(n))return "profile";
 if(/^eng(?:$|-|fö)/.test(n))return "english";
 if(/^(?:ma|mat|math)(?:$|-|fö)/.test(n))return "math";
 if(/^wpkk/.test(n))return "wpkk";
 if(/^wpk/.test(n))return "wpk";
 if(/^wpm/.test(n))return "wpm";
 if(/^deu(?:$|-|fö)/.test(n))return "german";
 if(/^(textil|werk)$/.test(n))return "handwork";
 if(/^(hw|tec)$/.test(n))return "practical";
 if(/^inf_[12]$/.test(n))return "informatics";
 return "";
}
function englishSubject(v){
 const code=courseKey(v);
 const main={english:'English',math:'Mathematics',german:'German'}[family(code)];
 if(main)return main;
 const labels={bio:'Biology',ge:'History',sport:'PE',ch:'Chemistry',che:'Chemistry',
   inf:'Computer science',inf_1:'Computer science',inf_2:'Computer science',ph:'Physics',phy:'Physics',
   klara:'Class council',bo:'Careers','bo /':'Careers',wirt:'Economics',erd:'Geography',
   ges:'Social studies',nawi:'Science',weno:'Values and norms',pol:'Politics',kunst:'Art',
   swi:'Swimming',hw:'Home economics',tec:'Technology',textil:'Textiles',werk:'Crafts',
   prwirt:'Economics',prfra:'French',prkubi:'Cultural education',prgs1:'Health and social care',
   wpmkunst:'Art',wpmfilz:'Felting',wpkpdaz:'German as a second language',wpkpfranz:'French',
   wpkphw:'Home economics',wpkpku1:'Art',wpkpku2:'Art',wpkpspo:'PE',wpkpwer:'Crafts',
   weihnachtsferien:'Christmas holidays'};
 if(/^prtec\d*$/.test(code))return 'Technology';
 if(/^prinf\d*$/.test(code))return 'Computer science';
 if(/^weihnachtsfeier\b/.test(code))return 'Christmas party';
 return Object.prototype.hasOwnProperty.call(labels,code)?labels[code]:v;
}
// Called for ONE class and ONE original Untis slot, before pairing halves.
function teachingTeams(items){
 const bucket=new Map(),rows=[];
 for(const item of items){
   const room=normalize(item.room).replace(/\s+/g,''),course=courseKey(item.subject);
   if(item.event||item.holiday||!course||!room||/^[-–—?]+$/.test(room)){
     rows.push([item]);continue
   }
   const key=JSON.stringify([course,room]);
   if(!bucket.has(key)){const group=[];bucket.set(key,group);rows.push(group)}
   bucket.get(key).push(item);
 }
 return rows.map(group=>{
   if(group.length===1)return group[0];
   const names=teachers=>{
     const byCode=new Map();
     for(const x of teachers){
       const key=normalize(x.teacher);
       if(key&&!/^[-–—?]+$/.test(key))byCode.set(key,x.teacher.trim())
     }
     return Array.from(byCode.values())
   };
   const active=group.filter(x=>!x.cancelled);
   const current=active.length?active:group;
   const team=names(group);
   return {...current[0],team,teacher:names(current).join(' + '),cancelled:!active.length,
     changed:current.some(x=>x.changed)||(active.length>0&&active.length<group.length)}
 })
}
function matchesTeacher(item,teacher){
 if(!teacher)return true;
 const codes=item.team||[item.teacher];
 return teacher.split(' + ').some(code=>codes.some(other=>normalize(code)===normalize(other)))
}
function selectLesson(items,n,groups=CFG.groups){
 if(!items.length)return null;
 let candidates=teachingTeams(items);
 for(const group of groups){
   if(!group.subject)continue;
   const related=candidates.filter(i=>family(i.subject)===group.family&&group.family);
   if(!related.length)continue;
   const same=related.filter(i=>courseKey(i.subject)===courseKey(group.subject));
   candidates=candidates.filter(i=>!related.includes(i)).concat(same);
   if(!candidates.length)return {n,subject:group.subject,teacher:"",room:"",unknown:true};
 }
 const preferred=candidates.filter(i=>groups.some(g=>courseKey(g.subject)===courseKey(i.subject)&&matchesTeacher(i,g.teacher)));
 if(!preferred.length&&candidates.length>1){
   const replacements=candidates.filter(i=>i.changed&&!i.cancelled&&i.room&&groups.some(g=>
     courseKey(g.subject)===courseKey(i.subject)&&g.teacher&&g.rooms?.includes(i.room)));
   if(replacements.length===1)return {...replacements[0],n};
 }
 if(preferred.length){
   // A cancelled parallel group must not become a different teacher's class.
   const alternatives=candidates.filter(i=>!i.cancelled&&preferred.some(p=>courseKey(p.subject)===courseKey(i.subject)));
   const possibleReplacement=preferred.every(i=>i.cancelled)&&alternatives.length===1&&
     preferred.some(p=>!p.room||!alternatives[0].room||p.room===alternatives[0].room);
   if(!possibleReplacement)candidates=preferred;
 }
 const active=candidates.filter(i=>!i.cancelled);
 if(active.length===1)return {...active[0],n,changed:!!active[0].changed||candidates.length>1};
 if(candidates.length===1)return {...candidates[0],n};
 return {n,subject:[...new Set(candidates.map(i=>i.subject))].join(" / "),teacher:"",room:"",unknown:true,options:candidates};
}
const C = {
  bg: "#10141D", panel: "#1C2535", blue: "#8DB5FF",
  text: "#F4F7FF", muted: "#A4AFC2", green: "#75E2B1",
  red: "#FF8D94", amber: "#FFD182", line: "#303A4B"
};

// Парсер запускается в авторизованном WebView, а не в виджете.
function parseUntis(html, className) {
  const d = new DOMParser().parseFromString(html, "text/html");
  const clean = s => String(s || "").replace(/\s+/g," ").trim();
  const body = clean(d.body.textContent);
  const names = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag"];
  const date = body.match(/(\d{1,2}\.\d{1,2}\.\d{4})\s*[-–—]\s*(\d{1,2}\.\d{1,2}\.\d{4})/);
  const firstTable = Array.from(d.querySelectorAll("table")).find(t =>
    t.rows.length && names.every(n => Array.from(t.rows[0].cells).some(c => clean(c.textContent) === n)));
  const classHeader = Array.from(d.querySelectorAll("center > font")).some(f => clean(f.textContent) === className);
  if (!firstTable || !date || !classHeader) {
    if (d.querySelector('input[type="password"]')) throw new Error("AUTH_REQUIRED");
    throw new Error("FORMAT: CLASS_DATE");
  }
  const toISO = s => { const [a,b,c] = s.split("."); return c+"-"+b.padStart(2,"0")+"-"+a.padStart(2,"0"); };
  const rows = Array.from(firstTable.rows);
  const grid = [];
  for (let r=0;r<rows.length;r++) {
    grid[r] = grid[r] || [];
    let col = 0;
    for (const cell of rows[r].cells) {
      while (grid[r][col]) col++;
      const h = Math.max(1,cell.rowSpan), w = Math.max(1,cell.colSpan); if (h>100 || col+w>256 || rows.length>256) throw Error("FORMAT");
      for (let y=r;y<Math.min(rows.length,r+h);y++) {
        grid[y] = grid[y] || [];
        for (let x=col;x<col+w;x++) grid[y][x]=cell;
      }
      col+=w;
    }
  }
  const dayColumns = names.map(name => {
    const cell=Array.from(rows[0].cells).find(c=>clean(c.textContent)===name);
    return grid[0].map((c,i)=>c===cell?i:-1).filter(i=>i>=0);
  });
  const result = Array.from({length:5},()=>Array.from({length:8},()=>[]));
  const readCell = cell => {
    const table = cell.querySelector("table");
    const list = [];
    if (!table) return [];
    for (const row of table.rows) {
      const cells = Array.from(row.cells);
      if (!cells.length) continue;
      const b = cells[0].querySelector("b, strong");
      if (b && clean(b.textContent)) {
        const subject = clean(b.textContent);
        const changed = !!row.querySelector('font[color="#FF0000" i],font[color="red" i]') ||
          /(?:color\s*:\s*(?:red|#ff0000))/i.test(row.outerHTML);
        const cancelled=!!cells[0].querySelector("strike,s,del") ||
          /text-decoration\s*:\s*line-through/i.test(cells[0].outerHTML);
        const teacherCell=cells[1]?.cloneNode(true);
        const struck=teacherCell?.querySelectorAll('strike,s,del,[style*="line-through" i]');
        struck?.forEach(node=>node.remove());
        const absent=/text-decoration[^;]*line-through/i.test(teacherCell?.getAttribute('style')||'');
        const teacher=absent?'':clean(teacherCell?.textContent);
        list.push({subject:subject.replace(/^\?+|\?+$/g,''),teacher:/^[?—–\s-]+$/.test(teacher)?"":teacher,room:clean(cells[2] && cells[2].textContent),changed:changed||absent||!!struck?.length,cancelled,event:false,holiday:false});
      } else {
        const v=clean(row.textContent);
        if (!v || /^\d+\)$/.test(v) || /^(?:\d+\.\s*)?große pause$|^mittag$/i.test(v)) continue;
        if (cells.length===1) list.push({subject:v,teacher:"",room:"",changed:false,cancelled:false,event:true,holiday:/ferien|feiertag|unterrichtsfrei/i.test(v)});
      }
    }
    return list;
  };
  let numbered=0;
  for (let n=1;n<=8;n++) {
    const matching = grid.filter(r=>r && r[0] && clean(r[0].textContent)===String(n));
    if (matching.length) numbered++;
    for (let day=0;day<5;day++) {
      const unique=new Set();
      for (const row of matching) for (const col of dayColumns[day]) if (row[col]) unique.add(row[col]);
      const items=Array.from(unique).flatMap(readCell);
      result[day][n-1]=items.filter((it,i)=>items.findIndex(other=>JSON.stringify(other)===JSON.stringify(it))===i);
    }
  }
  if (!numbered) throw new Error("FORMAT: LESSON_NUMBER");
  return {start:toISO(date[1]),end:toISO(date[2]),days:result};
}

function normalize(v) { return String(v||"").replace(/^[\s.*]+/,"").trim().toLowerCase(); }
function dayKey(d) { return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function plusDay(d,n) { const x=new Date(d);x.setDate(x.getDate()+n);return x; }
function isoWeek(d) {
  const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));
  t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));
  const year=t.getUTCFullYear(), first=new Date(Date.UTC(year,0,1));
  return Math.ceil(((t-first)/86400000+1)/7);
}
function urls(d) {
  const w=String(isoWeek(d));
  return [...new Set([w.padStart(2,"0"),w])].map(x=>CFG.base+x+"/"+CFG.file);
}
function isWeekday(d) { return d.getDay()>=1 && d.getDay()<=5; }
function at(d,hhmm) { const [h,m]=hhmm.split(":").map(Number); const x=new Date(d);x.setHours(h,m,0,0);return x; }
function hm(date) { return String(date.getHours()).padStart(2,"0")+":"+String(date.getMinutes()).padStart(2,"0"); }
function pretty(d) { return String(d.getDate()).padStart(2,"0")+"."+String(d.getMonth()+1).padStart(2,"0"); }
function covers(w,d) { const key=dayKey(d);return w && key>=w.start && key<=w.end; }
function monday(d) { return plusDay(d,-((d.getDay()+6)%7)); }


