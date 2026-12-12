// Цвет: sRGB -> Lab, подбор блока, выборка цвета из текстуры
function lab(r,g,b){const f=c=>{c/=255;return c>.04045?Math.pow((c+.055)/1.055,2.4):c/12.92},R=f(r),G=f(g),B=f(b),
 x=(R*.4124+G*.3576+B*.1805)/.95047,y=R*.2126+G*.7152+B*.0722,z=(R*.0193+G*.1192+B*.9505)/1.08883,
 h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;return[116*h(y)-16,500*(h(x)-h(y)),200*(h(y)-h(z))]}
const PL=PALETTE.map(p=>lab(p[1],p[2],p[3]));
function pick(r,g,b,cat,cache){
 const k=(r>>3)<<10|(g>>3)<<5|(b>>3);let v=cache.get(k);if(v!==undefined)return v;
 const l=lab(r,g,b);let best=1e9;v=0;
 for(let i=0;i<PALETTE.length;i++){if(cat!=='all'&&PALETTE[i][4]!==cat)continue;
  const q=PL[i],d=(l[0]-q[0])**2+(l[1]-q[1])**2+(l[2]-q[2])**2;if(d<best){best=d;v=i}}
 cache.set(k,v);return v}
const texCache=new Map();
function texData(t){let c=texCache.get(t.uuid);if(c)return c;
 try{const im=t.image,w=im.width||64,h=im.height||64,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const x=cv.getContext('2d');x.drawImage(im,0,0,w,h);c={w,h,d:x.getImageData(0,0,w,h).data,flip:t.flipY}}catch(e){c=null}
 texCache.set(t.uuid,c);return c}
function sample(c,u,v){u-=Math.floor(u);v-=Math.floor(v);if(c.flip)v=1-v;
 const x=Math.min(c.w-1,Math.floor(u*c.w)),y=Math.min(c.h-1,Math.floor(v*c.h)),i=(y*c.w+x)*4;return[c.d[i],c.d[i+1],c.d[i+2]]}
