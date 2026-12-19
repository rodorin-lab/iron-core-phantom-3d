const canvas=document.getElementById("view"),ctx=canvas.getContext("2d");
let W=innerWidth,H=innerHeight;
function resize(){W=innerWidth;H=innerHeight;canvas.width=W*devicePixelRatio;canvas.height=H*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
window.addEventListener("resize",resize);resize();
let camYaw=Math.PI*.25,camPitch=.62,camDist=15.5,garageOpen=false,garageUnitIdx=0,garageRot=0;
function shadeHex(hex,m){const n=parseInt(hex.replace("#",""),16);return`rgb(${Math.min(255,Math.max(0,Math.round(((n>>16)&255)*m)))},${Math.min(255,Math.max(0,Math.round(((n>>8)&255)*m)))},${Math.min(255,Math.max(0,Math.round((n&255)*m)))})`;}
function project(x,y,z){let cy=camYaw,cp=camPitch,d=camDist,ox=0,oy=0;if(garageOpen){cy=.25;cp=.28;d=6.4;ox=-W*.2;oy=H*.1;}const cY=Math.cos(cy),sY=Math.sin(cy),rx=x*cY-z*sY,rz=x*sY+z*cY,cP=Math.cos(cp),sP=Math.sin(cp),ry=y*cP+rz*sP,rz2=-y*sP+rz*cP+d;if(rz2<=.5)return null;const fov=Math.min(W,H)*1.08;return{sx:W/2+ox+(rx*fov)/rz2,sy:H/2+oy-(ry*fov)/rz2,depth:rz2};}
const BOX_FACES=[{idx:[4,5,6,7],s:1.05},{idx:[0,1,2,3],s:.45},{idx:[0,1,5,4],s:.78},{idx:[2,3,7,6],s:.62},{idx:[1,2,6,5],s:.9},{idx:[3,0,4,7],s:.68}];
function pushBox(polys,cx,cy,cz,sx,sy,sz,col,rotY=0,meta=null){const hx=sx/2,hy=sy/2,hz=sz/2,c=Math.cos(rotY),s=Math.sin(rotY);const raw=[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz],[-hx,hy,-hz],[hx,hy,-hz],[hx,hy,hz],[-hx,hy,hz]];const pts=raw.map(([lx,ly,lz])=>project(cx+lx*c-lz*s,cy+ly,cz+lx*s+lz*c));if(pts.some(p=>!p))return;for(const f of BOX_FACES){const fp=f.idx.map(i=>pts[i]);polys.push({pts:fp,depth:(fp[0].depth+fp[1].depth+fp[2].depth+fp[3].depth)/4,fill:shadeHex(col,f.s),stroke:"rgba(15,23,42,.55)",meta});}}
function pushMecha(polys,wx,wz,cfg,facing,ps=null,sc=1,isE=false){
const col=cfg.color||(isE?"#ef4444":"#38bdf8"),dark="#1e293b",glow=isE?"#fb7185":"#38bdf8";
const legs=findPart("legs",cfg.legs),head=findPart("head",cfg.head),rarm=findPart("rarm",cfg.rarm),larm=findPart("larm",cfg.larm);
const c=Math.cos(facing),s=Math.sin(facing);
const add=(lx,ly,lz,sx,sy,sz,cl)=>pushBox(polys,wx+(lx*c-lz*s)*sc,ly*sc,wz+(lx*s+lz*c)*sc,sx*sc,sy*sc,sz*sc,cl,facing);
if(!ps||ps.legs.cur>0){if(legs.style==="tank"){add(0,.2,0,.88,.34,1,dark);add(-.42,.2,0,.22,.36,1.08,col);add(.42,.2,0,.22,.36,1.08,col);}else if(legs.style==="hover"){add(0,.34,0,.92,.42,.92,col);add(0,.12,0,.72,.12,.72,glow);}else{const h=legs.style==="reverse"?.65:.56;add(-.22,h/2+.08,0,.2,h,.24,dark);add(.22,h/2+.08,0,.2,h,.24,dark);add(-.22,.08,.08,.26,.14,.42,col);add(.22,.08,.08,.26,.14,.42,col);}}
add(0,.92,0,.72,.58,.52,col);add(0,.94,.27,.22,.22,.08,glow);
if(!ps||ps.head.cur>0){add(0,1.38,0,.4,.32,.4,col);add(0,1.39,.21,head.shape==="mono"?.14:.32,.1,.06,glow);if(head.shape==="cmd")add(0,1.66,0,.08,.3,.08,glow);}
if(!ps||ps.rarm.cur>0){add(.52,1.02,0,.26,.28,.3,col);add(.54,.92,.36,.16,.16,rarm.type==="melee"?.78:.72,rarm.type==="beam"?glow:dark);}
if(!ps||ps.larm.cur>0){add(-.52,1.02,0,.26,.28,.3,col);if(larm.type==="shield")add(-.64,.9,.16,.12,.76,.54,col);else if(larm.type==="missile")add(-.56,1.16,.08,.3,.32,.4,dark);else add(-.54,.92,.32,.14,.14,.66,larm.type==="repair"?"#34d399":dark);}
}