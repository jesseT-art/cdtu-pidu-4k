import {PI,TAU,rot,rng} from './campus.js';
import {tint} from './mesh.js';
import {hip,panels,doors,white,steel,stone,soot} from './buildings.js';
// X is across the entrance avenue. Z increases towards the residential quarter.
// The hall numbers refer to groups, not individual entrances.
const names=['','学生一舍','学生二舍','学生三舍','学生四舍','学生五舍','学生六舍','学生七舍','学生八舍'];
const older=[
 // group, roof centres in metres, end with the circulation spine, width, roof finish
 [1,[[-387.1,481.5],[-388.3,520.6]],-1,54.3,[0x493f40,0x54464a]],
 [2,[[-296.9,482.3],[-297.4,521.5]],1,54.0,[0x554647,0x53474a]],
 [3,[[-196.8,483.7],[-197.6,523]],-1,54.1,[0x475269,0x465264]],
 [4,[[-109.1,485.5],[-109.8,525.1]],1,54.0,[0x534449,0xaaa8a0]],
 [5,[[-196.7,392.5],[-197.7,432.5]],-1,54.4,[0x99928a,0xa6a39f]],
 [6,[[-107.3,351],[-108.4,393.6],[-109.3,432.7]],1,54.7,[0x928e88,0x4d4547,0xa3a09a]]
];
const windowWhite=0xecebe5;
function entrance(g,x,z,angle,name,accent=0x975835,modern=false){
 const w=modern?7.9:6.15;
 g.group(x,z,angle,q=>{
  q.box(0,-.5,.09,w+1.16,1.05,3.48,accent,'solid',.62);
  q.boxCollider(0,-.71,w+1.38,1.6,3.5);
  q.box(0,-1.17,.13,w,.34,2.78,0x454e52);
  doors(q,0,-1.37,.15,w-.96,2.63);
  q.box(0,-2.03,2.96,w+1.9,3.95,.16,0x87929a,'aluminium');
  for(let i=-2;i<=2;i++)q.box(i*1.112,-2.56,2.884,.192,1.124,.071,0xf9f8de,'glow');
  for(let s of [-1,1]){
   q.box(s*(w/2+.19),-2.12,.06,.45,3.83,3.48,modern?0xd7be91:0xdadad4);
   q.boxCollider(s*(w/2+.19),-2.12,.48,3.83,3.48);
   q.box(s*(w/2+.19),-2.16,.1,.54,3.89,.45,0x707578);
   q.box(s*(w/2+.19),-4.08,1.58,.22,.08,.67,soot);
   q.box(s*(w/2+.19),-4.14,1.62,.12,.06,.56,0xffedc2,'glow');
  }
  q.slab(0,-2.9,.086,w+2.9,6.3,0xe1dbd0,'tile',4);
  const [X,Z]=q.xy(0,0);
  const end=modern?Math.abs(Z-466):Z>466?Math.abs(Z-(X<-330?464:465)):Math.abs(452-Z);
  if(end>5){
   q.slab(0,-(end+3.6)*.5,.085,w+.64,end-3.5,0xccbfb4,'tile',3.4);
   for(let s of [-1,1])q.slab(s*(w*.5+.14),-(end+5.6)/2,.088,.122,end-5.55,0x857663,'paths',2.91)
  }
  for(let s of [-1,1]){
   q.box(s*(w*.5+2.63),-2.46,.076,2.87,1.29,.34,0xc7c0b2,'stone');
   q.box(s*(w*.5+2.63),-2.46,.405,2.67,1.08,.107,0x705e4d);
   for(let j=-2;j<=2;j++){
    const [x,z]=q.xy(s*(w*.5+2.57)+j*.531,-2.46);
    q.ctx.trees.push({x,z,y:.41,h:1.263,kind:'scrub',angle:j*1.838,sx:.122,sy:.123+.011*Math.cos(j*2.34),sz:.126,r:.719,g:.793,b:.771})
   }
   q.boxCollider(s*(w*.5+2.63),-2.46,2.85,1.27,.98,0,.02,'bench')
  }
  q.box(0,-3.86,3.08,w+1.95,.35,1.02,modern?0x444c55:accent,'aluminium');
  for(let s of [-1,1])q.box(s*(w*.5+.571),-4.034,3.136,.045,.021,.871,0xe7dfc5);
  q.box(0,-3.85,4.04,w+2.06,.53,.073,white);
  if(name)q.sign(name,0,-4.06,3.16,4.11,.84,0,'#fff2c8','','sans');
  q.box(w/2-1.04,-1.6,1,.36,.15,.71,0x414952);
  q.box(w/2-1.04,-1.697,1.43,.27,.025,.21,0x86bcc8,'glow')
 })
}
// High-frequency balcony fittings are loaded into separate meshes so that they
// can be hidden beyond the scale at which a handrail is a pixel wide.
// A separate double-sided material keeps the daylight bake independent of movable objects.
const textile=[0xe1eceb,0xf2f1e9,0x263646,0x556b86,0xa4bac2,0x996054,0x3a3638,0x7f92ad,0xa5969a,0xddd9c7,0xb9d1de];
function lineDry(q,u,f,y,dx,r){
 const z=f+.28;
 if(r()<.41){
  const length=1.57+r()*.57,h=2.43+r()*.28;
  q.box(u+.15,z,y+h,length,.032,.043,0xb1b8c0,'fabric');
  for(let s of [-1,1])q.wall(u+.15+s*(length/2-.06),z,y+h,.026,3.24-h,0x8b8881,'fabric');
  let count=1+Math.floor(2.99*r());
  for(let j=0;j<count;j++){
   let center=u+.174+(j-(count-1)*.5)*.503+r()*.065;
   let col=textile[Math.floor(r()*textile.length)],w=.31+.13*r(),height=.52+r()*.37;
   const shirt=r()<.74,start=y+h-.126,curved=r()*.07-.035;
   const pt=(sx,sy)=>[center+sx+sy*curved,start-sy,z+.018*Math.sin(sx*42+j)-.037*sy*sy];
   if(shirt){
    q.wall(center,z,y+h-.14,.018,.164,0x65717c,'fabric');
    q.tri(pt(-w/2,0),pt(w/2,0),pt(0,-.086),0x8a908c,'fabric');
    for(let s of [-1,1]){
     q.quad(pt(s*w*.365,.019),pt(s*w*.52,.024),pt(s*w*.9,.184),pt(s*w*.703,.278),col,'fabric');
     q.tri(pt(s*w*.365,.019),pt(s*w*.365,.199),pt(s*w*.703,.278),tint(col,.83),'fabric')
    }
   }
   let base=shirt?0:-.129;
   for(let k=0;k<4;k++){
     const a=w*(k/4-.5),b=a+w/4;
     q.quad(pt(a,base),pt(b,base),pt(b,height),pt(a,height),tint(col,k%2?.94:.71),'fabric')
   }
  }
 }
 if(r()<.11){
  let x=u+dx*.32;
  q.box(x,f+.24,y+.25,.47,.3,.34,r()<.5?0x986051:0xc9c4b9,'fabric');
  q.box(x,f+.24,y+.58,.5,.33,.068,0x956650,'fabric');
  for(let k=0;k<8;k++){
   let a=k*TAU/8,b=.17+.28*r(),v=.21+r()*.35,m=x+Math.cos(a)*b,z=f+.31+Math.sin(a)*b*.57;
   q.tri([x,y+.58,f+.23],[m+.106,y+.58+v*.71,z+.082],[m,y+.58+v,z],k%2?0x80a357:0x496b3e,'fabric');
  }
 }
}
function balconyDetail(ctx,id,x,z,w,d,a,n,story,len,modern,settings){
 const r=rng(id*747+Math.round(z*100)+Math.round(x*36));
 const root=ctx.set(names[id]+' · 阳台格栅与设备',g=>g.group(x,z,a,b=>{
   for(const theta of [0,PI])b.group(0,0,theta,q=>{
    if(settings.track&&theta===0)return;
    const f=-d*.5-.94,dx=len/n;
    for(let j=0;j<6;j++){
     const y=.21+story*j;
     q.box(0,f-.09,y+1.1,len,.07,.071,id<=6?0xf4f6f2:steel);
     q.box(0,f-.092,y+.357,len,.062,.058,id<=6?0xe4e7e5:0xc8cccc);
     for(let k=0;k<n;k++){
      const u=(k+.5-n/2)*dx;
      q.box(u,f-.105,y+.356,.046,.067,.771,id<=6?0xf1f4f3:0x717a7a);
      // Intermediate balusters. Reduced to a single ribbon in the near LOD.
      if(j||Math.abs(u)>5.8){
       const count=id<=6?9:6;
       for(let i=-count;i<=count;i++){
        if(i===0)continue;
        if(id<=6&&!(k%2)&&Math.abs(i)<=4)continue;
        q.wall(u+i*dx/(2*count+1),f-.102,y+.392,id<=6?.033:.026,.728,id<=6?0xf1f6fd:0x979d9e,'fabric')
       }
       if(j&&(id>6||k%2))lineDry(q,u,f,y,dx,r)
      }
      if(k%2===1&&(j||Math.abs(u)>5)){
       const px=u-dx*.34,py=y+(id<=6?1.47:1.97);
       q.box(px,f+.26,py-.082,.98,.51,.073,0x999892);
       q.box(px,f+.27,py,.84,.41,.57,0xe5e4dd,'solid',.71);
       for(let s of [-1,1])q.wall(px+s*.321,f+.079,py-.203,.038,.19,0x8c8d8a,'fabric');
       q.wall(px,f+.05,py,.83,.56,0xffffff,'ac');
      }
     }
    }
    for(let k=0;k<=n;k+=2){
     let u=(k-n/2)*dx;
     q.box(u+.151,f+.08,.11,.085,.1,story*6-.2,0xe0ddd2);
     if(k%4===0)for(let j=0;j<6;j++)q.box(u+.151,f+.069,j*story+1.58,.11,.13,.058,0x858882);
    }
   })
 }));
 root.userData.near=modern?116:101;
}
function wing(g,id,x,z,w,d,a,roof,signSide='',settings={}){
 const modern=id===8,red=id===7,H=modern?21.08:red?20.55:20.19,base=.12;
 const story=(H-.34)/6,n=Math.max(4,Math.round((w-1.4)/(modern?3.67:3.59)));
 const trim=modern?0xf2f2ed:0xf8fcff,accent=modern?0xac7061:red?0x944a39:id<=2?0xdadfdd:0xf0f5fa;
 const wall=modern?0xe8e7e1:red?0xe6d7c2:id<=2?0xdadddb:0xf1f6fd;
 const len=w-1.38;
 g.group(x,z,a,b=>{
  b.mark(0,0,w,d,0,'dorm');
  b.boxCollider(0,0,w+.27,d+1.68,H);
  b.box(0,0,0,w,d,H,wall,id<=6?'faience':'solid',.784);
  b.box(0,0,.07,w+.53,d+.48,.55,id<=6?0x854a39:0x888585);
  for(const side of [0,PI])b.group(0,0,side,q=>{
   const f=-d/2;
   if(settings.track&&side===0){
    // Five paired openings and a warm, inset central panel can be seen
    // beyond the grandstand in the March 2026 public photograph.
    const cream=0xedeeeb,back=0x555857,clay=0xba756c,unit=(w-8.74)/5;
    q.box(0,f-.131,.125,w+.074,.329,H-.2,cream,'solid',.904);
    for(let j=0;j<6;j++){
     const y=base+j*story;
     q.box(0,f-.652,y,w+.15,1.393,.193,0xebebe7);
     q.box(0,f-1.217,y+.17,w+.136,.233,.978,cream,'limestone');
     q.box(0,f-1.274,y+1.114,w+.16,.31,.085,0xdadbd7);
     for(let k=-2;k<=2;k++){
      let X=k*unit;
      q.box(X,f-.369,y+1.112,unit*.90,.25,story-1.27,back);
      q.wall(X,f-.512,y+1.146,unit*.89,story-1.363,0x393f43,'windowPane');
      q.box(X,f-.754,y+1.088,unit*.242,.831,story-1.159,clay,'faience',.788);
      for(let s of [-1,1]){
       q.box(X+s*unit*.397,f-.742,y+1.169,.261,.781,story-1.268,0xd6d8d9);
       q.box(X+s*unit*.245,f-.542,y+1.224,.063,.114,story-1.417,0xafb4b5)
      }
     }
     for(let k=-2.5;k<=2.5;k++){
      q.box(k*unit,f-.818,y+.867,.814,1.026,story-.911,0xeaece9);
     }
     for(let s of [-1,1]){
      let X=s*(w*.5-2.014);
      q.box(X,f-.5,y+.111,1.936,.477,story-.228,0x55575a);
      q.wall(X,f-.762,y+.133,1.557,story-.353,0x35383b,'windowPane');
      q.box(X,f-.809,y+.143,.081,.178,story-.263,0x9da3a5);
      q.box(X,f-.879,y+2.54,1.588,.143,.052,0x797a7a)
     }
    }
    return
   }

   panels(q,0,f-.065,base+.09,len,story*6,id<=6?'quarters':'balcony',n,6,0,red?0xf3e3cd:modern?0xf7fafb:0xf4f6f8);
   for(let s of [-1,1]){
    q.box(s*(w/2-.35),f-.38,base,.70,.85,H-.16,accent);
    q.box(s*(w/2-.2),f-.82,base,.28,.15,H-.16,trim);
   }
   for(let k=0;k<=n;k++){
    let u=(k/n-.5)*len;
    q.box(u,f-(k%2===0?.46:.19),base,k%2===0?(id<=6?.351:.23):.12,k%2===0?1.093:.43,H-.3,k%2===0?trim:wall,'solid',.824)
   }
   for(let level=0;level<6;level++){
    let y=base+level*story;
    q.box(0,f-.48,y,w-.22,1.149,.222,trim);
    q.box(0,f-.91,y+.19,len,.107,modern?.31:.211,level===0&&id<=6?0x9b5949:red?accent:wall);
    q.box(0,f-.94,y+1.14,len,.08,.072,modern?0x777e85:0xdadfdf);
    q.box(0,f-.55,y+story-.127,len,.98,.138,0xa6acaf);
    if(id<=6){
     q.box(0,f-1.071,y+.237,len,.071,.041,0xb5bbc1);
     for(let i=0;i<n;i+=2){
       const u=((i+.583)/n-.5)*len;
       q.box(u,f-.79,y+.23,len/n*.61,.482,1.279,trim,'solid',.827);
       q.wall(u,f-1.068,y+1.523,len/n*.329,1.142,0x8aabaa,'windowPane');
       q.box(u,f-1.113,y+1.522,.067,.069,1.145,0xe9eae8);
       for(let s of [-1,1])q.box(u+len/n*.24*s,f-.799,y+1.505,len/n*.148,.546,1.73,trim);
       q.box(u,f-.798,y+2.665,len/n*.55,.559,.558,trim);
     }
    }
   }
   if(signSide===(side===0?'north':'south'))entrance(q,0,f,0,id>6?'学生公寓':names[id],id<=6?0x54667b:accent,modern);
  });
  for(const side of [-PI/2,PI/2])b.group(0,0,side,q=>{
   let f=-w*.5;
   if(!modern&&!red){
    const xside=side<0?1:-1,frontHalf=-xside;
    const edge=0xf5faff,cream=id<3?0xeef0ed:0xfcffff;
    // Large end walls, with an inset open gallery by the stairs. The number is
    // on the blank half of the end, not on the room window or the roof fascia.
    const X=frontHalf*d*.259,U=-X;
    q.box(X,f-.048,.128,d*.483,.202,H-.328,cream,'faience',.897);
    q.box(U,f-.045,.128,d*.495,.14,H-.332,id>4?0xd5dcde:0xdadad7,'solid',.814);
    for(let i=0;i<=6;i++){
     const y=.16+i*story;
     q.box(X,f-.168,y,d*.489,.064,.037,0x969ea4);
     q.box(U,f-.551,y,d*.477,1.169,.17,edge);
     if(i<6){
      q.wall(U,f-.171,y+.252,d*.387,story-.45,0xeaf0f2,'quarters',0,.245,.25,i%2*.245);
      q.box(U,f-1.09,y+1.118,d*.46,.083,.081,0xe5eceb);
      q.box(U,f-1.076,y+.322,d*.46,.075,.06,0xdce2e3);
      for(let k=-16;k<=16;k++)q.wall(U+k*.223,f-1.095,y+.36,.037,.79,0xe4e8e7,'fabric')
     }
    }
    if(settings.numberEnd===xside){
     q.sign(String(id),X,f-.224,14.29,1.858,1.994,0,'#c99942','','latin',600);
  
    }
    for(let s of [-1,1]){
     q.box(U+s*(d*.232),f-.518,.167,.269,1.157,H-.27,edge);
     q.box(X+s*d*.229,f-.172,.188,.083,.099,H-.373,0xc7cece)
    }
    q.boxCollider(U,f-.622,d*.49,1.059,H);
    q.box(0,f-.487,H-.248,d+1.83,1.74,.221,0xf1f3ee);
    return
   }


   q.box(0,f-.13,base,d*(modern?.36:.25),.36,H-.22,modern?0x716f69:accent);
   for(let s of [-1,1]){
    q.box(s*(d*.5-.37),f-.13,base,.75,.34,H-.24,trim);
    q.box(s*(d*.5-1.44),f-.075,base,.19,.27,H-.24,accent);
    if(!settings.blind)panels(q,d*.103*s,f-.35,.84,1.14,H-1.75,'windows',1,6)
   }
   if(settings.blind)panels(q,0,f-.34,.84,d*.13,H-1.75,'windows',1,6);
  });
  b.box(0,0,H-.23,w+.85,d+2.49,.24,trim);
  if(id<=6){
   const edge=id===3||id===5||id===6?0x6b86ba:id<3?0x5f6266:0x807c81;
   for(let k of [-1,1]){
    b.box(0,k*(d*.5+1.178),H-.041,w+.969,.332,.381,edge,'aluminium');
    b.box(k*(w*.5+.614),0,H-.041,.402,d+2.769,.38,edge,'aluminium');
    b.box(k*(w*.5+.793),0,H+.306,.083,d+2.82,.128,0xcdcfd1);
    b.box(0,k*(d*.5+1.29),H-.07,w+.918,.28,.088,0xf5f6f4)
   }
  }
  if(red){
   for(let s of [-1,1]){
    hip(b,0,s*(d*.25+.68),H+.10,w+.93,d*.5+.98,2.12,roof,.86);
    b.box(0,s*(d/2+1.71),H-.098,w+.98,.11,.19,0x592f24)
   }
   b.box(0,0,H+.05,w-.7,.44,.16,0xb7c4c9)
  }else if(roof<0x800000){
   hip(b,0,0,H+.093,w+.81,d+2.47,id===3?2.1:1.42,roof,.973,id===3?'zinc':'roof');
  }else{
   b.slab(0,0,H+.032,w-.28,d+1.83,roof,'paver',7.4);
   for(let s of [-1,1]){
    b.box(0,s*(d/2+.89),H,w+.04,.22,.83,trim);
    b.box(s*(w*.5-.12),0,H,.24,d+1.69,.83,trim)
   }
   if(modern&&w>23){
    b.box(-w*.21,.22,H,4.4,5,1.18,0xc4c2bc);
    b.box(-w*.21,.22,H+1.16,4.8,5.3,.15,white);
    b.slab(-w*.21,.22,H+1.33,3.9,4.2,0x9b9c98,'paver',3.6);
    for(let k=-1;k<2;k++)b.cyl(w*.29,1.4*k,H,.27,.78,0x9b9b98,8)
   }
  }
 });
 balconyDetail(g.ctx,id,x,z,w,d,a,n,story,len,modern,settings)
}
function link(g,x,z,len,side,n=1,ang=0,fresh=false){
 const wid=fresh?8.1:6.35,story=fresh?3.46:3.307,H=fresh?21.07:20.18;
 g.group(x,z,ang,b=>{
  b.mark(0,0,wid,len,0,'dorm');
  // The central circulation spine includes open bays and glazed stairwells.
  const nearLake=n===2&&!fresh, recess=nearLake?4.51:0;
  b.box(0,recess*.5,.07,wid*.27,len-recess,H-.09,fresh?0xd5cabc:0x777c86,'solid',.6);
  b.boxCollider(0,0,wid,len,H);
  for(let i=0;i<=6;i++){
   const y=i===6?H:i*story+.126;
   b.box(0,0,y,wid+.17,len+.22,.19,white);
   for(let s of [-1,1])if(i<6){
    b.box(s*(wid/2-.12),0,y+.22,.18,len,fresh?.69:.174,fresh?0xe1dbd2:0xeaf1f3);
    b.box(s*(wid/2-.12),0,y+1.15,.1,len,.074,fresh?0x555e65:0xf2f4f6);
    if(!fresh)b.group(s*(wid/2-.08),0,-s*PI/2,u=>{
     const N=Math.ceil(len/.215);
     u.wall(0,-.014,y+.467,len,.046,0xeff5fd,'fabric');
     for(let j=0;j<N;j++)u.wall(len*((j+.5)/N-.5),-.012,y+.376,.036,.779,0xf0f2f4,'fabric')
    });
   }
  }
  if(nearLake){
   // The open return of the sixth hall looks across the bridge. The stair
   // enclosure starts behind the parapet, leaving the first bay open.
   const front=-len*.5,roof=0x607eae;
   for(let j=0;j<6;j++){
    const y=.127+j*story;
    b.box(.47,front-.09,y+.181,5.42,.112,.091,0xf7f9fa);
    b.box(.47,front-.11,y+1.15,5.5,.097,.088,0xe9ebee);
    b.box(.47,front-.116,y+.29,5.5,.094,.055,0xe3e1de);
    b.box(.45,front-.085,y-.12,5.48,.119,.148,0x9da5b1);
    for(let j=-13;j<=13;j++)b.wall(.47+j*.197,front-.144,y+.31,.045,.84,0xdbe3eb,'fabric');
    b.box(-2.099,front+2.51,y+.13,.421,5.235,3.197,0x9ca6ad);
    b.box(.72,front+4.506,y+.18,4.37,.082,3.12,0x77818c);
    for(let s of [-1,1]){
     let x=.727+s*1.162;
     b.wall(x,front+4.441,y+.33,1.727,2.43,0x47525b,'windowPane');
     b.box(x,front+4.418,y+2.108,1.769,.086,.079,0xd5d7da);
     b.box(x,front+4.429,y+.32,.061,.098,2.46,0xe3e8ef);
     b.box(x+.27,front+4.312,y+1.27,.042,.04,.496,steel)
    }
   }
   for(let s of [-1,1])b.box(.492+s*2.523,front-.066,.093,.245,.26,H+.22,0xdce0e5);
   b.box(.38,front+1.12,H+.288,6.192,2.592,.798,roof,'zinc');
   b.box(.42,front+1.02,H+.29,6.334,2.681,.122,0xf4f7fa);
   b.box(.42,front+1.03,H+1.027,6.34,2.645,.084,0xb1c0d4);
   // The small canopy visible below the stairs, blue standing seam sheet.
   b.box(.23,front-.736,3.088,6.139,1.871,.164,0x5a84b0,'zinc');
   for(let i=-8;i<=8;i++)b.box(.232+i*.348,front-.771,3.238,.04,1.766,.049,0x809ecc);
   for(let j of [-1,1]){
    b.beam([.25+j*2.83,3.091,front-1.55],[.25+j*2.83,4.19,front-.08],.037,steel,5);
    b.box(.25+j*2.83,front-.869,3.004,.096,1.478,.121,steel)
   }
   b.boxCollider(.227,front-.739,6.123,1.853,3.285,0,3.004);
  }
  let parts=Math.ceil(len/3.62);
  for(let i=0;i<=parts;i++)for(let s of [-1,1])b.box(s*(wid/2-.14),len*(i/parts-.5),.1,.27,.26,H,0xe6e8e6);
  for(let i=0;i<n;i++){
   let z0=((i+.5)/n-.5)*len-(n===2&&i===0&&!fresh?6.2:0);
   b.box(0,z0,.09,wid+.38,7.4,H+.88,fresh?0xe5ded1:0xf9b7bd,'faience');
   b.box(0,z0,H+.93,wid+.86,7.88,.21,white);
   if(nearLake&&i===0){
    b.box(0,z0,H+.964,wid+.822,7.78,.584,0x6681ac,'zinc');
    b.box(0,z0,H+1.528,wid+.94,7.97,.089,0xd9e7ee);
    for(let l=0;l<6;l++){
     const y=1.07+l*story;
     b.wall(1.569,z0-3.737,y,2.431,1.886,0x6b9b9f,'windowPane');
     b.box(1.571,z0-3.83,y-.068,2.534,.237,.097,0xfaf9ef);
     for(let j=-2;j<=2;j++)b.box(1.571+.602*j,z0-3.799,y,.068,.155,1.88,0xe4f0f0)
    }
   }
   for(let s of [-1,1]){
    let f=s*(wid*.5+.2);
    b.box(f,z0,.16,.42,5.62,H+.26,fresh?0xb17b68:0xf8b9be,'solid',.84);
    if(fresh){
     panels(b,f+.227*s,z0,1.34,4.68,H-1.62,'glass',3,6,-s*PI/2);
     for(let j=0;j<6;j++)b.box(f+.25*s,z0,1.03+j*story,.51,5.99,.21,white)
    }else{
     b.group(f+s*.249,z0,-s*PI/2,u=>{
      for(let j=0;j<6;j++){
       const y=1.054+j*3.28;
       u.wall(0,-.038,y,3.167,1.918,0x738789,'windowPane');
       for(let k=-2;k<=2;k++)u.box(k*.797,-.118,y,.077,.134,1.975,0xf4f6f3);
       u.box(0,-.105,y-.113,3.375,.17,.133,0xe8e8e7);
       u.box(0,-.103,y+1.452,3.19,.127,.053,0xd9dddc)
      }
      u.box(0,.155,H+.624,7.71,.892,.496,0x758cb0,'aluminium')
     })
    }
   }
  }
  b.slab(0,0,H+.212,wid-.22,len-.22,0x9c9994,'paver',5)
 })
}
function yard(g,x,z,w=44,d=20){
 g.slab(x,z,.041,w+10,d+4,0xc2b9ae,'paver',3.6);
 for(let s of [-1,1])for(let t of [-1,1]){
  const px=x+w*.265*s,pz=z+d*.261*t;
  g.slab(px,pz,.076,w*.395,d*.268,0xd7d0c1,'paver',3);
  g.slab(px,pz,.084,w*.395-.48,d*.268-.48,0x739c55,'grass',3.85);
  g.slab(px,pz+t*d*.152,.067,w*.372,.16,0xafa79e,'paths')
 }
}
export function dorms(ctx){
 for(const [id,row,side,w,roofs] of older){
  ctx.set(names[id]+' · 宿舍与连廊',g=>{
   const first=row[0],last=row[row.length-1];
   row.forEach(([x,z],k)=>wing(g,id,x,z,w,16.31,-.017,roofs[k],id<=4&&k===0?'north':id>4&&k===row.length-1?'south':'',{numberEnd:k===0?side:0}));
   let a=Math.atan2(last[0]-first[0],last[1]-first[1]);
   link(g,(first[0]+last[0])/2+side*(w*.5+2.28),(first[1]+last[1])/2,last[1]-first[1]-10.01,side,row.length-1,a);
   for(let i=0;i<row.length-1;i++)yard(g,row[i][0]-side*1.5,(row[i][1]+row[i+1][1])/2,44,row[i+1][1]-row[i][1]-18.5)
  })
 }
 // The narrow roof runs are visible through the canopy. The supports and open sides are estimated.
 ctx.set('生活区 · 林下雨棚',g=>{
  for(const [x,z,w,d,a] of [[-22.4,350.44,46.7,4.49,-.011],[33.6,337.75,39.1,8.58,.527],[-195.8,371.93,25.8,4.75,.02]]){
   g.group(x,z,a,b=>{
    b.mark(0,0,w,d,0,'shelter');
    b.slab(0,0,.08,w+.53,d+.64,0xded7cb,'tile',3.4);
    b.box(0,0,3.77,w,d,.17,0xe3d9c0);
    hip(b,0,0,3.92,w+.47,d+.46,d*.185,0x8f463b,.95);
    b.boxCollider(0,0,w,d,4.04+d*.185,0,3.75);
    const n=Math.round(w/5.6);
    for(let s of [-1,1]){
     b.box(0,s*(d*.5-.27),3.61,w,.19,.22,0x744435);
     for(let i=0;i<=n;i++){
      const u=(w-1)*(i/n-.5),v=s*(d*.5-.34);
      b.box(u,v,.08,.26,.26,3.6,0x833e2f);
      b.box(u,v,.09,.39,.39,.38,0x827a70);
      b.boxCollider(u,v,.36,.36,3.84);
      if(i<n)b.box(u+w/n*.5,v*.6,3.57,1.5,.11,.075,0xfff8e6,'glow')
     }
    }
   })
  }
 });
 ctx.set(names[7]+' · 红顶院落',g=>{
  wing(g,7,-24.7,388.2,40.15,20.2,-.016,0x903d32);
  wing(g,7,-25.22,435.6,40.48,21.31,-.021,0x8b4035,'south');
  // Long wings have a half-depth extension at the western ends.
  for(let [x,z,w] of [[43.54,365.2,54.17],[56.32,407.18,84.25]]){
   wing(g,7,x,z,w,24.23,.539,0x8e3d31);
   const [X,Z]=rot(-w/2-6.84,6.62,x,z,.539);
   wing(g,7,X,Z,13.86,11.11,.539,0x883f31);
  }
  yard(g,-23.3,412,39,22);
  g.group(51,383,.539,b=>yard(b,0,0,48,15));
  g.slab(0,411,.054,11,20,0xbbb8ad,'tile',5);
  g.box(0,411,3.81,8,9,.24,0xdbc6a9);
  for(let f of [-1,1])for(let s of [-1,1]){
   g.box(3.1*f,411+s*3.62,.07,.38,.38,3.8,0x9e573b);
   g.boxCollider(3.1*f,411+s*3.62,.38,.38,3.8)
  }
  hip(g,0,411,4.13,9.7,10.35,2.5,0x853a28,.29)
 });
 ctx.set(names[8]+' · 西楼',g=>{
  wing(g,8,-28.58,481.9,36.28,16.85,-.013,0xd3cfc6,'north');
  wing(g,8,-25.66,527.5,43.37,16.96,-.013,0xd5d0c4);
  link(g,-43.2,504.61,37.31,-1,1,-.01,true);
  g.slab(-22,504.4,.036,46,30,0xd2ccc2,'paver',4.2);
 });
 ctx.set(names[8]+' · 东楼',g=>{
  wing(g,8,29.86,482.64,29.7,16.38,-.014,0xdad6cb,'north');
  wing(g,8,52.66,499.21,45.17,11.6,-1.04,0xd9d6d0,'',{track:true});
  wing(g,8,43.31,519.27,39.1,14.51,.533,0xd3d0c8);
  wing(g,8,17.53,527.16,18.35,16.46,.002,0xd7d1c7,'',{blind:true});
  g.slab(23.4,503.9,.042,48,32,0xcfcbbd,'paver',4.3);
 });
 ctx.set(names[8]+' · 院落与入口',g=>{
  g.slab(1,488,.051,27,48,0xd9d3c7,'tile',5);
  g.slab(1,530,.047,17,44,0xccc7bb,'paver',5);
  for(let p of [[[-38,493],[-26,493],[-21,502],[-33,505],[-38,501]],
   [[-18,493],[-5,493],[-5,502],[-14,502]],[[-37,509],[-9,509],[-9,516],[-37,516]],
   [[6,494],[33,494],[38,501],[25,498],[17,502],[9,500]],[[15,511],[28,510],[22,516],[11,516]]]){
   const mid=p.reduce(([u,v],[x,z])=>[u+x/p.length,v+z/p.length],[0,0]);
   g.extrusion(p,.058,.24,0xe1ddd1);
   g.poly(p.map(([x,z])=>[x*.91+mid[0]*.09,z*.91+mid[1]*.09]),.31,0x789b52,'grass',4);
   const x=Math.min(...p.map(q=>q[0])),z=Math.min(...p.map(q=>q[1]));
   g.boxCollider(mid[0],mid[1],(mid[0]-x)*1.5,(mid[1]-z)*1.24,.32)
  }
  // A lightweight entrance cover leaves a walkable passage between the buildings.
  g.box(2,481,4.21,25,7,.68,0xd9d4c9);
  g.box(2,477.42,4.29,25.06,.33,.49,0x515c67);
  g.box(2,481,4.91,25.68,7.68,.14,white);
  for(let s of [-1,1])for(let j of [-1,1]){
   let x=2+s*9.19,z=481+j*2.64;
   g.box(x,z,.06,.52,.52,4.33,0xb69978);
   g.boxCollider(x,z,.52,.52,4.33)
  }
  g.boxCollider(2,481,25,7,5.04,0,4.18);
  g.sign('学生公寓',2,477.09,4.05,5.41,1.21,0,'#fff6d9','#434d59','sans')
 })
}
