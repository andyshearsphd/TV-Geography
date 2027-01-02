// Where television is set. (c) 2026 Andy Shears. Source: TV Geography Database. Data: places.json, shows.json. Base map: base.json, countries and states cut from one set of lines
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),fmt=d3.format(',');
const POP={"AL":5024279,"AK":733391,"AZ":7151502,"AR":3011524,"CA":39538223,"CO":5773714,"CT":3605944,"DE":989948,"DC":689545,"FL":21538187,"GA":10711908,"HI":1455271,"ID":1839106,"IL":12812508,"IN":6785528,"IA":3190369,"KS":2937880,"KY":4505836,"LA":4657757,"ME":1362359,"MD":6177224,"MA":7029917,"MI":10077331,"MN":5706494,"MS":2961279,"MO":6154913,"MT":1084225,"NE":1961504,"NV":3104614,"NH":1377529,"NJ":9288994,"NM":2117522,"NY":20201249,"NC":10439388,"ND":779094,"OH":11799448,"OK":3959353,"OR":4237256,"PA":13002700,"RI":1097379,"SC":5118425,"SD":886667,"TN":6910840,"TX":29145505,"UT":3271616,"VT":643077,"VA":8631393,"WA":7705281,"WV":1793716,"WI":5893718,"WY":576851};
const US='United States of America',LAST=2026,FIRST=1941,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const zmEl=document.querySelector('.zm'),cv=$('map'),ctx=cv.getContext('2d');
let P,S,W,U,CS={},view='us',w=0,h=0,dpr=1,T=d3.zoomIdentity,y0=FIRST,y1=LAST,genre='',net='',nar='',mode='places',pick=null,sel=null,playing=0,limit=innerWidth<1240?12:60;
let marks=[],rings=[],stat={},col={},R=1,maxN=30,open=null,flying=false,hoods=[],shown=[],geo={},byPlace,byState,byCtry,nyc,lax,near=new Set(['Canada','Mexico','Bahamas','Cuba']);
// Canadian provinces and territories: name, and where the ring goes, [map of the states, world]. The far north is only on the world map
const CA=JSON.parse('{"ON":["Ontario",[-86.5,49.8],[-86.09,50.46]],"BC":["British Columbia",[-122.3,51.2],[-124.59,54.98]],"QC":["Quebec",[-74,48.6],[-71.97,53.75]],"NS":["Nova Scotia",[-63.6,45.1],[-63.95,44.91]],"AB":["Alberta",[-114.6,51.6],[-114.51,55.17]],"YT":["Yukon",0,[-135.51,63.63]],"MB":["Manitoba",[-98.6,51.2],[-97.44,54.92]],"SK":["Saskatchewan",[-106,51.3],[-105.9,54.42]],"NB":["New Brunswick",[-66.4,46.6],[-66.38,46.63]],"NL":["Newfoundland and Labrador",[-56,48.9],[-62.03,54.25]],"PE":["Prince Edward Island",[-63.2,46.4],[-63.25,46.4]],"NT":["Northwest Territories",0,[-119.63,64.37]],"NU":["Nunavut",0,[-98.58,65.91]]}'),inCA=k=>k in CA,ctOf=k=>inCA(k)?'Canada':US;
const SN={},on=()=>new Uint8Array(S.length);let act;

// Borders that follow a parallel, such as 49 north, have few points. D3 joins points by great circles, which bow away
// from the parallel, so add points along each long edge first.
const dense=c=>typeof c[0][0]!=='number'?c.map(dense):c.flatMap((p,i)=>{const q=c[i+1];if(!q)return[p];const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.5);
  return n<2||n>200?[p]:d3.range(n).map(k=>[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])});

// one name for each spelling of the same network
const NET={Dumont:'DuMont',PAX:'Pax',SyFy:'Syfy',Allblk:'ALLBLK','USA Network':'USA',Syndication:'Syndicated'};

// ---------- load
// one-sentence synopses come in after the map, so they never hold it up
// the version in this script's address goes on the data too, so a browser never mixes an old file with a new one
const VER=(document.currentScript?.src.match(/\?.*$/)||[''])[0];
// what each network was, the networks that changed names, and which shows go together
let NI={},FAM={},NS=[],fam=0,REL=new Map,trail=[];
let syn={};fetch('synopses.json'+VER).then(r=>r.ok?r.json():{}).then(d=>{syn=d;if(pick)card()}).catch(()=>{});
Promise.all(['places.json','shows.json','base.json','networks.json','relations.json','prov.json','cities.json'].map(f=>fetch(f+VER).then(r=>{if(!r.ok)throw Error(f);return r.json()}))).then(([p,s,base,nw,rel,prov,cities])=>{CS=cities;
  NI=nw.n;nw.f.forEach(L=>L.forEach(n=>FAM[n]=L));
  P=p.map((a,i)=>({i,name:a[0],st:a[1],ct:a[2],ll:[a[4],a[3]],key:'c'+i,hb:a[5],hp:a[6]}));
  S=s.map((a,i)=>({i,id:a[0],t:a[1],s:a[2],e:a[2]&&Math.max(a[3]||a[2],...a[7].map(l=>l[7]||0)),noend:!a[3],now:a[4],nets:[...new Set(a[5].split(',').map(n=>n.trim()).filter(Boolean).map(n=>NET[n]||n))],g:a[6],loc:a[7],wiki:a[8]===1?a[1]:a[8],im:a[9],nr:a[10],nv:a[11],tm:a[7].some(l=>l[8]),mn:a[7][0][0]<3||!!a[7][0][5]}));
  W=topojson.feature(base,base.objects.c).features;U=topojson.feature(base,base.objects.s).features;U.mesh=topojson.mesh(base,base.objects.s,(a,b)=>a!==b);
  [...W,...U].forEach(f=>f.geometry.coordinates=dense(f.geometry.coordinates));U.mesh.coordinates=dense(U.mesh.coordinates);
  U.forEach(f=>SN[f.properties.c]=f.properties.n);for(const k in CA)SN[k]=CA[k][0];U.prov={type:'MultiLineString',coordinates:dense(prov.coordinates)};
  S.forEach(x=>x.net=x.nets.join(', '));
  {const at=new Map(S.map(x=>[x.id,x.i])),put=(i,r)=>REL.has(i)?REL.get(i).push(r):REL.set(i,[r]);rel.forEach(([a,b,t])=>{const p=at.get(a),c=at.get(b);if(p===undefined||c===undefined)return;put(p,[t,c,0]);put(c,[t,p,1])})}
  byPlace=P.map(()=>new Set);byState={};byCtry={};
  const add=(o,k,i)=>(o[k]??=new Set).add(i);
  S.forEach(x=>x.loc.forEach(l=>{if(l[0]===0)byPlace[l[1]].add(x.i);else if(l[0]===1){add(byState,l[1],x.i);if(!inCA(l[1]))add(byCtry,US,x.i)}else if(l[0]===2)add(byCtry,l[1],x.i)}));
  nyc=P.findIndex(p=>p.name==='New York'&&p.st==='NY');lax=P.findIndex(p=>p.name==='Los Angeles'&&p.st==='CA');
  const opt=([k,n])=>`<option value="${esc(k)}">${esc(k)} (${fmt(n)})</option>`,tally=f=>d3.sort(d3.rollups(S.flatMap(f),v=>v.length,d=>d),d=>-d[1]);
  $('genre').insertAdjacentHTML('beforeend',tally(x=>x.g).map(opt).join(''));
  const nt=tally(x=>x.nets);$('net').insertAdjacentHTML('beforeend',`<optgroup label="Most shows">${nt.slice(0,20).map(opt).join('')}</optgroup><optgroup label="All, A to Z">${nt.sort((a,b)=>a[0].localeCompare(b[0],'en',{sensitivity:'base'})).map(opt).join('')}</optgroup>`);
  new ResizeObserver(size).observe($('box'));new ResizeObserver(hist).observe($('hist'));
  route();
}).catch(e=>{$('find').textContent='The map data did not load ('+e.message+'). Reload the page to try again.'});

