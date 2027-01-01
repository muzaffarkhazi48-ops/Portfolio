let users=[],key="",tab="Users";
const admin=(op,arg)=>api("admin",{key,op,arg});
const btn=(a,v,t)=>`<button data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const count=a=>Object.entries(a.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{})).map(([k,n])=>`<p>${esc(k)}: ${n}<i class="bar" style="width:${n/a.length*100}%"></i></p>`).join("");
function draw(){
  $("#view").innerHTML={
    Users:()=>users.map(u=>`<div class="glass"><b>${esc(u.name)}</b><br>${esc(u.id)}<br>${esc(u.email)}<br>${esc(u.createdAt.slice(0,10))}, ${esc(u.template)}<br>${u.username?`<a target="_blank" rel="noopener" href="${esc(liveUrl(u.username))}">${esc(liveUrl(u.username))}</a><br>${btn("copy",u.username,"Copy link")}`:""}${btn("reset",u.email,"Reset password")}${btn("del",u.email,"Delete")}</div>`).join(""),
    Analytics:()=>`<p>${users.length} users</p><h3>Templates</h3>${count(users.map(u=>u.template))}<h3>Registrations by day</h3>${count(users.map(u=>u.createdAt.slice(0,10)).sort().slice(-50))}`,
    Broadcast:()=>`<textarea id="msg" aria-label="Message"></textarea>${btn("send","","Send")}${btn("clear","","Clear")}`
  }[tab]();
}
const load=async()=>{users=await admin("list");draw()};
const act={
  async copy(n){await navigator.clipboard.writeText(liveUrl(n));toast("Copied")},
  async send(){await admin("send",$("#msg").value);toast("Sent")},
  async clear(){await admin("clear");toast("Cleared")},
  async reset(e){const pw=await admin("reset",e);$("#view").insertAdjacentHTML("afterbegin",`<p class="glass">New password for ${esc(e)}: <b>${esc(pw)}</b></p>`)},
  async del(e){if($("#confirm").value!==e)throw Error("Type that email in the box first");await admin("delete",e);await load();toast("Deleted")}
};
$("#gate").onsubmit=run(async e=>{key=e.target.key.value;await load();$("#gate").hidden=true;$("#panel").hidden=false});
$("#tabs").innerHTML=["Users","Analytics","Broadcast"].map(t=>btn("tab",t,t)).join("");
$("#panel").onclick=run(async e=>{const {a,v}=e.target.dataset;if(a=="tab"){tab=v;draw()}else if(a)await act[a](v)});
