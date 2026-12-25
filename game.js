(function(){
var T=THREE,$=function(i){return document.getElementById(i)},R;
try{R=new T.WebGLRenderer({canvas:$('c'),antialias:true})}catch(e){$('fatal').style.display='grid';$('fatal').textContent='Stormline needs WebGL, which is switched off in this browser.';return}
R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.82;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
var S=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.2,4500);
function C(h){return new T.Color(h).convertSRGBToLinear()}
S.fog=new T.FogExp2(0,.00062);S.fog.color=C(0xb4c6d3);
var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function hs(x,y){var s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function ns(x,y){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v}
function fbm(x,y,o){var s=0,w=.5;for(var i=0;i<o;i++){s+=w*ns(x,y);x=x*2.03+9;y=y*2.03+4;w*=.5}return s}
function ss(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function mix(a,b,t){return a+(b-a)*t}
var sun=new T.Vector3(-.62,.5,-.42).normalize();

// sky
var skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{s:{value:sun},t:{value:0}},
vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 p;uniform vec3 s;uniform float t;float h(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5);}float n(vec2 a){vec2 i=floor(a),u=fract(a);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}float b(vec2 a){float v=0.,w=.5;for(int i=0;i<6;i++){v+=w*n(a);a=mat2(1.6,1.2,-1.2,1.6)*a;w*=.5;}return v;}void main(){vec3 d=normalize(p);float y=max(d.y,0.),m=max(dot(d,s),0.);vec3 k=mix(vec3(.60,.72,.82),vec3(.10,.25,.55),pow(smoothstep(0.,.75,y),.62));k+=vec3(1.,.78,.5)*(pow(m,8.)*.22+pow(m,90.)*.5);vec2 q=d.xz/(y+.12)*1.15+t*.004;float c=b(q),c2=b(q+s.xz*.16);float a=smoothstep(.50,.78,c)*smoothstep(.02,.2,y);float lit=clamp(.72+(c-c2)*2.6,.35,1.25);k=mix(k,vec3(1.02,.99,.95)*lit,a*.92);k+=vec3(30.,26.,20.)*smoothstep(.9996,.9999,m)*(1.-a);if(d.y<0.)k=mix(k,vec3(.13,.15,.09),smoothstep(0.,-.12,d.y));gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});
var sky=new T.Mesh(new T.SphereGeometry(4000,48,32),skyM);S.add(sky);
(function(){var e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(50,48,32),skyM));S.environment=new T.PMREMGenerator(R).fromScene(e,.012).texture})();
S.add(new T.HemisphereLight(C(0xbfd6ee),C(0x6b6a4a),.35));
var sl=new T.DirectionalLight(C(0xffe6c4),3.3);sl.castShadow=true;sl.shadow.mapSize.set(2048,2048);var q=sl.shadow.camera;q.left=q.bottom=-42;q.right=q.top=42;q.near=1;q.far=260;sl.shadow.bias=-.0004;sl.shadow.normalBias=.03;S.add(sl,sl.target);

// textures drawn in code
function tex(w,h,fn,data){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=R.capabilities.getMaxAnisotropy();if(!data)t.encoding=T.sRGBEncoding;return t}
function speck(g,w,h,n,lo,hi,a,z){for(var i=0;i<n;i++){var v=mix(lo,hi,rnd())|0;g.fillStyle='rgba('+v+','+v+','+v+','+a+')';var r=z*(.5+rnd());g.fillRect(rnd()*w,rnd()*h,r,r)}}
var roadT=tex(1024,1024,function(g,w,h){g.fillStyle='#5c5d5e';g.fillRect(0,0,w,h);speck(g,w,h,90000,30,170,.16,2);
[[.3,.13,.3],[.68,.15,.34],[.5,.3,.14]].forEach(function(o){var q=g.createLinearGradient((o[0]-o[1])*w,0,(o[0]+o[1])*w,0);q.addColorStop(0,'rgba(22,22,24,0)');q.addColorStop(.5,'rgba(22,22,24,'+o[2]+')');q.addColorStop(1,'rgba(22,22,24,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});
g.fillStyle='#d9d8d2';g.fillRect(.018*w,0,.014*w,h);g.fillRect(.968*w,0,.014*w,h);speck(g,w,h,20000,40,90,.18,2)});
var bump=tex(512,512,function(g,w,h){g.fillStyle='#808080';g.fillRect(0,0,w,h);speck(g,w,h,60000,0,255,.35,2)},1);bump.repeat.set(3,1);
var grassT=tex(512,512,function(g,w,h){g.fillStyle='#85857c';g.fillRect(0,0,w,h);for(var i=0;i<26000;i++){var v=55+rnd()*165|0;g.strokeStyle='rgba('+v+','+(v+6)+','+(v-22)+',.42)';g.beginPath();var x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.lineTo(x+rnd()*6-3,y-3-rnd()*7);g.stroke()}});
var kerbT=tex(64,256,function(g,w,h){g.fillStyle='#d8d6cf';g.fillRect(0,0,w,h);g.fillStyle='#a92a22';g.fillRect(0,0,w,h/2);speck(g,w,h,2500,20,80,.2,2)});
var boards=tex(2048,64,function(g,w,h){[['#0e2a47','#fff','STORMLINE'],['#e8e6df','#1b1b1b','NORTHPASS'],['#a92a22','#fff','KESTREL TYRES'],['#1d3b2c','#f2e9c9','HALDEN OILS']].forEach(function(b,i){g.fillStyle=b[0];g.fillRect(i*512,0,512,64);g.fillStyle=b[1];g.font='italic 700 40px Arial';g.textAlign='center';g.fillText(b[2],i*512+256,47)})});

// circuit
var P=[[0,-150,0],[0,60,0],[20,170,2],[95,215,6],[165,170,9],[160,80,8],[225,20,10],[300,55,13],[345,-20,12],[300,-110,9],[205,-120,6],[160,-190,4],[80,-250,2],[15,-235,0]];
var curve=new T.CatmullRomCurve3(P.map(function(p){return new T.Vector3(p[0]*1.25,p[2]*1.3,p[1]*1.25)}),true,'centripetal');curve.arcLengthDivisions=3000;
var M=1400,LEN=curve.getLength(),pt=curve.getSpacedPoints(M).slice(0,M),tn=[],rt=[],kp=[],i,j;
for(i=0;i<M;i++){var a=pt[(i+1)%M].clone().sub(pt[(i+M-1)%M]).normalize();tn.push(a);rt.push(new T.Vector3(-a.z,0,a.x).normalize())}
for(i=0;i<M;i++){var A=tn[(i+M-6)%M],B=tn[(i+6)%M];kp.push(-(A.z*B.x-A.x*B.z)/(12*LEN/M))}
function smooth(a,n,k){for(var z=0;z<n;z++){a=a.map(function(v,i){return (a[(i+M-k)%M]+v*2+a[(i+k)%M])/4})}return a}
kp=smooth(kp,30,4);
var vp=kp.map(function(k){return Math.min(74,Math.sqrt(15/Math.max(Math.abs(k),.0008)))});for(j=0;j<2;j++)for(i=M*2;i>0;i--){var o=vp[i%M];vp[(i-1)%M]=Math.min(vp[(i-1)%M],Math.sqrt(o*o+2*13*LEN/M))}
for(j=0;j<2;j++)for(i=0;i<M;i++){o=vp[i];vp[(i+1)%M]=Math.min(vp[(i+1)%M],Math.sqrt(o*o+2*7*LEN/M))}
var line=smooth(kp.map(function(k){return Math.max(-2.4,Math.min(2.4,k*150))}),60,8);
function at(a,s){s=((s/LEN*M)%M+M)%M;var i=s|0,f=s-i,x=a[i],y=a[(i+1)%M];return typeof x=='number'?mix(x,y,f):x.clone().lerp(y,f)}

function ribbon(off,m,vs,cond,us){var v=[],u=[],ix=[],n=off.length;for(var i=0;i<=M;i++){var k=i%M;for(var j=0;j<n;j++){v.push(pt[k].x+rt[k].x*off[j][0],pt[k].y+off[j][1],pt[k].z+rt[k].z*off[j][0]);u.push(us?us[j]:j/(n-1),i*LEN/M/vs)}
if(i<M&&(!cond||cond(k)))for(j=0;j<n-1;j++){var a=i*n+j,b=a+n;ix.push(a,a+1,b,a+1,b+1,b)}}
var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();var q=new T.Mesh(g,m);q.receiveShadow=true;S.add(q);return q}
var W=6.5,DS=T.DoubleSide;
ribbon([[-W,.02],[-W/2,.04],[0,.05],[W/2,.04],[W,.02]],new T.MeshStandardMaterial({map:roadT,bumpMap:bump,bumpScale:.012,roughness:.86,envMapIntensity:.55,side:DS}),14);
var kM=new T.MeshStandardMaterial({map:kerbT,roughness:.7,envMapIntensity:.5,side:DS});
[-1,1].forEach(function(d){ribbon([[d*W,.02],[d*(W+.5),.07],[d*(W+1.1),.03]],kM,3,function(k){return Math.abs(kp[k])>.007})});
var gm=new T.MeshStandardMaterial({map:grassT,color:C(0x7f8a55),roughness:1,envMapIntensity:.25,side:DS});
[-1,1].forEach(function(d){ribbon([[d*(W-.1),0],[d*(W+3),-.02],[d*(W+9),0],[d*(W+17),-1.6]],gm,4,null,[0,.8,2.2,4])});
var steel=new T.MeshStandardMaterial({color:C(0xaab0b3),roughness:.42,metalness:.85,side:DS}),boardM=new T.MeshStandardMaterial({map:boards,roughness:.6,envMapIntensity:.4,side:DS});
[-1,1].forEach(function(d){ribbon([[d*(W+7),.38],[d*(W+6.93),.5],[d*(W+7),.62],[d*(W+6.93),.78],[d*(W+7),.92]],steel,4).castShadow=true});
var bd=ribbon([[W+7.4,.05],[W+7.4,1.15]],boardM,1,function(k){return k<330||k>1230});(function(){var u=bd.geometry.attributes.uv;for(var i=0;i<u.count;i++)u.setXY(i,-u.getY(i)/36,i%2)})();
var fence=tex(64,64,function(g){g.clearRect(0,0,64,64);g.strokeStyle='rgba(120,126,130,.9)';g.lineWidth=2;for(var i=0;i<=64;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.moveTo(0,i);g.lineTo(64,i);g.stroke()}});
var fn=ribbon([[W+7.6,1.1],[W+7.6,3.6]],new T.MeshStandardMaterial({map:fence,transparent:true,side:DS,roughness:.6,depthWrite:false}),1,function(k){return k<330||k>1230},[0,3]);

// terrain that meets the road
function near(x,z){var b=1e9,k=0;for(var i=0;i<M;i+=4){var d=(pt[i].x-x)*(pt[i].x-x)+(pt[i].z-z)*(pt[i].z-z);if(d<b){b=d;k=i}}return[Math.sqrt(b),k]}
var CX=212,CZ=-25;
function terr(x,z,n){var h=(fbm(x*.008+3,z*.008,4)-.32)*62,e=ss(520,400,Math.max(Math.abs(x-CX),Math.abs(z-CZ)));return mix(mix(0,h,e),pt[n[1]].y-1.1,1-ss(17,85,n[0]))}
(function(){var N=210,g=new T.PlaneGeometry(1060,1060,N,N);g.rotateX(-Math.PI/2);g.translate(CX,0,CZ);var p=g.attributes.position,c=[],u=g.attributes.uv,a=C(0x7f8a55),b=C(0x5c6b40),d=C(0x9c9069),q=new T.Color;
for(var i=0;i<p.count;i++){var x=p.getX(i),z=p.getZ(i),n=near(x,z);p.setY(i,terr(x,z,n));q.copy(a).lerp(b,ss(.35,.6,fbm(x*.02,z*.02,3))).lerp(d,ss(.5,.72,fbm(x*.011+30,z*.011,3))*.7);if(n[0]<24)q.lerp(a,1-ss(14,24,n[0]));c.push(q.r,q.g,q.b);u.setXY(i,x/7,z/7)}
g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();var m=new T.Mesh(g,new T.MeshStandardMaterial({map:grassT,vertexColors:true,roughness:1,envMapIntensity:.25}));m.receiveShadow=true;S.add(m)})();
(function(){var N=170,g=new T.PlaneGeometry(6400,6400,N,N);g.rotateX(-Math.PI/2);g.translate(CX,0,CZ);var p=g.attributes.position,c=[],f=C(0x4c5f3a),r=C(0x7d7a72),w=C(0xe9eef2),q=new T.Color;
for(var i=0;i<p.count;i++){var x=p.getX(i),z=p.getZ(i),d=Math.hypot(x-CX,z-CZ),v=0,am=.55,sx=x*.0011+5,sz=z*.0011+2;for(var o=0;o<6;o++){v+=am*(1-Math.abs(ns(sx,sz)*2-1));sx=sx*2.1+3;sz=sz*2.1+1;am*=.48}
var h=-2+Math.pow(v,2.2)*620*ss(620,2100,d);p.setY(i,h);q.copy(f).lerp(r,ss(120,250,h+fbm(x*.01,z*.01,3)*90)).lerp(w,ss(330,430,h+fbm(x*.012,z*.012,3)*110));c.push(q.r,q.g,q.b)}
g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();S.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.3})))})();

