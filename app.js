'use strict';
const $ = (sel, el=document)=>el.querySelector(sel);
const $$ = (sel, el=document)=>Array.from(el.querySelectorAll(sel));
const paths = {
  search:'<circle cx="10.3" cy="10.3" r="7.4"/><path d="m16 16 5.5 5.5"/>',
  menu:'<path d="M2 5h20M2 12h20M2 19h20"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  right:'<path d="m9 5 7 7-7 7"/>', left:'<path d="m15 5-7 7 7 7"/>',
  up:'<path d="M5 13l7-7 7 7M12 6v15"/>',
  arrow:'<path d="M2 12h19m-6-6 6 6-6 6"/>',
  back:'<path d="M22 12H3m6-6-6 6 6 6"/>',
  external:'<path d="M5 19 19 5M6 5h13v13"/>',
  pause:'<path stroke-width="3" d="M8 5v14M16 5v14"/>',
  play:'<path fill="currentColor" d="M7 4v16l12-8z"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5M7 10h6m-3-3v6"/>',
  reset:'<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5M7 10h6"/>',
  photo:'<rect x="6" y="3" width="16" height="14" rx="2"/><path d="M2 7v12q0 2 2 2h13M6 14l4-4 3 3 4-4 5 5"/><circle cx="11" cy="7" r=".8"/>',
  camera:'<path d="M8 6l1.5-2h5L16 6h4a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z"/><circle cx="12" cy="13" r="4"/>'
};
const icon = (name,size=22)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[name]}</svg>`;
const pad=n=>String(n).padStart(2,'0');
const src=(id,full=false)=>`assets/${full?'full':'thumb'}/${id}.webp`;
function photo(id,full=false,urgent=false,position='50% 50%'){
  const [w,h]=dimensions[id];
  return `<img src="${src(id,full)}" alt="${captions[id]}" width="${w}" height="${h}" style="object-position:${position}" ${urgent?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
}
const slideData=[
  [4,'厚德博学','笃行创新','让每一朵民族之花幸福绽放','校园风光 · 教学楼','50% 55%'],
  [9,'一针一线','绣出多彩','从一块绣布开始，读懂家乡的手艺','民族文化 · 刺绣','61% 45%'],
  [25,'活力赛场','青春飞扬','一声哨响，师生在球场上并肩奔跑','文体活动 · 师生篮球赛','55% 34%'],
  [117,'笔墨丹青','少年画意','沿着校园小路，看高良师生笔下的世界','师生画展 · 观展时光','70% 55%'],
  [3,'花开满园','向阳而上','沿着铺满落花的台阶，走进熟悉的校园','校园风光 · 三角梅','50% 50%']
];
const main=$('main'), viewer=$('#viewer'), finder=$('#finder');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const article='https://mp.weixin.qq.com/s/_89xFKsGl-3RLSlMQRIk9g';
const articleLink=`<a class="textlink" href="${article}" target="_blank" rel="noopener noreferrer">阅读公众号原文 ${icon('external',17)}</a>`;
const title=(zh,en)=>`<div class="title"><h2>${zh}</h2><span>${en}</span></div>`;
const more=(href,label)=>`<a class="textlink" href="#${href}">${label} ${icon('arrow',20)}</a>`;
const tabs=(items,active=0)=>`<div class="tabs" role="group" aria-label="按分类浏览">${items.map((s,i)=>`<button data-filter="${i}" aria-pressed="${i===active}">${s}</button>`).join('')}</div>`;
const cover=(a)=>`<a href="#album/${a.slug}" class="cover">${photo(a.ids[0])}<div><h3>${a.title}</h3><span>${icon('photo',18)} ${a.ids.length} 张</span></div></a>`;
const mast=(zh,en,id,position)=>`<section class="mast">${photo(id,true,true,position)}<div class="wrap"><h1>${zh}</h1><p>${en}</p></div></section>`;
const grid=(items,art=false)=>`<div class="photos ${art?'art-grid':''}">${items.map(id=>`<button class="tile" data-image="${id}" aria-label="查看${captions[id]}"><span>${photo(id)}</span>${art?`<strong>${captions[id]}</strong>`:''}</button>`).join('')}</div>`;
let slide=0, heroTimer, playing=!reduced, heroInView=false, observer;
let page='home', currentIDs=[], currentTitle='', filter=0;
function hero(){
  return `<section class="hero" aria-roledescription="轮播图" aria-label="高良剪影">
    <div class="slides">${slideData.map(([id,a,b,line,,pos],i)=>`<div class="slide ${i===slide?'on':''}" aria-hidden="${i!==slide}">
      ${i===slide?photo(id,true,true,pos):''}
      <div class="wrap message"><h1><span>${a}</span><span>${b}</span><i aria-hidden="true">榕园</i></h1><p>${line}</p></div></div>`).join('')}</div>
    <div class="wrap hero-bar">
      <div class="playback"><span id="num">${pad(slide+1)}</span><div class="lines">${slideData.map((s,i)=>`<button data-slide="${i}" aria-label="第 ${i+1} 张，${s[4]}" aria-pressed="${slide===i}"></button>`).join('')}</div>
        <span class="total">${pad(slideData.length)}</span><button class="icon-btn" id="pause"></button>
      </div>
      <div class="slide-buttons"><button class="circle" data-step="-1" aria-label="上一张轮播图">${icon('left')}</button><button class="circle" data-step="1" aria-label="下一张轮播图">${icon('right')}</button></div>
    </div>
  </section>`;
}
function planSlide(){
  clearTimeout(heroTimer);
  if(page==='home' && heroInView && playing && !document.hidden && !viewer.open && !finder.open && !$('#nav').classList.contains('open')){
    heroTimer=setTimeout(()=>goSlide(slide+1),8000);
  }
}
function warmSlide(i){
  const el=$$('.slide')[i],s=slideData[i];
  if(el&&!$('img',el))el.insertAdjacentHTML('afterbegin',photo(s[0],true,true,s[5]));
}
function goSlide(index){
  const all=$$('.slide');
  if(!all.length)return;
  slide=(index+all.length)%all.length;
  warmSlide(slide);
  all.forEach((el,i)=>{
    el.classList.toggle('on',i===slide);
    el.setAttribute('aria-hidden',i!==slide);
    $$('[data-slide]')[i].setAttribute('aria-pressed',i===slide);
  });
  $('#num').textContent=pad(slide+1);
  planSlide();
}
function syncPlay(){
  $('#pause').innerHTML=icon(playing?'pause':'play',16);
  $('#pause').setAttribute('aria-label',playing?'暂停轮播':'继续轮播');
  planSlide();
}
function home(){
  main.innerHTML=hero()+`<section class="wrap block gallery">
    <div class="row">${title('校园影像','Campus Gallery')}${tabs(['精选',...groups.slice(1)],filter)}${more('gallery','全部相册')}</div>
    <div id="album-list"></div></section>
    <section class="intro">
      <div class="wrap split"><div class="intro-picture">${photo(2,true)}</div>
      <div class="intro-copy"><small>OUR SCHOOL</small><h2>走进高良民族中学</h2>
      <p>1977 年，师宗县第七中学在高良乡创办。1994 年，学校更名为师宗县高良民族中学。</p>
      <p>榕树在校园里扎下根，树冠一年年舒展。师生们也给学校起了一个亲切的名字，叫“榕园”。</p>
      ${more('about','了解学校')}</div></div>
    </section>
    <section class="wrap block home-art"><div class="row">${title('师生画展','Art Exhibition')}${more('art','走进画展')}</div>
      <div class="art-preview">${[121,127,153,159].map(id=>`<button data-image="${id}" aria-label="欣赏${captions[id]}">${photo(id)}</button>`).join('')}</div>
    </section>`;
  renderAlbums();
  syncPlay();
  $('#pause').onclick=()=>{playing=!playing;syncPlay()};
  observer = new IntersectionObserver(([entry])=>{heroInView=entry.isIntersecting;planSlide()});
  observer.observe($('.hero'));
  swipe($('.hero'),d=>goSlide(slide+d));
  const first=$('.slide.on img');
  first.decode().then(()=>{if(page==='home')warmSlide((slide+1)%slideData.length)}).catch(()=>{});
}
function renderAlbums(){
  const chosen=filter?albums.filter(a=>a.group===groups[filter]):page==='home'?albums.slice(0,6):albums;
  $('#album-list').innerHTML=`<div class="covers">${chosen.map(cover).join('')}</div>`;
  if(filter && chosen.length===1){
    const a=chosen[0];
    $('#album-list').innerHTML=`<div class="single"><div><h3>${a.title}</h3><p>${a.description}</p></div>${more('album/'+a.slug,'查看相册')}</div>`+grid(a.ids);
    currentIDs=a.ids;currentTitle=a.title;
  }
}
function gallery(){
  main.innerHTML=mast('校园影像','Campus Gallery',3,'50% 48%')+`<section class="wrap block archive"><div class="row">${tabs(groups,filter)}<span class="meta">${albums.length} 本相册　/　${albums.flatMap(a=>a.ids).length} 张照片</span></div><div id="album-list"></div></section>`;
  renderAlbums();
}
function album(a){
  currentIDs=a.ids;currentTitle=a.title;
  const next=albums[(albums.indexOf(a)+1)%albums.length];
  main.innerHTML=`<section class="wrap block album-detail">
    <a class="textlink" href="#gallery">${icon('back',18)} 全部相册</a>
    <div class="detail-head"><div><h1>${a.title}</h1><p>${a.description}</p></div>
    <button class="primary" id="watch">${icon('play',15)} 播放相册</button></div>
    ${grid(a.ids)}
    <div class="endline"><span class="meta">共 ${a.ids.length} 张照片</span>${more(a.slug==='exhibition'?'art':'album/'+next.slug,a.slug==='exhibition'?'欣赏书画作品':'下一册 · '+next.title)}</div>
    </section>`;
  $('#watch').onclick=()=>openViewer(currentIDs,0,currentTitle,true);
}
function artPage(){
  main.innerHTML=mast('师生画展','Art Exhibition',170,'50% 55%')+`<section class="wrap block exhibition">
    <div class="show-intro"><div><small>2023 年 12 月</small><h2>沿着小路看画展</h2>
    <p>冬日的校园里，木展板沿着小路排开。有人蹲下细看，有人拉着同伴找自己的画。这里收录了当天的 ${works.length} 幅师生作品和 ${scenes.length} 张现场照片。</p></div>${articleLink}</div>
    ${tabs(artGroups,filter)}<div id="exhibits"></div>
    <div class="endline">${more('album/exhibition','浏览画展现场') }${articleLink}</div>
  </section>`;
  renderArt();
}
function renderArt(){
  const items=filter===4?scenes:filter?works.filter(w=>w.group===artGroups[filter]):works;
  currentIDs=items.map(item=>item.id);currentTitle='师生画展 · '+artGroups[filter];
  $('#exhibits').innerHTML=grid(currentIDs,filter!==4);
}
function about(){
  currentTitle='学校概况';currentIDs=[6,2,73,61];
  main.innerHTML=mast('学校概况','About Our School',6,'55% 40%')+`<section class="wrap block stories">
    <article><button data-image="2">${photo(2,true)}</button><div>
    <small>始建于 1977 年</small><h2>山里的榕园</h2>
    <p>师宗县高良民族中学坐落在云南省曲靖市师宗县东南部的高良壮族苗族瑶族乡。1977 年建校时，学校名为“师宗县第七中学”。1994 年办学体制改革后，学校改为现名。</p>
    <p>校园占地 43 亩。沿着操场往教学楼走，随处能看见枝叶舒展的榕树，“榕园”也就成了师生对学校的爱称。</p></div></article>
    <article><button data-image="73">${photo(73,true)}</button><div><small>榕树精神</small><h2>落地生根，合力支撑</h2>
    <p>榕树的枝条向外伸展，气根垂下，落到地里又长成支柱。高良的老师们用它勉励自己，在高良扎根，在困难面前彼此支撑。</p><p>课间，大家在树下谈心、做题。等到全班合影时，树荫又成了最熟悉的背景。</p>${more('album/together','翻看师生合影')}</div></article>
    <article><button data-image="61">${photo(61,true)}</button><div><small>关怀式教育</small><h2>用爱教育，用心感化</h2>
    <p>一道没听懂的题，课后坐下来再讲一遍。一场师生篮球赛，换个地方认识彼此。老师们在课堂内外陪伴学生，也通过家访和家长会，了解孩子在家里的生活。</p>
    <p>学校把民族文化带进校园，师生一同学刺绣、吹芦笙、打陀螺，在相处中认识彼此的家乡。</p>${more('culture','走进民族文化课堂')}</div></article></section>`;
}
function culture(){
  currentTitle='民族文化';currentIDs=albums.find(a=>a.slug==='traditions').ids;
  main.innerHTML=mast('民族文化','Ethnic Traditions',12,'50% 72%')+`<section class="wrap block stories">
    <article><button data-image="9">${photo(9,true)}</button><div><small>01　传统手艺</small><h2>一针一线绣出花</h2><p>绣布摊开在桌上，红花和绿叶挨在一起。同学们围到桌边，凑近看针脚怎样转弯，彩线怎样排成花瓣。平日穿在身上的图案，成了这一堂课的主角。</p>${more('album/traditions','翻看民族文化相册')}</div></article>
    <article><button data-image="11">${photo(11,true)}</button><div><small>02　民族音乐</small><h2>教室里响起芦笙</h2><p>长短不一的竹管横在身前。同学们捧起芦笙，跟着示范调整姿势，试着让呼吸和手指配合起来。课后，大家带着乐器在黑板前合影。</p><button class="textlink" data-image="10">查看课堂合影 ${icon('arrow',20)}</button></div></article>
    <article><button data-image="14">${photo(14,true)}</button><div><small>03　传统体育</small><h2>操场上，陀螺转起来</h2><p>缠好绳，俯身，甩出去。陀螺在地上立起来，同学们围成半圈，等着看谁的陀螺转得最久。</p>${more('album/sports','看看运动会')}</div></article></section>`;
}

