(()=>{
const tabs=['home','black','lyrics','social','studio','settings'],frame=$('iframe'),child=id=>frame.contentDocument.getElementById(id),api=()=>frame.contentWindow.bridge;
let page='home',lines=[],current=-1, selected=-1;
function open(id){
 page=id;
 tabs.forEach((key,i)=>{ $('#'+key).hidden=key!==id;let btn=$('nav').children[i];btn.classList.toggle('on',key===id);if(key===id)$('h1').textContent=btn.lastChild.textContent });
 d.hidden=!['home','studio','black'].includes(id);
 if(id==='lyrics'&&api()){for(let k of ['artist','title']) $('#'+k).value=child(k==='title'?'song':k).value;render()}
 window.scrollTo(0,0)
}
tabs.forEach((key,i)=>{let btn=document.createElement('button');btn.innerHTML='<b aria-hidden="true">'+['◉','☾','♫','↗','✧','⚙'][i]+'</b>'+['Player','Black','Letras','Social','Studio','Ajustes'][i];btn.onclick=()=>open(key);$('nav').append(btn)});
open('home');
const prefs=['radius','light','guard','pause','duration','repeat'];
function save(){try{let data={style,palette:[...$('.palette').children].indexOf($('.picked'))};for(let k of prefs){let el=$('#'+k);data[k]=el.type==='checkbox'?el.checked:el.value}localStorage.pulseV2=JSON.stringify(data)}catch{}}
try{let data=JSON.parse(localStorage.pulseV2);$('#styles').children[data.style].click();$('.palette').children[data.palette].click();for(let k of prefs){let el=$('#'+k);el[el.type==='checkbox'?'checked':'value']=data[k]}}catch{}
for(let k of prefs)$('#'+k).onchange=save;
for(let k of ['#styles','.palette'])$(k).addEventListener('click',save);
$('#repeat').oninput=()=>a.loop=$('#repeat').checked;$('#repeat').oninput();
$('#prev').onclick=()=>load(index-1);$('#next').onclick=()=>load(index+1);
$('#seek').oninput=e=>a.currentTime=+e.target.value;
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function sync(){
 let duration=Number.isFinite(a.duration)?a.duration:0;
 $('#seek').disabled=!duration;$('#seek').max=duration||1;$('#seek').value=a.currentTime;$('#clock').textContent=time(a.currentTime)+' / '+time(duration);
 if(!api())return;
 api().D.time=a.currentTime;api().D.duration=duration;
 if(page!=='lyrics')return;
 let n=lines.findLastIndex(l=>l.t!==null&&l.t<=a.currentTime);
 if(n===current)return;current=n;if(n>=0)highlight(n)
}
function highlight(i){
 selected=i;let list=$('#verses'),btn=list.children[i];list.querySelector('.on')?.classList.remove('on');if(!btn)return;
 btn.classList.add('on');list.scrollTop+=btn.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight/3
}
a.ontimeupdate=a.ondurationchange=sync;
function render(){
 let bridge=api();if(!bridge)return;
 $('#status').textContent=child('lookupNote').textContent;
 let picker=child('matches');$('#versions').hidden=picker.hidden;$('#versions').innerHTML=picker.innerHTML;$('#versions').value=picker.value;
 if(lines===bridge.lines)return;
 lines=bridge.lines;selected=current=-1;$('#verses').replaceChildren();
 lines.forEach(({v,t},i)=>{let b=document.createElement('button');b.textContent=v;b.onclick=()=>{if(t!=null&&a.duration){a.currentTime=t;play()}highlight(i)};$('#verses').append(b)});sync()
}
function track(){
 if(!files.length)return;
 $('#queue').replaceChildren();files.forEach((f,i)=>{let btn=document.createElement('button');btn.textContent=(i+1)+'  ·  '+f.name;btn.classList.toggle('on',i===index);btn.onclick=()=>load(i);$('#queue').append(btn)});
 if(!api())return;
 let parts=files[index].name.replace(/\.[^.]+$/,'').split(' - ');
 child('artist').value=parts.length>1?parts.shift():'';
 child('song').value=parts.join(' - ');
 child('raw').value='';api().parse();child('matches').hidden=true;child('lookupNote').textContent='';api().draw();
 if(page==='lyrics')open('lyrics');
 if(child('auto').checked&&child('artist').value)search()
}
a.onloadstart=track;frame.onload=track;
async function search(){
 if(!api())return;
 $('#find').disabled=true;$('#status').textContent='Buscando…';
 try{await api().lookup();render()}finally{$('#find').disabled=false}
}
for(let k of ['artist','title'])$('#'+k).oninput=e=>{if(api()){child(k==='title'?'song':k).value=e.target.value;api().draw()}};
$('#find').onclick=search;
$('#versions').onchange=e=>{child('matches').value=e.target.value;child('matches').dispatchEvent(new Event('change'));render()};
$('#playLine').onclick=toggle;
$('#share').onclick=()=>{if(selected<0){$('#status').textContent='Escolha um verso primeiro.';return}api().choose(selected);open('social');frame.contentWindow.scrollTo(0,0)};
})();
if('mediaSession' in navigator){
 a.addEventListener('playing',()=>{
   if(!files.length)return;
   const parts=files[index].name.replace(/\.[^.]+$/,'').split(' - ');
   navigator.mediaSession.metadata=new MediaMetadata({artist:parts.length>1?parts.shift():'Pulse',title:parts.join(' - '),artwork:[{src:'./icon512.png',sizes:'512x512',type:'image/png'}]});
   for(const [key,fn] of Object.entries({play,pause:()=>a.pause(),nexttrack:()=>load(index+1),previoustrack:()=>load(index-1),seekto:e=>{if(Number.isFinite(e.seekTime))a.currentTime=e.seekTime}})){
     try{navigator.mediaSession.setActionHandler(key,fn)}catch{}
   }
 });
 a.addEventListener('pause',()=>state(true));
 a.addEventListener('playing',()=>state(false));
}