// ---------- projections
function size(){
  const b=$('box').getBoundingClientRect();if(!b.width)return;w=b.width;h=b.height;dpr=Math.min(3,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;build();
}
function build(){
  geo={};const c=d3.geoPath().context.bind(d3.geoPath());
  const mk=(proj,f)=>{const p=new Path2D;d3.geoPath(proj,p)(f);return p};
  const midOf=(proj,f)=>{let g=f.geometry;if(g.type==='MultiPolygon')g={type:'Polygon',coordinates:d3.greatest(g.coordinates,q=>d3.geoArea({type:'Polygon',coordinates:q}))};return d3.geoPath(proj).centroid(g)};
  if(view==='world'){
    const pr=d3.geoEqualEarth().fitExtent([[4,8],[w-4,h-44]],{type:'FeatureCollection',features:W});
    geo.pt=(ll)=>pr(ll);geo.land=W.map(f=>({f,k:f.properties.n,p:mk(pr,f)}));geo.mid={};W.forEach(f=>geo.mid[f.properties.n]=midOf(pr,f));geo.ext=[[0,0],[w,h]];
    geo.states=mk(pr,U.mesh);geo.prov=mk(pr,U.prov);for(const q in CA)geo.mid[q]=pr(CA[q][2]);geo.mid.Canada=pr([-86,59.5]);
  }else{
    const k=Math.min((w-16)/.93,(h-26)/.6),x=w/2-w*.004,y=h/2-14;
    const con=(r,c,par,s,tx,ty)=>d3.geoConicEqualArea().parallels(par).rotate(r).center(c).scale(s).translate([tx,ty]);
    const L=con([96,0],[-.6,38.7],[29.5,45.5],k,x,y),A=con([154,0],[-2,58.5],[55,65],k*.35,x-.307*k,y+.201*k),H=con([157,0],[-3,19.9],[8,18],k,x-.205*k,y+.212*k),R_=con([66,0],[0,18.2],[8,18],k,x+.352*k,y+.222*k);
    const pr={AK:A,HI:H,PR:R_};geo.boxes=[[-.425,.118,-.216,.243],[-.212,.162,-.112,.243],[.318,.2,.386,.243]].map(b=>[x+b[0]*k,y+b[1]*k,(b[2]-b[0])*k,(b[3]-b[1])*k]);
    L.clipExtent([[-w*.5,-h*.5],[w*1.5,h*1.5]]);
    geo.near=W.filter(f=>near.has(f.properties.n)||['Guatemala','Belize','Honduras','El Salvador','Nicaragua','Haiti','Dominican Rep.','Jamaica','Greenland','Costa Rica','Panama','Turks and Caicos Is.'].includes(f.properties.n)).map(f=>mk(L,f));
    geo.land=U.map(f=>({f,k:f.properties.c,p:mk(pr[f.properties.c]||L,f)}));geo.mid={};U.forEach(f=>geo.mid[f.properties.c]=midOf(pr[f.properties.c]||L,f));
    // nudge the state centres that fall in a corner or on a big city
    const nud={MI:[.012,.028],LA:[-.012,-.006],FL:[.018,.004],HI:[-.034,.012],CA:[-.006,-.004],MD:[0,-.004]};for(const s in nud)if(geo.mid[s])geo.mid[s]=[geo.mid[s][0]+nud[s][0]*k,geo.mid[s][1]+nud[s][1]*k];
    geo.prov=mk(L,U.prov);for(const q in CA)if(CA[q][1])geo.mid[q]=L(CA[q][1]);geo.mid.Canada=L([-80.6,53]);geo.mid.Mexico=L([-100.8,24.6]);
    geo.pt=(ll,p)=>p.ct===US||p.st==='PR'?(pr[p.st]||L)(ll):near.has(p.ct)?L(ll):null;geo.k=k;
    geo.ext=[[0,0],[w,h]];
    if(view==='pp')geo.dc=[x+.40*k,y+.03*k];
  }
  P.forEach(p=>{const q=geo.pt(p.ll,p);const inBox=q&&geo.boxes&&!['AK','HI','PR'].includes(p.st)&&geo.boxes.some(b=>q[0]>b[0]-3&&q[0]<b[0]+b[2]+3&&q[1]>b[1]-3&&q[1]<b[1]+b[3]+3);p.xy=q&&!inBox&&(view==='world'||(q[0]>2&&q[0]<w-2&&q[1]>2&&q[1]<h-2))?q:null});
  zoom.translateExtent(geo.ext).extent([[0,0],[w,h]]).scaleExtent([1,view==='world'?60:36]);
  const was=open;open=null;T=d3.zoomIdentity;d3.select(cv).property('__zoom',T);cv.style.touchAction='pan-y';colours();recount(true);if(pick)frame();else if(was)enter(0);
}
const zoom=d3.zoom().filter(e=>{const k=d3.zoomTransform(cv).k;if(e.type==='wheel')return !(k<=1&&e.deltaY>0&&!e.ctrlKey);if(e.type==='touchstart')return k>1||e.touches.length>1;return !e.button})
  .on('zoom',e=>{T=e.transform;if(open&&!flying&&T.k<Math.min(open.k*.25,30)){open=null;zoom.scaleExtent([1,view==='world'?60:36])}cv.style.touchAction=T.k>1.001?'none':'pan-y';$('zres').hidden=T.k<=1.001;$('tip').hidden=true;draw()}).on('end',legend);
d3.select(cv).call(zoom).on('dblclick.zoom',null);
$('zin').onclick=()=>d3.select(cv).transition().duration(CALM?0:250).call(zoom.scaleBy,1.8);
$('zout').onclick=()=>d3.select(cv).transition().duration(CALM?0:250).call(zoom.scaleBy,1/1.8);
$('zres').onclick=()=>reset();
// the whole map again
function reset(){open=null;flying=false;zoom.scaleExtent([1,view==='world'?60:36]);d3.select(cv).transition().duration(CALM?0:450).call(zoom.transform,d3.zoomIdentity)}

// ---------- counting
const inYears=(x,a,b)=>x.s?x.s<=b&&x.e>=a:a<=FIRST&&b>=LAST,inFilter=x=>(!genre||x.g.includes(genre))&&(!net||x.nets.some(n=>NS.includes(n)))&&(!nar||(nar==='narrative')===!!x.nr);
// a place kept by season (l[6] to l[7] are its years) counts only while that season was on; k is a mark's key: c and a place, r and a state or country
const here=(l,a=y0,b=y1)=>l[6]===undefined||l[6]<=b&&l[7]>=a;
const isAt=(l,k)=>k[0]==='c'?l[0]===0&&l[1]===+k.slice(1):l[0]===1&&(l[1]===k.slice(1)||k.slice(1)===US&&!inCA(l[1]))||l[0]===2&&l[1]===k.slice(1);
// a big city breaks out into neighborhoods: p.hb sorts each name into one, and 'Queens|Rego Park' is Rego Park inside Queens
const hoodOf=l=>l[0]===0&&l[2]&&P[l[1]].hb?.[l[2]]||'',inHood=(l,q)=>{const n=hoodOf(l);return!q||n===q||n.startsWith(q+'|')},isOpen=l=>isAt(l,sel.key)&&inHood(l,sel.nb);
const stay=(i,k,a=y0,b=y1)=>!S[i].tm||S[i].loc.some(l=>isAt(l,k)&&here(l,a,b));
// how many shows each neighborhood of place i has, those inside it included
const tallyHoods=(i,all)=>{const C=new Map;for(const s of byPlace[i])if(all||act[s])for(const q of new Set(S[s].loc.filter(l=>l[1]===i&&(all||here(l))&&hoodOf(l)).flatMap(l=>{const[a,b]=hoodOf(l).split('|');return b?[a,a+'|'+b]:[a]})))C.set(q,(C.get(q)||0)+1);return C};
// the neighborhoods on the map: a city's own, or, once one with two or more mapped places inside it is chosen, those
const inside=(p,q)=>Object.keys(p.hp).filter(g=>g.startsWith(q+'|')),level=(p,nb)=>{const u=(nb||'').split('|')[0];return u&&inside(p,u).length>1?u:''},
  kids=(p,lv,nb)=>Object.keys(p.hp).filter(g=>lv?g.startsWith(lv+'|'):!g.includes('|')||g===nb);
// zoom to the chosen city and put its neighborhoods on the map
function enter(ms=900){const i=sel&&sel.key[0]==='c'?+sel.key.slice(1):-1,p=P[i];if(view==='pp'||!p?.hp||!p.xy)return false;
  const lv=level(p,sel.nb),A=Object.keys(p.hp).filter(g=>lv?g.startsWith(lv+'|'):!g.includes('|')).map(g=>geo.pt([p.hp[g][1],p.hp[g][0]],p)),x=d3.extent(A,a=>a[0]),y=d3.extent(A,a=>a[1]),
    km=Math.abs(geo.pt([p.ll[0],p.ll[1]+.09],p)[1]-geo.pt(p.ll,p)[1])/10,k=.66*Math.min(w/Math.max(x[1]-x[0],6*km),h/Math.max(y[1]-y[0],6*km)),
    st=tallyHoods(i,1),top=d3.max(kids(p,lv),g=>st.get(g)||0)||1,same=open&&open.i===i&&open.lv===lv;
  if(same)return true;
  open={i,lv,k,r:Math.min(Math.max(30,Math.min(46,Math.min(w,h)*.085))/Math.sqrt(top),6)};zoom.scaleExtent([1,k*6]);const f=flying={},done=()=>{if(flying===f)flying=false};
  const t=d3.zoomIdentity.translate(w/2,h/2).scale(k).translate(-(x[0]+x[1])/2,-(y[0]+y[1])/2);
  if(CALM||!ms){d3.select(cv).interrupt().call(zoom.transform,t);done();legend()}else d3.select(cv).transition().duration(ms).call(zoom.transform,t).on('end interrupt cancel',done);
  return true}
// choose a neighborhood, or let go of it
function pickHood(q){if(open&&sel?.key!=='c'+open.i)sel={key:'c'+open.i,k:String(open.i)};sel.nb=sel.nb===q?q.includes('|')?q.split('|')[0]:'':q;limit=few1();panel();enter();draw()}
const count=(set,k)=>{let n=0;for(const i of set)if(act[i]&&stay(i,k))n++;return n};
function recount(jump){
  act=on();let tot=0;S.forEach(x=>{if(inFilter(x)&&inYears(x,y0,y1)){act[x.i]=1;tot++}});
  const aside=$('aside').checked,len=y1-y0,hold=i=>aside&&(i===nyc||i===lax);
  marks=P.filter(p=>p.xy).map(p=>({p,key:p.key,n:count(byPlace[p.i],p.key),x:p.xy[0],y:p.xy[1],held:hold(p.i),name:p.name}));
  // one scale for every window of this length, so that moving through time compares like with like
  maxN=25;const top=d3.sort(P.filter(p=>p.xy&&!hold(p.i)),(a,b)=>byPlace[b.i].size-byPlace[a.i].size).slice(0,4);
  const wins=len>=LAST-FIRST?[[y0,y1]]:d3.range(FIRST,LAST-len+1).map(a=>[a,a+len]);
  top.forEach(p=>{const L=[...byPlace[p.i]].map(i=>S[i]).filter(inFilter);wins.forEach(([a,b])=>{let n=0;for(const x of L)if(inYears(x,a,b)&&stay(x.i,p.key,a,b))n++;if(n>maxN)maxN=n})});
  R=Math.min(w,h*1.35)*(view==='world'?.05:aside?.056:.078)/Math.sqrt(maxN);
  rings=[];
  if($('rings').checked){const src=view==='world'?{...byCtry,...Object.fromEntries(Object.entries(byState).filter(d=>inCA(d[0])))}:{...byState,...(byCtry.Canada?{Canada:byCtry.Canada}:{}),...(byCtry.Mexico?{Mexico:byCtry.Mexico}:{})};
    for(const k in src){const m=geo.mid[k];if(m){const n=count(src[k],'r'+k);if(n)rings.push({key:'r'+k,k,n,x:m[0],y:m[1],ring:1,name:SN[k]||(k===US?'United States':k)})}}}
  // share of shows against share of people
  stat={};const st={};let all=0;S.forEach(x=>{if(!act[x.i])return;const s=new Set;x.loc.forEach(l=>{if(!here(l))return;if(l[0]===0&&P[l[1]].ct===US)s.add(P[l[1]].st);if(l[0]===1)s.add(l[1])});s.forEach(k=>{if(POP[k]){st[k]=(st[k]||0)+1;all++}})});
  const people=d3.sum(Object.values(POP));for(const k in POP){const ex=all*POP[k]/people;stat[k]={n:st[k]||0,ex,q:ex?(st[k]||0)/ex:0}}
  $('cnt').textContent=fmt(tot)+(tot===1?' show':' shows');
  $('fd').textContent='Show '+$('cnt').textContent;finding();legend();if(pick)hist();else panel();if(!playing)offmap();$('asl').hidden=view==='pp';$('rings').parentNode.hidden=view==='pp';
  if(jump||CALM){[...marks,...rings].forEach(m=>rad[m.key]=m.n);draw()}else tween();
}
let rad={},rafId=0;
function tween(){cancelAnimationFrame(rafId);const step=()=>{let mv=0;for(const m of [...marks,...rings]){const a=rad[m.key]??0,d=m.n-a;if(Math.abs(d)>.4){rad[m.key]=a+d*.28;mv=1}else rad[m.key]=m.n}draw();if(mv)rafId=requestAnimationFrame(step)};step()}
const unit=()=>open?open.r*Math.pow(T.k/open.k,.42):R*Math.pow(T.k,.42),size1=n=>n<=0?0:Math.max(1.5,unit()*Math.sqrt(n));
const QB=[.25,.5,.8,1.25,2,4],QC=['b3','b2','b1','mid','o1','o2','o3'],few=s=>s.ex<5;

// ---------- drawing
function colours(){const e=document.createElement('i');document.body.append(e);for(const c of['sea','land','near','line','ink','soft','red','redline','teal','page','b3','b2','b1','mid','o1','o2','o3']){e.style.color=`var(--${c})`;col[c]=getComputedStyle(e).color}e.remove()}
new MutationObserver(()=>{colours();draw();legend()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{colours();draw();legend()});
let hatchP;
function hatch(){const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.strokeStyle=col.soft;x.lineWidth=1;x.beginPath();x.moveTo(-2,10);x.lineTo(10,-2);x.moveTo(-2,2);x.lineTo(2,-2);x.moveTo(6,10);x.lineTo(10,6);x.stroke();return ctx.createPattern(c,'repeat')}
function draw(){
  if(!w||!geo.land)return;const k=T.k;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=col.sea;ctx.fillRect(0,0,w,h);
  const base=()=>ctx.setTransform(dpr*k,0,0,dpr*k,dpr*T.x,dpr*T.y);base();ctx.lineJoin='round';
  if(geo.near){ctx.fillStyle=col.near;ctx.strokeStyle=col.line;ctx.lineWidth=.7/k;geo.near.forEach(p=>{ctx.fill(p);ctx.stroke(p)});ctx.stroke(geo.prov);
    ctx.fillStyle=col.sea;ctx.strokeStyle=col.ink;geo.boxes.forEach(b=>{ctx.fillRect(...b);ctx.strokeRect(...b)})}
  const hp=view==='pp'?hatch():0;
  for(const L of geo.land){let c=col.land;if(view==='pp'){const s=stat[L.k];c=!s||few(s)?col.land:col[QC[d3.bisectRight(QB,s.q)]]}ctx.fillStyle=c;ctx.fill(L.p);
    if(view==='pp'&&(!stat[L.k]||few(stat[L.k]))){ctx.fillStyle=hp;ctx.fill(L.p)}
    ctx.strokeStyle=view==='pp'?col.page:col.line;ctx.lineWidth=(view==='world'?.6:.9)/k;ctx.stroke(L.p)}
  if(view==='pp'&&sel){const L=geo.land.find(l=>l.k===sel.k);if(L){ctx.strokeStyle=col.ink;ctx.lineWidth=2.6/k;ctx.stroke(L.p)}}
  if(geo.states&&k>2.5){ctx.strokeStyle=col.line;ctx.lineWidth=.6/k;ctx.stroke(geo.states);if(view==='world')ctx.stroke(geo.prov)}
  if(open)city(k);
  ctx.setTransform(dpr,0,0,dpr,0,0);const X=m=>m.x*k+T.x,Y=m=>m.y*k+T.y;{const z=zmEl;boxes=[z].map(z=>[z.offsetLeft-4,z.offsetTop-4,z.offsetLeft+z.offsetWidth+4,z.offsetTop+z.offsetHeight+4])}
  if(view==='pp'){dcBox(X,Y);names(k);return}
  names(k);
  const dim=!!pick;ctx.globalAlpha=dim?.16:1;
  hoods=[];if(open){const p=P[open.i],C=tallyHoods(open.i);hoods=kids(p,open.lv,sel?.key===p.key?sel.nb:'').map(g=>{const q=p.hp[g],[x,y]=geo.pt([q[1],q[0]],p),key='h'+g,n=C.get(g)||0;rad[key]=n;return{key,hood:g,n,x,y,name:g.split('|').pop()}})}
  shown=open?[...marks.filter(m=>m.p.i!==open.i&&!m.held),...hoods]:[...marks,...rings];
  const vis=d3.sort(shown.filter(m=>m.n>0||rad[m.key]>.5),(a,b)=>(a.held?1:0)-(b.held?1:0)||rad[b.key]-rad[a.key]);
  for(const m of vis){const r=m.r=size1(rad[m.key]),x=m.sx=X(m),y=m.sy=Y(m);if(x<-r||y<-r||x>w+r||y>h+r)continue;
    ctx.beginPath();
    if(m.held){const q=9;ctx.moveTo(x,y-q);ctx.lineTo(x+q,y);ctx.lineTo(x,y+q);ctx.lineTo(x-q,y);ctx.closePath();ctx.fillStyle=col.page;ctx.fill();ctx.strokeStyle=col.red;ctx.lineWidth=2;ctx.stroke();continue}
    ctx.arc(x,y,r,0,7);
    if(m.ring){ctx.strokeStyle=col.ink;ctx.lineWidth=r<3?1:1.5;ctx.stroke()}
    else{const a=dim?.16:open&&!m.hood?.34:1;ctx.globalAlpha=a*(r>5?.74:.9);ctx.fillStyle=col.red;ctx.fill();ctx.globalAlpha=a;ctx.strokeStyle=r>3.2?col.redline:col.page;ctx.lineWidth=r>3.2?1:.5;ctx.stroke();ctx.globalAlpha=dim?.16:1}
  }
  ctx.globalAlpha=1;
  if(sel&&!dim){const m=vis.find(m=>m.hood?m.hood===sel.nb&&sel.key==='c'+open.i:m.key===sel.key);if(m){ctx.beginPath();ctx.arc(m.sx,m.sy,(m.held?9:m.r)+3.5,0,7);ctx.strokeStyle=col.page;ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle=col.teal;ctx.lineWidth=3;ctx.stroke()}}
  if(dim)route1(X,Y);else labels(vis,k);
}
// a closer coastline and the city's own outline, for a city that is open
function city(k){const p=P[open.i],c=CS[p.name];if(!c)return;if(!geo.city||geo.city.n!==p.name){const path=R=>{const q=new Path2D;for(const r of R){r.forEach((a,i)=>{const[x,y]=geo.pt(a,p);i?q.lineTo(x,y):q.moveTo(x,y)});q.closePath()}return q},[a,b,d,e]=c.b;
    geo.city={n:p.name,box:path([[[a,b],[d,b],[d,e],[a,e]]]),land:c.land.map(path),city:c.city.map(path)}}
  const g=geo.city;ctx.fillStyle=col.sea;ctx.fill(g.box);ctx.fillStyle=col.land;ctx.strokeStyle=col.line;ctx.lineWidth=1/k;for(const q of g.land){ctx.fill(q,'evenodd');ctx.stroke(q)}
  ctx.strokeStyle=col.soft;ctx.lineWidth=1.3/k;for(const q of g.city)ctx.stroke(q)}
let boxes=[];
const free=b=>b[0]>2&&b[1]>2&&b[2]<w-2&&b[3]<h-2&&!boxes.some(c=>b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1]);
const wid={};const tw=(t,f)=>{const q=f+t;if(!wid[q]){ctx.font=f;wid[q]=ctx.measureText(t).width}return wid[q]};
const F=(n,wt=600,st='')=>`${st} ${wt} ${n}px Archivo, "Helvetica Neue", Arial, sans-serif`.trim();
function text(t,x,y,f,fill,halo){ctx.font=f;ctx.textBaseline='middle';ctx.textAlign='left';if(halo){ctx.strokeStyle=halo;ctx.lineWidth=3.6;ctx.lineJoin='round';ctx.globalAlpha=.9;ctx.strokeText(t,x,y);ctx.globalAlpha=1}ctx.fillStyle=fill;ctx.fillText(t,x,y)}
function names(k){ // quiet base map names
  const put=(t,p,f,c)=>{if(!p)return;const x=p[0]*k+T.x,y=p[1]*k+T.y,q=tw(t,f);if(x-q/2<4||x+q/2>w-4||y<10||y>h-10)return;ctx.globalAlpha=.8;text(t,x-q/2,y,f,c);ctx.globalAlpha=1};
  const sea=F(w<600?13:15,400,'italic');
  if(view==='world'){if(w>600)put('Pacific Ocean',geo.pt([-140,-12]),sea,col.soft);if(w>600)put('Atlantic Ocean',geo.pt([-30,8]),sea,col.soft);if(w>600)put('Indian Ocean',geo.pt([78,-24]),sea,col.soft)}
  else{put('Pacific',[geo.k*-.418+w/2,h/2-.12*geo.k],sea,col.soft);put('Atlantic',[w/2+.375*geo.k,h/2+.075*geo.k],sea,col.soft);const n=F(13,500);put('Canada',[w/2-.06*geo.k,h/2-.318*geo.k-8],n,col.soft);put('Mexico',[w/2-.05*geo.k,h/2+.225*geo.k],n,col.soft)}
}
function labels(vis,k){
  const max=Math.round(Math.min(90,(w<600?13:26)*Math.pow(k,.75))),halo=view==='world'?col.page:col.page;let n=0;
  const seen=d3.sort(vis,(a,b)=>(b.hood?1:0)-(a.hood?1:0)||(b.held?1:0)-(a.held?1:0)).filter(m=>m.sx>-m.r&&m.sx<w+m.r&&m.sy>-m.r&&m.sy<h+m.r);
  // names inside the big circles first
  for(const m of seen){if(m.ring||m.held||open&&!m.hood){m.inside=0;continue}const f=F(m.r>40?16:13,700);const q0=tw(m.name,f)/2;if(q0*2<m.r*1.8&&m.r>17&&free([m.sx-q0,m.sy-16,m.sx+q0,m.sy+16])){const q=q0*2,c=fmt(m.n),g=F(13,500),two=m.r>21;m.inside=1;const ink=getInk();const ha=ink==='#fff'?'#b3200f':col.red;text(m.name,m.sx-q/2,m.sy-(two?8:0),f,ink,ha);if(two)text(c,m.sx-tw(c,g)/2,m.sy+9,g,ink,ha);boxes.push([m.sx-q/2,m.sy-16,m.sx+q/2,m.sy+16])}else m.inside=0}
  for(const m of seen){m.block=0;if(!m.ring&&!m.held&&m.r>6&&!(open&&!m.hood))m.block=[m.sx-m.r*.7,m.sy-m.r*.7,m.sx+m.r*.7,m.sy+m.r*.7]}
  for(const m of seen){if(n>=max)break;if(m.ring||m.inside)continue;if(m.n<1)continue;
    const far=open&&!m.hood,big=!far&&(m.r>12||m.held||open),f=F(big?14:13,big?700:550),t=m.held?`${m.name} ${fmt(m.n)}`:m.name,q=tw(t,f),r=(m.held?9:m.r)+4,H=8;
    const c=[[r,0],[-r-q,0],[-q/2,-r-7],[-q/2,r+7],[r*.72,-r*.72-5],[r*.72,r*.72+5],[-r*.72-q,-r*.72-5],[-r*.72-q,r*.72+5]];
    for(const[a,b]of c){const x=m.sx+a,y=m.sy+b,B=[x-2,y-H,x+q+2,y+H];if(free(B)&&!seen.some(o=>o!==m&&o.block&&B[0]<o.block[2]&&B[2]>o.block[0]&&B[1]<o.block[3]&&B[3]>o.block[1])){boxes.push(B);text(t,x,y,f,far?col.soft:col.ink,halo);n++;break}}}
}
const getInk=()=>/^rgb\(2[0-9]{2}, 1[0-9]{2}/.test(col.red)||matchDark()?'#1a0500':'#fff',matchDark=()=>true;
function dcBox(X,Y){const s=stat.DC;if(!s)return;const c=few(s)?col.land:col[QC[d3.bisectRight(QB,s.q)]],a=[geo.mid.DC[0]*T.k+T.x,geo.mid.DC[1]*T.k+T.y],b=[geo.dc[0]*T.k+T.x,geo.dc[1]*T.k+T.y];if(T.k>9)return;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=col.ink;ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle=c;ctx.fillRect(b[0]-8,b[1]-8,16,16);ctx.strokeStyle=sel?.k==='DC'?col.ink:col.page;ctx.lineWidth=sel?.k==='DC'?2.6:1.2;ctx.strokeRect(b[0]-8,b[1]-8,16,16);text('D.C.',b[0]-tw('D.C.',F(13,600))/2,b[1]+18,F(13,600),col.ink)}
function spots(x){const u=new Set;return x.loc.filter(l=>(!x.tm||!ssn||l[8]===ssn)&&!u.has(l[0]+'|'+l[1])&&u.add(l[0]+'|'+l[1])).map((l,j)=>{let q=null,n='';if(l[0]===0){q=P[l[1]].xy;n=P[l[1]].name}else if(l[0]===1){q=view==='world'&&!inCA(l[1])?geo.pt(d3.geoCentroid(U.find(f=>f.properties.c===l[1]))):geo.mid[l[1]];n=SN[l[1]]}else if(l[0]===2){q=view==='world'||l[1]==='Canada'||l[1]==='Mexico'?geo.mid[l[1]]:null;n=l[1]}return q&&{x:q[0],y:q[1],n,ring:l[0]>0,first:x.tm&&!ssn&&!x.mn?0:!j}}).filter(Boolean)}
function route1(X,Y){const A=spots(pick);if(!A.length)return;const a=A[0];ctx.lineWidth=2.2;ctx.strokeStyle=col.ink;
  if(!pick.tm||ssn)A.slice(1).forEach(b=>{const x1=X(a),y1_=Y(a),x2=X(b),y2=Y(b),mx=(x1+x2)/2,my=(y1_+y2)/2-Math.hypot(x2-x1,y2-y1_)*.18;ctx.beginPath();ctx.moveTo(x1,y1_);ctx.quadraticCurveTo(mx,my,x2,y2);ctx.stroke()});
  d3.reverse(A).forEach(b=>{const r=b.first?10:7;ctx.beginPath();ctx.arc(X(b),Y(b),r,0,7);ctx.fillStyle=b.ring?col.page:col.teal;ctx.fill();ctx.lineWidth=b.ring?3:2;ctx.strokeStyle=b.ring?col.teal:col.ink;ctx.stroke();boxes.push([X(b)-r,Y(b)-r,X(b)+r,Y(b)+r])});
  A.forEach(b=>{const f=F(14,700),q=tw(b.n,f),x=X(b),y=Y(b);for(const[c,d]of[[14,0],[-14-q,0],[-q/2,-20],[-q/2,20]]){const B=[x+c-2,y+d-9,x+c+q+2,y+d+9];if(free(B)){boxes.push(B);text(b.n,x+c,y+d,f,col.ink,col.page);break}}})}

// ---------- key
function legend(){const L=$('leg');if(!w||!geo.land)return;if(view==='pp'){const s=w<600?26:34;
    L.innerHTML=`<svg width="${s*7+14}" height="58" role="img" aria-label="Key: share of shows divided by share of people">${QC.map((c,i)=>`<rect x="${7+i*s}" y="22" width="${s-1}" height="13" style="fill:var(--${c})"/>`).join('')}<text x="7" y="14" style="fill:var(--ink);font-size:13px;font-weight:600">Share of shows against people</text>${['¼','½','','','2×','4×'].map((t,i)=>`<text x="${7+(i+1)*s}" y="49" text-anchor="middle" style="fill:var(--ink);font-size:13px">${t}</text>`).join('')}<text x="${7+3.5*s}" y="49" text-anchor="middle" style="fill:var(--ink);font-size:13px">even</text></svg>`;return}
  const cap=w<600?40:62,top=Math.min(d3.max((open?shown:marks).filter(m=>!m.held),m=>m.n)||1,(cap/unit())**2),nice=n=>{const p=10**Math.floor(Math.log10(Math.max(1,n)));return[5,2.5,2,1].map(q=>q*p).find(q=>q<=n&&q%1===0)||1};let v=[nice(top)];v.push(nice(v[0]/5),nice(v[0]/40));v=[...new Set(v)];
  const r=v.map(size1),m=r[0];
  const H=Math.max(m*2+6,v.length*16),W_=m*2+58;
  L.innerHTML=`<svg width="${W_}" height="${H+22}" role="img" aria-label="Key: circle size by number of shows"><text x="6" y="14" style="fill:var(--ink);font-size:13px;font-weight:600">Shows</text>${v.map((n,i)=>{const y=H+18-r[i],ly=Math.min(H+15,Math.max(28,H+18-2*r[i]))+(i?0:0),yy=H+16-(v.length-1-i)*Math.max(15,(H-14)/v.length);return`<circle cx="${m+4}" cy="${y}" r="${r[i]}" fill="none" stroke="var(--red)" stroke-width="1.6"/><path d="M${m+4} ${y-r[i]}L${2*m+12} ${yy-4}" stroke="var(--soft)" fill="none"/><text x="${2*m+15}" y="${yy}" style="fill:var(--ink);font-size:13px">${fmt(n)}</text>`}).join('')}</svg>${$('rings').checked?`<span class="rk"><svg width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="var(--ink)" stroke-width="1.6"/></svg>${view==='world'?'Country or province':'State or province'} known, but no real city</span>`:''}`}

// ---------- years
let hx,hy;
// the place that is open, if any: its name and which locations belong to it. The timeline then counts only that place
function focus(){let f=null;
  if(fic)f={name:fic.name,at:l=>l[0]===3&&!!l[5]&&l[5].split('; ').includes(fic.name)};
  else if(sel&&view==='pp')f={name:SN[sel.k]||sel.k,at:l=>l[0]===0&&P[l[1]].ct===US&&P[l[1]].st===sel.k||l[0]===1&&l[1]===sel.k};
  else if(sel){const k=sel.key.slice(1);f={name:sel.key[0]==='c'?(sel.nb?sel.nb.split('|').pop()+', ':'')+pname(P[+k]):(SN[k]||(k===US?'United States':k))+', no mapped city',at:isOpen}}
  return f&&pick&&!pick.loc.some(f.at)?null:f}
function hist(){const el=$('hist'),W_=el.clientWidth,H=92;if(!W_||!S)return;el.setAttribute('viewBox',`0 0 ${W_} ${H}`);
  hx=d3.scaleLinear([FIRST,LAST+1],[10,W_-10]);const n=new Array(LAST-FIRST+1).fill(0),pl=focus();S.forEach(x=>{if(x.s&&inFilter(x)&&(!pl||x.loc.some(pl.at)))for(let y=Math.max(FIRST,x.s);y<=Math.min(LAST,x.e);y++)if(!pl||x.loc.some(l=>pl.at(l)&&here(l,y,y)))n[y-FIRST]++});
  $('hp').innerHTML=pl?`<b>${esc(pl.name)}</b> by year`:'<b>All places</b> by year';el.setAttribute('aria-label',`Shows on air each year, ${pl?pl.name:'all places'}. Drag the ends to change the years.`);
  const m=d3.max(n)||1,y=d3.scaleLinear([0,m],[H-22,14]),bw=hx(1)-hx(0),s=d3.select(el);
  s.selectAll('*').remove();s.selectAll('rect').data(n).join('rect').attr('x',(d,i)=>hx(FIRST+i)+.4).attr('width',Math.max(1,bw-.8)).attr('y',d=>y(d)).attr('height',d=>H-22-y(d)).style('fill',(d,i)=>FIRST+i>=y0&&FIRST+i<=y1?'var(--red)':'var(--line)');
  s.selectAll('text').data(d3.range(1950,2021,W_<560?20:10)).join('text').attr('x',d=>hx(d)+bw/2).attr('y',H-6).attr('text-anchor','middle').style('fill','var(--soft)').style('font-size','13px').text(d=>d);
  const im=n.indexOf(m),tie=n.flatMap((d,i)=>d===m?[FIRST+i]:[]),tx=im<0?'No shows with these filters':tie.length<3?`${fmt(m)} on air in ${tie.join(' and ')}`:`At most ${fmt(m)} on air, first in ${FIRST+im}`,tl=s.append('text').attr('y',11).attr('text-anchor','middle').style('fill','var(--ink)').style('font-size','13px').text(tx),half=tl.node().getComputedTextLength()/2;
  tl.attr('x',Math.max(10+half,Math.min(W_-10-half,hx(FIRST+Math.max(0,im))+bw/2)));
  const g=[['0',y0],['1',y1+1]].map(([k,v])=>s.append('g').attr('data-k',k).attr('transform',`translate(${hx(v)},0)`).style('cursor','ew-resize'));
  g.forEach(q=>{q.append('path').attr('d',`M0 14V${H-22}`).style('stroke','var(--ink)').style('stroke-width',2.5);q.append('rect').attr('x',-7).attr('y',(H-8)/2-13).attr('width',14).attr('height',26).attr('rx',4).style('fill','var(--page)').style('stroke','var(--ink)').style('stroke-width',2.5)});
  $('y0').value=y0;$('y1').value=y1}
{let mode=null,at,a0,b0;const el=$('hist'),yr=e=>hx.invert(e.clientX-el.getBoundingClientRect().left),lim=v=>Math.max(FIRST,Math.min(LAST,Math.round(v)));
el.addEventListener('pointerdown',e=>{if(!hx)return;stop();const x=e.clientX-el.getBoundingClientRect().left,d0=Math.abs(x-hx(y0)),d1=Math.abs(x-hx(y1+1)),v=yr(e);mode=Math.min(d0,d1)<24?(d0<d1?0:1):v>y0&&v<y1&&y1-y0<LAST-FIRST?2:(v<(y0+y1)/2?0:1);at=v;a0=y0;b0=y1;el.setPointerCapture(e.pointerId);if(mode<2)move(e)});
const move=e=>{if(mode===null)return;const v=yr(e);if(mode===0)y0=Math.min(lim(v),y1);else if(mode===1)y1=Math.max(lim(v-1),y0);else{const d=Math.round(v-at),L=b0-a0;y0=Math.max(FIRST,Math.min(LAST-L,a0+d));y1=y0+L}recount()};
el.addEventListener('pointermove',move);for(const t of['pointerup','pointercancel'])el.addEventListener(t,()=>mode=null)}
for(const[i,f]of[['y0',v=>y0=Math.min(v,y1)],['y1',v=>y1=Math.max(v,y0)]])$(i).onchange=e=>{stop();const v=Math.round(+e.target.value);if(v>=FIRST&&v<=LAST)f(v);recount();$('y0').value=y0;$('y1').value=y1};
function stop(){if(playing){clearInterval(playing);playing=0;$('play').textContent='Play';offmap()}}
$('play').onclick=()=>{if(playing)return stop();if(!S)return;if(y1-y0>25||y1>=LAST){const L=y1-y0>25?4:y1-y0;y0=FIRST+4;y1=y0+L}if(pick)unpick();$('play').textContent='Pause';recount();playing=setInterval(()=>{if(y1>=LAST)return stop();y0++;y1++;recount()},CALM?1200:420)};
const few1=()=>innerWidth<1240?12:60,kinds=()=>nar?nar==='narrative'?'settings':'locations':'',nname=()=>net&&NS.length>1?net+' and its other names':net,fname=()=>[nname(),genre,net||genre?kinds():cap(kinds())].filter(Boolean).join(', '),any=()=>net||genre||nar;
// v is a network (k = 'n') or a genre (k = 'g'). The menus combine. A tag, which comes with the show it was tapped on,
// stands alone: it drops the other filter, so it always lists everything with that tag, that show included.
function filter(k,v,from){stop();if(k==='n'){net=v;fam=0}else if(k==='s')nar=v;else genre=v;
  if(from){nar='';if(k==='n')genre='';else net='';if(!inYears(from,y0,y1)){y0=FIRST;y1=LAST}mode='shows';$('q').value=''}else mode='places';
  apply();setHash(!!from);
  if(from){d3.select(cv).call(zoom.transform,d3.zoomIdentity);if(innerWidth<1240)document.querySelector('.bar').scrollIntoView({block:'start',behavior:CALM?'auto':'smooth'})}}
// the menus, the switch and the words under the search box all say which filters are on
function menus(){if(!net)fam=0;NS=net?fam&&FAM[net]||[net]:[];$('net').value=net;$('genre').value=genre;$('nar').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===nar));
  const L=[['g',genre],['n',nname()],['s',cap(kinds())]].filter(d=>d[1]);$('on').hidden=!L.length;$('on').innerHTML=L.map(([k,t])=>`<button data-k="${k}" aria-label="Remove ${esc(t)}"><span>${esc(t)}</span><i>&times;</i></button>`).join('')}