// trees and grass as lit cut-outs
function cross(n){var v=[],u=[],m=[],ix=[];for(var i=0;i<n;i++){var a=i/n*Math.PI,x=Math.cos(a)/2,z=Math.sin(a)/2,b=i*4;v.push(-x,0,-z,x,0,z,x,1,z,-x,1,-z);u.push(0,0,1,0,1,1,0,1);m.push(-x,.7,-z,x,.7,z,x,1,z,-x,1,-z);ix.push(b,b+1,b+2,b,b+2,b+3)}var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(m,3));g.setIndex(ix);return g}
function plant(t,n,put,sh,geo){var m=new T.MeshBasicMaterial({map:t,color:new T.Color(1.75,1.6,1.3),alphaTest:.42,side:DS}),q=new T.InstancedMesh(geo,m,n),d=new T.Object3D(),c=new T.Color,k=0,tr=0;while(k<n&&tr++<n*12){if(put(d,c)){d.updateMatrix();q.setMatrixAt(k,d.matrix);q.setColorAt(k,c);k++}}q.count=k;q.frustumCulled=false;q.receiveShadow=false;if(sh){q.castShadow=true;q.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.42,side:DS})}S.add(q)}
function pine(){return tex(256,512,function(g,w,h){g.clearRect(0,0,w,h);g.fillStyle='#4a3a2b';g.fillRect(w/2-5,h*.5,10,h*.5);for(var y=14;y<h*.93;y+=5){var r=Math.pow(y/h,.85)*w*.47*(.78+.3*rnd());for(var i=0;i<34;i++){var x=(rnd()*2-1)*r,l=.55+.45*(1-(x/r+1)/2)-.2*rnd();g.strokeStyle='rgb('+(58*l|0)+','+(84*l|0)+','+(46*l|0)+')';g.lineWidth=1.6;g.beginPath();var yy=y+Math.abs(x)*.28;g.moveTo(w/2+x,yy);g.lineTo(w/2+x+Math.sign(x)*8,yy+9+rnd()*6);g.stroke()}}})}
function oak(){return tex(512,512,function(g,w,h){g.clearRect(0,0,w,h);g.strokeStyle='#54443a';g.lineCap='round';for(var i=0;i<9;i++){g.lineWidth=i?7:22;g.beginPath();g.moveTo(w/2,h);g.quadraticCurveTo(w/2,h*.65,w/2+(i?(rnd()-.5)*250:0),h*(.55-rnd()*.25));g.stroke()}
var bl=[];for(i=0;i<26;i++){var a=rnd()*6.28,r=Math.sqrt(rnd());bl.push([w/2+Math.cos(a)*r*165,h*.38+Math.sin(a)*r*125,42+rnd()*36])}bl.sort(function(a,b){return b[1]-a[1]});
bl.forEach(function(b){for(var i=0;i<520;i++){var a=rnd()*6.28,r=Math.sqrt(rnd())*b[2],x=Math.cos(a)*r,y=Math.sin(a)*r,l=.62-.42*(y/b[2])-.2*(x/b[2])+(rnd()-.5)*.35;g.fillStyle='rgb('+(98*l+12|0)+','+(122*l+16|0)+','+(52*l+8|0)+')';g.beginPath();g.ellipse(b[0]+x,b[1]+y,2+rnd()*3,1.5+rnd()*2,rnd()*3,0,7);g.fill()}})})}
function putTree(lo,hi,wr){return function(d,c){var x=CX+(rnd()-.5)*1000,z=CZ+(rnd()-.5)*1000,n=near(x,z);if(n[0]<25||fbm(x*.012+7,z*.012,3)<(n[0]<60?.4:.44))return 0;var h=lo+rnd()*(hi-lo);d.position.set(x,terr(x,z,n)-.3,z);d.scale.set(h*wr,h,h*wr);d.rotation.y=rnd()*6;var v=.75+rnd()*.4;c.setRGB(v,v*(.95+rnd()*.1),v*.9);return 1}}
var g3=cross(3);plant(pine(),1500,putTree(9,19,.46),1,g3);plant(oak(),700,putTree(8,14,1.02),1,g3);
plant(tex(128,128,function(g,w,h){g.clearRect(0,0,w,h);for(var i=0;i<60;i++){var x=14+rnd()*100,v=.6+rnd()*.5;g.strokeStyle='rgb('+(140*v|0)+','+(150*v|0)+','+(82*v|0)+')';g.lineWidth=2.4;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x,h*.6,x+(rnd()-.5)*46,h*(.1+rnd()*.5));g.stroke()}}),16000,function(d,c){var k=rnd()*M|0,s=rnd()<.5?-1:1,o=W+1.6+Math.pow(rnd(),.8)*9;d.position.set(pt[k].x+rt[k].x*o*s,pt[k].y-.05,pt[k].z+rt[k].z*o*s);var h=.07+Math.pow(rnd(),2)*.2;d.scale.set(h*2.6,h,h*2.6);d.rotation.y=rnd()*6;c.setRGB(.42+rnd()*.16,.44+rnd()*.12,.34);return 1},0,cross(2));

// trackside buildings
function box(w,h,d,m,x,y,z,p,ns){var b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=!ns;b.receiveShadow=true;p.add(b);return b}
var dark=new T.MeshStandardMaterial({color:C(0x24282b),roughness:.6}),conc=new T.MeshStandardMaterial({color:C(0xa7a49c),roughness:.95}),white=new T.MeshStandardMaterial({color:C(0xe6e6e2),roughness:.5});
function put(k,off,dy){var g=new T.Group();g.position.copy(pt[k]).addScaledVector(rt[k],off);g.position.y+=dy||0;g.rotation.y=Math.atan2(tn[k].x,tn[k].z);S.add(g);return g}
var K0=150,ga=put(K0,0);[-1,1].forEach(function(s){box(.5,7,.5,dark,s*8.6,3.5,0,ga)});box(17.7,1.5,.7,dark,0,6.6,0,ga);
var bt=tex(1024,96,function(g){g.fillStyle='#0e2a47';g.fillRect(0,0,1024,96);g.fillStyle='#fff';g.font='italic 700 66px Arial';g.textAlign='center';g.fillText('STORMLINE GRAND PRIX',512,72)});var bp=new T.Mesh(new T.PlaneGeometry(16.5,1.4),new T.MeshStandardMaterial({map:bt,roughness:.6}));bp.position.set(0,6.6,-.37);bp.rotation.y=Math.PI;ga.add(bp);
var chk=tex(256,64,function(g){for(var x=0;x<16;x++)for(var y=0;y<4;y++){g.fillStyle=(x+y)%2?'#e8e8e4':'#1b1b1c';g.fillRect(x*16,y*16,16,16)}});var ck=new T.Mesh(new T.PlaneGeometry(12.6,2),new T.MeshStandardMaterial({map:chk,roughness:.8}));ck.rotation.x=-Math.PI/2;ck.position.y=.065;ck.receiveShadow=true;ga.add(ck);
[95,150,205].forEach(function(k){var g=put(k,-26,-.6);for(var r=0;r<9;r++)box(1.1,.55*(r+1),26,conc,-r*1.1,.275*(r+1),0,g);box(12,.25,27,white,-5,9.4,0,g).rotation.z=-.08;[-12,-4,4,12].forEach(function(z){box(.3,9.4,.3,dark,-9.6,4.7,z,g)});
var n=620,q=new T.InstancedMesh(new T.BoxGeometry(.36,.62,.4),new T.MeshStandardMaterial({roughness:.9}),n),d=new T.Object3D(),pal=[0xb8b4aa,0x2b3440,0x8d2f28,0xd6d2c4,0x3a5a7a,0x55534e,0xc09a4a];for(var i=0;i<n;i++){var r=i%9;d.position.set(-r*1.1+.1,.55*(r+1)+.3,(rnd()-.5)*25);d.scale.y=.85+rnd()*.4;d.updateMatrix();q.setMatrixAt(i,d.matrix);q.setColorAt(i,C(pal[rnd()*7|0]))}g.add(q)});

