import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR,O=process.env.MAKEFUN_OUTPUT_DIR;
const TOK=/\s*(?:(\d+\.?\d*)|("[^"]*")|(\$?[A-Z]\$?\d{1,3}(?::\$?[A-Z]\$?\d{1,3})?)|(\w+)|([<>]=|<>|[-+*/^&=<>%(),]))/y;
const V={e:'#VALUE!'},D={e:'#DIV/0!'},RE={e:'#REF!'},NM={e:'#NAME?'},NA={e:'#N/A'},NU={e:'#NUM!'},CI={e:'#CIRC!'};
const F=v=>v&&typeof v.e=='string';
const cc=s=>s.charCodeAt(0)-64;
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const E0=-2209161600000;
function P(s){
  const t=[];let m;TOK.lastIndex=0;
  while(TOK.lastIndex<s.length&&(m=TOK.exec(s)))t.push(m);
  let i=0;
  const op=v=>t[i]&&t[i][5]===v;
  const LV=[['=','<>','<','>','<=','>='],['&'],['+','-'],['*','/'],['^'],[]];
  const ex=(k=0)=>{let a=k<5?ex(k+1):un();while(t[i]&&LV[k].includes(t[i][5]))a=['b',t[i++][5],a,ex(k+1)];return a};
  const prim=()=>{
    const x=t[i++]||[0,1];
    if(x[1])return['l',+x[1]];
    if(x[2])return['l',x[2].slice(1,-1)];
    if(x[3]){
      const[a,b]=x[3].replaceAll('$','').split(':');
      if(b===undefined)return['r',cc(a),+a.slice(1)];
      return['g',cc(a),+a.slice(1),cc(b),+b.slice(1)];
    }
    if(x[4]){
      const w=x[4],a=[];
      if(op('(')){for(i++;!op(')');op(',')&&i++)a.push(ex());i++;return['f',w,a]}
      return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['w',w];
    }
    const e=ex();i++;return e;
  };
  const un=()=>{let a=op('-')||op('+')?['n',t[i++][5],un()]:prim();for(;op('%');i++)a=['p',a];return a};
  return ex();
}
function W(text){
  const M=[],ord=[];
  for(const ln of text.split('\n')){
    if(!ln)continue;
    const[ref,s]=ln.split('\t'),c=cc(ref),r=+ref.slice(1),x={ref,c,r};
    if(s[0]==='='){x.a=P(s.slice(1));ord.push(x)}
    else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:s==+s?+s:s;
    M[r*32+c]=x;
  }
  const gv=(c,r)=>{
    const x=M[r*32+c];
    if(!x)return null;
    if(!x.a||'v' in x)return x.v;
    if(x.u)return CI;
    x.u=1;
    try{x.v=ev(x.a)}catch(e){x.v=e?.e?e:NU}
    x.u=0;
    return x.v;
  };
  const N=v=>{
    if(typeof v!='string')return+v||0;
    const m=NT.exec(v);
    if(!m)throw V;
    return+m[1]/(m[2]?100:1);
  };
  const T=v=>{
    if(F(v))throw v;
    if(typeof v=='string')return v;
    if(v===null)return'';
    if(typeof v=='boolean')return v?'TRUE':'FALSE';
    return v?''+ +v.toPrecision(15):'0';
  };
  const B=v=>{
    if(typeof v!='string')return!!v;
    if(v==='TRUE'||v==='FALSE')return v==='TRUE';
    throw V;
  };
  const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
  const z=(a,b)=>a===null?typeof b=='number'?0:typeof b=='string'?'':false:a;
  const od=(a,b)=>{
    a=z(a,b);b=z(b,a);
    const x=rk(a),y=rk(b);
    if(x!==y)return x-y;
    if(x===1)a=a.toLowerCase(),b=b.toLowerCase();
    return(a>b)-(a<b);
  };
  const R=n=>n[0]==='g'?n.slice(1):n[0]==='r'?[n[1],n[2],n[1],n[2]]:null;
  const RQ=a=>{const q=R(a);if(!q)throw V;return q};
  const cells=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(gv(c,r));return o};
  const fin=x=>{if(!isFinite(x))throw NU;return x};
  const IA=a=>Math.trunc(N(ev(a)));
  const nums=a=>a.flatMap(n=>{const q=R(n);if(!q)return[N(ev(n))];return cells(q).filter(v=>{if(F(v))throw v;return typeof v=='number'})});
  const lk=(v,l,t)=>{
    let f=-1;const y=rk(v);
    for(let k=0;k<l.length;k++){
      const x=l[k];
      if(x===null||F(x)||rk(x)!==y)continue;
      const o=od(x,v);
      if(t===0&&o===0)return k;
      if(t&&(t>0?o>0:o<0))break;
      if(t)f=k;
    }
    return f;
  };
  const side=(a,l)=>{
    const t=T(ev(a[0]));
    const n=a[1]?IA(a[1]):1;
    if(n<0)throw V;
    return l?t.slice(0,n):t.slice(t.length-n);
  };
  const part=(a,k)=>{
    const n=IA(a[0]);
    if(n<61||n>2958465)throw NU;
    const d=new Date(n*864e5+E0);
    return k?k-1?d.getUTCDate():d.getUTCMonth()+1:d.getUTCFullYear();
  };
  const FN={
    SUM:a=>fin(nums(a).reduce((s,y)=>s+y,0)),
    AVERAGE:a=>{const x=nums(a);if(!x.length)throw D;return fin(x.reduce((s,y)=>s+y,0)/x.length)},
    MIN:a=>{const x=nums(a);return x.length?x.reduce((m,y)=>y<m?y:m):0},
    MAX:a=>{const x=nums(a);return x.length?x.reduce((m,y)=>y>m?y:m):0},
    COUNT:a=>a.reduce((n,x)=>{const q=R(x);if(q)return n+cells(q).filter(v=>typeof v=='number').length;try{const v=ev(x);return n+(v===+v||typeof v=='boolean'||typeof v=='string'&&(N(v),1)?1:0)}catch{return n}},0),
    IF:a=>{const c=B(ev(a[0]));return c?ev(a[1]):a[2]?ev(a[2]):false},
    VLOOKUP:a=>{
      const v=ev(a[0]);
      if(v===null)throw NA;
      const q=RQ(a[1]);
      const col=IA(a[2]);
      const ap=a[3]?B(ev(a[3])):true;
      if(col<1)throw V;
      if(col>q[2]-q[0]+1)throw RE;
      const k=lk(v,cells([q[0],q[1],q[0],q[3]]),ap?1:0);
      if(k<0)throw NA;
      return gv(q[0]+col-1,q[1]+k);
    },
    INDEX:a=>{
      const q=RQ(a[0]);
      let row=IA(a[1]),col=a.length===3?IA(a[2]):1;
      if(a.length<3&&q[1]===q[3]&&q[2]>q[0]){col=row;row=1}
      if(row<1||col<1)throw V;
      if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)throw RE;
      return gv(q[0]+col-1,q[1]+row-1);
    },
    MATCH:a=>{
      const v=ev(a[0]);
      if(v===null)throw NA;
      const q=RQ(a[1]);
      const t=a[2]?Math.sign(IA(a[2])):1;
      if(q[1]-q[3]&&q[0]-q[2])throw NA;
      const k=lk(v,cells(q),t);
      if(k<0)throw NA;
      return k+1;
    },
    CONCAT:a=>a.map(x=>{const q=R(x);return q?cells(q).map(T).join(''):T(ev(x))}).join(''),
    LEFT:a=>side(a,1),
    RIGHT:a=>side(a,0),
    LEN:a=>T(ev(a[0])).length,
    DATE:a=>{
      const y=IA(a[0]),m=IA(a[1]),d=IA(a[2]);
      if(y<1900||y>9999)throw NU;
      const s=(Date.UTC(y,m-1,d)-E0)/864e5;
      if(!(s>=61&&s<=2958465))throw NU;
      return s;
    },
    YEAR:a=>part(a,0),
    MONTH:a=>part(a,1),
    DAY:a=>part(a,2)
  };
  function bn(op,a,b){
    if(op==='&')return T(a)+T(b);
    if('<=>'.includes(op[0])){
      const o=od(a,b);
      return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;
    }
    const x=N(a),y=N(b);
    if(op==='/'){if(y===0)throw D;return fin(x/y)}
    if(op==='^'){
      if(x===0){if(!y)throw NU;if(y<0)throw D}
      const p=x**y;
      if(p!==p)throw NU;
      return fin(p);
    }
    return fin(op==='+'?x+y:op==='-'?x-y:x*y);
  }
  function ev(n){
    switch(n[0]){
      case'l':return n[1];
      case'r':{const v=gv(n[1],n[2]);if(F(v))throw v;return v}
      case'n':return n[1]==='+'?ev(n[2]):-N(ev(n[2]))||0
      case'p':return N(ev(n[1]))/100;
      case'f':{const f=FN[n[1]]?.(n[2]);if(f===undefined)throw NM;if(F(f))throw f;return f}
      case'b':return bn(n[1],ev(n[2]),ev(n[3]));
    }
  }
  const fmt=v=>F(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?'"'+v+'"':''+(v||0);
  return ord.map(x=>x.ref+'\t'+fmt(gv(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I)){
  fs.mkdirSync(O+'/'+id,{recursive:true});
  fs.writeFileSync(O+'/'+id+'/values.txt',W(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
