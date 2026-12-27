// Content management. Owner only. CMS={rev,places,recipes,play,clubs,events,ads:{},set}. In each group: id -> full item, or 0 when hidden.
for(const[A,k]of[[PLACES,'places'],[RECIPES,'recipes'],[PLAY,'play'],[GIFTS,'gifts'],[CLUBS,'clubs']])A.push(...MORE[k]);
const MPH=new Set(); // photos added after a release: the phone app takes them from the web version until it has them itself
const BASE={places:[...PLACES],recipes:[...RECIPES],play:[...PLAY],gifts:[...GIFTS],clubs:[...CLUBS],events:[...EVENTS]},BEN={...EN},ARR={places:PLACES,recipes:RECIPES,play:PLAY,gifts:GIFTS,clubs:CLUBS,events:EVENTS};
const cmsRead=()=>{let c={};try{c=JSON.parse(document.getElementById('cms').textContent)||{}}catch{}return cmsFix(c)};
const cmsFix=c=>{const o={rev:+c.rev||0};for(const k of['places','recipes','play','gifts','clubs','events','ads','prices','set'])o[k]=c[k]&&typeof c[k]=='object'?c[k]:{};o.log=Array.isArray(c.log)?c.log:[];return o};
const clean=v=>typeof v=='string'?v.replace(/[<>]/g,m=>m=='<'?'‹':'›').replace(/"/g,'”'):Array.isArray(v)?v.map(clean):v&&typeof v=='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,clean(x)])):v;
let CMS=cmsRead();const LIVE=CMS.rev;
function cmsApply(){for(const k in ARR){const o=CMS[k],B=BASE[k],ids=new Set(B.map(x=>x.id)),out=B.filter(x=>o[x.id]!==0).map(x=>o[x.id]||x).concat(Object.entries(o).filter(([i,x])=>x&&!ids.has(i)).map(x=>x[1]));ARR[k].splice(0,1e9,...out)}
for(const k in ARR)for(const x of ARR[k])if(/^[\w-]+$/.test(x.pk||'')&&(PHOTOS[x.pk]||Array.isArray(x.cr))){PICS[x.id]=x.pk;if(x.cr){MPH.add(x.pk);PHOTOS[x.pk]=PHOTOS[x.pk]||x.cr.map(v=>/^\s*javascript:/i.test(v)?'':String(v))}}
for(const p of PLACES){const e=p.en||[],b=BEN[p.id]||[];EN[p.id]=[e[0]||b[0]||p.n,e[1]||b[1]||p.d,e[2]||b[2]||p.about,e[3]||b[3]||p.best,e[4]||b[4]||p.bring,e[5]?.length?e[5]:b[5]||p.s]}
for(const k of['recipes','play','gifts','clubs','events'])for(const x of ARR[k])if(!x.e)x.e=x.a;
ADS.splice(0,1e9,...Object.values(CMS.ads).filter(Boolean));cset()}
cmsApply();
// The page itself, rebuilt with the current content. Keep in step with build.js, which writes index.html from the same function.
const SHELL=c=>`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>شو نعمل اليوم؟</title>
<meta name="claude:search" content="A colourful activity and trip finder in Arabic and English. A person sets their area, then browses compact photo cards of home ideas, parks, popular local restaurants, places in Jordan and trips abroad, sorted by distance or company. Each opens details with distance, transport and hotels. Has children's clubs including Quran centres, a monthly events calendar, a Ramadan section with a dated Quran completion plan and daily tracker, a weather page that suggests places, recipes by meal and season scaled to the number of people, home-made toys and games, gift ideas by person and occasion with a QR code maker, ready-made programmes, favourites and a surprise button; also called a things-to-do app.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@600;800&family=Almarai:wght@400;700&display=swap">
<link rel="artifact-thumbnail" href="thumb.png"><link rel="stylesheet" href="app.css">
</head>
<body>
<header><div class="in"><div class="lg"><button id="ab" data-view="adm" hidden></button> <button id="lang"></button></div><p id="gr"></p><h1 id="h1">شو نعمل اليوم؟</h1><p id="sub">أفكار وطلعات وسفرات تناسبك وتناسب أهلك</p><div class="gos"><button id="pick" data-pick>اختارلي</button><button id="go">فاجئني بفكرة</button></div></div>
<img id="hero" alt=""></header>
<main>
<div id="bk" hidden></div>
<div id="home" class="in"><div id="rb"></div><div id="loc"></div><h2 id="t1"></h2><div class="who" id="who"></div><div id="where"></div><div class="kinds" id="kinds"></div>
<div class="two"><input id="q" type="search"><button id="ft" aria-expanded="false" aria-controls="fil"></button></div>
<div id="fil" hidden><div id="groups"></div></div></div>
<div id="out"></div></main>
<footer><div class="in"><h2 id="fh"></h2><div id="fp"></div><details><summary id="cs"></summary><p id="cp"></p><ul id="crl"></ul></details></div></footer>
<nav><div id="nav"></div></nav>
<dialog id="dlg" aria-labelledby="dt"></dialog>
<script type="application/json" id="cms">${JSON.stringify(c).replace(/</g,'\\u003c')}<\/script>
<script src="places.js"><\/script><script src="en.js"><\/script><script src="photos.js"><\/script><script src="pics.js"><\/script><script src="extra.js"><\/script><script src="ramadan.js"><\/script><script src="prayer.js"><\/script><script src="weather.js"><\/script><script src="food.js"><\/script><script src="play.js"><\/script><script src="steps.js"><\/script><script src="gifts.js"><\/script><script src="more.js"><\/script><script src="countries.js"><\/script><script src="qr.js"><\/script><script src="quiz.js"><\/script><script src="legal.js"><\/script><script src="admin.js"><\/script><script src="app.js"><\/script>
</body></html>`;
