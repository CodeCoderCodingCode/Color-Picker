const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function page(file,answer){
 const elements=new Map(),ready=[];let requests=[];
 function node(){return {value:'',textContent:'',disabled:false,style:{},children:[],listeners:{},classList:{add(){},remove(){}},addEventListener(k,f){this.listeners[k]=f},appendChild(x){this.children.push(x)},replaceChildren(x){this.children=[x];this.textContent=x.textContent},remove(){},set innerHTML(v){if(v)throw Error('HTML interpolation is unsafe');this.children=[]},get innerText(){return this.textContent}}}
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],node());
 const document={body:node(),getElementById:id=>elements.get(id),createElement:node,addEventListener:(k,f)=>ready.push(f)};
 const math=Object.create(Math);math.random=()=>.000001;
 const context={document,Math:math,Date,URLSearchParams,encodeURIComponent,navigator:{clipboard:{writeText:async()=>{}}},console,alert(){},setTimeout(){},setInterval(){},innerWidth:800,innerHeight:600};
 context.window=context;context.fetch=async(url,opts)=>{requests.push({url,opts});return{ok:true,json:async()=>answer}};
 vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);ready.forEach(f=>f());
 return {context,elements,requests};
}
test('random colors always produce valid six-digit HEX, including black',()=>{const p=page('index.js',{});p.elements.get('animatedTitle').listeners.click();assert.match(p.elements.get('hexValue').value,/^#[0-9A-F]{6}$/);p.context.Math.random=()=>0;p.elements.get('animatedTitle').listeners.click();assert.equal(p.elements.get('hexValue').value,'#000000');});