const flap=o=>{$('fp').hidden=!o;$('fb').setAttribute('aria-expanded',o)};
$('fb').onclick=()=>flap($('fp').hidden);$('fd').onclick=()=>{flap(false);$('fb').focus()};$('fc').onclick=()=>{net=genre=nar='';mode='places';apply();setHash()};
$('on').onclick=e=>{const b=e.target.closest('button');if(b){filter(b.dataset.k,'');$('fb').focus({preventScroll:true})}};
function apply(){pick=fic=null;limit=few1();menus();if(mode==='shows')sel=null;recount();$('panel').scrollTop=0}
$('genre').onchange=e=>filter('g',e.target.value);$('net').onchange=e=>filter('n',e.target.value);$('nar').onclick=e=>{const b=e.target.closest('button');if(b)filter('s',b.dataset.v)};$('rings').onchange=$('aside').onchange=()=>recount();

// ---------- words
function finding(){const all=!any()&&y0===FIRST&&y1===LAST,when=y0===FIRST&&y1===LAST?'':y0===y1?` on air in ${y0}`:` on air from ${y0} to ${y1}`,kind=nar?nar==='narrative'?' with a setting':' with a location':'',what=[net==='Syndicated'?'syndicated':NS.length>1?new Intl.ListFormat('en').format(NS):net,genre.toLowerCase()].filter(Boolean).map(s=>s+' ').join('');let t='';
  if(view==='pp'){const o=Object.entries(stat).filter(([k,s])=>!few(s)).sort((a,b)=>b[1].q-a[1].q),n=o.filter(d=>d[1].q>1).length,nm=o.filter(d=>!['NY','CA','DC'].includes(d[0])&&d[1].q>1).slice(0,4).map(d=>SN[d[0]]);
    const hi=o.filter(d=>d[1].q>1).slice(0,3).map(d=>SN[d[0]]);t=!o.length?`Too few ${what}shows${when}${kind} name a state to weigh against population.`:`Weighed against population, ${n===1?'one place gets':n+' places get'} more than an even share of ${what}shows${when}${kind}.`+(!all?(hi.length>1?` Highest: ${hi.join('; ')}.`:''):nm.length>1?` After Washington, D.C., New York and California, the standouts are ${nm.slice(0,-1).join(', ')} and ${nm.at(-1)}.`:'')}
  else if(view==='world'){let n=0,tot=0;const c={};S.forEach(x=>{if(!act[x.i])return;const s=new Set(x.loc.filter(l=>here(l)).map(l=>l[0]===0?P[l[1]].ct:l[0]===1?ctOf(l[1]):l[0]===2?l[1]:'').filter(Boolean));if(!s.size)return;tot++;let ab=0;s.forEach(k=>{if(k!==US){ab=1;c[k]=(c[k]||0)+1}});n+=ab});const o=d3.sort(Object.entries(c),d=>-d[1]).slice(0,3).map(d=>d[0]==='United Kingdom'?'the United Kingdom':d[0]);
    t=tot?`${Math.round(100*n/tot)}% of ${what}shows${when}${kind?kind+' in':' with'} a known country are ${nar&&nar!=='narrative'?'':'set '}at least partly outside the United States.`+(o.length>2?` Most often in ${o[0]}, ${o[1]} and ${o[2]}.`:''):'No shows match.'}
  else{let any=0,two=0;S.forEach(x=>{if(!act[x.i])return;let a=0,b=0;for(const l of x.loc)if(l[0]===0&&here(l)){a=1;if(l[1]===nyc||l[1]===lax)b=1}any+=a;two+=b});
    t=any?`New York and Los Angeles hold ${Math.round(100*two/any)}% of it: ${fmt(two)} of the ${fmt(any)} ${what}shows${when}${kind?kind+' in':' with'} a known city.`:'No shows match.'}
  $('find').textContent=t}
