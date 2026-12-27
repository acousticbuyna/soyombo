'use strict';
const {bases,forms,vowels,units,cards,cardById,clues,read,compose,translate,choices}=Soyombo;
const $=sel=>document.querySelector(sel);
const app=$('#app'), dialog=$('#dialog');
const icons={
 practice:'<path d="M12 6C8 4 6 4 2 5v14c3-1 6-1 10 1 4-2 7-2 10-1V5c-3-1-6-1-10 1zm0 0v14"/>',
 library:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 write:'<path d="m3 21 6-1L21 8a3.6 3.6 0 0 0-5-5L4 15ZM14 5l5 5M4 15l5 5m4 1h8"/>',
 globe:'<circle cx="12" cy="12" r="9.3"/><ellipse cx="12" cy="12" rx="4" ry="9.3"/><path d="M3 12h18"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.2 9.3c.1-4.2 6.4-3.4 5.6.2-.5 2-2.8 1.7-2.8 4m0 3.4v.1"/>',
 layers:'<path d="M2 7.5 12 2l10 5.5L12 13zm0 4.5 10 5.5L22 12M2 16.5 12 22l10-5.5"/>',
 quiz:'<circle cx="12" cy="12" r="9.5"/><path d="m8 12 2.5 2.5L16 9"/>',
 type:'<rect x="1.75" y="5" width="20.5" height="14" rx="3"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M9 15.5h6"/>',
 trace:'<path d="M10 13C13 8 19 2 21 3s-4 10-8 12m-4-2c-5 1-1 6-7 7 3 2 11 1 11-4 0-2-2-3-4-3Z"/>',
 bulb:'<path d="M9 17h6c0-3 4-4 4-8A7 7 0 0 0 5 9c0 4 4 5 4 8Zm1 3.8h4M10 9.5l2 2 2-2m-2 2V17"/>',
 bookmark:'<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.7 5.5 21Z"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',
 skip:'<path d="M18 5v14M5 6v12l9-6Z"/>',
 back:'<path d="m8 5-6 7 6 7h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm3 4 6 6m0-6-6 6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 undo:'<path d="M3 11a9 9 0 1 1 2 7.3M3 4v7h7"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10h1"/>',
 file:'<path d="M5 3h9l5 5v13H5ZM13 3v6h6M9 13h6M9 17h4"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',
 lotus:'<path d="M12 20C7 15 7 8 12 3c5 5 5 12 0 17ZM8 10 3 7c0 7 2 12 9 13M16 10l5-3c0 7-2 12-9 13M4 14H1q2 7 11 6 9 1 11-6h-3"/>',
 plus:'<path d="M12 4v16M4 12h16"/>'
};
const ico=(name,size=19)=>'<svg stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" aria-hidden="true">'+icons[name]+'</svg>';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label=s=>'aria-label="'+esc(s)+'" title="'+esc(s)+'"';
const btn=(act,body,cls='',attrs='')=>'<button type="button" data-do="'+act+'" class="'+cls+'" '+attrs+'>'+body+'</button>';
const so=(text,cls='')=>'<span class="so '+cls+'" lang="mn-Soyo">'+esc(text)+'</span>';
const get=(key,fallback)=>{
  try{return JSON.parse(localStorage.getItem('soyombo-v1-'+key))??fallback;}catch{return fallback;}
};
let noticeId,warned=false;
function save(key,value){
  try{localStorage.setItem('soyombo-v1-'+key,JSON.stringify(value));}
  catch{if(!warned){notice(t('Storage unavailable. Save a copy of your draft.','Хадгалах боломжгүй. Нооргоо татаж аваарай.'));warned=true;}}
}
function notice(message){
  const el=$('#toast');
  el.textContent=message;el.classList.add('visible');
  clearTimeout(noticeId);noticeId=setTimeout(()=>el.classList.remove('visible'),2600);
}
let lang=get('lang',0)===1?1:0;
const t=(en,mn)=>lang?mn:en;
const savedSet=key=>new Set([].concat(get(key,[])).filter(id=>cardById.has(id)));
const bookmarks=savedSet('bookmarks'),completed=savedSet('completed'),traced=savedSet('traced');
let route='practice', mode='quiz', card=cardById.get(get('last','a'))||cards[0];
// A restored lesson starts at the last card and still visits every card once.
function round(unit,id){
  const labels=units[unit].labels;
  const at=Math.max(0,labels.indexOf(id));
  return labels.slice(at).concat(labels.slice(0,at));
}
let deck=round(card.unit,card.label),pos=0,options=choices(card);
let typed='',hint=false,feedback='',wrongChoice='',seen=new Map(),needsReview=new Set();
let filter='all',query='',strokes=[],guide=true,activeStroke=null,customDeck=false;
let note=String(get('draft','')),selection=[note.length,note.length];
let base='ma',vowel='a',long=false,latin='';
const modes=()=>({quiz:t('Quiz','Сорил'),type:t('Type','Бичих'),trace:t('Trace','Дагуулах')});
const practiced=()=>new Set([...completed,...traced]);
const total=(u)=>u.labels.filter(s=>completed.has(s)||traced.has(s)).length;
const glyphCode=form=>form.chars.map(c=>'U+'+c.toString(16).toUpperCase()).join('  ');
function clue(w){
  if(w.chars.length===1)return clues[w.base][lang];
  if(w.long)return t('A length mark extends the vowel. Type its letter twice.','Уртатгах тэмдэг орсон тул эгшгийг хоёр удаа бичээрэй.');
  if(w.base==='a')return t('The letter a carries another vowel here. Look at the mark attached to it.','Энд а үсэг өөр эгшгийн тулгуур болжээ. Нэмэгдсэн тэмдгийг ажиглаарай.');
  return t('Start with '+w.base+'. A vowel mark replaces the a.','Суурь үсэг нь '+w.base+'. Эгшгийн тэмдэг нь а-г өөрчилнө.');
}
function explain(w){
  if(w.chars.length===1)return clue(w);
  const intro=w.base==='a'?t('Carrier a','А тулгуур'):t('Base ','Суурь ')+w.base;
  return intro+(w.v==='a'?'':' + '+w.v)+(w.long?t(' + length mark',' + уртатгах тэмдэг'):'')+' = '+w.label;
}
function render(){
  document.documentElement.lang=lang?'mn':'en';
  const tabs={practice:t('Practice','Дасгал'),library:t('Library','Үсгийн сан'),write:t('Free write','Чөлөөт бичлэг')};
  document.title='Soyombo · '+tabs[route];
  $('#nav').innerHTML=Object.entries(tabs).map(([key,text])=>'<a href="#'+key+'" '+(route===key?'aria-current="page"':'')+'>'+ico(key)+text+'</a>').join('');
  $('#tools').innerHTML='<div class="language">'+btn('language',ico('globe',18)+'<span>'+t('English','Монгол')+'</span><b>'+t('EN','МН')+'</b>'+ico('down',15),'flat','aria-expanded="false"')+
    '<div class="menu" hidden>'+['English','Монгол'].map((name,i)=>btn('lang:'+i,name+(i===lang?ico('tick',16):''),'flat')).join('')+'</div></div><i></i>'+
    btn('help',ico('help',22),'flat circle',label(t('Guide','Заавар')));
  $('#about').innerHTML=ico('lotus',20)+t('About Soyombo','Соёмбо бичгийн тухай');
  if(route==='practice') practice();
  if(route==='library') library();
  if(route==='write') writer();
}
function clean(){
  hint=false;typed='';feedback='';wrongChoice='';strokes=[];activeStroke=null;guide=true;
}
function openCard(index){
  pos=index;card=cardById.get(deck[index]);options=choices(card);clean();save('last',card.label);
  if(route==='practice')practice();else location.hash='practice';
}
function start(unit,id=null){
  customDeck=false;seen.clear();needsReview.clear();
  deck=round(unit,id);
  openCard(0);
}
function bookmark(w){
  const on=bookmarks.has(w.label);
  const txt=on?t('Remove bookmark','Хадгалснаас хасах'):t('Bookmark','Хадгалах');
  return btn('bookmark:'+w.label,ico('bookmark',20),'bookmark circle '+(on?'on':''),label(txt)+' aria-pressed="'+on+'"');
}
function practice(){
  const u=units[card.unit];
  const modebar=Object.entries(modes()).map(([id,name])=>btn('mode:'+id,ico(id,18)+name,'flat','aria-pressed="'+(mode===id)+'"')).join('');
  app.innerHTML='<div class="heading"><div class="headingStart"><h1>'+t('Learn Soyombo','Соёмбо бичиг')+'</h1>'+
    btn('lessons',ico('layers',18)+(customDeck?t('Review','Давтлага'):u.name[lang])+ico('down',16),'outline selector','aria-haspopup="dialog"')+'</div>'+
    '<div class="modes">'+modebar+'</div></div>'+
    '<section class="sheet"><div class="landscape '+u.art+' '+mode+'">'+bookmark(card)+
    '<div class="seal"><div class="ink">'+so(card.text,'mainGlyph')+'</div>'+
    (mode==='trace'?'<canvas width="900" height="900" aria-label="'+t('Trace the letter here','Үсгийг энд дагуулж бичээрэй')+'"></canvas>':'')+
    '</div></div><div class="work"><div id="task"></div><div id="feedback" role="status" aria-live="polite"></div>'+
    '<div class="basebar"><div class="progress"><span>'+t('Card','Карт')+' <strong>'+(pos+1)+'</strong> / '+deck.length+'</span><div class="marks" aria-hidden="true"></div></div><div id="advance"></div></div></div></section>';
  task();
  fitGlyph();
  if(mode==='trace') traceInit();
}
function task(){
  let content;
  const hintButton=btn('hint',ico('bulb',18)+t(hint?'Hide hint':'Show hint',hint?'Нуух':'Санамж'),'hint','aria-pressed="'+hint+'"');
  if(mode==='quiz'){
    content='<div class="row"><h2>'+t('Which syllable is this?','Энэ ямар үе вэ?')+'</h2>'+hintButton+'</div>'+
       '<div class="answers">'+options.map((v,i)=>btn('answer:'+i,'<kbd>'+(i+1)+'</kbd><span>'+v+'</span><i></i>','answer')).join('')+'</div>';
  }else if(mode==='type'){
    content='<div class="row"><h2>'+t('Type the syllable','Үеийг бичээрэй')+'</h2>'+hintButton+'</div>'+
     '<div class="typebox"><div class="inputbox"><input id="typed" value="'+esc(typed)+'" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="24" aria-label="'+t('Syllable','Үе')+'" placeholder="'+t('Use Latin letters','Латин үсгээр бичнэ үү')+'">'+
     btn('char:ö','ö','special')+btn('char:ü','ü','special')+'</div>'+btn('check',ico('tick',20)+t('Check','Шалгах'),'primary')+'</div>';
  }else{
    content='<div class="row"><h2>'+t('Trace the syllable','Үеийг дагуулж бичээрэй')+' · '+card.label+'</h2>'+
      btn('guide',ico('eye',17)+t(guide?'Hide guide':'Show guide',guide?'Загвар нуух':'Загвар харах'),'hint')+'</div>'+
      '<div class="traceTools">'+btn('undo',ico('undo',17)+t('Undo','Буцаах'),'outline')+
      btn('clearTrace',t('Clear','Арилгах'),'outline')+btn('finishTrace',ico('tick',18)+t('Done','Дуусгах'),'primary')+'</div>';
  }
  $('#task').innerHTML=content;
  if($('#typed')){
    $('#typed').oninput=e=>{typed=e.target.value;if(feedback==='wrong'){feedback='';update();}};
  }
  update();
}
function update(){
  const solved=feedback==='good',bad=feedback==='wrong';
  const answerArea=$('#feedback');
  function showState(kind,content){
    answerArea.className=kind; answerArea.innerHTML=content;
  }
  if(solved){
    const message=mode==='trace'?t('Traced','Дагуулж бичлээ'):t('Correct','Зөв');
    showState('success',ico('quiz',18)+'<div><b>'+message+' · '+card.label+'</b> &nbsp;'+explain(card)+'</div>');
  }else if(bad){
    showState('error',ico('undo',18)+'<div>'+t('Try again. ','Дахин оролдоорой. ')+clue(card)+'</div>');
  }else if(mode==='trace')showState('traceNote',t('Draw over the faded shape with a finger or mouse. Compare it yourself.','Хуруу эсвэл хулганаар бүдэг дүрсийг дагуулж бичээд загвартай нь харьцуулаарай.'));
  else showState('','');
  if(hint&&!solved&&feedback!=='revealed'&&mode!=='trace'){
    const alternatives=options.filter(opt=>opt!==card.label);
    const contrast=alternatives.includes(wrongChoice)?wrongChoice:
      alternatives.find(opt=>forms.get(opt).base===card.base)||alternatives[0];
    answerArea.insertAdjacentHTML('beforeend','<div class="tip">'+(bad?'':clue(card)+' ')+
      '<span>'+t('Compare with','Харьцуулах')+' '+so(forms.get(contrast).text)+' '+contrast+'</span>'+
      btn('reveal',t('Reveal answer','Хариу харах'),'textBtn')+'</div>');
  }
  if(feedback==='revealed'){
    showState('shown',ico('bulb',18)+'<div><b>'+card.label+'</b> · '+explain(card)+'</div>');
  }
  const finished=solved||feedback==='revealed';
  const hintBtn=$('[data-do=hint]');
  if(hintBtn)hintBtn.hidden=finished;
  if(mode==='quiz'){
    document.querySelectorAll('.answer').forEach((el,i)=>{
      const correct=finished&&options[i]===card.label,wrong=bad&&wrongChoice===options[i];
      el.className='answer'+(correct?' good':wrong?' bad':'');
      el.querySelector('i').innerHTML=correct?ico('quiz',23):wrong?ico('close',20):'';
      el.disabled=finished;
    });
  }else if(mode==='type'){
    document.querySelectorAll('.typebox button,.typebox input').forEach(el=>el.disabled=finished);
    $('.inputbox').className='inputbox'+(bad?' bad':solved?' good':'');
  }else{
    $('.mainGlyph').style.opacity=guide?'.23':'0';
    $('[data-do=guide]').innerHTML=ico('eye',17)+t(guide?'Hide guide':'Show guide',guide?'Загвар нуух':'Загвар харах');
    document.querySelectorAll('.traceTools button').forEach(el=>el.disabled=!strokes.length||finished);
  }
  $('.marks').innerHTML=deck.map((id,i)=>'<i class="'+(i===pos?'now':seen.get(id)||'')+'"></i>').join('');
  const last=pos===deck.length-1;
  $('#advance').innerHTML=finished?btn('next',t(last?'See results':'Next card',last?'Үр дүн':'Дараагийнх'),'primary'):
    btn('skip',t('Skip','Алгасах')+ico('skip',17),'skip flat');
}
function markAttempt(){
  if(!seen.has(card.label))seen.set(card.label,'missed');
  needsReview.add(card.label);
}
function finish(){
  feedback='good';
  if(mode==='trace'){
    traced.add(card.label);save('traced',[...traced]);seen.set(card.label,'drawn');
  }else{
    completed.add(card.label);save('completed',[...completed]);seen.set(card.label,'right');
  }
  update();
}
function submit(value){
  if(['good','revealed'].includes(feedback))return;
  if(!value.trim()){notice(t('Type a syllable first.','Эхлээд үе бичээрэй.'));$('#typed')?.focus();return;}
  if(read(value)?.label===card.label)finish();
  else {markAttempt();feedback='wrong';wrongChoice=value;update();$('#typed')?.select();}
}
function advance(){
  if(!seen.has(card.label))markAttempt();
  if(pos<deck.length-1)openCard(pos+1);
  else results();
}
function results(){
  const sum=type=>[...seen.values()].filter(x=>x===type).length;
  const count=sum('right')+sum('drawn');
  const n=card.unit;
  modal(t('Practice complete','Дасгал дууслаа'),'<div class="result"><strong>'+count+' / '+deck.length+'</strong>'+
    '<p>'+t('Correct','Зөв')+' '+sum('right')+' · '+t('Traced','Дагуулсан')+' '+sum('drawn')+' · '+t('Skipped or shown','Алгассан эсвэл харсан')+' '+sum('missed')+'</p></div>'+
    (needsReview.size?'<p>'+t('Worth another look','Дахин давтах')+' · '+[...needsReview].join(', ')+'</p>':'')+
    '<div class="actions">'+btn(needsReview.size?'review':'replay',needsReview.size?t('Review','Давтах'):t('Repeat','Дахин эхлэх'),'outline')+
    btn('lesson:'+((n+1)%units.length),t('Next lesson','Дараагийн хичээл'),'primary')+'</div>');
}