// GT car: stationed body with real wheel arches
function key(a,z){for(var i=0;i<a.length-1;i++)if(z<=a[i+1][0]){var p=a[Math.max(0,i-1)][1],b=a[i][1],c=a[i+1][1],d=a[Math.min(a.length-1,i+2)][1],t=(z-a[i][0])/(a[i+1][0]-a[i][0]);t=Math.max(0,t);return .5*(2*b+(c-p)*t+(2*p-5*b+4*c-d)*t*t+(3*b-p-3*c+d)*t*t*t)}return a[a.length-1][1]}
var kw=[[-2.3,.8],[-2.22,.89],[-2.05,.96],[-1.4,1.01],[-.5,.94],[.5,.93],[1.38,1],[1.95,.93],[2.35,.66]],ks=[[-2.3,.79],[-2.2,.86],[-1.9,.9],[-1.4,.92],[-.5,.81],[.5,.76],[1.35,.81],[1.9,.67],[2.35,.5]],kt=[[-2.3,.83],[-2.2,.9],[-1.8,.93],[-1.2,.93],[0,.84],[.8,.8],[1.5,.72],[2,.6],[2.35,.49]],ZR=-1.38,ZF=1.4;
function lofted(z0,z1,n,sec,cap){var v=[],ix=[],m;for(var i=0;i<=n;i++){var z=z0+(z1-z0)*i/n,h=sec(z),full=h.concat(h.slice(0,-1).reverse().map(function(p){return[-p[0],p[1]]}));m=full.length;full.forEach(function(p){v.push(p[0],p[1],z)})}
for(i=0;i<n;i++)for(var j=0;j<m-1;j++){var a=i*m+j,b=a+m;ix.push(a,a+1,b,a+1,b+1,b)}
if(cap)[0,n].forEach(function(k){var c=v.length/3;for(var j=0;j<m;j++)v.push(v[(k*m+j)*3],v[(k*m+j)*3+1],v[(k*m+j)*3+2]);for(j=1;j<m-1;j++)k?ix.push(c,c+j,c+j+1):ix.push(c,c+j+1,c+j)});
var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
function sec(z){var w=key(kw,z),s=key(ks,z),t=key(kt,z),l=.17;[ZR,ZF].forEach(function(c){var d=.43*.43-(z-c)*(z-c);if(d>0)l=Math.max(l,.33+Math.sqrt(d))});l=Math.min(l,s-.06);var h=s-l;return[[w*.975,l],[w*1.005,l+.05],[w,l+h*.35],[w*.985,l+h*.7],[w*.955,s-.02],[w*.9,s+.02],[w*.8,mix(s,t,.35)+.015],[w*.6,mix(s,t,.75)],[.26,t],[.25,t],[0,t+.004]]}
var bodyG=lofted(-2.3,2.35,150,sec,1);
var kr=[[-1.95,.9],[-1.3,1.1],[-.7,1.23],[-.15,1.27],[.25,1.22],[.7,1.02],[1.15,.8]],kb=[[-1.95,.5],[-1.2,.74],[-.4,.8],[.3,.79],[1.15,.68]],kq=[[-1.95,.42],[-1.2,.55],[-.4,.59],[.3,.58],[1.15,.62]];
function cab(z){var r=key(kr,z),b=key(kb,z),q=key(kq,z),y=Math.min(r-.01,.76);return[[b,y],[mix(b,q,.5),mix(y,r,.52)],[q,r-.05],[q*.9,r-.015],[q*.55,r],[0,r+.012]]}
var glassG=lofted(-1.95,1.15,60,cab,0),roofG=lofted(-1.0,.24,30,function(z){return cab(z).slice(2).map(function(p){return[p[0]*1.008,p[1]+.008]})},0);
function pillar(s){var a=[];for(var z=-1.9;z<=1.1;z+=.15){var c=cab(z);a.push(new T.Vector3(s*c[2][0]*1.01,c[2][1]+.005,z))}return new T.TubeGeometry(new T.CatmullRomCurve3(a),40,.024,6)}
var pg=[pillar(1),pillar(-1)];
var glass=new T.MeshPhysicalMaterial({color:C(0x0a0e10),roughness:.04,metalness:.1,clearcoat:1,envMapIntensity:1,side:DS}),carbon=new T.MeshStandardMaterial({color:C(0x1a1b1d),roughness:.5,envMapIntensity:.6}),tyre=new T.MeshStandardMaterial({color:C(0x1d1d1e),roughness:.92,envMapIntensity:.4}),alloy=new T.MeshStandardMaterial({color:C(0x43474b),roughness:.32,metalness:.85}),lipM=new T.MeshStandardMaterial({color:C(0xc9cdd0),roughness:.2,metalness:.95}),lampF=new T.MeshBasicMaterial({color:new T.Color(1,1,.95),toneMapped:false,side:DS}),stripe=C(0xe9e7e0);
var tg=new T.LatheGeometry([[.23,-.15],[.31,-.155],[.345,-.13],[.352,-.08],[.352,.08],[.345,.13],[.31,.155],[.23,.15]].map(function(p){return new T.Vector2(p[0],p[1])}),36),rg=new T.CylinderGeometry(.235,.235,.2,28,1,true),sg=new T.BoxGeometry(.035,.2,.05),dg=new T.CylinderGeometry(.17,.17,.03,24);
function doorGeo(s){var v=[],u=[],ix=[],n=18,z0=-.95,z1=.82;for(var i=0;i<=n;i++){var z=z0+(z1-z0)*i/n,h=sec(z);for(var j=1;j<=4;j++){v.push(s*(h[j][0]+.006),h[j][1],z);u.push(s>0?1-i/n:i/n,(h[j][1]-.17)/.68)}}for(i=0;i<n;i++)for(j=0;j<3;j++){var a=i*4+j,b=a+4;ix.push(a,a+1,b,a+1,b+1,b)}var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
var doors=[doorGeo(1),doorGeo(-1)];
function hug(s,z0,z1,a,b,o){var v=[],ix=[],n=14,m=5;for(var i=0;i<=n;i++)for(var j=0;j<=m;j++){var q=j/m,z=mix(mix(z0[0],z1[0],q),mix(z0[1],z1[1],q),i/n),h=sec(z),f=a+(b-a)*q,k=Math.min(h.length-2,f|0),w=f-k;v.push(s*(mix(h[k][0],h[k+1][0],w)+o*.7),mix(h[k][1],h[k+1][1],w)+o,z)}for(i=0;i<n;i++)for(j=0;j<m;j++){var c=i*(m+1)+j,d=c+m+1;ix.push(c,c+1,d,c+1,d+1,d)}var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
var lens=[1,-1].map(function(s){return hug(s,[1.6,2.16],[1.78,2.2],3.9,6.3,.006)}),led=[1,-1].map(function(s){return hug(s,[1.68,2.12],[1.71,2.13],4.05,4.45,.012)}),led2=[1,-1].map(function(s){return hug(s,[1.84,2.1],[1.9,2.1],5.3,5.9,.012)}),vent=[1,-1].map(function(s){return hug(s,[1.02,1.3],[1.02,1.3],7.0,7.8,.006)}),arch=new T.TorusGeometry(.432,.024,8,40,Math.PI*1.04);
var lipG=new T.TorusGeometry(.238,.014,8,40);
function doorTex(n){return tex(512,196,function(g,w,h){g.clearRect(0,0,w,h);g.strokeStyle='rgba(8,8,10,.8)';g.lineWidth=2.5;g.beginPath();g.moveTo(60,0);g.lineTo(52,150);g.lineTo(80,182);g.lineTo(400,182);g.lineTo(440,120);g.lineTo(440,0);g.stroke();g.fillStyle='rgba(10,10,12,.85)';g.fillRect(84,34,44,8);g.fillStyle='#eceae4';g.beginPath();g.arc(262,92,58,0,7);g.fill();g.fillStyle='#131517';g.font='700 78px Arial';g.textAlign='center';g.fillText(n,262,119);g.font='italic 700 19px Arial';g.fillStyle='rgba(236,234,228,.9)';g.fillText('KESTREL',382,172)})}
// one mesh per material keeps the draw count low enough for phones
function fuse(grp,skip){grp.updateMatrixWorld(true);var inv=grp.matrixWorld.clone().invert(),by=new Map(),out=[];grp.traverse(function(o){if(o.isMesh&&!skip(o)){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o)}});
by.forEach(function(l,m){var P=[],N=[];l.forEach(function(o){var g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));P.push(g.attributes.position.array);N.push(g.attributes.normal.array);o.parent.remove(o)});function cat(a){var n=0;a.forEach(function(x){n+=x.length});var r=new Float32Array(n);n=0;a.forEach(function(x){r.set(x,n);n+=x.length});return new T.BufferAttribute(r,3)}var g=new T.BufferGeometry();g.setAttribute('position',cat(P));g.setAttribute('normal',cat(N));var q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=!m.isMeshBasicMaterial;out.push(q)});out.forEach(function(q){grp.add(q)})}
var discM=new T.MeshStandardMaterial({color:C(0x5b5d5f),roughness:.45,metalness:.8});
function makeCar(col,st,no){var g=new T.Group(),b=new T.Group(),mask=[];g.add(b);var paint=new T.MeshPhysicalMaterial({vertexColors:true,metalness:.45,roughness:.34,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.25,side:DS}),plain=paint.clone();plain.vertexColors=false;plain.color=C(col);
var bg=bodyG.clone(),p=bg.attributes.position,c=[],q=C(col);for(var i=0;i<p.count;i++){var x=st&&Math.abs(p.getX(i))<.2555&&p.getY(i)>.45&&Math.abs(p.getZ(i))<2.29?stripe:q;mask.push(x==stripe);c.push(x.r,x.g,x.b)}bg.setAttribute('color',new T.Float32BufferAttribute(c,3));
function add(ge,m){var e=new T.Mesh(ge,m);e.castShadow=true;e.receiveShadow=true;b.add(e);return e}
add(bg,paint);add(glassG,glass);add(roofG,plain);add(pg[0],plain);add(pg[1],plain);
box(1.62,.42,3.9,carbon,0,.36,0,b);box(.86,.13,.05,carbon,0,.3,2.345,b,1);box(.8,.012,.06,steel,0,.33,2.35,b,1);box(.8,.012,.06,steel,0,.28,2.35,b,1);[-1,1].forEach(function(s){var e=box(.2,.15,.06,carbon,s*.68,.3,2.28,b,1);e.rotation.y=s*.62});box(1.9,.04,.5,carbon,0,.14,2.12,b);[-1,1].forEach(function(s){box(.09,.09,1.75,carbon,s*.93,.17,0,b)});
box(1.5,.25,.06,carbon,0,.655,-2.29,b,1);box(1.72,.3,.34,carbon,0,.3,-2.16,b);box(.36,.1,.02,white,0,.63,-2.325,b,1);[-.6,-.36,-.12,.12,.36,.6].forEach(function(x){box(.02,.2,.42,carbon,x,.24,-2.28,b,1)});
var tail=new T.MeshBasicMaterial({color:new T.Color(.42,.012,.008),toneMapped:false});[-1,1].forEach(function(s){box(.42,.03,.04,tail,s*.5,.735,-2.315,b,1);box(.42,.018,.04,tail,s*.5,.685,-2.315,b,1);var si=s>0?0:1;[[lens[si],glass],[led[si],lampF],[led2[si],lampF],[vent[si],carbon]].forEach(function(q){var e=new T.Mesh(q[0],q[1]);b.add(e)});[ZR,ZF].forEach(function(z){var e=new T.Mesh(arch,carbon);e.rotation.y=Math.PI/2;e.position.set(s*(z>0?.985:.995),.335,z);b.add(e)});
var e=new T.Mesh(new T.CylinderGeometry(.05,.05,.12,16,1,true),alloy);e.rotation.x=Math.PI/2;e.position.set(s*.2,.45,-2.36);b.add(e);
var m=box(.2,.11,.1,plain,s*1.03,.95,.62,b);m.rotation.y=s*.2;box(.16,.02,.04,carbon,s*.9,.91,.62,b,1);box(.03,.36,.28,carbon,s*.42,1.1,-2,b);box(.025,.24,.42,carbon,s*.92,1.27,-2.12,b)});
var wg=box(1.84,.03,.36,carbon,0,1.29,-2.12,b);wg.rotation.x=-.14;
var ws=[];[[ZR,-1],[ZR,1],[ZF,-1],[ZF,1]].forEach(function(o){var h=new T.Group(),r=new T.Group();h.position.set(o[1]*.86,.352,o[0]);h.add(r);g.add(h);var a=new T.Mesh(tg,tyre);a.rotation.z=Math.PI/2;a.castShadow=true;r.add(a);a=new T.Mesh(rg,alloy);a.rotation.z=Math.PI/2;r.add(a);a=new T.Mesh(lipG,lipM);a.rotation.y=Math.PI/2;a.position.x=o[1]*.115;r.add(a);a=new T.Mesh(dg,discM);a.rotation.z=Math.PI/2;r.add(a);for(var i=0;i<10;i++){a=new T.Mesh(sg,alloy);a.position.set(o[1]*.1,Math.cos(i*.628)*.125,Math.sin(i*.628)*.125);a.rotation.x=i*.628;r.add(a)}ws.push([h,r,o[0]>0])});
var sh=new T.Mesh(new T.PlaneGeometry(2.5,5.2),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,opacity:.75}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;g.add(sh);
var dm=new T.MeshStandardMaterial({map:doorTex(no),side:DS,transparent:true,roughness:.35,envMapIntensity:.7,polygonOffset:true,polygonOffsetFactor:-1}),D=[];doors.forEach(function(q){var e=new T.Mesh(q,dm);e.receiveShadow=true;b.add(e);D.push(e)});
box(.5,.03,.3,carbon,0,.775,1.12,b,1);box(.12,.015,.5,carbon,-.42,.795,1.0,b,1);box(.12,.015,.5,carbon,.42,.795,1.0,b,1);
fuse(b,function(o){return o.material==paint||D.indexOf(o)>=0});ws.forEach(function(w){fuse(w[1],function(){return false})});
S.add(g);return{g:g,b:b,w4:ws,tail:tail,plain:plain,bg:bg,mask:mask}}
var blob=tex(128,128,function(g){var q=g.createRadialGradient(64,64,10,64,64,62);q.addColorStop(0,'rgba(0,0,0,.95)');q.addColorStop(.6,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});

// ---------- cars ----------
var PAINT=[0x8c0f12,0x163a6b,0xc9cac8,0x12402d,0xa8430f,0x2b2e33,0xb08a1e,0x46647f],AIN=['Rune','Isla','Mateo','Kenji','Nadia','Theo','Sora'];
var cars=[0,1,2,3,4,5,6,7].map(function(i){var c=makeCar(PAINT[i],i%2==0,i+3);c.t=document.createElement('div');c.t.className='tag';c.t.hidden=true;$('tags').appendChild(c.t);c.on=false;c.g.visible=false;return c}),ME=cars[0];
function hex(n){return '#'+('00000'+n.toString(16)).slice(-6)}
function paint(c,n){c.c=hex(n);c.plain.color.copy(C(n));var a=c.bg.attributes.color,q=C(n),m=c.mask;for(var i=0;i<a.count;i++){var x=m[i]?stripe:q;a.setXYZ(i,x.r,x.g,x.b)}a.needsUpdate=true}

// ---------- save ----------
var KEY='stormline.save.v1',MAXL=5,COST=[400,800,1400,2200,3200],PRIZE=[1000,750,600,500,400,320,260,200],DIFF={Easy:[.80,.7],Medium:[.9,1],Hard:[.985,1.5]};
var UP={engine:['Engine','Top speed and acceleration'],tyres:['Tyres','Grip in corners'],brakes:['Brakes','Shorter stopping distance'],aero:['Aero','Stability in fast corners']};
function clean(d){d=d&&typeof d=='object'?d:{};var n=function(v,lo,hi){v=Math.floor(+v);return v>=lo&&v<=hi?v:lo},o={cash:n(d.cash,0,1e8),races:n(d.races,0,1e7),wins:n(d.wins,0,1e7),best:+d.best>10&&+d.best<9999?+d.best:0,paint:n(d.paint,0,PAINT.length-1),name:String(d.name||'').slice(0,12),diff:DIFF[d.diff]?d.diff:'Easy',sound:d.sound!==false,assist:d.assist!==false,lv:{}};for(var k in UP)o.lv[k]=n(d.lv&&d.lv[k],0,MAXL);return o}
var sv,stored=true;try{sv=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){sv=clean()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(sv));stored=true}catch(e){stored=false}cloudSave()}
var user=null,db=null,cloudNote='';
function script(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function cloudInit(){var F=window.STORMLINE_FIREBASE;if(!F)return;var b='https://www.gstatic.com/firebasejs/10.14.1/firebase-';
script(b+'app-compat.js').then(function(){return Promise.all([script(b+'auth-compat.js'),script(b+'firestore-compat.js')])}).then(function(){firebase.initializeApp(F);db=firebase.firestore();firebase.auth().onAuthStateChanged(function(u){user=u;if(!u){menu();return}
db.collection('saves').doc(u.uid).get().then(function(s){if(s.exists){var d=clean(s.data());if(d.races>=sv.races)sv=d}if(!sv.name)sv.name=(u.displayName||'').split(' ')[0].slice(0,12);paint(ME,PAINT[sv.paint]);save();menu()}).catch(function(){cloudNote='Could not reach your online save. Progress is still kept on this device.';user=null;menu()})});menu()}).catch(function(){cloudNote='Google sign-in could not load.';menu()})}
function cloudSave(){if(user&&db)db.collection('saves').doc(user.uid).set(sv).then(function(){cloudNote=''}).catch(function(){cloudNote='The last change was saved on this device only.'})}
function signIn(){firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function(){cloudNote='Google sign-in did not finish. Try again.';menu()})}
function stats(){var l=sv.lv;return{top:62+l.engine*2.7+l.aero*.5,acc:7.6+l.engine*.95,grip:17.5+l.tyres*1.2,brake:14+l.brakes*1.9,aero:1+l.aero*.75}}

