const GEN=[
 {k:'sf',name:'Science fiction',short:'Sci-fi'},
 {k:'hero',name:'Superhero',short:'Superhero'},
 {k:'act',name:'Action & adventure',short:'Action'},
 {k:'thr',name:'Thriller & mystery',short:'Thriller'},
 {k:'dra',name:'Drama & history',short:'Drama'},
 {k:'mus',name:'Music & romance',short:'Music'},
 {k:'com',name:'Comedy',short:'Comedy'},
 {k:'fan',name:'Fantasy & family',short:'Fantasy'},
 {k:'anim',name:'Animation',short:'Animation'},
 {k:'doc',name:'Documentary',short:'Docs'}];
const NS='http://www.w3.org/2000/svg',PI=Math.PI,TAU=2*PI;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stars=r=>'★'.repeat(Math.floor(r))+(r%1?'½':'');
const half=r=>(r>=1?Math.floor(r):'')+(r%1?'½':'');
const el=(tag,a={},kids)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(kids)for(const c of kids)e.appendChild(c);return e};
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const shuffle=(a,rand)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* per-genre numbers */
function setFilms(list){GEN.forEach((g,i)=>{
  g.i=i;g.arms=[];g.films=list.filter(f=>f.g===g);
  g.n=g.films.length;g.out=g.films.filter(f=>f.r>=3.5).length;g.inn=g.films.filter(f=>f.r<=2).length;
  g.avg=g.n?g.films.reduce((s,f)=>s+f.r,0)/g.n:0;g.five=g.films.filter(f=>f.r===5);
});}
const pct=(a,b)=>Math.round(a/b*100)+'%';

