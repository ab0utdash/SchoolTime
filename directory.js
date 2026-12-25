const directoryPeriod={start:"2027-01-11",end:"2027-01-17"};
const courseDirectory={};
const savedTimetables=new Map();
function directoryWeek(cls){
 if(!Object.hasOwn(courseDirectory,cls))return null;
 if(!savedTimetables.has(cls)){
   const days=Array.from({length:5},()=>Array.from({length:8},()=>[]));
   for(const [subject,teacher,room,flag,slots] of courseDirectory[cls]){
     for(const slot of slots)days[Math.floor(slot/8)][slot%8].push({
       subject,teacher,room,changed:flag===1,cancelled:flag===2,event:flag===4,holiday:false
     });
   }
   savedTimetables.set(cls,{...directoryPeriod,days,directory:true})
 }
 return savedTimetables.get(cls)
}