// ---------- screens ----------
var state='menu',screen='home',LAPS=3,ui=$('ui');
function el(t,p,x,cl){var e=document.createElement(t);if(x!=null)e.textContent=x;if(cl)e.className=cl;p.appendChild(e);return e}
function btn(p,x,f,cl){var b=el('button',p,x,cl);b.onclick=function(){audioOn();f()};return b}
// Every screen is a strip along the bottom of the live 3D view, with a heading over it.
var wallEl=null;
function wall(cls,title,right){ui.textContent='';el('div',ui,null,'shade');if(title){el('h1',ui,title,title=='Stormline'?'word':'word sub');var t=el('div',ui,null,'top');el('span',t,money(sv.cash),'cash');if(right)right(t)}var w=el('section',ui,null,'wall '+cls);el('div',w,null,'kerb');wallEl=w;return el('div',w,null,'in')}
function doneBtn(t){btn(t,'Done',function(){netMsg='';go('home')},'who')}
function pick(p,l,opts,cur,f){var d=el('div',p,null,'pick');el('p',d,l);var r=el('div',d);opts.forEach(function(o){var b=btn(r,o,function(){f(o);menu()});b.setAttribute('aria-pressed',o===cur)});return d}
function money(n){return n.toLocaleString('en')+' credits'}
function link(p,t,sub,f){var b=btn(p,'',f,'link');el('b',b,t);el('span',b,sub)}
function slab(p,t,sub,f){var b=btn(p,'',f,'go');el('b',b,t);if(sub)el('span',b,sub);return b}
function menu(){if(state!='menu')return;$('hud').hidden=true;var p,e;
if(screen=='home'){p=wall('home','Stormline',function(t){if(db)user?btn(t,(user.displayName||'Account').split(' ')[0],function(){go('settings')},'who'):btn(t,'Sign in with Google',signIn,'who')});
slab(p,'Race',LAPS+' laps, 7 rivals',solo);pick(p,'Rivals',Object.keys(DIFF),sv.diff,function(o){sv.diff=o;save()});
var n=el('nav',p,null,'nav'),k=Object.keys(UP).filter(function(k){return sv.lv[k]<MAXL&&sv.cash>=COST[sv.lv[k]]}).length;
link(n,'Garage',k?k+(k>1?' upgrades ready':' upgrade ready'):'Paint and upgrades',function(){go('garage')});link(n,'Friends','Up to 4 players',function(){go('online')});link(n,'Settings','Sound, steering',function(){go('settings')});
if(cloudNote||!stored)el('p',ui,cloudNote||'This browser is blocking saves, so progress will be lost when you close the game.','warn')}
if(screen=='garage'){p=wall('gar','Garage',doneBtn);var a=el('div',ui,null,'paint'),s=el('div',a);a.insertBefore(document.createElement('p'),s).textContent='Paint';PAINT.forEach(function(n,i){var b=btn(s,'',function(){sv.paint=i;paint(ME,n);save();menu()});b.style.background=hex(n);b.setAttribute('aria-label','Paint '+(i+1));b.setAttribute('aria-pressed',i==sv.paint)});
var F={engine:function(t){return[Math.round(t.top*3.6),' km/h']},tyres:function(t){return[(t.grip/9.81).toFixed(1),' g grip']},brakes:function(t){return[(t.brake/9.81).toFixed(1),' g stopping']},aero:function(t){return[(t.aero/9.81).toFixed(2),' g downforce']}};
Object.keys(UP).forEach(function(k){var l=sv.lv[k],u=el('div',p,null,'u'),now=F[k](stats()),max=l>=MAXL,can=!max&&sv.cash>=COST[l];el('h2',u,UP[k][0]);var v=el('p',u);el('b',v,now[0]);v.appendChild(document.createTextNode(now[1]));if(!max){sv.lv[k]++;v.appendChild(document.createTextNode(', next '+F[k](stats())[0]));sv.lv[k]--}
var q=el('div',u,null,'lv');q.setAttribute('role','img');q.setAttribute('aria-label','Level '+l+' of '+MAXL);for(var i=0;i<MAXL;i++)el('i',q,null,i<l?(i%2?'w':'r'):'');
if(max){el('p',u,'Fully upgraded','max');return}var b=btn(u,'',function(){if(sv.cash<COST[l])return;sv.cash-=COST[l];sv.lv[k]++;beep(660);save();menu()},'buy'+(can?'':' no'));el('span',b,can?'Upgrade':'Need '+(COST[l]-sv.cash).toLocaleString('en')+' more');el('span',b,COST[l].toLocaleString('en'));b.setAttribute('aria-label',can?'Upgrade '+UP[k][0]+' for '+money(COST[l]):UP[k][0]+' costs '+money(COST[l])+'. You need '+money(COST[l]-sv.cash)+' more')})}
if(screen=='settings'){p=wall('set','Settings',doneBtn);pick(p,'Sound',['On','Off'],sv.sound?'On':'Off',function(o){sv.sound=o=='On';save()});pick(p,'Steering help',['On','Off'],sv.assist?'On':'Off',function(o){sv.assist=o=='On';save()});
e=el('div',p,null,'txt');el('p',e,'Controls');el('p',e,touch?'The car accelerates by itself. Slide your left thumb to steer. Brake and drift are on the right.':'Arrow keys or WASD to drive, Space to drift, C for camera, R to reset.');
if(db){e=el('div',p,null,'txt');el('p',e,'Account');if(user){el('p',e,user.email||user.displayName||'Signed in');btn(e,'Sign out',function(){firebase.auth().signOut()},'who')}else btn(e,'Sign in with Google',signIn,'who')}
if(sv.races){e=el('div',p,null,'txt');el('p',e,'Record');el('p',e,sv.wins+(sv.wins==1?' win':' wins')+' from '+sv.races+(sv.races==1?' race':' races')+(sv.best?'. Best lap '+fmt(sv.best):''))}}
if(screen=='online')online()}
function go(s){screen=s;menu()}
function fmt(t){var m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)}