const span=x=>x.s?x.now?`${x.s} to now`:x.noend?x.e>x.s?`${x.s} to ${x.e} or later`:`${x.s}, end not known`:x.e>x.s?`${x.s} to ${x.e}`:`${x.s}`:'dates not known';
const HN={us:'places',pp:'per-person',world:'world'},hash=(n,g,s)=>'#'+HN[view]+(n?'&network='+encodeURIComponent(n):'')+(g?'&genre='+encodeURIComponent(g):'')+(s?'&setting='+s:'');
const tag=(k,v)=>`<a class="${k}" data-f="${k}" data-v="${esc(v)}" href="${esc(k==='n'?hash(v,''):hash('',v))}"${(k==='n'?net:genre)===v?' aria-current="true"':''}>${esc(v)}</a>`,tags=x=>[['Network','n',x.nets],['Genre','g',x.g]].map(([h,k,L])=>L.length?`<div class="tags lab"><span>${h}</span>${L.map(v=>tag(k,v)).join('')}</div>`:'').join('');
// a show's places in words: a blank main setting is skipped when other settings are on record
const CN={'Solomon Is.':'Solomon Islands','Dominican Rep.':'Dominican Republic','Dem. Rep. Congo':'Democratic Republic of the Congo','Central African Rep.':'Central African Republic','Bosnia and Herz.':'Bosnia and Herzegovina','Fr. Polynesia':'French Polynesia','U.S. Virgin Is.':'U.S. Virgin Islands','Marshall Is.':'Marshall Islands','Eq. Guinea':'Equatorial Guinea','S. Sudan':'South Sudan'},cn=c=>CN[c]||c;
const UKN=p=>p.ct==='United Kingdom'||p.ct==='Canada'?p.st:'';
const spell=l=>{const n=l[0]===0?[l[2],P[l[1]].name,P[l[1]].ct===US?P[l[1]].st:UKN(P[l[1]]),P[l[1]].ct===US?'':cn(P[l[1]].ct)]:l[0]===1?inCA(l[1])?[l[2],l[4],/^(Newfoundland|Yukon Territory)$|Ontario/.test(l[4])?'':SN[l[1]],'Canada']:[l[2],l[4],SN[l[1]]]:l[0]===2?[l[2],l[4].replace(', '+cn(l[1]),''),cn(l[1])]:[l[4]],s=n.filter((v,i,a)=>v&&a.indexOf(v)===i).join(', ');return(l[5]?(/^(Mars|The Moon)$/.test(l[5])?l[5]:l[5].endsWith(')')?l[5].slice(0,-1)+', fictional)':l[5]+' (fictional)')+(s?', ':''):'')+s};
const known=x=>x.loc.map((l,j)=>({l,j,s:spell(l)})).filter(d=>d.s);
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'',seasons=x=>new Set(x.loc.filter(l=>l[8]).flatMap(l=>d3.range(l[8],l[9]+1))).size;
const none=x=>x.nv?'Never named in the show':'No place on record',where=x=>x.wh??=(a=>x.tm&&a.length>3?x.mn?`${a[0]}; and ${a.length-1} more`:`${a.length} places${seasons(x)>1?` over ${seasons(x)} seasons`:''}`:!a.length?none(x):a.length>3?`${a.slice(0,2).join('; ')}; and ${a.length-2} more`:a.join('; '))([...new Set(known(x).map(d=>d.s))]);
// a story has a setting, any other show has a location
const word=(x,n)=>(x.nr?'setting':'location')+(n===1?'':'s'),hereIs=(x,s)=>(x.nr?'Set here':'Located here')+(s?': '+s:''),whereIs=x=>{const n=new Set(known(x).map(d=>d.s)).size;return(n?cap(word(x,n))+': ':'')+where(x)};
const row=x=>`<li><button data-show="${x.i}"><span><b class="nm">${esc(x.t)}</b><small>${esc(span(x))}</small><br><small class="pl">${esc(sel&&view!=='pp'&&x.tm?hereIs(x,x.loc.filter(l=>isOpen(l)&&here(l)&&(l[3]||hoodOf(l))).map(l=>[hoodOf(l)?l[2]:'',cap(l[3])].filter(Boolean).join(', ')).join('; ')):(sel&&sel.key[0]==='c')||fic?hereIs(x,sel?[...new Set(x.loc.filter(l=>isOpen(l)&&hoodOf(l)).map(l=>l[2]))].join('; '):''):whereIs(x))}</small></span></button>${tags(x)}</li>`;
// every list of shows shares one order; shows with no known year go last, and The, A and An don't count in titles
let order='old',fic=null;
const key=x=>x.k??=x.t.replace(/^(the|an?) +/i,'').replace(/^[^\p{L}\p{N}]+/u,''),byTitle=(a,b)=>key(a).localeCompare(key(b),'en',{sensitivity:'base',numeric:true})||a.s-b.s;
const ORD={old:['Oldest first',(a,b)=>!a.s-!b.s||a.s-b.s||byTitle(a,b)],new:['Newest first',(a,b)=>!a.s-!b.s||b.s-a.s||byTitle(a,b)],az:['Title, A to Z',byTitle],za:['Title, Z to A',(a,b)=>byTitle(b,a)]};
const list=L=>(L.length>1?`<label class="ord">Sort <select class="fld" id="ord">${Object.entries(ORD).map(([k,v])=>`<option value="${k}"${k===order?' selected':''}>${v[0]}</option>`).join('')}</select></label>`:'')+`<ol>${d3.sort(L,ORD[order][1]).slice(0,limit).map(row).join('')}</ol>${L.length>limit?`<button class="more" id="mo">Show ${fmt(Math.min(200,L.length-limit))} more</button>`:''}`;
// a network's years and one sentence, and a way to add the names it had before or after
const about=()=>{const a=NI[net],o=(FAM[net]||[]).filter(n=>n!==net);return net&&(a||o.length)?`<div class="abt">${a?`<p>${a[0]?`<small>${esc(a[0])}</small><br>`:''}${esc(a[1])}</p>`:''}${o.length?`<button class="back" data-fam>${fam?`Show only ${esc(net)}`:`Also show ${esc(new Intl.ListFormat('en').format(o))}`}</button>`:''}</div>`:''};
const head=(t,c,first)=>any()?`<h2>${esc(fname())}</h2>${about()}<p class="mut">${c} <button class="back" data-clear>Clear filter</button></p><div class="tabs seg" role="group" aria-label="List"><button data-mode="places" aria-pressed="${mode==='places'}">${first}</button><button data-mode="shows" aria-pressed="${mode==='shows'}">Shows</button></div>`:`<h2>${t}</h2><p class="mut">${c}</p>`;
const pname=p=>p.name+(p.ct===US?', '+p.st:(UKN(p)?', '+UKN(p):'')+(p.ct&&p.ct!==p.name?', '+p.ct:''));
function panel(){panel1();hist()}
function panel1(){const el=$('panel');if(!S)return;$('off').hidden=!!pick;
  if(fic){el.innerHTML=`<button class="back" id="bk">All places</button><h2>${esc(fic.name)}</h2><p>${fic.ids.length} shows, no real place on record</p>`+list(fic.ids.map(i=>S[i]));return}
  if(sel){let set,name,sub='',hood='';
    if(view==='pp'){const s=stat[sel.k];if(!s)return sel=null,panel();name=SN[sel.k];const L=S.filter(x=>act[x.i]&&x.loc.some(l=>here(l)&&(l[0]===0&&P[l[1]].ct===US&&P[l[1]].st===sel.k||l[0]===1&&l[1]===sel.k)));set=L.map(x=>x.i);sub=few(s)?`${fmt(s.n)} shows, too small a state to judge with these filters`:`${fmt(s.n)} ${s.n===1?'show':'shows'}, ${s.q>=1?s.q.toFixed(2)+' times':Math.round(s.q*100)+'% of'} an even share for its population`}
    else{if(sel.key[0]==='c'){const p=P[+sel.key.slice(1)];const nb=sel.nb||'',up=nb.split('|')[0];name=(nb?nb.split('|').pop()+', ':'')+pname(p);set=[...byPlace[p.i]];
        if(p.hb){const C=tallyHoods(p.i);if(nb&&!C.has(nb))C.set(nb,0);if(up&&!C.has(up))C.set(up,0);
          const line=(A,lab)=>{A=A.sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));const all=sel.all||A.length<11,on=A.find(d=>nb===d[0]||nb.startsWith(d[0]+'|'));let V=all?A:A.slice(0,8);if(on&&!V.includes(on))V=[...V,on];
            return A.length?`<div class="nbs" role="group" aria-label="${lab}">${V.map(([q,n])=>`<button data-nb="${esc(q)}" aria-label="${esc(q.split('|').pop())}, ${fmt(n)} ${n===1?'show':'shows'}" aria-pressed="${q===nb||nb.startsWith(q+'|')}">${esc(q.split('|').pop())}<small>${fmt(n)}</small></button>`).join('')}${all?'':`<button data-nall>Show all ${A.length}</button>`}</div>`:''};
          hood=line([...C].filter(d=>!d[0].includes('|')),'Neighborhoods')+(up?line([...C].filter(d=>d[0].startsWith(up+'|')),'Inside '+up).replace('class="nbs"','class="nbs in2"'):'')}}
      else{const k=sel.key.slice(1);set=[...((view==='world'?byCtry:byState)[k]||byCtry[k]||byState[k]||[])];name=inCA(k)?SN[k]+', Canada':(SN[k]||(k===US?'United States':k));sub=k==='Canada'?'no province on record, ':'fictional place or no mapped city, ';
        const c=d3.rollups(set.filter(i=>act[i]).flatMap(i=>[...new Set(S[i].loc.filter(l=>l[0]>0&&l[1]===k&&l[5]).flatMap(l=>l[5].split('; ')))]),v=>v.length,d=>d).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));if(c.length)hood=`<p class="mut" style="margin-top:8px">Fictional places here: ${c.slice(0,12).map(d=>esc(d[0])+(d[1]>1?' '+d[1]:'')).join(', ')}${c.length>12?`, and ${c.length-12} more`:''}.</p>`}
      set=set.filter(i=>act[i]&&stay(i,sel.key)&&(!sel.nb||S[i].loc.some(l=>isOpen(l)&&here(l))));sub=sub+`${fmt(set.length)} ${set.length===1?'show':'shows'}`}
    const L=set.map(i=>S[i]);if(any())sub+='. Only '+fname();
    el.innerHTML=`<button class="back" id="bk">All places</button><h2>${esc(name)}</h2><p>${esc(sub[0].toUpperCase()+sub.slice(1))}</p>${hood}${list(L)}`;if(sel.old)$('bk').textContent='Back to '+S[sel.old.show].t;
    return}
  if(any()&&mode==='shows'){const L=S.filter(x=>act[x.i]);
    el.innerHTML=head('',`${fmt(L.length)} ${L.length===1?'show':'shows'}${y0===FIRST&&y1===LAST?'':` on air ${y0} to ${y1}`}, on the map or not`,view==='pp'?'States':'Places')+list(L);return}
  if(view==='pp'){const o=Object.entries(stat).filter(d=>!few(d[1])).sort((a,b)=>b[1].q-a[1].q),m=d3.max(o,d=>Math.min(d[1].q,4))||1;
    el.innerHTML=head('Shows against population',o.length?'1.0 is an even share':'Too few shows to compare states','States')+`<ol>${o.map(([k,s])=>`<li><button data-state="${k}"><span>${esc(SN[k])} <small>${fmt(s.n)}</small></span><span class="num">${s.q.toFixed(2)}</span><span class="pb" style="width:${100*Math.min(s.q,4)/m}%"></span></button></li>`).join('')}</ol>`;return}
  const o=d3.sort([...marks,...rings].filter(m=>m.n&&m.k!==US),m=>-m.n),m=o[0]?.n||1;el.innerHTML=head(view==='world'?'Most-used cities':'Most-used places',`${fmt(o.length)} ${o.length===1?'place':'places'} on this map`,'Places')+`<ol>${o.slice(0,limit).map(d=>`<li><button data-place="${d.key}"><span>${esc(d.name)} <small>${d.ring?'fictional or nonspecific place':esc(d.p.ct===US?d.p.st:d.p.ct==='Canada'?d.p.st+', Canada':d.p.ct)}</small></span><span class="num">${fmt(d.n)}</span><span class="pb" style="width:${Math.max(.6,100*d.n/m)}%"></span></button></li>`).join('')}</ol>${o.length>limit?'<button class="more" id="mo">Show more</button>':''}`}
