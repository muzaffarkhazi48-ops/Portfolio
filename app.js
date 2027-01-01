const $=s=>document.querySelector(s);
const BASE=location.origin+location.pathname.replace(/[^/]*$/,"");
const liveUrl=u=>BASE+"?u="+encodeURIComponent(u);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const safe=u=>/^(https?:\/\/|mailto:)/i.test(u||"")?esc(u):"#";
async function api(action,body={}){
  const r=await fetch("/api",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...body})}),j=await r.json();
  if(j.error)throw Error(j.error);
  return j.result;
}
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),4000)}
const run=f=>async e=>{e?.preventDefault();try{await f(e)}catch(x){toast(x.message)}};

const THEMES={zindadil:["#070a18","#f6f3ef","#ffffff12","#22c3ff","body:before{content:'';position:fixed;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#22c3ff,#ff4d8d,#ffb07a)}header{text-align:center}.av{width:min(320px,90%);height:auto;border-radius:32px;border:1px solid #ffffff38;box-shadow:0 0 50px #22c3ff44}h1{text-transform:uppercase;letter-spacing:.08em;background:linear-gradient(90deg,#22c3ff,#ff4d8d,#ffb07a);-webkit-background-clip:text;color:transparent}.c,.btn{border:1px solid #ffffff38;box-shadow:inset 0 1px 1px #ffffff50}","Outfit"],dark:["#101014","#eeeeee","#1b1b22","#a78bfa"],glass:["linear-gradient(135deg,#1e1b4b,#0f766e)","#ffffff","#ffffff1a","#7dd3fc"],neon:["#07000f","#f5f3ff","#170a2b","#ff3df2"],terminal:["#000000","#55ff77","#061406","#aaffaa"],light:["#ffffff","#1c1c1c","#f3f4f6","#1d4ed8"],gradient:["linear-gradient(160deg,#7c2d6f,#1d3a8a)","#ffffff","#00000040","#fbbf24"],
developer:["#f6f8fb","#0f1f33","#ffffff","#0b7fc0",".av{width:260px;height:320px;border-radius:200px 200px 24px 24px;box-shadow:12px 12px 0 var(--ac);object-position:top}.btn{background:#f5b83d;color:#1b1400}","Bricolage Grotesque"],
goldstudio:["#faf9f6","#202020","#ffffff","#b88a32","header{text-align:center}h1{letter-spacing:-2px}.c{border:1px solid #eee8dc;box-shadow:0 12px 35px #4a361014}h2{color:var(--ac)}",""],
codeforge:["#f7f8fa","#0b0d12","#ffffff","#8a6d1f","h1,h2{font-family:'DM Serif Display',serif;font-weight:400}.c{border:1px solid #e4e7ed}.chat{background:#0e1117;color:#e2e8f0;font-family:monospace;padding:16px;border-radius:14px}","Inter"],
liquid:["#08090c","#f8f9fb","#ffffff12","#ffffff","body:before,body:after{content:'';position:fixed;z-index:-1;width:60vw;height:60vw;border-radius:50%;background:#ffffff26;filter:blur(90px);top:-20vw;left:-15vw;animation:drift 14s infinite alternate}body:after{top:auto;left:auto;right:-20vw;bottom:-20vw}@keyframes drift{to{transform:translate(9vw,8vh) scale(1.2)}}.c,.btn{border:1px solid #ffffff30;backdrop-filter:blur(20px)}.btn{background:#fff;color:#101114}","Inter"],
aurora:["linear-gradient(140deg,#03121f,#0b3b3a,#241047)","#ecfeff","#ffffff14","#5eead4","h1{background:linear-gradient(90deg,#5eead4,#c084fc,#f472b6);-webkit-background-clip:text;color:transparent}.c{border-left:3px solid var(--ac)}","Space Grotesk"],
brutal:["#ffe66d","#111111","#ffffff","#b91c5c",".c,.chat,.btn,.av{border:3px solid #111;border-radius:0;box-shadow:6px 6px 0 #111}.btn{background:#111;color:#fff}h1{text-transform:uppercase}","Space Grotesk"]};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||"")?c:"";
const img=u=>u=="muzaffar.jpg"?location.origin+"/muzaffar.jpg":/^data:image\/(jpeg|png|webp);base64,[a-z0-9+\/=]+$/i.test(u||"")?u:safe(u);
function render(p){
  const d=p.data||{},T=THEMES[p.template]||THEMES.dark,[, , , ,css="",font=""]=T;
  const bg=hex(d.cbg)||T[0],fg=hex(d.cfg)||T[1],card=hex(d.ccard)||T[2],ac=hex(d.cac)||T[3];
  const f=["Outfit","Inter","Poppins","Space Grotesk","Playfair Display","Bricolage Grotesque","JetBrains Mono"].includes(d.font)?d.font:font;
  const link=(h,t,c="")=>`<a class="${c}" target="_blank" rel="noopener" href="${safe(h)}">${t}</a>`;
  const list=k=>d[k]||[];
  const sec=(k,def,h)=>h?`<section><h2>${esc(d["t_"+k]||def)}</h2>${h}</section>`:"";
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.name)}</title>${f||p.template=="codeforge"?`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&${f?"family="+f.replace(/ /g,"+"):""}&display=swap">`:""}<style>
:root{--ac:${ac}}body{margin:0;background:${bg} fixed;color:${fg};font:16px/1.6 ${f?`'${f}',`:""}${p.template=="terminal"?"monospace":"system-ui"};overflow-wrap:anywhere}main{max-width:820px;margin:auto;padding:24px}section{margin-top:48px}section,header{animation:up .6s both}@keyframes up{from{opacity:0;transform:translateY(14px)}}
h1{font-size:clamp(2.4rem,9vw,4.4rem);line-height:1.1;margin:16px 0}a{color:var(--ac)}.btn{display:inline-block;padding:10px 18px;margin:6px 8px 0 0;border-radius:30px;background:${card};text-decoration:none;font-weight:600;transition:.2s}.btn:hover,.c:hover{transform:translateY(-3px)}
.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.c{background:${card};padding:16px;border-radius:16px;transition:.2s;margin-bottom:10px}img{max-width:100%;border-radius:12px}.av{width:120px;height:120px;object-fit:cover;border-radius:50%}.chat p{background:${card};padding:10px 14px;border-radius:16px;width:fit-content;animation:up .5s both}.chat p.q{margin-left:auto;border:1px solid var(--ac)}.b{height:8px;background:var(--ac);border-radius:8px;animation:g 1s both}@keyframes g{from{width:0}}footer{margin-top:56px;font-size:.85rem}
${css}@media(prefers-reduced-motion){*,body:before,body:after{animation:none!important;transition:none!important}}</style><main>
<header>${d.avatar?`<img class="av" alt="" src="${img(d.avatar)}">`:""}<h1>${esc(p.name)}</h1><p>${esc(d.tagline)}<br>${esc(d.location)}</p><p>${esc(d.bio)}</p>${d.btn_url?link(d.btn_url,esc(d.btn_text||"Contact me"),"btn"):""}${list("links").map(l=>link(l.url,esc((l.icon||"")+" "+(l.label||"")),"btn")).join("")}</header>
${list("chat").length?`<section class="chat">${list("chat").map((c,i)=>`<p class="q" style="animation-delay:${i*1.2}s">${esc(c.question)}</p><p style="animation-delay:${i*1.2+.6}s">${esc(c.answer)}</p>`).join("")}</section>`:""}
${sec("about","About",d.about&&`<p>${esc(d.about)}</p>`)}
${sec("skills","Skills",list("skills").map(s=>`<p>${esc(s.name)}</p>${s.level?`<div class="b" style="width:${Math.min(100,+s.level||0)}%"></div>`:""}`).join(""))}
${list("projects").length?sec("projects","Projects",`<div class="grid">${list("projects").map(x=>`<div class="c">${x.image?`<img alt="" src="${safe(x.image)}">`:""}<h3>${esc(x.title)}</h3><p>${esc(x.description)}</p>${x.url?link(x.url,"View project"):""}</div>`).join("")}</div>`):""}
${sec("history","Experience and education",list("history").map(x=>`<div class="c"><b>${esc(x.role)}</b>, ${esc(x.place)}<br>${esc(x.years)}<p>${esc(x.details)}</p></div>`).join(""))}
${sec("contact","Contact",list("contact").map(c=>`<p>${esc(c.label)}: ${c.url?link(c.url,esc(c.value)):esc(c.value)}</p>`).join(""))}
<footer><b>${esc(p.id)}</b><br>Made with Zindadil Portfolio Maker. ${link("https://t.me/zindadil07","Support")} and ${link("https://t.me/zindadilcore","Community")}</footer></main>`;
}
const LISTS={chat:["question","answer"],links:["label","url","icon"],skills:["name","level"],projects:["title","description","url","image"],history:["role","place","years","details"],contact:["label","value","url"]};

const page=document.body.dataset.page;
if(page=="home"){
  const u=new URLSearchParams(location.search).get("u");
  if(u)location.replace("portfolio.html?u="+encodeURIComponent(u));
  $("#previews").innerHTML=Object.entries(THEMES).map(([n,t])=>`<div class="glass" style="background:${t[0]};color:${t[1]}"><b style="color:${t[3]}">${n}</b></div>`).join("");
  $("#auth").onsubmit=run(async e=>{
    const f=e.target,b=e.submitter;b.disabled=true;
    try{localStorage.zd=await api(b.value=="new"?"register":"login",{email:f.email.value,password:f.password.value});location.href="dashboard.html"}finally{b.disabled=false}
  });
}
if(page=="view")run(async()=>{
  const u=new URLSearchParams(location.search).get("u")||location.pathname.slice(1),p=await api("view",{u});
  if(!p){$("#msg").innerHTML='Portfolio not found. <a href="index.html">Create yours</a>';return}
  document.title=p.name;$("#frame").srcdoc=render(p);$("#frame").hidden=false;$("#msg").remove();
})();
if(page=="dash")run(async()=>{
  const session=localStorage.zd,user=session&&await api("me",{session}).catch(()=>null);
  if(!user){location.href="index.html";return}
  const d=user.data,f=$("#form");
  const field=(attr,label,v,area)=>`<label>${label}${area?`<textarea ${attr}>${esc(v)}</textarea>`:`<input ${attr} value="${esc(v)}">`}</label>`;
  function draw(){
    f.innerHTML=`<label>What name do you want in your URL?<input data-u="username" value="${esc(user.username)}" maxlength="20"></label><label>Template<select data-u="template">${Object.keys(THEMES).map(t=>`<option ${t==user.template?"selected":""}>${t}</option>`).join("")}</select></label>`
    +field('data-u="name"',"Name",user.name)
    +["tagline","avatar","location","bio","about"].map(k=>field(`data-d="${k}"`,k=="avatar"?"Avatar image URL":k,d[k],k=="about")).join("")
    +`<label>Upload photo<input type="file" id="photo" accept="image/*"></label>`
    +["btn_text","btn_url","t_about","t_skills","t_projects","t_history","t_contact"].map(k=>field(`data-d="${k}"`,{btn_text:"Main button text",btn_url:"Main button link"}[k]||k.slice(2)+" heading",d[k])).join("")
    +`<label>Font<select data-d="font">${["","Outfit","Inter","Poppins","Space Grotesk","Playfair Display","Bricolage Grotesque","JetBrains Mono"].map(x=>`<option value="${x}" ${x==(d.font||"")?"selected":""}>${x||"Template default"}</option>`).join("")}</select></label>`
    +[["cbg","Background",0],["cfg","Text",1],["ccard","Card",2],["cac","Accent",3]].map(([k,l,i])=>`<label>${l} colour<input type="color" data-d="${k}" value="${hex(d[k])||hex((THEMES[user.template]||THEMES.dark)[i])||"#222222"}"></label>`).join("")+`<button type="button" data-reset="1">Reset colours</button>`
    +Object.entries(LISTS).map(([k,cols])=>`<h3>${k}</h3>${(d[k]||[]).map((row,i)=>`<div class="glass">${cols.map(c=>field(`data-l="${k}" data-i="${i}" data-c="${c}"`,c=="level"?"level % (optional)":c,row[c])).join("")}<button type="button" data-del="${k}" data-i="${i}">Remove</button></div>`).join("")}<button type="button" data-add="${k}">Add to ${k}</button>`).join("");
    show();
  }
  function show(){$("#preview").srcdoc=render(user);$("#url").textContent=user.username?liveUrl(user.username):"Choose a username, then save"}
  f.onsubmit=e=>e.preventDefault();
  f.oninput=e=>{
    const t=e.target,s=t.dataset;if(t.type=="file")return;
    if(s.u=="username")t.value=t.value.toLowerCase().replace(/[^a-z0-9_-]/g,"");
    if(s.u)user[s.u]=t.value;else if(s.d)d[s.d]=t.value;else d[s.l][s.i][s.c]=t.value;
    if(s.u=="template")draw();else show();
  };
  f.onchange=run(async e=>{if(e.target.id!="photo"||!e.target.files[0])return;const i=await createImageBitmap(e.target.files[0]),k=Math.min(1,480/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);d.avatar=c.toDataURL("image/jpeg",.8);draw()});
  f.onclick=e=>{const s=e.target.dataset;if(s.reset){delete d.cbg;delete d.cfg;delete d.ccard;delete d.cac}else if(s.add)(d[s.add]||=[]).push({});else if(s.del)d[s.del].splice(s.i,1);else return;draw()};
  $("#save").onclick=run(async()=>{await api("save",{session,user});toast("Saved")});
  $("#copy").onclick=run(async()=>{await navigator.clipboard.writeText(liveUrl(user.username));toast("Copied")});
  $("#export").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([render(user)],{type:"text/html"}));a.download=(user.username||"portfolio")+".html";a.click()};
  $("#logout").onclick=()=>{delete localStorage.zd;location.href="index.html"};
  draw();
  let last;const poll=run(async()=>{const m=await api("broadcast");if(m&&m!==last)toast(m);last=m});poll();setInterval(poll,30000);
})();