// ---------- online: one player hosts, everyone connects straight to them ----------
var peer=null,links=[],role=null,code='',lobby=[],netMsg='',sendT=0,myId='h';
function num(v){v=+v;return isFinite(v)?v:0}
function person(d){return{name:String(d&&d.name||'Driver').slice(0,12),col:Math.max(0,Math.min(PAINT.length-1,Math.floor(num(d&&d.col))))}}
function closeNet(){role=null;links=[];lobby=[];if(peer)peer.destroy();peer=null}
function cast(m){links.forEach(function(l){if(l.open)l.send(m)})}
function netErr(t){netMsg=t;closeNet();if(state=='menu')menu();else note(t)}
function newPeer(id){if(!window.Peer){netErr('The online service could not load. Check your connection.');return null}var p=new Peer(id,window.STORMLINE_PEER||undefined);p.on('error',function(e){if(p!=peer)return;netErr(e.type=='peer-unavailable'?'No race found with that code. Check it with your friend.':e.type=='unavailable-id'?'That code was taken. Create the race again.':'Could not connect. Your network may block direct connections; try another Wi-Fi or mobile data.')});return p}
function host(){closeNet();netMsg='Creating your race…';code='';for(var i=0;i<5;i++)code+='ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*31)];role='wait';peer=newPeer('stormline-'+code);if(!peer)return;menu();
peer.on('open',function(){role='host';myId='h';netMsg='';lobby=[{id:'h',name:sv.name||'Host',col:sv.paint}];menu()});
peer.on('connection',function(l){l.on('data',function(m){if(!m||typeof m!='object')return;if(m.k=='join'&&!l.pid){if(state!='menu'||lobby.length>=4){l.send({k:'no',t:state!='menu'?'That race has already started. Ask your friend to create a new one.':'That race is full.'});return}l.pid='p'+Math.random().toString(36).slice(2,8);var q=person(m);q.id=l.pid;links.push(l);lobby.push(q);l.send({k:'id',id:l.pid});cast({k:'lobby',l:lobby});menu()}
if(m.k=='s'&&l.pid)take(l.pid,m.d)});l.on('close',function(){gone(l.pid)})})}
function join(c){closeNet();code=c.toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!=5){netMsg='A race code has 5 letters or numbers.';menu();return}netMsg='Joining…';role='wait';peer=newPeer();if(!peer)return;menu();var P0=peer;
peer.on('open',function(){var l=peer.connect('stormline-'+code,{reliable:true});links=[l];setTimeout(function(){if(peer==P0&&role=='wait')netErr('Could not reach your friend. One of your networks may block direct connections.')},15000);
l.on('open',function(){l.send({k:'join',name:sv.name||'Driver',col:sv.paint})});
l.on('close',function(){if(peer==P0){cars.forEach(function(c){if(c!=ME)hide(c)});netErr('The host left, so the online race ended.')}});
l.on('data',function(m){if(!m||typeof m!='object')return;if(m.k=='no')netErr(String(m.t).slice(0,90));
if(m.k=='id'){role='guest';myId=String(m.id);netMsg=''}
if(m.k=='lobby'&&Array.isArray(m.l)){lobby=m.l.slice(0,4).map(function(x){var q=person(x);q.id=String(x.id);return q});menu()}
if(m.k=='start'&&Array.isArray(m.r))begin(m.r.slice(0,8).map(function(x){var q=person(x);q.id=String(x.id);q.ai=!!x.ai;return q}));
if(m.k=='a'&&Array.isArray(m.l))m.l.slice(0,8).forEach(function(x){if(Array.isArray(x))take(String(x[0]),x[1])})})})}
function take(id,d){if(!Array.isArray(d))return;var c=cars.find(function(c){return c.on&&c.id==id&&c!=ME});if(!c)return;d=d.map(num);c.net=d;c.seen=0;if(d[6]&&!c.fin)c.fin=d[6]}
function pack(c){return[c.p,c.lat,c.psi,c.u,c.st,c.br?1:0,c.fin||0].map(function(v){return Math.round(v*1000)/1000})}
function gone(id){if(!id)return;links=links.filter(function(l){return l.pid!=id});var q=lobby.find(function(x){return x.id==id});lobby=lobby.filter(function(x){return x.id!=id});cast({k:'lobby',l:lobby});if(state=='menu')menu();else{var c=cars.find(function(c){return c.on&&c.id==id});if(c&&!c.fin&&role=='host'){c.ai=1;c.sl=0;c.sk=.85;c.net=null;if(q)note(q.name+' left. The computer is driving.')}}}
function online(){var p=wall('net','Friends',role?null:doneBtn),a,b,l,i,c;
if(role=='host'||role=='guest'){a=el('div',p);el('p',a,'Race code','lab');el('p',a,code,'code');el('p',a,role=='host'?'Send the code or link to up to 3 friends.':'You are in. Waiting for the host to start.','dim');
b=el('div',p);el('p',b,'Drivers','lab');l=el('ul',b,null,'who4');lobby.forEach(function(x){var r=el('li',l,null,x.id==myId?'me':'');var k=el('i',r);k.style.background=hex(PAINT[x.col]);el('span',r,x.name);el('span',r,x.id=='h'?'Host':'Ready')});
c=el('div',p,null,'acts');if(role=='host'){btn(c,'Start race',function(){var r=AIN.slice(0,8-lobby.length).map(function(n,i){return{id:'a'+i,name:n,col:aiCol(i,lobby.map(function(x){return x.col})),ai:1}}).concat(lobby);cast({k:'start',r:r});begin(r)},'pri');btn(c,'Copy invite link',function(){var u=location.href.split('#')[0]+'#join='+code;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){netMsg='Link copied.';menu()},function(){netMsg='Copying is blocked here. Share the code instead.';menu()})},'buy2')}
btn(c,'Leave',function(){netMsg='';closeNet();menu()},'buy2')}
else if(role=='wait'){a=el('div',p);el('p',a,netMsg||'Connecting…','code small');btn(a,'Cancel',function(){netMsg='';closeNet();menu()},'buy2')}
else{a=el('div',p);l=el('label',a,'Your name','lab');l.htmlFor='nm';i=el('input',a);i.id='nm';i.maxLength=12;i.value=sv.name;i.onchange=function(){sv.name=i.value.trim();save()};
b=el('div',p);el('p',b,'Host up to 3 friends','lab');btn(b,'Create a race',host,'pri');
c=el('div',p);l=el('label',c,'Have a code?','lab');l.htmlFor='cd';var r=el('div',c,null,'duo'),k=el('input',r);k.id='cd';k.maxLength=5;k.autocomplete='off';k.value=/join=(\w{5})/.exec(location.hash)?RegExp.$1:'';btn(r,'Join',function(){join(k.value)},'pri')}
var e=el('p',p,role=='wait'?'':netMsg);e.id='err';e.setAttribute('aria-live','polite')}