// spinoffs, revivals and the rest, from this show's side: what it came from first, then what came from it
const kin=x=>{const R=REL.get(x.i);if(!R)return'';
  // everything else the links lead to, so each show in a family can reach all the others
  const near=new Set([x.i,...R.map(r=>r[1])]),all=new Set(near);for(const i of all)(REL.get(i)||[]).forEach(r=>all.add(r[1]));const rest=[...all].filter(i=>!near.has(i)).map(i=>['',i,2]);
  const W={spinoff:['Spinoff of','Spinoff'],sequel:['Sequel to','Sequel'],prequel:['Prequel to','Prequel'],'prequel spinoff':['Prequel spinoff of','Prequel spinoff'],revival:['Revival of','Revival'],reboot:['Reboot of','Reboot'],remake:['Remake of','Remake']},g=d3.sort(d3.groups(R,r=>r[2]?W[r[0]][0]:W[r[0]][1]),([,v])=>v[0][2]?0:1,([,v])=>S[v[0][1]].s||9999);
  const li=r=>{const y=S[r[1]];return`<li><button data-show="${y.i}"><span><span class="nm">${esc(y.t)}</span> <small>${esc(span(y))}</small></span></button></li>`},set=(t,v)=>`<div class="kin"><small>${t}</small><ol>${d3.sort(v,r=>S[r[1]].s||9999).map(li).join('')}</ol></div>`;
  return`<h3 class="sh rel">Related shows</h3>${g.map(([t,v])=>set(!v[0][2]&&v.length>1?t+'s':t,v)).join('')}${rest.length?set('Also in this family',rest):''}`};