// Measure the shaped cluster as a whole so that above- and below-base
// vowel marks stay inside the same writing area on different screens.
const measure=document.createElement('canvas').getContext('2d');
function fitGlyph(){
  const el=$('.mainGlyph');
  if(!el)return;
  const width=$('.seal').clientWidth;
  measure.font='200px Soyombo';
  const m=measure.measureText(card.text);
  const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  const w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft;
  const scale=width*.47/Math.max(h,w,130);
  el.style.fontSize=scale*200+'px';
  const x=(m.width-m.actualBoundingBoxRight+m.actualBoundingBoxLeft)*scale/2;
  const y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent-(m.fontBoundingBoxAscent??248)+(m.fontBoundingBoxDescent??71))*scale/2;
  el.style.transform='translate('+x+'px,'+y+'px)';
}
function repaint(){
  const pad=$('canvas'); if(!pad)return;
  const ctx=pad.getContext('2d');
  ctx.clearRect(0,0,900,900);
  ctx.strokeStyle='#762331';ctx.lineWidth=25;ctx.lineCap='round';ctx.lineJoin='round';
  for(const stroke of strokes){
    ctx.beginPath();ctx.moveTo(...stroke[0]);
    for(const point of stroke)ctx.lineTo(...point);
    ctx.lineTo(stroke.at(-1)[0]+.01,stroke.at(-1)[1]);
    ctx.stroke();
  }
}
function traceInit(){
  const pad=$('canvas');
  const point=e=>{
    const r=pad.getBoundingClientRect();
    return [(e.clientX-r.left)*900/r.width,(e.clientY-r.top)*900/r.height];
  };
  pad.onpointerdown=e=>{
    if(feedback==='good'||activeStroke!==null||e.button!==0)return;
    pad.setPointerCapture(e.pointerId);
    activeStroke=e.pointerId;strokes.push([point(e)]);repaint();update();
  };
  pad.onpointermove=e=>{
    if(e.pointerId!==activeStroke)return;
    strokes.at(-1).push(point(e));repaint();
  };
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId===activeStroke)activeStroke=null;
  };
  repaint();
}
function library(){
  const tags=[['all',t('All','Бүгд')],...units.map(u=>[String(u.n),u.name[lang]]),['saved',ico('bookmark',16)+t('Saved','Хадгалсан')]];
  app.innerHTML='<div class="heading"><h1>'+t('Character library','Үсгийн сан')+'</h1><div class="tally">'+ico('quiz',19)+practiced().size+' / '+cards.length+' '+t('practiced','давтсан')+'</div></div>'+
    '<div class="find"><label>'+ico('search')+'<input type="search" id="query" autocomplete="off" value="'+esc(query)+'" aria-label="'+t('Search','Хайх')+'" placeholder="'+t('Search by syllable or Soyombo character','Үе эсвэл соёмбо үсгээр хайх')+'"></label>'+
    btn('bookmarks',ico('bookmark',18)+t('Practice saved','Хадгалснаа давтах'),'outline',bookmarks.size?'':'disabled')+'</div>'+
    '<div class="filters">'+tags.map(([id,txt])=>btn('filter:'+id,txt,'flat','aria-pressed="'+(filter===id)+'"')).join('')+'</div>'+
    '<div class="grid"></div>';
  $('#query').oninput=e=>{query=e.target.value;grid();};
  grid();
}
function grid(){
  const q=query.trim().normalize('NFC').toLowerCase();
  const filtered=cards.filter(w=>(filter==='all'||filter===String(w.unit)||filter==='saved'&&bookmarks.has(w.label))&&
    (w.label.includes(q)||w.text.includes(q)||glyphCode(w).toLowerCase().includes(q)));
  const done=practiced();
  $('.grid').innerHTML=filtered.length?filtered.map(w=>'<article class="tile">'+
    btn('detail:'+w.label,so(w.text)+'<b>'+w.label+'</b>','tileOpen',label(t('Study ','Үзэх · ')+w.label))+
    bookmark(w)+(done.has(w.label)?'<i>'+ico('quiz',16)+'</i>':'')+'</article>').join(''):
    '<div class="empty"><h2>'+t('No matching cards','Тохирох карт олдсонгүй')+'</h2>'+btn('all',t('View all','Бүгдийг үзэх'),'textBtn')+'</div>';
}
function detail(w){
  modal(w.label+' · '+units[w.unit].name[lang],'<div class="detail">'+so(w.text)+'<code>'+glyphCode(w)+'</code></div>'+
    '<p>'+explain(w)+'</p><div class="actions">'+btn('compose:'+w.label,ico('write',17)+t('Free write','Чөлөөт бичлэг'),'outline')+
    btn('practice:'+w.label,t('Practice','Давтах'),'primary')+'</div>');
}
function writer(){
  app.innerHTML='<div class="heading"><h1>'+t('Free write','Чөлөөт бичлэг')+'</h1><div class="actions">'+
    btn('copy',ico('copy',18)+t('Copy','Хуулах'),'outline')+btn('download',ico('file',17)+t('Save .txt','Файл татах'),'primary')+'</div></div>'+
    '<div class="writer"><section class="paper"><div class="row"><h2>'+t('Your text','Таны бичвэр')+'</h2>'+btn('clear',ico('undo',16)+t('Clear','Арилгах'),'textBtn')+'</div>'+
    '<div class="page"><textarea id="note" spellcheck="false" maxlength="12000" aria-label="'+t('Soyombo draft','Соёмбо ноорог')+'"></textarea>'+
    '<div class="emptyNote">'+so('𑪞')+'<span>'+t('Build a syllable or paste Soyombo text.','Үе бүтээх эсвэл соёмбо бичвэр оруулаарай.')+'</span></div></div>'+
    '<div class="row"><small id="count"></small><div class="actions">'+btn('space',t('Space','Зай'),'outline')+btn('break',t('New line','Мөр шилжих'),'outline')+btn('back',ico('back',21),'outline',label(t('Backspace','Өмнөх тэмдэгт арилгах')))+'</div></div></section>'+
    '<section class="builder"><div class="row"><h2>'+t('Build a syllable','Үе бүтээх')+'</h2>'+btn('help',ico('help',20),'circle',label(t('Guide','Заавар')))+'</div>'+
    '<div class="composer"><div id="sample"></div>'+btn('insert',ico('plus')+t('Insert','Оруулах'),'primary')+'</div>'+
    '<h3>'+t('Base letter','Суурь үсэг')+'</h3><div class="matrix">'+Object.keys(bases).map(s=>btn('base:'+s,so(forms.get(s).text)+'<span>'+s+'</span>','key')).join('')+'</div>'+
    '<div class="row"><h3>'+t('Vowel','Эгшиг')+'</h3><label class="long"><input type="checkbox" id="long">'+t('Long vowel','Урт эгшиг')+'</label></div><div class="vowels">'+vowels.map(v=>btn('vowel:'+v,v,'key')).join('')+'</div>'+
    '<h3><label for="latin">'+t('Or enter syllables separated by spaces','Эсвэл үеүдийг зайгаар тусгаарлаж бичнэ үү')+'</label></h3>'+
    '<div class="actions latin"><input id="latin" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="500" placeholder="ma mi mü mo" value="'+esc(latin)+'">'+btn('convert',t('Add','Нэмэх'),'outline')+'</div>'+
    '<div id="warn" role="status"></div></section></div>';
  const area=$('#note');area.value=note;area.setSelectionRange(...selection);
  area.oninput=()=>{note=area.value;memory();draftStatus();};
  function memory(){selection=[area.selectionStart,area.selectionEnd];}
  area.onselect=area.onblur=area.onkeyup=area.onpointerup=memory;
  $('#long').onchange=e=>{long=e.target.checked;builder();};
  $('#latin').oninput=e=>{latin=e.target.value;$('#warn').textContent='';};
  draftStatus();builder();
}
function builder(){
  const w=compose(base,vowel,long);
  $('#sample').innerHTML=so(w.text)+'<b>'+w.label+'</b>';
  $('#long').checked=long;$('#long').disabled=vowel.length>1;
  document.querySelectorAll('.key').forEach(el=>{
    const [which,id]=el.dataset.do.split(':');
    el.setAttribute('aria-pressed',id===(which==='base'?base:vowel));
  });
}
function draftStatus(){
  save('draft',note);
  $('#count').textContent=Array.from(note).length+' '+t('characters','тэмдэгт');
  $('.emptyNote').hidden=!!note;
  for(const cmd of ['copy','download','clear','back'])$('[data-do='+cmd+']').disabled=!note;
}
function insert(string,erase=false){
  const area=$('#note');
  let [a,b]=selection;
  if(erase&&a===b&&a>0)a-=Array.from(note.slice(0,a)).pop().length;
  if(note.length+string.length-(b-a)>12000){notice(t('The pad is full.','Талбар дүүрсэн.'));return false;}
  area.setRangeText(string,a,b,'end');
  note=area.value;
  selection=[area.selectionStart,area.selectionEnd];
  if(area.selectionStart===note.length)area.scrollTop=area.scrollHeight;
  draftStatus();
  return true;
}
function convert(){
  if(!latin.trim()){$('#latin').focus();return;}
  const value=translate(latin);
  if(value.error!==undefined){
    $('#warn').textContent=t('Unknown syllable “','Танихгүй үе “')+value.error+t('”. Use the keys above to check its spelling.','”. Дээрх товчлуурыг ашиглан шалгаарай.');
    return;
  }
  if(insert(value.text)){$('#latin').value=latin='';$('#warn').textContent='';}
}
async function copy(){
  try{await navigator.clipboard.writeText(note);}
  catch{
    $('#note').focus();$('#note').select();
    if(!document.execCommand('copy')){notice(t('Choose Copy on your device.','Хуулах командыг сонгоно уу.'));return;}
  }
  notice(t('Copied Soyombo text','Хууллаа'));
}
function download(){
  const a=document.createElement('a');a.download='soyombo.txt';
  a.href=URL.createObjectURL(new Blob([note],{type:'text/plain;charset=utf-8'}));
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function modal(title,content){
  dialog.innerHTML='<div class="row"><h2 id="dialog-title">'+title+'</h2>'+btn('close',ico('close',21),'circle',label(t('Close','Хаах')))+'</div>'+content;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function lessons(){
  modal(t('Choose a lesson','Хичээл сонгох'),'<div class="list">'+units.map(u=>
    btn('lesson:'+u.n,so(forms.get(u.labels[0]).text)+'<b>'+u.name[lang]+'</b><small>'+total(u)+' / '+u.labels.length+'</small>','outline '+(!customDeck&&card.unit===u.n?'current':''))).join('')+'</div>');
}
function about(){
  modal(t('About Soyombo','Соёмбо бичгийн тухай'),'<div class="emblem">'+so('𑪞')+'</div><p>'+
    t('In 1686, Zanabazar created the Soyombo script. It was used for Mongolian, Tibetan and Sanskrit, especially in Buddhist manuscripts and inscriptions.',
    'Өндөр гэгээн Занабазар 1686 онд соёмбо бичгийг зохиожээ. Монгол, төвөд, санскрит хэлээр, ялангуяа буддын шашны судар, бичээсийг энэ бичгээр тэмдэглэж ирсэн.')+'</p><p>'+
    t('The flame, sun and moon above belong to a head mark. You may recognize it from the Mongolian flag. The script itself has many more characters.',
    'Дээрх гал, нар, сар бүхий соёмбо нь бичгийн эхлэлийн тэмдэг юм. Монгол Улсын төрийн далбаан дээрх энэ тэмдгээс гадна соёмбо бичиг олон үсэгтэй.')+'</p><p>'+
    t('These lessons read from left to right. The short Latin labels follow Unicode letter names, whose consonant values largely reflect Tibetan usage. Pronunciation can vary by language.',
    'Энд соёмбо бичгийг зүүнээс баруун тийш уншина. Латин галигт Юникодын үсгийн нэрийг ашиглав. Гийгүүлэгчийн нэр ихэвчлэн төвөд хэлний дуудлагад тулгуурладаг. Дуудлага нь хэл бүрд ялгаатай байж болно.')+
    '</p><div class="sources"><a target="_blank" rel="noopener" href="https://unicode.org/versions/Unicode18.0.0/core-spec/chapter-14/">Unicode §14.7</a>'+
    '<a target="_blank" rel="noopener" href="https://www.unicode.org/charts/PDF/U11A50.pdf">'+t('Character chart','Үсгийн хүснэгт')+'</a></div>');
}
function help(){
  modal(t('Practice guide','Дасгалын заавар'),'<p>'+t('A Soyombo consonant usually carries a short a. Add a vowel sign to change it. Double the vowel in the Latin label to show length.',
    'Соёмбо бичгийн гийгүүлэгч нь ихэвчлэн богино а эгшигтэй. Эгшгийн тэмдэг нэмж эгшгийг өөрчилнө. Урт эгшгийг латинаар хоёр давтаж бичнэ.')+'</p>'+
    '<div class="examples">'+['ma','mi','mii'].map(s=>'<div>'+so(forms.get(s).text)+'<b>'+s+'</b></div>').join('')+'</div><p>'+
    t('In Quiz, pick a label or press 1–4. In Type, enter the Latin label or paste a Soyombo form. Press Enter to check and again to continue. Use Show hint to compare similar forms.',
      'Сорилд хариултаа сонгох эсвэл 1–4 товч дарна. Бичих горимд латинаар бичих эсвэл соёмбо үсгээ хуулж оруулна. Enter дарж шалгаад дахин дарж үргэлжлүүлнэ.')+'</p><p>'+
    t('In Trace, draw over the pale character. Hide the guide to check your work. Tracing is self-assessed. The library shows both traced and correctly identified cards.',
      'Дагуулах горимд бүдэг үсгийг дагуулан бичнэ. Загварыг нууж өөрийгөө шалгаарай. Үсгийн санд дагуулсан болон зөв таньсан картууд тэмдэглэгдэнэ.')+'</p><p>'+
    t('Free write combines a base and a vowel. Choose a for an independent vowel. Insert the result, or enter a list such as ma mi mii. Labels are separated by spaces. This is a beginner set of 16 bases.',
      'Чөлөөт бичлэгт суурь үсэг болон эгшгийг сонгоно. Дан эгшиг бичихдээ a суурийг ашиглана. Үеэ оруулах эсвэл ma mi mii гэх мэтээр зай авч бичнэ. Энд 16 суурь үсэг бий.')+
    '</p><small>'+t('Progress, bookmarks and your writing draft stay in this browser when storage is available. Export important drafts.',
      'Ахиц, хадгалсан карт болон ноорог энэ хөтөч дээр хадгалагдана. Чухал бичвэрээ татаж аваарай.')+'</small>');
}
function action(cmd,id,button){
  switch(cmd){
    case 'language':
      $('.menu').hidden=!$('.menu').hidden;
      $('[data-do=language]').setAttribute('aria-expanded',!$('.menu').hidden);
      break;
    case 'lang':lang=Number(id);save('lang',lang);render();break;
    case 'help':help();break;
    case 'about':about();break;
    case 'lessons':lessons();break;
    case 'lesson':start(+id);break;
    case 'mode':if(id!==mode){mode=id;clean();practice();$('#typed')?.focus({preventScroll:true});}break;
    case 'answer':submit(options[+id]);break;
    case 'hint':hint=!hint;task();break;
    case 'reveal':feedback='revealed';markAttempt();update();break;
    case 'check':submit(typed);break;
    case 'skip':markAttempt();advance();break;
    case 'next':advance();break;
    case 'replay':seen.clear();needsReview.clear();openCard(0);break;
    case 'review':case 'bookmarks':
      deck=cmd==='review'?[...needsReview]:[...bookmarks];
      if(!deck.length){start(card.unit);break;}
      customDeck=true;seen.clear();needsReview.clear();openCard(0);break;
    case 'char':{
      const input=$('#typed');input.focus();
      input.setRangeText(id,input.selectionStart,input.selectionEnd,'end');
      typed=input.value;feedback='';update();break;
    }
    case 'guide':guide=!guide;update();break;
    case 'undo':case 'clearTrace':
      activeStroke=null;
      if(cmd==='undo')strokes.pop();else strokes=[];
      repaint();update();break;
    case 'finishTrace':if(strokes.length)finish();break;
    case 'bookmark':{
      if(bookmarks.has(id))bookmarks.delete(id);else bookmarks.add(id);
      save('bookmarks',[...bookmarks]);
      if(route==='library'&&filter==='saved')library();
      else{
        const on=bookmarks.has(id);
        button.setAttribute('aria-pressed',on);
        button.classList.toggle('on',on);
        button.title=on?t('Remove bookmark','Хадгалснаас хасах'):t('Bookmark','Хадгалах');
        button.setAttribute('aria-label',button.title);
        if(route==='library')$('[data-do=bookmarks]').disabled=!bookmarks.size;
      }
      notice(bookmarks.has(id)?t('Saved to library','Үсгийн санд хадгаллаа'):t('Bookmark removed','Хадгалснаас хаслаа'));
      break;
    }
    case 'filter':filter=id;library();break;
    case 'all':filter='all';query='';library();break;
    case 'detail':detail(cardById.get(id));break;
    case 'practice':start(cardById.get(id).unit,id);break;
    case 'compose':{
      const item=forms.get(id);base=item.base;vowel=item.v;long=item.long;location.hash='write';break;
    }
    case 'base':base=id;builder();break;
    case 'vowel':vowel=id;if(vowel.length>1)long=false;builder();break;
    case 'insert':insert(compose(base,vowel,long).text);break;
    case 'convert':convert();break;
    case 'back':insert('',true);break;
    case 'space':insert(' ');break;
    case 'break':insert('\n');break;
    case 'download':download();break;
    case 'copy':copy();break;
    case 'clear':
      modal(t('Clear your draft?','Нооргийг арилгах уу?'),'<p>'+t('This removes the writing saved in this browser.','Энэ хөтөч дээр хадгалсан бичвэр арилна.')+'</p><div class="actions">'+btn('close',t('Cancel','Болих'),'outline')+btn('erase',t('Clear','Арилгах'),'primary')+'</div>');break;
    case 'erase':note='';selection=[0,0];$('#note').value='';draftStatus();break;
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-do]');
  if(!e.target.closest('.language')&&!$('.menu').hidden)action('language');
  if(button){
    const [cmd,id]=button.dataset.do.split(':');
    if(button.closest('dialog'))dialog.close();
    action(cmd,id,button);
  }else if(e.target===dialog){
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  }
});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||dialog.open||e.repeat)return;
  if(!$('.menu').hidden){if(e.key==='Escape'){action('language');$('[data-do=language]').focus();}return;}
  if(route==='write'&&e.key==='Enter'&&e.target.id==='latin'){e.preventDefault();convert();return;}
  if(route!=='practice')return;
  if(mode==='quiz'&&/^[1-4]$/.test(e.key)){
    e.preventDefault();submit(options[+e.key-1]);return;
  }
  if(e.key==='Enter'&&!e.target.closest('button,a')){
    if(['good','revealed'].includes(feedback)){e.preventDefault();advance();$('#typed')?.focus({preventScroll:true});}
    else if(mode==='type'){e.preventDefault();submit(typed);}
  }
});
function navigate(){
  const next=location.hash.substring(1);
  route=['library','write'].includes(next)?next:'practice';
  if(dialog.open)dialog.close();activeStroke=null;
  render();window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
window.addEventListener('resize',fitGlyph);
navigate();
document.fonts.ready.then(fitGlyph);