// ---------- race ----------
var S0=K0*LEN/M,time=0,clock=0,cd=0,lapT=0,bestLap=0,hits=0,order=[],camMode=0,shake=0,note0=0,rewarded=false;
function note(t){$('note').textContent=t;note0=3}
function hide(c){c.on=false;c.g.visible=false;c.t.hidden=true}
function aiCol(i,used){var f=[1,4,2,3,6,5,7,0].filter(function(c){return used.indexOf(c)<0});return f[i%f.length]}
function solo(){begin(AIN.slice(0,5).concat([null],AIN.slice(5)).map(function(n,i){return n?{id:'a'+i,name:n,col:aiCol(i>5?i-1:i,[sv.paint]),ai:1}:{id:'h',name:'You',col:sv.paint}}),1)}
function begin(r,alone){if(alone)closeNet();if(!role)myId='h';var k=1;cars.forEach(hide);
r.forEach(function(x,i){var me=x.id==myId,c=me?ME:cars[k++];if(!c)return;c.on=true;c.g.visible=true;c.id=x.id;c.n=me?'You':x.name;c.ai=x.ai&&role!='guest'?1:0;c.p=-7-i*7.5;c.lat=i%2?-2.3:2.3;c.psi=c.u=c.w=c.st=c.fin=c.br=c.slip=0;c.net=null;c.tl=0;c.seen=0;c.sk=DIFF[sv.diff][0]*(1.035-i*.012);c.lane=(i%3-1)*.9;paint(c,PAINT[x.col]);c.t.textContent=c.n;c.nl=1});
state='count';cd=3.6;clock=lapT=bestLap=hits=0;rewarded=false;ui.textContent='';wallEl=null;$('hud').hidden=false;$('touch').hidden=!touch;$('msg').textContent='';document.body.classList.remove('fin');note('');camP=null;ME.nl=1;skidClear();list()}
function list(){order=cars.filter(function(c){return c.on}).sort(function(a,b){return a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.p-a.p});var L=$('list');while(L.children.length<8){var e=el('li',L);e.a=e.appendChild(document.createTextNode(''));e.b=el('i',e);e.c=e.appendChild(document.createTextNode(''))}
for(var i=0;i<8;i++){var c=order[i],e=L.children[i];e.style.visibility=c?'':'hidden';if(!c)continue;e.className=c==ME?'me':'';e.a.data=i+1;e.b.style.background=c.c;e.c.data=c.n}
$('pos').firstChild.textContent=(order.indexOf(ME)+1)+'/'+order.length}
function done(){list();state='done';document.body.classList.add('fin');$('msg').textContent='';var pl=order.indexOf(ME)+1,q=0;if(!rewarded){rewarded=true;q=Math.round((PRIZE[pl-1]*(role?1.2:DIFF[sv.diff][1])+(hits<3?100:0))/10)*10;sv.cash+=q;sv.races++;if(pl==1)sv.wins++;if(bestLap&&(!sv.best||bestLap<sv.best))sv.best=bestLap;save()}
$('touch').hidden=true;var suf=pl+['','st','nd','rd'][pl<4?pl:0]+(pl>3?'th':''),p=wall('res'),a=el('div',p);el('h1',a,pl==1?'You won':'You finished '+suf,'word fin');el('p',a,'+'+money(q),'cash');el('p',a,(hits<3?'Includes 100 for a clean race. ':'')+'Race time '+fmt(ME.fin)+(bestLap?', best lap '+fmt(bestLap):'')+'.','dim');
var t=el('ol',p,null,'who4 grid');function rows(){t.textContent='';list();order.forEach(function(c,i){var r=el('li',t,null,c==ME?'me':'');el('em',r,i+1);var k=el('i',r);k.style.background=c.c;el('span',r,c.n);el('span',r,c.fin?fmt(c.fin):'Racing')})}rows();resT=rows;
var c=el('div',p,null,'acts');if(!role){btn(c,'Race again',solo,'pri');btn(c,'Garage',function(){leave('garage')},'buy2')}var w=el('p',p,'');w.id='err';w.setAttribute('aria-live','polite');btn(c,role?'Back to the lobby':'Main menu',function(){if(role=='host'&&cars.some(function(x){return x.on&&x!=ME&&!x.ai&&!x.fin&&x.seen<5})){w.textContent='Your friends are still racing. Wait for them to finish.';return}leave(role?'online':'home')},role?'pri':'buy2')}
var resT=null;
function leave(s){document.body.classList.remove('fin');state='menu';resT=null;cars.forEach(hide);showroom();screen=s;menu()}
function showroom(){ME.on=true;ME.g.visible=true;ME.t.hidden=true;ME.p=-20;ME.lat=0;ME.psi=ME.u=ME.w=ME.st=ME.br=0;ME.fin=0;paint(ME,PAINT[sv.paint]);skidClear()}
var paused=false;function pause(){if(state!='race'&&state!='count')return;if(paused){paused=false;ui.textContent='';return}paused=!role;var p=wall('home');slab(p,'Resume',role?'The race is still running':'Lap '+Math.min(LAPS,Math.max(1,ME.nl))+' of '+LAPS,function(){paused=false;ui.textContent=''});pick(p,'Sound',['On','Off'],sv.sound?'On':'Off',function(o){sv.sound=o=='On';save();paused=false;ui.textContent='';pause()});var n=el('nav',p,null,'nav');link(n,'Leave race','Back to the menu',function(){paused=false;if(role)closeNet();leave('home')})}
$('pause').onclick=pause;

// ---------- input ----------
var K={},touch=matchMedia('(pointer:coarse)').matches,T0={};if(touch)document.body.classList.add('t');
addEventListener('keydown',function(e){if(/INPUT/.test(e.target.tagName))return;K[e.code]=1;if(/Arrow|Space/.test(e.code)&&state!='menu')e.preventDefault();if(e.repeat)return;if(e.code=='KeyC')camMode=(camMode+1)%3;if(e.code=='KeyR'&&state=='race'){ME.lat=0;ME.psi=0;ME.u=Math.min(ME.u,8);ME.w=0}if(e.code=='Escape')pause()});
addEventListener('keyup',function(e){K[e.code]=0});addEventListener('blur',function(){K={}});
// One thumb steers: slide between the arrows, further out turns harder.
(function(){var id=null,z=$('touch');function set(e){var a=$('pad').getBoundingClientRect(),d=(e.clientX-a.left-a.width/2)/(a.width*.32),v=Math.abs(d)<.1?0:Math.sign(d)*Math.min(1,.4+Math.abs(d)*.6);T0.s=v;$('knob').style.transform='translateX('+Math.max(-1,Math.min(1,d))*(a.width-a.height)/2+'px)'}
function end(e){if(e.pointerId!==id)return;id=null;T0.s=0;$('knob').style.transform=''}
addEventListener('pointerdown',function(e){if(z.hidden||id!==null||(state!='race'&&state!='count')||paused||e.clientX>innerWidth*.5||e.clientY<innerHeight*.4||e.target.closest('#ui,#pause'))return;id=e.pointerId;e.preventDefault();set(e)});
addEventListener('pointermove',function(e){if(e.pointerId===id)set(e)});addEventListener('pointerup',end);addEventListener('pointercancel',end)})();
[['tb','b'],['td','d']].forEach(function(o){var b=$(o[0]),f=function(v){return function(e){e.preventDefault();T0[o[1]]=v;b.classList.toggle('on',!!v)}};b.addEventListener('pointerdown',f(1));['pointerup','pointercancel','pointerleave'].forEach(function(n){b.addEventListener(n,f(0))})});
document.addEventListener('contextmenu',function(e){e.preventDefault()});
var demo=false;