// a place on a show's page opens that place's own page. Nothing to open when it is not on any map
const go1=l=>{const t=esc(spell(l)),k=l[0]===0?'c'+l[1]:l[0]<3?'r'+l[1]:'';return k?`<button class="go" data-go="${esc(k)}" data-in="${esc(hoodOf(l))}">${t}</button>`:t};
// shows that move: one button for each season, and tapping it shows that season's places on the map
let ssn=0;
const eps=l=>l[10]?`Episode${l[11]>l[10]?'s':''} ${l[10]}${l[11]>l[10]?(l[11]===l[10]+1?' and ':' to ')+l[11]:''}`:'';
const byAir=x=>{const m=d3.rollup(x.loc.filter(l=>l[8]),v=>v,l=>l[8]),of=l=>`<small class="pl">${eps(l)||'Season '+l[8]}: ${go1(l)}</small>`,whole=x.loc.some(l=>l[8]&&!l[10]);
  if(m.size===1&&m.has(1)&&seasons(x)===1&&[...m.values()][0].some(l=>l[10]))return`<h3 class="sh">Episode by episode</h3><p class="eps">${d3.sort([...m.values()][0],l=>l[10]).map(of).join('<br>')}</p>`;
  return`<h3 class="sh">Season by season</h3><p class="mut">${x.mn?`These are on top of the main ${word(x,1)}. `:''}Tap a season to see it on the map, or a place to open its page.</p><ol class="ssn">${d3.sort([...m],d=>d[0]).map(([n,v])=>{const a=v.filter(l=>!l[10]),b=d3.sort(v.filter(l=>l[10]),l=>l[10]),f=v[0],to=f[9]>n,nmS=!to&&f[12]&&!a.some(l=>go1(l).replace(/<[^>]*>/g,'').startsWith(esc(f[12])))?f[12]:'';
  return`<li data-row="${n}" class="${ssn===n?'cur':''}"><button data-ssn="${n}" aria-pressed="${ssn===n}" aria-label="Season ${n}${to?` to ${f[9]}`:''}, show on the map"><span class="sn">${n}</span></button><div>${a.length||whole?`<b>${a.map(go1).join('; ')||'No place for the whole season'}</b><br>`:''}<small>${to?`Seasons ${n} to ${f[9]}, `:''}${f[6]===f[7]?f[6]:f[6]+' to '+f[7]}${nmS?', '+esc(nmS):''}</small>${b.map(l=>'<br>'+of(l)).join('')}</div></li>`}).join('')}</ol>`};
