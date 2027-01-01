const crypto=require("crypto");
const {UPSTASH_REDIS_REST_URL:URL_,UPSTASH_REDIS_REST_TOKEN:TOKEN,ADMIN_KEY}=process.env;
async function cmd(...a){const j=await(await fetch(URL_,{method:"POST",headers:{Authorization:"Bearer "+TOKEN},body:JSON.stringify(a)})).json();if(j.error)throw Error("DB error");return j.result}
const get=async(...a)=>JSON.parse(await cmd(...a)||"null");
const hash=(p,s)=>crypto.scryptSync(p,s,32).toString("hex");
const sign=s=>crypto.createHmac("sha256",TOKEN+"session").update(s).digest("hex");
const same=(a,b)=>crypto.timingSafeEqual(Buffer.from(sign(String(a))),Buffer.from(sign(String(b))));
const makeSession=(email,v)=>{const p=Buffer.from(JSON.stringify([email,v,Date.now()+7*864e5])).toString("base64url");return p+"."+sign(p)};
async function auth(t){
  const [p,s]=String(t).split(".");
  if(!s||!same(s,sign(p)))throw Error("Please log in again");
  const [email,v,exp]=JSON.parse(Buffer.from(p,"base64url")),r=await get("HGET","users",email);
  if(!r||r.salt!==v||exp<Date.now())throw Error("Please log in again");
  return email;
}
async function limit(k,max){const n=await cmd("INCR",k);if(n===1)await cmd("EXPIRE",k,900);if(n>max)throw Error("Too many tries. Wait 15 minutes")}
const SAMPLE={tagline:"Website and Telegram bot developer",avatar:"muzaffar.jpg",bio:"I design and build responsive websites, Telegram bots and APIs.",about:"I am Muzaffar, a developer. I turn ideas into working websites and bots.",btn_text:"Contact on Telegram",btn_url:"https://t.me/zindadil07",
links:[{label:"Telegram",url:"https://t.me/zindadil07"},{label:"Community",url:"https://t.me/zindadilcore"}],
skills:[{name:"Python"},{name:"Aiogram"},{name:"Flask"},{name:"HTML, CSS, JavaScript"},{name:"Vercel"}],
projects:[{title:"Music Bot",description:"Find and play songs inside Telegram."},{title:"Group Management Bot",description:"Helps admins keep groups organised."},{title:"AI Chat Bot",description:"An AI assistant for Telegram groups."},{title:"Music API",description:"A song search API for apps and bots."}],
contact:[{label:"Telegram",value:"@zindadil07",url:"https://t.me/zindadil07"}]};

const actions={
  async register({email,password}){
    if(!/^\S+@\S+\.\S+$/.test(email)||email.length>100)throw Error("Enter a valid email");
    if(password.length<8||password.length>200)throw Error("Password needs 8+ characters");
    const id="ZD-"+Date.now().toString(36)+crypto.randomBytes(2).toString("hex"),salt=crypto.randomBytes(16).toString("hex"),createdAt=new Date().toISOString();
    if(!await cmd("HSETNX","users",email,JSON.stringify({id,email,salt,passwordHash:hash(password,salt),createdAt})))throw Error("Email already registered");
    await cmd("SET","user:"+email,JSON.stringify({id,email,name:"Muzaffar",username:"",template:"zindadil",data:SAMPLE,createdAt}));
    await cmd("HSET","by-id",id,email);
    return makeSession(email,salt);
  },
  async login({email,password}){
    await limit("rl:"+email,10);
    const r=await get("HGET","users",email);
    if(!r||!same(r.passwordHash,hash(password.slice(0,200),r.salt)))throw Error("Wrong email or password");
    return makeSession(email,r.salt);
  },
  async me({session}){return get("GET","user:"+await auth(session))},
  async save({session,user}){
    const email=await auth(session),old=await get("GET","user:"+email),u=String(user.username);
    if(!/^[a-z0-9_-]{3,20}$/.test(u)||u==="api")throw Error("Username: 3-20 of a-z, 0-9, - or _");
    const next={...old,username:u,name:String(user.name).slice(0,80),template:String(user.template).slice(0,20),data:user.data||{}};
    if(JSON.stringify(next).length>300000)throw Error("Portfolio is too large");
    if(!await cmd("HSETNX","by-username",u,email)&&await cmd("HGET","by-username",u)!==email)throw Error("That username is taken");
    if(old.username&&old.username!==u)await cmd("HDEL","by-username",old.username);
    await cmd("SET","user:"+email,JSON.stringify(next));
  },
  async view({u}){
    const email=await cmd("HGET","by-username",String(u));if(!email)return null;
    const {id,name,template,data}=await get("GET","user:"+email);return {id,name,template,data};
  },
  async broadcast(){return cmd("GET","broadcast")},
  async admin({key,op,arg},ip){
    if(!ADMIN_KEY||!same(key,ADMIN_KEY)){await limit("rl:admin:"+ip,10);throw Error("Wrong admin key")}
    if(op==="send")return cmd("SET","broadcast",String(arg).slice(0,300));
    if(op==="clear")return cmd("DEL","broadcast");
    if(op==="list"){const all=await cmd("HKEYS","users");return Promise.all(all.map(async e=>{const {id,email,name,username,template,createdAt}=await get("GET","user:"+e);return {id,email,name,username,template,createdAt}}))}
    const r=await get("HGET","users",String(arg));if(!r)throw Error("User not found");
    if(op==="reset"){const pw=crypto.randomBytes(9).toString("base64url");r.salt=crypto.randomBytes(16).toString("hex");r.passwordHash=hash(pw,r.salt);await cmd("HSET","users",r.email,JSON.stringify(r));return pw}
    if(op==="delete"){const u=await get("GET","user:"+r.email);if(u.username)await cmd("HDEL","by-username",u.username);await cmd("HDEL","by-id",r.id);await cmd("HDEL","users",r.email);await cmd("DEL","user:"+r.email)}
  }
};
module.exports=async(req,res)=>{
  try{
    const b=req.body||{},f=Object.hasOwn(actions,b.action)&&actions[b.action];
    if(req.method!=="POST"||!f)throw Error("Bad request");
    if(b.email!==undefined)b.email=String(b.email).trim().toLowerCase();
    if(b.password!==undefined)b.password=String(b.password);
    res.status(200).json({result:await f(b,req.headers["x-forwarded-for"])??null});
  }catch(e){res.status(400).json({error:e.message})}
};