// ---------- physics ----------
// Cars live in track space: p along the lap, lat across it (right is +), psi = heading against the track.
function yawAt(p){var t=at(tn,S0+p);return Math.atan2(t.x,t.z)}
function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a))}
var EDGE=W+5.8;
function pilot(c,s){var k=at(kp,S0+c.p+c.u*.3),tv=at(vp,S0+c.p+c.u*.25)*Math.sqrt(s.grip/15)*.93,pd=Math.max(-.22,Math.min(.22,(at(line,S0+c.p+c.u*.6)-c.lat)*.05));return{cu:k+(pd-c.psi)*.1,g:c.u<tv?1:0,b:c.u>tv+1.5?1:0,d:0}}
function drive(c,dt){var s=stats(),u=c.u,av=Math.abs(u),grass=Math.abs(c.lat)>W+1,I,auto=demo||c.fin;
var grip=(s.grip+s.aero*Math.pow(av/60,2)*2)*(grass?.55:1),smax=Math.min(.2,grip*1.3/Math.max(u*u,1));
if(auto){I=pilot(c,s);I.s=Math.max(-1,Math.min(1,I.cu/smax));if(c.fin)I.g=u<35?1:0}
else{I={s:(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0)||T0.s||0,b:K.ArrowDown||K.KeyS||T0.b?1:0,d:K.Space||T0.d?1:0};I.g=touch?(I.b?0:1):(K.ArrowUp||K.KeyW?1:0)}
if(state=='count'){I.g=0;I.b=0;I.s=0}
c.st+=(I.s-c.st)*(1-Math.exp(-dt*(I.s*c.st<0?20:Math.abs(I.s)<Math.abs(c.st)?13:auto?14:11)));
var cu=c.st*smax,k=at(kp,S0+c.p+u*.12);if(sv.assist&&!auto&&u>5)cu+=k*.5*Math.min(1,grip/Math.max(1,Math.abs(k)*u*u))-c.psi*.03*Math.pow(1-Math.abs(c.st),2);
var g=I.d&&av>8?grip*.55:grip,r=u*cu*(I.d&&av>8?1.65:1)+c.w*.045,F=Math.max(-g,Math.min(g,r*u-c.w*8));
c.w+=(-r*u+F)*dt;c.w*=Math.exp(-dt*(I.d?.7:2));c.w=Math.max(-16,Math.min(16,c.w));
var a=I.g*s.acc*(1-Math.pow(Math.max(0,u)/s.top,2.4))*(u<18?1.25:1);if(I.b)a=u>.6?-s.brake*(grass?.6:1):(u>-7?-4:0);
a-=u*.012+(grass?u*.32:0)+Math.sign(u)*Math.min(av,.4)+Math.abs(c.w)*.22*Math.sign(u);if(I.d)a-=3*Math.sign(u);
c.u+=a*dt;c.acc=a;if(state=='count')c.u=0;c.br=I.b&&u>1;c.slip=Math.abs(c.w)>2.2||(c.br&&u>25&&a<-12&&Math.abs(k)>.008);c.grass=grass;c.gas=I.g;
var y0=yawAt(c.p),cs=Math.cos(c.psi),sn=Math.sin(c.psi);c.p+=(c.u*cs-c.w*sn)*dt/Math.max(.5,1-at(kp,S0+c.p)*c.lat);c.lat+=(c.u*sn+c.w*cs)*dt;c.psi=wrap(c.psi+r*dt+wrap(yawAt(c.p)-y0));
if(Math.abs(c.lat)>EDGE){var d=Math.sign(c.lat),v=(c.u*sn+c.w*cs)*d;c.lat=d*EDGE;if(v>0){var im=Math.min(1,v/14);c.u*=1-.05-.5*im;c.w=0;c.psi*=im>.3?.35:.6;if(im>.12){hits++;shake=Math.min(1,shake+im);thud(im)}}}}
function robot(c,dt){var s=S0+c.p,f=1,ln=at(line,s+c.u*.5)+c.lane;if(!role&&!ME.fin)f+=Math.max(-.045,Math.min(.045,(ME.p-c.p)*.0006));var tv=Math.min(at(vp,s+c.u*.12)*c.sk*f,72*c.sk);if(c.fin)tv=Math.min(tv,32);
cars.forEach(function(o){if(o==c||!o.on)return;var d=o.p-c.p,l=o.lat-c.lat;if(d>0&&d<5+c.u*.32&&o.u<c.u+3){if(Math.abs(l)<2.5)ln=o.lat+(o.lat>0?-3:3);if(d<7&&Math.abs(l)<1.9)tv=Math.min(tv,o.u-1)}if(Math.abs(d)<5&&Math.abs(l)<2.6)ln=c.lat-Math.sign(l||1)*1});
ln=Math.max(-W+1.2,Math.min(W-1.2,ln));if(state=='count')tv=0;var a=tv>c.u?Math.min(8.6*c.sk*(1-Math.pow(c.u/82,2)),(tv-c.u)*4):Math.max(-15,(tv-c.u)*5);c.u=Math.max(0,c.u+a*dt);c.acc=a;c.br=a<-3;
var vl=Math.max(-3.6,Math.min(3.6,(ln-c.lat)*1.1))*Math.min(1,c.u/14);c.vl=(c.vl||0)+(vl-(c.vl||0))*Math.min(1,dt*4);c.lat+=c.vl*dt;var k=at(kp,s);c.p+=c.u*dt/Math.max(.5,1-k*c.lat);c.psi=c.vl/Math.max(c.u,8);c.st=k*18;c.slip=0;c.w=0;c.grass=0}
function remote(c,dt){c.seen+=dt;if(c.seen>9&&!c.fin&&!ME.fin){if(role=='host'){gone(c.id);return}if(role=='guest'&&c.id=='h'){cars.forEach(function(x){if(x!=ME)hide(x)});netErr('Lost contact with the host, so the online race ended.');return}}if(!c.net)return;var n=c.net;n[0]+=n[3]*dt*(c.seen<1?1:0);var q=1-Math.exp(-dt*9),d=n[0]-c.p;c.p=Math.abs(d)>25?n[0]:c.p+n[3]*dt+(d-n[3]*dt)*q;c.lat+=(n[1]-c.lat)*q;c.psi+=wrap(n[2]-c.psi)*q;c.u+=(n[3]-c.u)*q;c.st+=(n[4]-c.st)*q;c.br=n[5]}
function bump2(dt){for(var i=0;i<8;i++)for(var j=i+1;j<8;j++){var a=cars[i],b=cars[j];if(!a.on||!b.on)continue;var d=b.p-a.p,l=b.lat-a.lat,x=4.5-Math.abs(d),y=1.98-Math.abs(l);if(x<=0||y<=0)continue;var ma=a==ME||a.ai,mb=b==ME||b.ai,wa=ma?(mb?.5:1):0,wb=mb?(ma?.5:1):0;
if(y<x*.6){var s=Math.sign(l||1);a.lat-=s*y*wa;b.lat+=s*y*wb;if(a==ME&&Math.abs(a.psi)>.02)a.psi*=.92;if((a==ME||b==ME)&&y>.12){thud(.2);shake=Math.max(shake,.2)}}
else{s=Math.sign(d||1);a.p-=s*x*wa;b.p+=s*x*wb;var rel=(a.u-b.u)*s;if(rel>0){if(ma)a.u-=s*rel*.6*(mb?1:1.4);if(mb)b.u+=s*rel*.6*(ma?1:1.4);if(a==ME||b==ME){var im=Math.min(1,rel/16);if(im>.15){thud(im);hits++}shake=Math.max(shake,im)}}}}}

// ---------- drawing ----------
var v3=new T.Vector3(),camP=null,cl=new T.Vector3(),camY=0;
function pose(c,dt){var s=S0+c.p,p=at(pt,s),t=at(tn,s),r=at(rt,s),k=at(kp,s);c.g.position.copy(p).addScaledVector(r,c.lat);var off=Math.max(0,Math.abs(c.lat)-W);c.g.position.y+=off>.5?.0:.055-Math.max(0,off)*.1;c.yaw=Math.atan2(t.x,t.z)-c.psi;c.g.rotation.set(-Math.asin(t.y)*Math.cos(c.psi),c.yaw,0,'YXZ');
var la=T.MathUtils.clamp(k*c.u*c.u*.0026+(c==ME?c.st*c.u*.0004:0),-.05,.05),pi=T.MathUtils.clamp(-(c.acc||0)*.0016,-.014,.026),q=Math.min(1,dt*7);c.b.rotation.z+=(la-c.b.rotation.z)*q;c.b.rotation.x+=(pi-c.b.rotation.x)*q;c.b.position.y=(c.grass?.022:.003)*Math.sin(time*(c.grass?47:31)+c.lat)*Math.min(1,c.u/12);
c.tail.color.setRGB(c.br?1:.42,c.br?.07:.012,c.br?.04:.008);c.w4.forEach(function(w){w[1].rotation.x+=c.u*dt/.352;if(w[2])w[0].rotation.y=-T.MathUtils.clamp(c.st*(c==ME?.55*(1-Math.min(.6,c.u/90)):.3),-.55,.55)})}
// tyre marks
var SN=700,sp=new Float32Array(SN*18),sg0=new T.BufferGeometry(),si=0;sg0.setAttribute('position',new T.BufferAttribute(sp,3));var skid=new T.Mesh(sg0,new T.MeshBasicMaterial({color:0x050505,transparent:true,opacity:.42,depthWrite:false,side:DS,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));skid.frustumCulled=false;S.add(skid);var lastW=[null,null];
function skidClear(){sp.fill(0);sg0.attributes.position.needsUpdate=true;lastW=[null,null]}
function marks(){[-1,1].forEach(function(d,i){if(!ME.slip||ME.grass||ME.u<6){lastW[i]=null;return}var a=v3.set(d*.86,.018,-1.38).applyMatrix4(ME.g.matrixWorld).clone(),o=lastW[i];if(!o){lastW[i]=a;return}if(o.distanceTo(a)<.5)return;var n=a.clone().sub(o).normalize(),x=n.z*.13,z=-n.x*.13,q=[o.x-x,o.y,o.z-z,o.x+x,o.y,o.z+z,a.x+x,a.y,a.z+z,o.x-x,o.y,o.z-z,a.x+x,a.y,a.z+z,a.x-x,a.y,a.z-z];sp.set(q,si*18);si=(si+1)%SN;sg0.attributes.position.needsUpdate=true;lastW[i]=a})}
// smoke and dust
var puff=tex(128,128,function(g){for(var i=0;i<26;i++){var x=34+rnd()*60,y=34+rnd()*60,r=14+rnd()*20,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.17)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}}),pf=[],pi=0,pt0=0;
for(i=0;i<54;i++){var sr=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,opacity:0}));sr.visible=false;S.add(sr);pf.push({s:sr,l:0,v:new T.Vector3()})}
function smoke(dt){pt0-=dt;if(pt0<=0&&ME.u>6&&(ME.slip||ME.grass)&&state!='menu'){pt0=.035;var q=pf[pi=(pi+1)%pf.length];q.l=1;q.g=ME.grass;q.s.visible=true;q.s.material.color.copy(C(ME.grass?0x9a8a62:0xe2e4e6));q.s.material.rotation=Math.random()*6;q.s.position.set(Math.random()<.5?-.86:.86,.25,-1.6).applyMatrix4(ME.g.matrixWorld);q.v.set((Math.random()-.5)*1.2,.7+Math.random()*.6,(Math.random()-.5)*1.2)}
pf.forEach(function(q){if(q.l<=0)return;q.l-=dt*(q.g?1.5:.9);q.s.position.addScaledVector(q.v,dt);var z=.7+(1-q.l)*4;q.s.scale.set(z,z,1);q.s.material.opacity=Math.max(0,q.l)*(q.g?.55:.6);if(q.l<=0)q.s.visible=false})}
// map
var mx=$('map').getContext('2d'),xs=pt.map(function(p){return p.x}),zs=pt.map(function(p){return p.z}),x1=Math.max.apply(0,xs),z1=Math.max.apply(0,zs),sc=264/Math.max(x1-Math.min.apply(0,xs),z1-Math.min.apply(0,zs));
function mp(p){return[18+(x1-p.x)*sc,18+(z1-p.z)*sc]}
function drawMap(){mx.clearRect(0,0,300,300);mx.lineJoin='round';[['rgba(10,14,18,.6)',16],['#fff',7]].forEach(function(o){mx.strokeStyle=o[0];mx.lineWidth=o[1];mx.beginPath();for(var i=0;i<M;i+=8){var a=mp(pt[i]);i?mx.lineTo(a[0],a[1]):mx.moveTo(a[0],a[1])}mx.closePath();mx.stroke()});cars.slice().reverse().forEach(function(c){if(!c.on)return;var a=mp(c.g.position);mx.fillStyle=c.c;mx.strokeStyle='#fff';mx.lineWidth=3;mx.beginPath();mx.arc(a[0],a[1],c==ME?14:8,0,7);mx.fill();mx.stroke()})}