function card(){card1();hist()}
function card1(){$('off').hidden=true;const x=pick,k=known(x).filter(d=>!d.l[8]),main=d=>d.j===0&&x.mn,rest=k.filter(d=>!main(d)).length,
    lab=d=>main(d)?x.tm||rest?'Main '+word(x,1):cap(word(x,1)):d.j===0&&!x.tm?k.length>1?'Main '+word(x,1):cap(word(x,1)):x.tm||k[0].j===0?'Other '+word(x,rest)+(x.tm&&!d.l[3]?', season or episode not known':''):cap(word(x,rest)),
    A=[...(x.tm&&!x.mn?[[where(x),'',4,cap(word(x,2)),[]]]:[]),...k.length?k.map(d=>[d.s,d.l[3],d.l[0],lab(d),d.l]):x.tm?[]:[[none(x),'',3,cap(word(x,1)),[]]]];
  $('panel').innerHTML=`<button class="back" id="bk">Back</button><h2>${esc(x.t)}</h2><p>${esc(span(x))}</p>${syn[x.id]?`<p class="syn">${esc(syn[x.id])}</p>`:''}${x.nets.length?`<div class="tags big"><span>Network</span>${x.nets.map(v=>tag('n',v)).join('')}</div>`:''}${x.g.length?`<div class="tags big"><span>Genre</span>${x.g.map(v=>tag('g',v)).join('')}</div>`:''}<div class="kv">${A.map((a,i)=>{const more=a[2]===4?seasons(x)===1&&!x.loc.some(l=>l[10])?'Only one season has a place on record':`It moves from ${seasons(x)>1&&x.loc.some(l=>l[8]&&!l[10])?'season to season':'episode to episode'}, so no place is the main one`:a[2]===0?'':a[2]<3?a[4][5]?'Fictional place, counted with '+esc(a[2]===1?SN[a[4][1]]:a[4][1]):a[4][2]?'City not placed on the map yet':a[2]===1?inCA(a[4][1])?(a[4][1][0]==='Y'||a[4][1]==='NT'||a[4][1]==='NU'?'Territory':'Province')+' only, no city named':'State only, no city named':'Country only, no city named':'Not on the map';return`<div>${i&&A[i-1][3]===a[3]?'':`<small>${esc(a[3])}</small><br>`}<b>${a[4].length?go1(a[4]):esc(a[0])}</b>${a[1]?`<br><small>${esc(a[1])}</small>`:''}${more?`<br><small>${more}</small>`:''}</div>`}).join('')}<div><small>TV Geography Record ID #${String(x.id).padStart(5,'0')}</small><br>${x.wiki?`<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(x.wiki.replace(/ /g,'_')).replace('%23','#')}">Wikipedia</a>`:''}${x.wiki&&x.im?' &nbsp; ':''}${x.im?`<a href="https://www.imdb.com/title/${esc(x.im)}/">IMDb</a>`:''}</div></div>${kin(x)}${x.tm?byAir(x):''}`}
function season(n){ssn=ssn===n?0:n;const far=ssn&&pick.loc.some(l=>l[8]===n&&(l[0]===0?!P[l[1]].xy:(l[0]===2||inCA(l[1]))&&!geo.mid[l[1]]));card();if(far&&view!=='world')go('world');else{frame();draw()}
  document.querySelector(`[data-ssn="${n}"]`)?.focus({preventScroll:true});if(ssn&&innerWidth<1240)$('box').scrollIntoView({block:'start',behavior:CALM?'auto':'smooth'})}

// ---------- choosing
// from a show to one of its places: change maps when the place is only on the other one, and remember the show for the way back
function visit(k,nb){const old={sel,fic,trail,show:pick.i},q=k.slice(1),on=()=>k[0]==='c'?P[+q].xy:geo.mid[q];stop();
  if(!on()||view==='pp')go(k[0]==='c'&&view==='pp'||SN[q]&&!inCA(q)?'us':'world');if(!on()&&view!=='world')go('world');
  choose(k);sel.old=old;sel.nb=nb;panel();enter();draw();const p=on();if(p&&!open)d3.select(cv).transition().duration(CALM?0:450).call(zoom.translateTo,...p);
  const e=$('panel');e.scrollTop=0;if(innerWidth<1240)(open?$('box'):e).scrollIntoView({block:'start',behavior:CALM?'auto':'smooth'})}
