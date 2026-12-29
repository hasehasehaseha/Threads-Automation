export function setupPostSchedule(form){
 const field=form.querySelector('[name="planned"]'),date=form.querySelector('.schedule-date'),hour=form.querySelector('.schedule-hour'),minute=form.querySelector('.schedule-minute'),fine=form.querySelector('.schedule-fine');
 const pad=n=>String(n).padStart(2,'0');
 hour.replaceChildren();
 for(let n=0;n<24;n++)hour.add(new Option(pad(n)+'時',pad(n)));
 function minutes(value='00'){
  minute.replaceChildren();
  for(let n=0;n<60;n+=fine.checked?1:5)minute.add(new Option(pad(n)+'分',pad(n)));
  minute.value=value;
 }
 function sync(){field.value=date.value?date.value+'T'+hour.value+':'+minute.value:'';}
 function set(value=''){
  const [day='',time='22:00']=value.split('T'),[h='22',m='00']=time.split(':');
  date.value=day;hour.value=h;fine.checked=Number(m)%5!==0;minutes(m);sync();
 }
 date.addEventListener('change',sync);hour.addEventListener('change',sync);minute.addEventListener('change',sync);
 fine.addEventListener('change',()=>{const m=minute.value;minutes(fine.checked?m:pad(Math.floor(Number(m)/5)*5));sync();});
 form.querySelector('.schedule-2200').onclick=()=>{hour.value='22';minute.value='00';sync();};
 form.querySelector('.schedule-clear').onclick=()=>set();
 form.addEventListener('reset',()=>queueMicrotask(()=>set()));
 set();return {set};
}