// ---------- sound, made in code ----------
var ac=null,au={};
function audioOn(){if(ac){if(ac.state=='suspended')ac.resume();return}var A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac=new A()}catch(e){return}au.m=ac.createGain();au.m.gain.value=0;var cp=ac.createDynamicsCompressor();au.m.connect(cp);cp.connect(ac.destination);
au.f=ac.createBiquadFilter();au.f.type='lowpass';au.f.Q.value=1.2;au.e=ac.createGain();au.f.connect(au.e);au.e.connect(au.m);var ws=ac.createWaveShaper(),cv=new Float32Array(257);for(var i=0;i<257;i++)cv[i]=Math.tanh((i/128-1)*2.6);ws.curve=cv;ws.connect(au.f);
au.o=[[.5,.5,'sawtooth'],[1,.42,'sawtooth'],[1.503,.22,'square'],[2.01,.16,'sawtooth']].map(function(q){var o=ac.createOscillator(),g=ac.createGain();o.type=q[2];g.gain.value=q[1];o.connect(g);g.connect(ws);o.start();return[o,q[0]]});
var nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(i=0;i<d.length;i++)d[i]=Math.random()*2-1;au.nb=nb;
function noise(t,f,q){var s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=t;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(au.m);s.start();return[g,b]}au.wind=noise('lowpass',500,.3);au.sq=noise('bandpass',1150,7);au.gr=noise('lowpass',190,.8)}
function thud(v){if(!ac||!sv.sound)return;var t=ac.currentTime;if(t-(au.l||0)<.12)return;au.l=t;var s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=au.nb;f.type='lowpass';f.frequency.value=260+500*v;g.gain.setValueAtTime(.9*v+.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);s.connect(f);f.connect(g);g.connect(au.m);s.start(t);s.stop(t+.35)}
function beep(f){if(!ac||!sv.sound)return;var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(g);g.connect(au.m);o.start();o.stop(t+.42)}
var gear=1,GR=[0,17,28,39,50,61,90];
function sound(){while(gear<6&&ME.u>GR[gear])gear++;while(gear>1&&ME.u<GR[gear-1]-3)gear--;if(!ac)return;var t=ac.currentTime,set=function(p,v,k){p.setTargetAtTime(v,t,k||.05)},lo=gear>1?GR[gear-1]*.62:0,rpm=1300+6400*Math.min(1,Math.max(0,(ME.u-lo)/(GR[gear]-lo))),run=sv.sound&&state!='menu'&&!paused&&!document.hidden,g=ME.gas?1:0;
set(au.m.gain,run?.55:0,.08);au.o.forEach(function(o){set(o[0].frequency,rpm/60*1.5*o[1],.04)});set(au.f.frequency,380+rpm*.2+g*1300,.06);set(au.e.gain,.1+.13*g,.06);set(au.wind[0].gain,Math.pow(Math.min(1,ME.u/70),2)*.34);set(au.sq[0].gain,ME.slip&&!ME.grass&&ME.u>6?.2:0,.05);set(au.gr[0].gain,ME.grass&&ME.u>3?.6:0,.05)}

// ---------- loop ----------
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}size();addEventListener('resize',size);
function step(dt){cars.forEach(function(c){if(!c.on)return;if(c==ME)drive(c,dt);else if(c.ai)robot(c,dt);else remote(c,dt)});bump2(dt);
if(state=='race'||state=='done')cars.forEach(function(c){if(!c.on)return;if(!c.fin&&(c==ME||c.ai)&&c.p>=LAPS*LEN){c.fin=clock;if(c==ME){if(!bestLap||clock-lapT<bestLap)bestLap=clock-lapT;send(1);done()}}
if(c==ME&&!c.fin&&c.p>=c.nl*LEN){var l=clock-lapT;lapT=clock;if(!bestLap||l<bestLap)bestLap=l;c.nl++;note(c.nl==LAPS?'Final lap':'Lap '+fmt(l))}})}
function send(now){if(!role||role=='wait')return;if(role=='guest')cast({k:'s',d:pack(ME)});else cast({k:'a',l:cars.filter(function(c){return c.on&&(c==ME||c.ai||c.net)}).map(function(c){return[c.id,pack(c)]})})}
var viewSet=false,up=0,acc=0,slow=0,fast=0,PR=Math.min(devicePixelRatio||1,1.75);
function advance(dt){if(state!='menu'&&!paused){if(state=='count'){var a=Math.ceil(cd);cd-=dt;var b=Math.ceil(cd);if(a!=b&&b<=3){$('msg').textContent=b>0?b:'Go';beep(b>0?440:880)}if(cd<=0){state='race'}}else{clock+=dt;if($('msg').textContent&&clock>1)$('msg').textContent=''}
acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}sendT-=dt;if(sendT<=0){sendT=1/15;send()}}}
function frame(dt){time+=dt;skyM.uniforms.t.value=time;advance(dt);
if(note0>0&&(note0-=dt)<=0)$('note').textContent='';
cars.forEach(function(c){if(c.on)pose(c,paused?0:dt)});ME.g.updateMatrixWorld();marks();smoke(dt);sound();shake*=Math.exp(-dt*6);
var b0=ME.g.position,wide=innerWidth>innerHeight;
if(state=='menu'){var W0=innerWidth,H0=innerHeight,wh=wallEl?wallEl.offsetHeight:0,fr=H0-wh,gar=screen=='garage',an=(gar?-2.3:-.72)+Math.sin(time*.16)*(gar?.22:.1),big=Math.min(wide?W0*.5:W0*.86,fr*1.35),rd=Math.max(5.5,4.1*H0/(.606*big));cam.position.set(b0.x+Math.sin(ME.yaw+an)*rd,b0.y+(gar?1.75:.62+rd*.045),b0.z+Math.cos(ME.yaw+an)*rd);cl.copy(b0);cl.y+=.62;cam.fov=34;cam.setViewOffset(W0,H0,wide?-W0*(gar?.06:.13):0,wh/2-fr*.13,W0,H0);viewSet=true;camP=null}
else{if(state=='done'&&wallEl){cam.setViewOffset(innerWidth,innerHeight,0,wallEl.offsetHeight/2,innerWidth,innerHeight);viewSet=true}else if(viewSet){viewSet=false;cam.clearViewOffset()}var vy=ME.yaw+Math.atan2(-ME.w,Math.max(8,ME.u))*.0,hy=ME.yaw+(ME.w<0?-1:1)*Math.min(.3,Math.abs(ME.w)*.022)*-1;if(!camP){camP=1;camY=hy}camY+=wrap(hy-camY)*(1-Math.exp(-dt*7));var ds=[5.7,4.3,-.35][camMode]+(camMode<2?Math.min(1,ME.u/70)*.9:0),fx=Math.sin(camMode==2?ME.yaw:camY),fz=Math.cos(camMode==2?ME.yaw:camY),sl0=at(tn,S0+ME.p).y;
cam.position.set(b0.x-fx*ds,b0.y+[1.9,1.5,1.12][camMode]-sl0*ds,b0.z-fz*ds);cl.set(b0.x+fx*9,b0.y+.7+sl0*9,b0.z+fz*9);var j=shake*.16+Math.pow(ME.u/80,2)*.012+(ME.grass?Math.min(1,ME.u/20)*.03:0);cam.position.x+=(Math.random()-.5)*j;cam.position.y+=(Math.random()-.5)*j;cam.fov+=((wide?56:70)+Math.min(1,ME.u/75)*13-cam.fov)*Math.min(1,dt*4)}
cam.lookAt(cl);cam.updateProjectionMatrix();sky.position.copy(cam.position);
var fw=state=='menu'?0:20;v3.copy(b0).addScaledVector(at(tn,S0+ME.p),fw);sl.target.position.copy(v3);sl.position.copy(v3).addScaledVector(sun,130);
ME.b.visible=!(state!='menu'&&camMode==2);R.render(S,cam);
if(state=='menu')return;
cars.forEach(function(c){if(c==ME||!c.on)return;v3.copy(c.g.position);v3.y+=1.75;var d=v3.distanceTo(cam.position);v3.project(cam);var on=v3.z<1&&d<70&&d>4&&Math.abs(v3.x)<.96&&Math.abs(v3.y)<.95;c.t.hidden=!on;if(on)c.t.style.transform='translate('+((v3.x+1)/2*innerWidth)+'px,'+((1-v3.y)/2*innerHeight)+'px) translate(-50%,-100%)'});
if((up-=dt)<=0){up=.1;list();$('lap').firstChild.textContent=Math.min(LAPS,Math.max(1,ME.nl))+'/'+LAPS;$('clock').textContent=fmt(clock);$('spd').firstChild.textContent=Math.abs(Math.round(ME.u*3.6));$('gear').textContent=ME.u<-.5?'R':gear;drawMap();if(state=='done'&&resT)resT();if(state=='race'&&note0<=0&&Math.abs(ME.psi)>2&&ME.u>3)note('Wrong way')}}
function adapt(raw){if(document.hidden||raw>.3)return;if(raw>.027){slow++;fast=0}else{slow=Math.max(0,slow-.5)}if(slow>70){slow=0;if(PR>1){PR=Math.max(1,PR-.35)}else if(sl.shadow.mapSize.x>1024){sl.shadow.mapSize.set(1024,1024);if(sl.shadow.map){sl.shadow.map.dispose();sl.shadow.map=null}}else if(PR>.65)PR-=.15;R.setPixelRatio(PR);size()}}
showroom();if(/join=\w{5}/.test(location.hash))screen='online';menu();cloudInit();
var last=0;requestAnimationFrame(function f(){var n=performance.now(),d=last?(n-last)/1000:0;last=n;adapt(d);frame(Math.min(d,.1));requestAnimationFrame(f)});
// Browsers stop drawing hidden tabs. Keep an online race running so the others are not cut off.
setInterval(function(){var n=performance.now(),d=(n-last)/1000;if(role&&state!='menu'&&last&&d>.3){last=n;sendT=0;advance(Math.min(d,3))}},200);
addEventListener('hashchange',function(){if(state=='menu'&&!role&&/join=\w{5}/.test(location.hash))go('online')});

})();