function choose(k){pick=fic=null;sel={key:k,k:k.slice(1)};limit=few1();panel();const on=enter();draw();const p=$('panel');if(on){if(innerWidth<1240)$('box').scrollIntoView({block:'start',behavior:CALM?'auto':'smooth'});else p.scrollTop=0}else if(w<700||innerWidth<1240)p.scrollIntoView({block:'nearest',behavior:CALM?'auto':'smooth'});else p.scrollTop=0}
function show(i){stop();ssn=0;open=null;flying=false;zoom.scaleExtent([1,view==='world'?60:36]);pick=S[i];$('hits').hidden=true;const far=pick.loc.some(l=>l[0]===0?!P[l[1]].xy:(l[0]===2||inCA(l[1]))&&!geo.mid[l[1]]);const vis=pick.loc.some(l=>l[0]<3);if(vis&&view!=='world'&&far&&!pick.tm){go('world');card();return}if(view==='pp'&&vis){go('us');card();return}card();frame();draw();if(innerWidth<1240)$('box').scrollIntoView({block:'center',behavior:CALM?'auto':'smooth'})}
function frame(){const A=spots(pick);if(!A.length)return draw();const x=d3.extent(A,a=>a.x),y=d3.extent(A,a=>a.y),k=Math.max(1,Math.min(A.every(a=>a.ring)?2:view==='world'?6:4,.62*Math.min(w/(x[1]-x[0]||1),h/(y[1]-y[0]||1))));d3.select(cv).transition().duration(CALM?0:500).call(zoom.transform,d3.zoomIdentity.translate(w/2,h/2).scale(k).translate(-(x[0]+x[1])/2,-(y[0]+y[1])/2))}
function unpick(){pick=null;trail=[];$('off').hidden=false;panel();if(!sel&&!fic)reset();else enter();draw()}
$('panel').onclick=e=>{const a=e.target.closest('[data-f]');if(a){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const li=a.closest('li');return filter(a.dataset.f,a.dataset.v,pick||S[+li.querySelector('[data-show]').dataset.show])}
  const b=e.target.closest('button');if(!b){const r=e.target.closest('[data-row]');if(r)season(+r.dataset.row);return}if(b.dataset.go)return visit(b.dataset.go,b.dataset.in);if(b.dataset.mode){mode=b.dataset.mode;limit=few1();return panel()}if('fam'in b.dataset){fam=fam?0:1;const m=mode;apply();mode=m;panel();setHash();return document.querySelector('[data-fam]')?.focus({preventScroll:true})}if('clear'in b.dataset){net=genre=nar='';mode='places';apply();return setHash()}
  if(b.dataset.ssn)return season(+b.dataset.ssn);if(b.dataset.nb||'nall'in b.dataset){const q=b.dataset.nb;if(q)pickHood(q);else{sel.all=1;panel()}return[...document.querySelectorAll('[data-nb]')].find(e=>e.dataset.nb===q)?.focus({preventScroll:true})}
  if(b.id==='bk'){if(pick&&trail.length)show(trail.pop());else if(pick)unpick();else if(sel?.old){const o=sel.old;sel=o.sel;fic=o.fic;show(o.show);trail=o.trail}else{sel=fic=null;limit=few1();panel();reset();draw()}}else if(b.id==='mo'){limit+=200;panel()}else if(b.dataset.show){if(pick)trail.push(pick.i);else trail=[];show(+b.dataset.show)}else if(b.dataset.state)choose('s'+b.dataset.state);else if(b.dataset.place){const m=[...marks,...rings].find(m=>m.key===b.dataset.place);if(m)d3.select(cv).transition().duration(CALM?0:450).call(zoom.translateTo,m.x,m.y);choose(b.dataset.place)}};
$('panel').onchange=e=>{if(e.target.id==='ord'){order=e.target.value;limit=few1();panel();$('ord')?.focus({preventScroll:true})}};
function at(e){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  if(view==='pp'){if(T.k<=9){const q=[geo.dc[0]*T.k+T.x,geo.dc[1]*T.k+T.y];if(Math.hypot(x-q[0],y-q[1])<20)return{key:'sDC',name:SN.DC}}const px=(x-T.x)/T.k,py=(y-T.y)/T.k;ctx.setTransform(1,0,0,1,0,0);const L=geo.land.findLast(l=>ctx.isPointInPath(l.p,px,py));return L&&POP[L.k]?{key:'s'+L.k,name:SN[L.k]}:null}
  let best=null,bs=1e9;for(const m of shown){if(!m.n||m.sx===undefined)continue;const r=m.held?9:m.r,d=Math.hypot(x-m.sx,y-m.sy);const s=m.ring?Math.abs(d-r)<7?Math.abs(d-r)+4:d<Math.max(9,r)?r+12:1e9:d<=r?Math.max(d*.15,r*.35):d-r<13?(d-r)+3:1e9;if(s<bs){bs=s;best=m}}return bs<200?best:null}
let down;cv.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
cv.addEventListener('click',e=>{if(!S||down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)return;const m=at(e);if(m?.hood)pickHood(m.hood);else if(m)choose(m.key);else if(pick)unpick();else if(open){if(sel?.nb)pickHood(sel.nb)}else if(sel){sel=null;panel();draw()}});
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!S)return;const m=at(e),t=$('tip');cv.style.cursor=m?'pointer':'';if(!m||e.buttons){t.hidden=true;return}t.hidden=false;const s=view==='pp'&&stat[m.key.slice(1)];t.textContent=s?`${m.name}: ${fmt(s.n)} shows`+(few(s)?'':`, ${s.q.toFixed(2)} of an even share`):`${m.name}: ${fmt(m.n)} ${m.n===1?'show':'shows'}${m.ring?', fictional or nonspecific place':''}`;const b=$('box').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;t.style.left=Math.min(x+14,w-t.offsetWidth-6)+'px';t.style.top=Math.max(4,y-t.offsetHeight-10)+'px'});
cv.addEventListener('pointerleave',()=>$('tip').hidden=true);
const nz=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s*&\s*/g,' and ');
$('q').oninput=e=>{const q=nz(e.target.value.trim()),el=$('hits');if(!S||q.length<2){el.hidden=true;return}const r=[];for(const x of S){const t=x.nt??=nz(x.t),i=t.indexOf(q);if(i>=0)r.push([t===q?0:i===0||t.startsWith('the '+q)?1:t[i-1]===' '?2:3,x])}r.sort((a,b)=>a[0]-b[0]||a[1].t.length-b[1].t.length||a[1].s-b[1].s);el.innerHTML=r.length?r.slice(0,12).map(([,x])=>`<button data-show="${x.i}"><b class="nm">${esc(x.t)}</b> <small>${esc([x.s||'',x.net].filter(Boolean).join(', '))}</small><small class="pl">${esc(where(x))}</small></button>`).join(''):'<button disabled>No show by that name in Main</button>';el.hidden=false};
$('q').onkeydown=e=>{if(e.key==='Enter'){$('hits').querySelector('[data-show]')?.click()}if(e.key==='Escape')$('hits').hidden=true};
$('hits').onclick=e=>{const b=e.target.closest('[data-show]');if(b){trail=[];show(+b.dataset.show);$('q').blur()}};document.addEventListener('click',e=>{if(!e.target.closest('.srch'))$('hits').hidden=true});

// ---------- views
const VN={'per-person':'pp',world:'world'},press=()=>{for(const t of['us','pp','world'])$('t-'+t).setAttribute('aria-pressed',t===view)};
function setHash(push){const h=hash(net,genre,nar)+(net&&fam?'&names=all':'');try{if(location.hash!==h)history[push?'pushState':'replaceState'](null,'',h)}catch{}}
function readHash(){const[v,...r]=location.hash.slice(1).split('&'),q=new URLSearchParams(r.join('&').replace(/\+/g,'%2B'));view=VN[v]||'us';const has=(s,x)=>[...$(s).options].some(o=>o.value===x)?x:'';net=has('net',q.get('network')||'');fam=q.get('names')==='all'?1:0;genre=has('genre',q.get('genre')||'');nar=['narrative','non-narrative'].find(v=>v===q.get('setting'))||'';mode=any()?'shows':'places';press()}
function go(v){view=v;sel=open=null;if(!pick)fic=null;limit=few1();press();setHash();if(w)build()}
for(const t of['us','pp','world'])$('t-'+t).onclick=()=>{if(t==='pp')pick=null;go(t);if(pick)card()};
function route(){readHash();menus();size()}
addEventListener('hashchange',()=>{if(S){const v=view;readHash();sel=null;apply();if(v!==view&&w)build()}});

// ---------- below the map
// counts the shows the filters and years leave in, and steps aside while one show is open
function offmap(){$('off').hidden=!!pick;const b=[0,0,0,0],f=new Map;let n=0;S.forEach(x=>{if(!act[x.i])return;n++;const A=x.loc.filter(l=>here(l));b[Math.min(...(A.length?A:x.loc).map(l=>l[0]))]++;A.forEach(l=>{if(l[0]===3&&l[5])l[5].split('; ').forEach(n=>{const v=f.get(n);if(!v)f.set(n,[x.i]);else if(!v.includes(x.i))v.push(x.i)})})});
  const m=d3.max(b)||1,q=n?1-b[0]/n:0,k=Math.round(1/q),W3=['','','two','three','four','five','six','seven','eight','nine','ten'];
  $('exact').textContent=!n?'No shows match':!b[0]?'None of these shows has an exact address':b[0]===n?'Every one has an exact address':q<.55&&k<11&&Math.abs(1/q-k)<.25?`One show in ${W3[k]} has no exact address`:`${Math.max(1,Math.round(100*q))}% have no exact address`;
  const yrs=y0===FIRST&&y1===LAST?'':y0===y1?`on air in ${y0}`:`on air from ${y0} to ${y1}`;$('what').textContent=any()||yrs?`Counting ${fmt(n)} ${n===1?'show':'shows'}: ${[fname(),yrs].filter(Boolean).join(', ')}.`:`Counting all ${fmt(n)} shows.`;
  $('prec').innerHTML=['have a city, and a dot','have a state or province but no real city, and share its ring','have a country but no real city, and share its ring on the world map','are fictional or too vague to place'].map((t,i)=>`<div><b>${fmt(b[i])}</b><span>${b[i]===1?t.replace('have','has').replace('are ','is ').replace('and share ','and shares '):t}</span><i style="width:${100*b[i]/m}%"></i></div>`).join('');
  const L=d3.sort([...f],d=>-d[1].length,d=>d[0]);const put=n=>$('fic').innerHTML=L.slice(0,n).map(([k,v])=>`<button data-show="${v[0]}">${esc(k)}${v.length>1?' '+v.length:''}</button>`).join('')+(n<L.length?`<button id="fm">Show all ${fmt(L.length)}</button>`:'');put(innerWidth<700?24:44);if(!L.length)$('fic').innerHTML='<p>None among these shows.</p>';
  $('fic').onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='fm')return put(L.length);const v=f.get(L[[...$('fic').children].indexOf(t)][0]);if(v.length===1)show(v[0]);else{pick=sel=null;limit=few1();fic={name:L[[...$('fic').children].indexOf(t)][0],ids:v};panel();draw()}$('panel').scrollIntoView({block:'start',behavior:CALM?'auto':'smooth'})}}
}