/* shared ink filters */
function defs(svg,id,sigma,box=[-500,-500,1000,1000]){
  const d=el('defs'),B=`filterUnits="userSpaceOnUse" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}"`;
  /* ink: drops fuse (blur + hard alpha threshold), then edges wander slightly; crisp, no halo */
  d.innerHTML=`<filter id="${id}-ink" ${B} color-interpolation-filters="sRGB">
     <feGaussianBlur in="SourceGraphic" stdDeviation="${sigma}" result="b"/>
     <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.09 0 0 0 0 0.094 0 0 0 0 0.102 0 0 0 21 -9" result="g"/>
     <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="7" result="t"/>
     <feDisplacementMap in="g" in2="t" scale="11" xChannelSelector="R" yChannelSelector="G" result="d"/>
     <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="1" seed="9" result="t2"/>
     <feDisplacementMap in="d" in2="t2" scale="1.4" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  svg.appendChild(d);return d;
}
const arcPath=(r,a0,a1)=>{const x0=r*Math.cos(a0),y0=r*Math.sin(a0),x1=r*Math.cos(a1),y1=r*Math.sin(a1);return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1-a0>PI?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`};
const arcPathRev=(r,a0,a1)=>{const x0=r*Math.cos(a0),y0=r*Math.sin(a0),x1=r*Math.cos(a1),y1=r*Math.sin(a1);return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${a1-a0>PI?1:0} 0 ${x0.toFixed(1)} ${y0.toFixed(1)}`};

/* curved genre labels on a guide arc, sized in real pixels */
function labels(svg,id,arcs){
  const old=svg.querySelector('.labels');if(old)old.remove();
  const scale=(svg.clientWidth||800)/1000,narrow=svg.clientWidth<520;
  const fs=(narrow?13:15)/scale,RG=404,RB=420;
  const g=el('g',{class:'labels'}),d=el('defs');g.appendChild(d);
  arcs.forEach(({gen,a0,a1})=>{
    g.appendChild(el('path',{class:'guide',d:arcPath(RG,a0+0.012,a1-0.012)}));
    for(const a of [a0])g.appendChild(el('path',{class:'guide',d:`M${(RG-7)*Math.cos(a)} ${(RG-7)*Math.sin(a)}L${(RG+7)*Math.cos(a)} ${(RG+7)*Math.sin(a)}`}));
    const ac=(a0+a1)/2,bottom=Math.sin(ac)>0.05,span=0.9;
    const pid=`${id}-lp-${gen.k}`;
    d.appendChild(el('path',{id:pid,d:bottom?arcPathRev(RB+fs*0.74,ac-span,ac+span):arcPath(RB,ac-span,ac+span)}));
    const t=el('text',{class:'lab','data-k':gen.k,'font-size':fs.toFixed(1),tabindex:0,role:'button','aria-label':gen.name+', '+gen.n+' films'});
    const tp=el('textPath',{href:'#'+pid,startOffset:'50%','text-anchor':'middle'});
    const room=(a1-a0)*RB*0.98+fs*0.6,wd=t=>t.length*0.56*fs;
    const full=!narrow&&wd(gen.name)<=room;
    tp.textContent=full?gen.name:gen.short;
    if(wd(tp.textContent+'  '+gen.n)<=room&&!narrow){const c=el('tspan',{class:'cnt','font-size':(fs*0.8).toFixed(1)});c.textContent='  '+gen.n;tp.appendChild(c)}
    t.appendChild(tp);g.appendChild(t);
  });
  svg.appendChild(g);
}

/* ===== Logogram I: every film is a drop ===== */
const R=218,STEP=42,STEPI=31,A0=150,DR=6.2,DRN=5.4,KS=16;
const L1=[];
/* curve families for the arms; shape carries no data, only distance along an arm does */
const CURVES=[
 (c,r)=>{const a=0.95+r()*0.5;return u=>a*u},                                  // steady arc
 (c,r)=>{const a=2.4+r()*0.9;return u=>a*Math.pow(u,2.6)},                     // late hook
 (c,r)=>{const a=1.25+r()*0.4;return u=>a*Math.sin(1.8*PI*u)*0.8},            // S-bend
 (c,r)=>{const a=0.9+r()*0.4;return u=>a*(1-Math.pow(1-u,3))},               // early bend, then straight
 (c,r)=>{const p=r()*TAU;return u=>0.42*Math.sin(TAU*1.4*u+p)-0.42*Math.sin(p)}   // nearly straight, slight wave
];
const SHAPES=(()=>{const r=rng(7781);let deal;
  for(let tries=0;tries<200;tries++){
    deal=shuffle([...Array(20)].map((_,i)=>i%CURVES.length),r);
    let ok=true;for(let i=0;i<20;i++){const j=(i+2)%20;if(deal[i]===deal[j])ok=false}
    if(ok)break}
  return deal.map(t=>({f:CURVES[t](0,r),dir:r()<0.5?-1:1,sweep:(r()-0.5)*0.9,t}))})();
function layout1(){
  const rand=rng(20161111);
  let a=-110*PI/180-PI/GEN.length;
  for(const g of GEN){
    const arc=TAU/GEN.length;g.a0=a;g.a1=a+arc;g.ac=a+arc/2;a+=arc;
    const sgn=g.i%2?1:-1;
    // neutral films ride the ring
    const neu=shuffle(g.films.filter(f=>f.r===2.5||f.r===3),rand);
    const band=neu.length*A0/(arc*R)*0.5;
    neu.forEach((f,i)=>{const th=g.a0+arc*((i+0.5+(rand()-0.5)*0.7)/neu.length);const rr=R+(f.r===3?3:-3)+(rand()-0.5)*band;
      f.th=th;f.px=rr*Math.cos(th);f.py=rr*Math.sin(th);f.sx=R*Math.cos(th);f.sy=R*Math.sin(th);f.k=0;L1.push(f)});
    // arms: outward for 3.5+, inward for 2 and below
    for(const inward of [false,true]){
      const th0=g.ac+(inward?-0.2:0.13)*arc*sgn,r0=R;
      const sh=SHAPES[g.i*2+(inward?1:0)],amp=inward?0.75:1;
      const pts=[];let x=r0*Math.cos(th0),y=r0*Math.sin(th0);const base=(inward?th0+PI:th0)+sh.sweep*amp;
      const st=inward?STEPI:STEP;
      for(let s=0;s<=4*st+12;s++){const h=base+sh.dir*amp*sh.f(s/(4*st));pts.push([x,y,h]);x+=Math.cos(h);y+=Math.sin(h)}
      const at=s=>pts[Math.max(0,Math.min(pts.length-1,Math.round(s)))];
      const arm={pts,len:0,inward};(g.arms=g.arms||[]).push(arm);
      for(let k=1;k<=4;k++){
        const rating=inward?2.5-0.5*k:3+0.5*k;
        const fs=shuffle(g.films.filter(f=>f.r===rating),rand),n=fs.length,W=n*A0/st;
        fs.forEach((f,j)=>{
          const u=n===1?0.5:0.1+0.8*halton(j+1,2),v=n===1?0.5:halton(j+1,3);
          const s=(k-1)*st+u*st,b=(v-0.5)*W+(rand()-0.5)*2;arm.len=Math.max(arm.len,s);
          const p=at(s);f.px=p[0]-Math.sin(p[2])*b;f.py=p[1]+Math.cos(p[2])*b;
          const q=at(0);f.sx=q[0];f.sy=q[1];f.k=k;L1.push(f);
        });
      }
    }
  }
}

const g1=$('g1');
const poly=ps=>'M'+ps.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
/* ring width: each neutral film lays down the same ink as any other film, spread along the ring */
let NEUF=[];const KH=A0/(KS*Math.sqrt(TAU));
const ringW=a=>{let w=0;for(const f of NEUF){const d=(((a-f.th+PI)%TAU+TAU)%TAU-PI)*R;if(d>-4*KS&&d<4*KS)w+=KH*Math.exp(-d*d/(2*KS*KS))}return w};
function draw1(){
  defs(g1,'i1',4.2);
  const ink=el('g');g1.appendChild(ink);
  for(const g of GEN){
    const wrap=el('g',{class:'gk',id:'i1-'+g.k});
    const gr=el('g',{filter:'url(#i1-ink)',fill:'#17181A'});
    const N=Math.ceil((g.a1-g.a0+0.04)/0.004),o=[],inn=[];
    for(let j=0;j<=N;j++){const a=g.a0-0.02+j*(g.a1-g.a0+0.04)/N,w=ringW(a);o.push([(R+w/2)*Math.cos(a),(R+w/2)*Math.sin(a)]);inn.push([(R-w/2)*Math.cos(a),(R-w/2)*Math.sin(a)])}
    gr.appendChild(el('path',{d:poly(o.concat(inn.reverse()))}));
    // each arm is one tapering stroke of solid ink, fused with the films' drops
    for(const a of g.arms){if(!a.len)continue;const L=Math.round(a.len),l=[],r=[];
      for(let s=0;s<=L;s++){const p=a.pts[s],w=5.6+6.4*Math.pow(1-s/L,1.4);l.push([p[0]-Math.sin(p[2])*w/2,p[1]+Math.cos(p[2])*w/2]);r.push([p[0]+Math.sin(p[2])*w/2,p[1]-Math.cos(p[2])*w/2])}
      gr.appendChild(el('path',{d:poly(l.concat(r.reverse()))}))}
    for(const f of g.films){f.el=el('circle',{cx:f.px.toFixed(1),cy:f.py.toFixed(1),r:f.k?DR:DRN});gr.appendChild(f.el)}
    wrap.appendChild(gr);ink.appendChild(wrap);
  }
  g1.appendChild(el('circle',{class:'pick',r:11,cx:0,cy:0,visibility:'hidden',id:'pick1'}));
  labels(g1,'i1',GEN.map(gen=>({gen,a0:gen.a0,a1:gen.a1})));
}

/* ink being thrown outward from the ring, once */
function animate(){if(reduced)return;
  const T=1900,t0=performance.now(),ease=t=>1-Math.pow(1-t,3);
  for(const f of L1)f.el.setAttribute('cx',f.sx),f.el.setAttribute('cy',f.sy);
  const step=now=>{const t=Math.min(1,(now-t0)/T);
    for(const f of L1){const d=f.k*0.07,e=ease(Math.max(0,Math.min(1,(t-d)/(1-0.28))));f.el.setAttribute('cx',(f.sx+(f.px-f.sx)*e).toFixed(1));f.el.setAttribute('cy',(f.sy+(f.py-f.sy)*e).toFixed(1))}
    if(t<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}

/* highlight a genre in both logograms */
let pinned=null;
function hi(k){
  for(const svg of [g1]){svg.classList.toggle('dim',!!k);for(const e of svg.querySelectorAll('.gk'))e.classList.toggle('on',!!k&&e.id.endsWith('-'+k));for(const t of svg.querySelectorAll('.lab'))t.classList.toggle('on',t.dataset.k===k)}
}
const pin=k=>{pinned=pinned===k?null:k;hi(pinned);if(pinned&&window.profileFilter)window.profileFilter({t:'genre',v:pinned})};
document.addEventListener('click',e=>{const t=e.target.closest('[data-k]');if(t&&(t.classList.contains('gbtn')||t.closest('.lab')))pin(t.dataset.k||t.closest('.lab').dataset.k)});
document.addEventListener('keydown',e=>{const t=e.target.closest&&e.target.closest('.lab');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pin(t.dataset.k)}});
document.addEventListener('pointerover',e=>{const t=e.target.closest&&e.target.closest('.lab,.gbtn,#ledger tr[data-k]');if(t&&e.pointerType==='mouse')hi(t.dataset.k)});
document.addEventListener('pointerout',e=>{const t=e.target.closest&&e.target.closest('.lab,.gbtn,#ledger tr[data-k]');if(t&&e.pointerType==='mouse')hi(pinned)});

/* film tooltips */
const tip=$('lgtip');
const showTip=(html,x,y)=>{tip.innerHTML=html;tip.hidden=false;let l=x+14,t=y-tip.offsetHeight-12;if(l+tip.offsetWidth>innerWidth-8)l=x-tip.offsetWidth-14;if(t<8)t=y+16;tip.style.left=Math.max(8,l)+'px';tip.style.top=t+'px'};
const hide=()=>{tip.hidden=true;$('pick1').setAttribute('visibility','hidden')};
function hover(svg,list,X,Y,pick,radius,fallback){
  return e=>{
    if(e.target.closest('.lab')){hide();return}
    const m=svg.getScreenCTM();if(!m)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
    const tol=Math.max(radius,16/((svg.clientWidth||800)/1000));
    let best=null,bd=tol*tol;
    for(const f of list){const dx=f[X]-p.x,dy=f[Y]-p.y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=f}}
    const pk=$(pick);
    if(best){pk.setAttribute('cx',best[X]);pk.setAttribute('cy',best[Y]);pk.setAttribute('visibility','visible');
      showTip(`<b>${esc(best.t)}</b> (${best.y})<br>${stars(best.r)} · ${esc(best.g.name)}`,e.clientX,e.clientY);return}
    pk.setAttribute('visibility','hidden');
    const g=fallback&&fallback(p);
    if(g)showTip(`<b>${esc(g.name)}</b> · ${g.n} films · average ${g.avg.toFixed(2)}★<br>${pct(g.out,g.n)} above neutral · ${pct(g.inn,g.n)} below`,e.clientX,e.clientY);else tip.hidden=true;
  }
}
const genreAt=(p,key0)=>{const r=Math.hypot(p.x,p.y);if(r<110||r>400)return null;const a=Math.atan2(p.y,p.x);return GEN.find(g=>{const d=((a-g.a0)%TAU+TAU)%TAU;return d<g.a1-g.a0})};
const h1=hover(g1,L1,'px','py','pick1',9,p=>genreAt(p,'a0'));
g1.addEventListener('pointermove',h1);g1.addEventListener('pointerdown',h1);g1.addEventListener('pointerleave',hide);
addEventListener('scroll',hide,{passive:true});

/* keep labels at real pixel size */
let lw1=0;
const ro=new ResizeObserver(()=>{
  if(Math.abs(g1.clientWidth-lw1)>4){lw1=g1.clientWidth;labels(g1,'i1',GEN.map(gen=>({gen,a0:gen.a0,a1:gen.a1})));hi(pinned)}
});
ro.observe(g1);

/* live data from the profile: every rated film with a genre becomes a drop */
const GMAP=/*GENRES*/;
const normT=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const BYK=Object.fromEntries(GEN.map(g=>[g.k,g]));
let first=true,lastSig='';
window.LG={genreOf:(t,y)=>GMAP[normT(t)+'|'+y],name:k=>BYK[k]?BYK[k].name:k};
window.drawLogogram=films=>{
  const list=[];let miss=0;
  for(const f of films){const k=GMAP[normT(f.t)+'|'+f.y];if(k)list.push({t:f.t,y:f.y,r:f.r,g:BYK[k]});else miss++}
  const sig=list.map(f=>f.t+f.y+f.r).join('|')+miss;
  if(sig===lastSig)return;lastSig=sig;
  setFilms(list);L1.length=0;g1.innerHTML='';layout1();NEUF=L1.filter(f=>!f.k);draw1();
  if(first){animate();first=false}
  hi(pinned);lw1=g1.clientWidth;
  g1.setAttribute('aria-label','Logogram of '+list.length+' rated films in ten genres. Outward arms are films rated 3.5 stars or more, the ring is neutral, inward drips are 2 stars or less.');
  $('lgmiss').textContent=miss?miss+(miss===1?' new film':' new films')+' awaiting a genre':'';
};
if(window.profileFilms)window.drawLogogram(window.profileFilms);