// A single viewer is shared by albums, artwork, story illustrations and search.
let viewing=[], at=0, autoId=0;
function openViewer(ids,index,heading,auto=false){
  viewing=ids; at=index; $('#v-title').textContent=heading;
  $('.film').innerHTML=ids.map((id,i)=>`<button data-thumb="${i}" aria-label="${captions[id]}">${photo(id)}</button>`).join('');
  viewer.showModal();displayPhoto(at);autoPlay(auto);planSlide();
}
function displayPhoto(i){
  at=(i+viewing.length)%viewing.length;
  const id=viewing[at], large=$('#large-photo');
  zoomPhoto(false); large.alt=captions[id];
  large.src=src(id,true);
  $('.photo-info').innerHTML=`${captions[id]} <span>${pad(at+1)} / ${pad(viewing.length)}</span>`;
  $$('.film button').forEach((el,n)=>el.setAttribute('aria-current',n===at));
  const item=$('.film button[aria-current=true]');
  $('.film').scrollLeft=item.offsetLeft-($('.film').clientWidth-item.offsetWidth)/2;
  const preload = new Image();preload.src=src(viewing[(at+1)%viewing.length],true);
}
function autoPlay(on){
  clearInterval(autoId);
  autoId=on?setInterval(()=>{if(!document.hidden)displayPhoto(at+1)},4500):0;
  $('#show').innerHTML=icon(on?'pause':'play');
  $('#show').setAttribute('aria-label',on?'暂停播放':'自动播放');
}
function advance(i){autoPlay(false);displayPhoto(i)}
function zoomPhoto(on){
  const container=$('.view-scroll');
  container.classList.toggle('zoomed',on);
  $('#zoom').innerHTML=icon(on?'reset':'zoom');
  $('#zoom').setAttribute('aria-label',on?'还原大小':'放大图片');
  if(on){
    autoPlay(false);
    container.scrollLeft=(container.scrollWidth-container.clientWidth)/2;
    container.scrollTop=(container.scrollHeight-container.clientHeight)/2;
  }else{container.scrollTop=container.scrollLeft=0}
}
function swipe(el,action){
  let x,y;
  el.addEventListener('touchstart',e=>{
    x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY;
  },{passive:true});
  el.addEventListener('touchend',e=>{
    if(x==null||e.touches.length||el.classList.contains('zoomed'))return;
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)action(dx>0?-1:1);
    x=null;
  },{passive:true});
}
swipe($('.view-scroll'),d=>advance(at+d));
$('#zoom').onclick=$('#large-photo').onclick=()=>zoomPhoto(!$('.zoomed'));
$('#show').onclick=()=>{zoomPhoto(false);autoPlay(!autoId)};
$('#prev').onclick=()=>advance(at-1);$('#next').onclick=()=>advance(at+1);
$('.film').onclick=e=>{const btn=e.target.closest('[data-thumb]');if(btn)advance(+btn.dataset.thumb)};
viewer.onclose=()=>{autoPlay(false);$('.film').replaceChildren();planSlide()};
finder.onclose=planSlide;
$$('[data-close]').forEach(el=>{el.innerHTML=icon('close');el.onclick=()=>el.closest('dialog').close()});
finder.onclick=e=>{if(e.target===finder)finder.close()};
$('#prev').innerHTML=icon('left',26);$('#next').innerHTML=icon('right',26);
$('#search').innerHTML=$('.query span').innerHTML=icon('search',23);
const pool=[...albums.flatMap(a=>a.ids.map(id=>({id,name:a.title,tags:a.group+' '+a.description}))),...works.map(w=>({id:w.id,name:'师生画展',tags:w.group+' 书画'}))];
let hits=[];
function search(){
  const q=$('#query').value.trim().toLowerCase(),results=$('.results');
  if(!q){
    results.innerHTML=`<p>按主题查找</p><div class="terms">${['校园风光','榕树','刺绣','芦笙','篮球','画展','书法'].map(t=>`<button data-term="${t}">${t}</button>`).join('')}</div>`;
    return;
  }
  const match=s=>q.split(/\s+/).every(term=>s.toLowerCase().includes(term));
  const related=albums.filter(a=>match(a.title+a.group+a.description));
  hits=pool.filter(p=>match(captions[p.id]+p.name+p.tags.split(' ')[0]+(works.some(w=>w.id===p.id)?'书画':'')));
  results.innerHTML=`${related.length?'<p>相册</p>'+related.map(a=>`<a href="#album/${a.slug}">${a.title}${icon('arrow',16)}</a>`).join(''):''}
  ${hits.length?`<p>照片与作品 · ${hits.length}</p><div class="hits">${hits.map((p,i)=>`<button data-hit="${i}">${photo(p.id)}<span>${captions[p.id]}</span></button>`).join('')}</div>`:''}
  ${!hits.length&&!related.length?'<p>没有找到相关内容，试试“运动会”或“画展”。</p>':''}`;
  results.scrollTop=0;
}
$('#query').oninput=search;
$('.results').onclick=e=>{
  const btn=e.target.closest('button,a');
  if(!btn)return;
  if(btn.dataset.term){$('#query').value=btn.dataset.term;search()}
  else if(btn.dataset.hit!=null)openViewer(hits.map(p=>p.id),+btn.dataset.hit,'搜索结果');
  else finder.close();
};
$('#search').onclick=()=>{
  menu(false);$('#query').value='';search();finder.showModal();$('#query').focus();planSlide();
};
function menu(open){
  $('#menu').innerHTML=icon(open?'close':'menu');
  $('#menu').setAttribute('aria-expanded',open);
  $('#nav').classList.toggle('open',open);planSlide();
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
$('#back-top').innerHTML=icon('up');
$('#back-top').onclick=()=>scrollTo({top:0,behavior:reduced?'instant':'smooth'});
document.addEventListener('click',e=>{
  if($('#nav.open')&&!e.composedPath().includes(document.getElementById('menu')))menu(false);
  const a=e.target.closest('a');
  if(a&&a.hash===location.hash&&a.hash!=='#main')window.scrollTo(0,0);
  if(a?.classList.contains('skip')){e.preventDefault();main.focus()}
});
main.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.step) goSlide(slide+Number(d.step));
  if(d.slide!=null)goSlide(+d.slide);
  if(d.filter!=null){
    filter=+d.filter;
    $$('.tabs button').forEach((el,i)=>el.setAttribute('aria-pressed',i===filter));
    page==='art'?renderArt():renderAlbums();
    history.replaceState({...history.state,filter},'');
  }
  if(d.image){
    const id=+d.image;
    const isPreview=!!b.closest('.art-preview');
    const ids=isPreview?works.map(w=>w.id):currentIDs;
    openViewer(ids,ids.indexOf(id),isPreview?'师生画展':currentTitle);
  }
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#nav.open'))menu(false);
  if(finder.open&&!viewer.open)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const d=e.key==='ArrowLeft'?-1:1;
    if(viewer.open&&!$('.zoomed')){e.preventDefault();advance(at+d)}
    else if(!viewer.open&&page==='home'&&heroInView)goSlide(slide+d);
  }
});
document.addEventListener('visibilitychange',planSlide);
history.scrollRestoration='manual';
let scrollTimer;
window.addEventListener('scroll',()=>{
  const url=location.href;
  clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{
    if(location.href===url)history.replaceState({...history.state,y:scrollY},'');
  },90);
},{passive:true});
function route(){
  const [slug,key]=location.hash.slice(1).split('/');
  const a=albums.find(a=>a.slug===key);
  if(viewer.open)viewer.close();
  if(finder.open)finder.close();
  observer?.disconnect();heroInView=false;menu(false);
  const pages={home,about,gallery,culture,art:artPage};
  page=Object.hasOwn(pages,slug)?slug:slug==='album'&&a?'album':'home';
  filter=history.state?.filter||0;
  const active=page==='album'?'gallery':page;
  $$('#nav a').forEach(el=>el.hash==='#'+active?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));
  document.title=(page==='home'?'':(page==='album'?a.title:$('#nav [aria-current]').textContent)+' · ')+'师宗县高良民族中学';
  page==='album'?album(a):pages[page]();
  window.scrollTo(0,history.state?.y||0);
}
window.addEventListener('hashchange',route);
route();





