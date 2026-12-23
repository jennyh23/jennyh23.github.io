{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const V=(x,y,z)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const hash=k=>{const s=Math.sin(k*127.1+311.7)*43758.5453;return s-Math.floor(s)};

/* ---------- audio ---------- */
let AC=null,NB=null;
let MAS=null,MUTED=false;try{MUTED=localStorage.getItem('baw-muted')==='1'}catch(e){}
const OUT=a=>{if(!MAS){MAS=a.createGain();MAS.gain.value=MUTED?0:1;MAS.connect(a.destination)}return MAS};
const ac=()=>{try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC};
function tone(f,t0,d,type='sine',v=.2,f2){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),n=a.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.015);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(OUT(a));o.start(n);o.stop(n+d+.05)}
function noiseSrc(){const a=ac();if(!NB){NB=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=a.createBufferSource();s.buffer=NB;return s}
function noise(d,v,fc,type='bandpass'){const a=ac();if(!a)return;const s=noiseSrc(),f=a.createBiquadFilter(),g=a.createGain(),n=a.currentTime;f.type=type;f.frequency.value=fc;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);s.connect(f);f.connect(g);g.connect(OUT(a));s.start(n);s.stop(n+d)}
function loopNoise(fc,v){const a=ac();if(!a)return()=>{};const s=noiseSrc(),f=a.createBiquadFilter(),g=a.createGain();s.loop=true;f.type='bandpass';f.frequency.value=fc;f.Q.value=.8;g.gain.value=0;g.gain.linearRampToValueAtTime(v,a.currentTime+.1);s.connect(f);f.connect(g);g.connect(OUT(a));s.start();return()=>{try{g.gain.linearRampToValueAtTime(0,a.currentTime+.15);s.stop(a.currentTime+.2)}catch(e){}}}
const melody=(ns,step=.26,type='triangle',v=.16)=>ns.forEach((f,i)=>f&&tone(f,i*step,step*1.6,type,v));
const PLAY={
 giggle:()=>[0,.1,.2,.3,.4].forEach((t,i)=>tone(620+i*80,t,.09,'triangle',.18,880+i*90)),
 love:()=>{let ok=false;try{if(window.speechSynthesis){const u=new SpeechSynthesisUtterance('I love you!');u.pitch=1.9;u.rate=1.05;speechSynthesis.cancel();speechSynthesis.speak(u);ok=true}}catch(e){}if(!ok)melody([784,659,880],.2)},
 beat:()=>{tone(90,0,.16,'sine',.55,50);tone(80,.24,.18,'sine',.45,45);tone(90,.9,.16,'sine',.55,50);tone(80,1.14,.18,'sine',.45,45)},
 lullaby:()=>melody([523,659,784,659,698,587,523]),
 /* tech sound box */
 mouse:()=>[0,140].forEach(ms=>setTimeout(()=>{noise(.05,.6,3800,'highpass');tone(2400,0,.03,'square',.1,1500);tone(160,0,.06,'sine',.22,90)},ms)),
 ship:()=>{melody([523,659,784,1047],.09,'square',.14);tone(180,.35,.8,'sawtooth',.13,1600);noise(.9,.25,900);sayLine('Ship it!')},
 keys:()=>{let t=0;for(let i=0;i<11;i++){t+=60+Math.random()*90;setTimeout(()=>{noise(.05,1,2200+Math.random()*900);tone(170+Math.random()*40,0,.05,'square',.14,110)},t)}setTimeout(()=>{noise(.09,1.2,1400);tone(120,0,.09,'square',.18,80)},t+180)},
 oncall:()=>{for(let r=0;r<3;r++){const t=r*.42;tone(1175,t,.14,'square',.17);tone(880,t+.17,.14,'square',.17)}}
};
const smooch=()=>{noise(.08,.4,3000);tone(900,.02,.12,'sine',.12,400)};
const chime=()=>melody([784,988,1319],.12,'sine',.14);
const boop=()=>tone(520,0,.12,'triangle',.12,760);
const click=()=>tone(1400,0,.05,'square',.05,900);
const beep=()=>{tone(1760,0,.08,'square',.06);tone(1760,.13,.08,'square',.06)};

/* background music: two original tunes that take turns; everything plays through OUT so one mute covers it all */
const SONGS=[{bpm:116,mel:[[76,2],[79,2],[76,1],[74,1],[72,2],[74,2],[71,2],[74,1],[79,3],[76,2],[72,2],[69,1],[72,1],[76,2],[77,3],[76,1],[74,2],[72,2],[76,2],[79,2],[84,2],[79,2],[81,1],[79,1],[77,1],[76,1],[74,4],[72,2],[74,2],[76,2],[74,2],[72,6],[0,2]],
  ch:[[48,[60,64,67]],[43,[59,62,67]],[45,[57,60,64]],[41,[57,60,65]],[48,[60,64,67]],[43,[59,62,67]],[41,[57,60,65],43,[59,62,67]],[48,[60,64,67]]]},
 {bpm:96,mel:[[72,3],[69,1],[72,2],[77,2],[76,3],[74,1],[69,4],[70,2],[74,2],[77,2],[74,2],[76,4],[72,4],[77,2],[76,2],[74,2],[72,2],[74,3],[72,1],[69,4],[70,2],[72,2],[74,2],[76,2],[77,6],[0,2]],
  ch:[[41,[65,69,72]],[38,[62,65,69]],[46,[62,65,70]],[48,[64,67,72]],[41,[65,69,72]],[38,[62,65,69]],[46,[62,65,70],48,[64,67,72]],[41,[65,69,72]]]}];
const mtof=m=>440*Math.pow(2,(m-69)/12);
function songEvents(sg){const ev=[];let t=0;for(const [m,d] of sg.mel){if(m)ev.push({t:t/2,m,d:d/2,k:'mel'});t+=d}
 sg.ch.forEach((c,bar)=>{const parts=c.length>2?[[c[0],c[1],0,2],[c[2],c[3],2,2]]:[[c[0],c[1],0,4]];
  for(const [root,tri,b0,len] of parts){for(let b=b0;b<b0+len;b++){const t0=bar*4+b;if(b%2===0)ev.push({t:t0,m:root,d:.9,k:'bass'});else tri.forEach(n=>ev.push({t:t0,m:n,d:.45,k:'pad'}))}}});
 ev.sort((a,b)=>a.t-b.t);return{ev,len:sg.ch.length*4}}
const SONGEV=SONGS.map(songEvents);
let MUS=null;
function voice(m,t,d,k){const a=AC,o=a.createOscillator(),g=a.createGain();o.type=k==='mel'?'triangle':k==='bass'?'sine':'sine';o.frequency.value=mtof(m);
 const v=k==='mel'?.06:k==='bass'?.075:.022;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(v*.35,t+Math.min(d,.25));g.gain.exponentialRampToValueAtTime(.0008,t+d+.12);
 o.connect(g);g.connect(MUS.g);o.start(t);o.stop(t+d+.15)}
function musicTick(){if(!MUS||!AC||AC.state!=='running')return;const now=AC.currentTime;
 if(MUS.next<now-1){MUS.start=now+.1;MUS.i=0;MUS.next=MUS.start}
 for(;;){const sg=SONGS[MUS.song],se=SONGEV[MUS.song],spb=60/sg.bpm;
  if(MUS.i>=se.ev.length){MUS.start+=se.len*spb+(MUS.rep?spb*2:0);if(MUS.rep){MUS.rep=0;MUS.song=(MUS.song+1)%SONGS.length}else MUS.rep=1;MUS.i=0;continue}
  const e=se.ev[MUS.i],t=MUS.start+e.t*spb;if(t>now+.35)break;MUS.next=t;if(t>=now-.02)voice(e.m,t,e.d*spb,e.k);MUS.i++}}
function startMusic(){const a=ac();if(!a||MUS)return;MUS={g:a.createGain(),song:0,rep:0,i:0,start:a.currentTime+.3,next:a.currentTime+.3};MUS.g.gain.value=.8;MUS.g.connect(OUT(a));setInterval(musicTick,120);musicTick()}
function setMuted(m){MUTED=m;try{localStorage.setItem('baw-muted',m?'1':'0')}catch(e){}if(MAS&&AC)MAS.gain.setTargetAtTime(m?0:1,AC.currentTime,.05);
 const b=document.getElementById('mute');if(b){b.setAttribute('aria-pressed',String(m));b.setAttribute('aria-label',m?'Unmute sound':'Mute sound');b.classList.toggle('off',m)}}

/* microphone: record your own sound for the friend */
let micStream=null,recProc=null,recChunks=[],recLevel=0;
async function getMic(){if(micStream)return true;try{micStream=await navigator.mediaDevices.getUserMedia({audio:true});return true}catch(e){return false}}
function recStart(){const a=ac();if(!a||!micStream)return false;const src=a.createMediaStreamSource(micStream),pr=a.createScriptProcessor(2048,1,1),g=a.createGain();recChunks=[];recLevel=0;
 pr.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);recChunks.push(new Float32Array(d));let m=0;for(let i=0;i<d.length;i+=16)m=Math.max(m,Math.abs(d[i]));recLevel=lerp(recLevel,Math.min(1,m*2.5),.5)};
 g.gain.value=0;src.connect(pr);pr.connect(g);g.connect(OUT(a));recProc={src,pr,g,t0:a.currentTime};return true}
function recStop(){if(!recProc)return;const {src,pr,g}=recProc;try{src.disconnect();pr.disconnect();g.disconnect()}catch(e){}recProc=null;const a=ac(),n=recChunks.reduce((s,c)=>s+c.length,0);
 if(n<a.sampleRate*.3){toast('Hold a little longer');drawSound();return}
 const b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);let o=0;for(const c of recChunks){d.set(c,o);o+=c.length}S.rec=b;S.sphase='recorded';playRec();drawSound();hud()}
/* inside claude.ai the page can't open the mic: dictation hears the words, then a Claude voice says them back */
let VOICE=null,TTS=null;
if(window.claude&&typeof window.claude.use==='function')Promise.all(['dictation','tts'].map(n=>window.claude.use(n).catch(()=>null))).then(([d,t])=>{TTS=t||null;if(!d||!t)return;VOICE={d,t,live:'',fin:'',hold:false,t0:0};
 d.onPartial(e=>{VOICE.live=e.text;if(S.st===3)drawSound()});d.onFinal(e=>{VOICE.fin+=e.text;VOICE.live='';if(S.st===3)drawSound()});
 d.onState(e=>{if(e.state==='idle'&&['not_granted','unavailable','upstream_error','rate_limited'].includes(e.reason)&&VOICE.hold){VOICE.hold=false;voiceFail(e.reason)}})}).catch(()=>{});
function voiceFail(code){toast(code==='not_granted'?'Mic access is off for this page':code==='rate_limited'?'One moment, then try again':"Recording isn't available here");drawSound();hud()}
function voiceStart(){VOICE.fin='';VOICE.live='';VOICE.hold=true;VOICE.t0=performance.now();VOICE.d.start().catch(e=>{if(!VOICE.hold)return;VOICE.hold=false;if(e&&e.code!=='stopped'&&e.code!=='dismissed')voiceFail(e.code);else drawSound()})}
function voiceStop(){if(!VOICE||!VOICE.hold)return;VOICE.hold=false;drawSound();
 VOICE.d.stop().catch(()=>{}).then(()=>{const t=(VOICE.fin+' '+VOICE.live).replace(/\s+/g,' ').trim().slice(0,140);VOICE.live='';
  if(!t){toast("We didn't catch that. Try again");drawSound();return}S.recText=t;S.sphase='recorded';sayRec();drawSound();hud()})}
function sayLine(txt){if(TTS){TTS.speak(txt,{voice:'airy',rate:1.1}).catch(()=>{});return}try{if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(txt);u.pitch=1.4;u.rate=1.1;speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}
function sayRec(){if(!VOICE||!S.recText)return;VOICE.t.speak(S.recText,{voice:'airy',rate:1.1}).catch(e=>{if(e&&(e.code==='not_granted'||e.code==='unavailable'))toast('Voice playback is off for this page')})}
function playRec(){if(S.recText&&VOICE){sayRec();return}const a=ac();if(!a||!S.rec)return;const s=a.createBufferSource();s.buffer=S.rec;s.playbackRate.value=1.18;s.connect(OUT(a));s.start()}

/* ---------- data (meters: the store is human scale, friends are teddy-bear size) ---------- */
const K=.25,TOP=.98,OX=-12;
const CH={clawd:{name:'Clawd',sc:1.2},grok:{name:'Grokbot',sc:1.05},muse:{name:'Muse',sc:.85},cloud:{name:'Cloud Dot',sc:1.3},frog:{name:'Frog Dot',sc:1.3},prism:{name:'Prism Dot',sc:1.25},heart:{name:'Heart Dot',sc:1.2}};
const ORDER=['clawd','grok','muse','cloud','frog','prism','heart'];
const HEARTS=[{c:'#e0303f',label:'Classic red'},{c:'#ff7eb6',label:'Bubblegum'},{c:'#f2c14e',label:'Gold',metal:1},{c:'#ffffff',label:'Rainbow',rainbow:1}];
const SOUNDS=[{k:'mouse',l:'Mouse click'},{k:'ship',l:'"Ship it!"'},{k:'keys',l:'Mechanical keys'},{k:'oncall',l:'On-call alert'},{k:'rec',l:'Record my own'}];
const FIRM=[{l:'Soft',s:.93,w:.17},{l:'Medium',s:1,w:.11},{l:'Firm',s:1.07,w:.06}];
const NAMES=['Mochi','Biscuit','Pickles','Clover','Waffles','Peaches','Bean','Marshmallow','Sprout','Nugget','Pudding','Pixel','Noodle','Tofu','Sunny','Boba'];
const TRAIL=['Choose','Heart','Sound','Stuff','Bath','Dress','Name','Home'];
const SPOT=[null,null,V(5.35,TOP,.05),V(9.3,TOP,-.42),V(13.6,TOP,-.05),V(16,.975,-.55),V(18.85,TOP,0),V(22.3,TOP,-.42),V(24.7,TOP,.02)];
const SCANP=V(9.38,TOP,-.42),PSLOT=V(9.68,.99,-.45);
const CAM=[{x:OX,ly:3.6,w:16.5,h:9.2,up:-.09},{x:0,ly:1.6,w:5.7,h:2.2,up:.05},{x:5.8,ly:1.3,w:2.0,h:1.05,up:.5,upMax:1},{x:9.4,ly:1.6,w:2.0,h:1.8,up:.2,z:-.45},{x:13.0,ly:1.68,w:2.6,h:2.9,up:.12,z:-.4},{x:16,ly:1.25,w:3.0,h:2.3},{x:19.6,ly:1.82,w:2.6,h:2.45,up:.12,z:-.3},{x:22.6,ly:1.55,w:1.9,h:1.6,up:.2,z:-.45},{x:25.05,ly:1.32,w:1.9,h:1.35}];
const fresh=()=>({st:0,enterT:0,kind:null,name:'',phase:'pick',heart:-1,warmth:0,tucked:false,snd:null,sphase:'choose',podIn:false,scanned:false,sndDone:false,rec:null,firm:1,stuff:0,clean:0,hat:null,ears:null,face:null,neck:null,back:null,printed:false,packing:false,homeT:0,done:false,rot:0,ph:{}});
let S=fresh();

/* ---------- renderer ---------- */
const canvas=$('#c');
const R3=new THREE.WebGLRenderer({canvas,antialias:true});R3.setPixelRatio(Math.min(devicePixelRatio,2));R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.outputEncoding=THREE.sRGBEncoding;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=1.12;
const scene=new THREE.Scene();scene.background=new THREE.Color('#2f4596').convertSRGBToLinear();scene.fog=new THREE.Fog(scene.background.clone(),9,22);
const lin=m=>{if(Array.isArray(m))return m.forEach(lin);if(!m||m.userData.lin)return;m.userData.lin=1;['color','emissive','specular'].forEach(k=>m[k]&&m[k].convertSRGBToLinear())};
const cam=new THREE.PerspectiveCamera(40,1,.05,120);
const camLook=V(0,1,0);
scene.add(new THREE.HemisphereLight(0xfff3e6,0x4a3d5c,.22));
/* soft studio light: a warm sky dome with a big diffuse panel, used as image-based lighting so forms shade gently */
{const face=blob=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#d9d3cb');g.addColorStop(.55,'#9a93a0');g.addColorStop(1,'#2b2535');x.fillStyle=g;x.fillRect(0,0,128,128);
  if(blob){const r=x.createRadialGradient(64,40,4,64,40,70);r.addColorStop(0,blob);r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,128,128)}return c};
 const solid=col=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,128,128);return c};
 const env=new THREE.CubeTexture([face('rgba(255,236,210,.95)'),face('rgba(170,190,240,.55)'),solid('#e8e2da'),solid('#2a2433'),face('rgba(255,240,220,.7)'),face(null)]);env.encoding=THREE.sRGBEncoding;env.needsUpdate=true;scene.environment=env}
const sun=new THREE.DirectionalLight(0xffe8d0,.78);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-4.5,right:4.5,top:4,bottom:-2,far:30});sun.shadow.radius=9;sun.shadow.blurSamples=16;sun.shadow.bias=-.0005;scene.add(sun);const sunT=new THREE.Object3D();scene.add(sunT);sun.target=sunT;
const fill=new THREE.DirectionalLight(0xbcd0ff,.14);fill.position.set(-5,4,6);scene.add(fill);

function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}t.anisotropy=4;return t}
/* textures with text redraw once the fonts have loaded */
const SIGNS=[];
function ttex(w,h,draw){const t=ctex(w,h,draw);SIGNS.push(()=>{const c=t.image,x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);draw(x,c.width,c.height);t.needsUpdate=true});return t}
const RAIN=['#e4572e','#f3a712','#e9b949','#2a9d8f','#3a86ff','#7b5cd6'];
const FUR=ctex(256,256,(x,s)=>{x.fillStyle='#f2f2f2';x.fillRect(0,0,s,s);for(let i=0;i<5000;i++){const g=205+Math.random()*50|0;x.strokeStyle=`rgb(${g},${g},${g})`;const px=Math.random()*s,py=Math.random()*s,a=Math.random()*6.28;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*4,py+Math.sin(a)*4);x.stroke()}},[3,3]);
const SHELL=ctex(256,256,(x,s)=>{x.fillStyle='#000';x.fillRect(0,0,s,s);for(let i=0;i<14000;i++){const g=Math.random()*255|0;x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(Math.random()*s,Math.random()*s,1.6,1.6)}},[7,7]);SHELL.encoding=THREE.LinearEncoding;
const WOOD=ctex(512,512,(x,s)=>{const cols=['#c99a6b','#d1a576','#c4935f','#d8ae80'];for(let r=0;r<8;r++){const y=r*s/8;let off=(r%2)*170;for(let k=-1;k<3;k++){x.fillStyle=cols[(r+k+4)%4];x.fillRect(off+k*256,y,256,s/8)}x.strokeStyle='#a87a4c';x.lineWidth=3;x.strokeRect(0,y,s,s/8);for(let k=-1;k<3;k++){x.beginPath();x.moveTo(off+k*256,y);x.lineTo(off+k*256,y+s/8);x.stroke()}for(let g=0;g<6;g++){x.strokeStyle='rgba(120,80,40,.12)';x.lineWidth=1;x.beginPath();x.moveTo(0,y+Math.random()*s/8);x.bezierCurveTo(s/3,y+Math.random()*s/8,s*2/3,y+Math.random()*s/8,s,y+Math.random()*s/8);x.stroke()}}},[16,6]);
const RAINT=ctex(64,256,(x,W,H)=>RAIN.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*H/6,W,H/6+1)}));RAINT.wrapS=RAINT.wrapT=THREE.RepeatWrapping;RAINT.repeat.set(1,.85);RAINT.offset.set(0,.5);
const sprTex=draw=>ctex(64,64,draw);
const T_HEART=sprTex(x=>{x.fillStyle='#ff4f86';x.beginPath();x.moveTo(32,54);x.bezierCurveTo(4,34,8,8,32,20);x.bezierCurveTo(56,8,60,34,32,54);x.fill()});
const T_FLUFF=sprTex(x=>{const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'#fff');g.addColorStop(.6,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const T_BUB=sprTex(x=>{x.strokeStyle='rgba(140,225,255,.95)';x.lineWidth=4;x.beginPath();x.arc(32,32,24,0,7);x.stroke();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(24,22,6,0,7);x.fill()});
const T_STAR=sprTex(x=>{x.fillStyle='#ffe066';x.beginPath();for(let i=0;i<10;i++){const r=i%2?10:28,a=Math.PI/5*i-Math.PI/2;x.lineTo(32+r*Math.cos(a),32+r*Math.sin(a))}x.fill()});
const T_LIPS=sprTex(x=>{x.fillStyle='#e5306b';x.beginPath();x.ellipse(32,26,20,9,0,Math.PI,0);x.fill();x.beginPath();x.ellipse(32,38,18,10,0,0,Math.PI);x.fill()});
const T_NOTE=sprTex(x=>{x.fillStyle='#ffd23f';x.beginPath();x.ellipse(24,46,11,8,-.4,0,7);x.fill();x.fillRect(32,10,5,36);x.beginPath();x.moveTo(37,10);x.quadraticCurveTo(54,16,48,30);x.lineTo(37,20);x.fill()});
const F=(x,s,w=900)=>x.font=`${w} ${s}px Kabel, sans-serif`,FD=(x,s)=>x.font=`400 ${s}px Aklatan, Kabel, serif`;
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()}
function clawdFace(x,cx,cy,r,ink){x.fillStyle='#d9784a';rr(x,cx-r,cy-r,2*r,2*r,r*.3);x.fill();x.fillStyle=ink||'#1b1418';for(const s of[-1,1])x.fillRect(cx+s*r*.38-r*.09,cy-r*.3,r*.18,r*.34);x.strokeStyle=ink||'#1b1418';x.lineWidth=r*.07;x.beginPath();x.arc(cx,cy+r*.18,r*.18,.2,Math.PI-.2);x.stroke()}

/* labels */
const LABELS=[];
function drawLabel(s){const {text,o}=s.userData.lab,size=64,c=document.createElement('canvas'),x=c.getContext('2d'),f=`800 ${size}px Kabel, sans-serif`;x.font=f;const w=Math.ceil(x.measureText(text).width)+size*1.1,h=size*1.6;c.width=w;c.height=h;x.font=f;x.fillStyle=o.bg;x.beginPath();x.moveTo(h/2,0);x.lineTo(w-h/2,0);x.arc(w-h/2,h/2,h/2,-Math.PI/2,Math.PI/2);x.lineTo(h/2,h);x.arc(h/2,h/2,h/2,Math.PI/2,Math.PI*1.5);x.fill();x.fillStyle=o.color;x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+3);if(s.material.map)s.material.map.dispose();s.material.map=new THREE.CanvasTexture(c);s.material.map.encoding=THREE.sRGBEncoding;s.material.needsUpdate=true;s.scale.set(o.h*w/h,o.h,1)}
function label(text,o={}){o=Object.assign({color:'#1b2a6b',bg:'#ffffff',h:.32},o);const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false}));s.userData.lab={text,o};drawLabel(s);LABELS.push(s);return s}
function relabel(s,text,o){if(text!=null)s.userData.lab.text=text;if(o)Object.assign(s.userData.lab.o,o);drawLabel(s)}

/* ---------- geometry helpers ---------- */
const SPH=new THREE.SphereGeometry(1,40,28);
const cache={},memo=(k,f)=>cache[k]||(cache[k]=f());
const furM=c=>memo('f'+c,()=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:1,map:FUR,bumpMap:FUR,bumpScale:.012});lin(m);return m});
const flat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55},o));
const INK=new THREE.MeshPhongMaterial({color:0x121015,shininess:90,specular:0x777777});
const WHITE=flat('#ffffff',{roughness:.3}),BLUSH=flat('#ff9db8',{roughness:.9});
const NAVY=flat('#22307a',{roughness:.6}),REDK=flat('#d8322b',{roughness:.45}),MBLUE=flat('#2346c9',{roughness:.45}),YEL=flat('#f2c230',{roughness:.5});
const CHROME=flat('#c9ced6',{metalness:.75,roughness:.25}),RED=flat('#d8392b',{roughness:.5});
const SHELLS=5;let NOFUR=false;
const shellM=(c,i)=>memo('s'+c+i,()=>{const m=new THREE.MeshStandardMaterial({color:new THREE.Color(c).lerp(new THREE.Color('#ffffff'),.05*i),roughness:1,alphaMap:SHELL,alphaTest:(i+1)/(SHELLS+1.6)});lin(m);return m});
function addFur(m,c,amt=.02){if(NOFUR)return m;for(let i=0;i<SHELLS;i++){const s=new THREE.Mesh(m.geometry,shellM(c,i));s.scale.setScalar(1+(i+1)*amt);s.userData.shell=1;m.add(s)}return m}
function mesh(p,geo,m,pos,rot,sc){lin(m);const g=new THREE.Mesh(geo,m);g.position.set(...pos);if(rot)g.rotation.set(...rot);if(sc)g.scale.set(...sc);g.castShadow=true;g.receiveShadow=true;p.add(g);return g}
const ball=(p,m,r,pos,s=[1,1,1],rot)=>mesh(p,SPH,m,pos,rot,[r*s[0],r*s[1],r*s[2]]);
const fball=(p,c,r,pos,s,rot,amt=.02)=>addFur(ball(p,furM(c),r,pos,s,rot),c,amt);
function rbox(w,h,d,r){const sh=new THREE.Shape(),x=w/2-r,y=h/2-r,q=Math.min(r*.6,x*.9,y*.9);sh.moveTo(-x+q,-y);sh.lineTo(x-q,-y);sh.quadraticCurveTo(x,-y,x,-y+q);sh.lineTo(x,y-q);sh.quadraticCurveTo(x,y,x-q,y);sh.lineTo(-x+q,y);sh.quadraticCurveTo(-x,y,-x,y-q);sh.lineTo(-x,-y+q);sh.quadraticCurveTo(-x,-y,-x+q,-y);const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.01,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:5,curveSegments:5});g.center();return g}
const hs=new THREE.Shape();hs.moveTo(0,-.5);hs.bezierCurveTo(-.1,-.35,-.6,-.15,-.6,.15);hs.bezierCurveTo(-.6,.45,-.25,.55,0,.3);hs.bezierCurveTo(.25,.55,.6,.45,.6,.15);hs.bezierCurveTo(.6,-.15,.1,-.35,0,-.5);
const HEART_GEO=new THREE.ExtrudeGeometry(hs,{depth:.18,bevelEnabled:true,bevelThickness:.14,bevelSize:.12,bevelSegments:8,curveSegments:28});HEART_GEO.center();
const HEART_LO=new THREE.ExtrudeGeometry(hs,{depth:.18,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:2,curveSegments:8});HEART_LO.center();
const arc=(p,r,pos,down=true,th=.018)=>mesh(p,new THREE.TorusGeometry(r,th,8,20,Math.PI),INK,pos,[0,0,down?Math.PI:0]);
const plank=(x,y,z,w,d=.3,m)=>mesh(scene,new THREE.BoxGeometry(w,.035,d),m||flat('#f3e6cf'),[x,y,z]);

/* ---------- characters (local units; whole friend is scaled by K) ---------- */
const BUILD={
 clawd(p){const c='#d9784a';
  addFur(mesh(p,rbox(1.7,1.2,1.15,.2),furM(c),[0,1.12,0]),c,.012);
  const ey=new THREE.Group();p.add(ey);for(const s of[-1,1]){mesh(ey,new THREE.BoxGeometry(.15,.24,.05),INK,[s*.38,1.26,.62]);addFur(mesh(p,rbox(.46,.42,.5,.12),furM(c),[s*1.05,1.2,0]),c,.03)}
  for(const x of[-.6,-.2,.2,.6])addFur(mesh(p,rbox(.3,.6,.44,.11),furM(c),[x,.3,0]),c,.03);
  return{eyes:ey,ear:[.92,1.3],top:1.74,hatW:.8,neckY:.72,neckR:1.02,neckZ:.66,chest:[0,1.05,.4],faceY:1.26,h:1.75,w:1.3}},
 grok(p){const m=memo('grokM',()=>{const q=flat('#101016',{roughness:.32,metalness:.05,envMapIntensity:.7});lin(q);return q}),em=memo('grokE',()=>new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false}));
  ball(p,m,.95,[0,1.02,0]);for(const s of[-1,1])ball(p,m,1,[s*.36,.13,.2],[.28,.15,.34]);const ey=new THREE.Group();p.add(ey);
  for(const [dx,dy] of[[.15,.3],[.42,.27]]){const d=V(dx,dy,Math.sqrt(1-dx*dx-dy*dy));const e=ball(ey,em,1,d.clone().multiplyScalar(.95).add(V(0,1.02,0)).toArray(),[.095,.2,.045]);e.castShadow=false;e.quaternion.setFromUnitVectors(V(0,0,1),d);e.rotateZ(.22)}
  return{eyes:ey,eyeC:[0,1.02,0],ear:[.93,1.3],top:1.97,hatW:.62,neckY:.48,neckR:.82,neckZ:.82,chest:[0,1.0,.3],faceY:1.35,h:1.97,w:.96}},
 muse(p){const c='#f2cfc6';
  addFur(mesh(p,new THREE.CylinderGeometry(.82,.84,1.4,40,1,true),furM(c),[0,1.35,0]),c,.02);
  fball(p,c,.82,[0,2.05,0],[1,1,1],null,.016);fball(p,c,.84,[0,.65,0],[1,.55,1]);
  ball(p,flat('#f8e3dc',{roughness:.75}),.52,[0,2.12,.7],[1.05,.8,.42]);
  for(const s of[-1,1]){ball(p,INK,.065,[s*.2,2.2,.9]);ball(p,WHITE,.02,[s*.2+.02,2.23,.955]);ball(p,BLUSH,.09,[s*.36,2.05,.86],[1,.6,.3]);fball(p,c,.3,[s*.36,.25,.05],[1,1.2,1.05])}
  arc(p,.07,[0,2.06,.92]);
  fball(p,c,.21,[-.98,1.3,.05],[1,2.6,1],[0,0,-.12]);
  const sh=new THREE.Group();sh.position.set(.8,1.75,0);sh.rotation.z=-.6;p.add(sh);fball(sh,c,.21,[0,.48,0],[1,2.5,1]);
  return{ear:[.86,2.1],top:2.87,hatW:.8,neckY:1.72,neckR:.92,neckZ:.88,chest:[0,1.45,.5],faceY:2.15,h:2.87,w:1.15}},
 cloud(p){const c='#4d8ef5';
  [[0,.6,0,.62,[1.25,.85,.95]],[-.62,.48,0,.42],[.64,.48,0,.44],[-.22,.98,0,.44],[.28,.95,.05,.42]].forEach(([x,y,z,r,s])=>fball(p,c,r,[x,y,z],s||[1,1,1]));
  for(const s of[-1,1])ball(p,INK,.065,[s*.17,.66,.63],[1,1.7,.6]);
  const ber=new THREE.Group();ber.position.set(-.18,1.36,0);ber.rotation.z=.2;p.add(ber);const bm=flat('#151318',{roughness:.95});ball(ber,bm,.6,[0,0,0],[1,.32,1]);ball(ber,bm,.08,[0,.2,0]);
  return{ear:[.98,.8],top:1.42,hatW:.62,neckY:.34,neckR:1.0,neckZ:.62,chest:[0,.55,.3],faceY:.66,h:1.48,w:1.1,beret:ber}},
 frog(p){const c='#b4d94a';
  fball(p,c,.8,[0,.5,0],[1.2,.72,.95]);
  for(const s of[-1,1]){fball(p,c,.28,[s*.38,1.0,.12]);ball(p,WHITE,.22,[s*.38,1.05,.29]);ball(p,INK,.11,[s*.38,1.05,.48]);ball(p,WHITE,.03,[s*.38+.04,1.09,.585])}
  return{ear:[1.0,.62],top:1.25,hatW:.5,neckY:.3,neckR:.98,neckZ:.76,chest:[0,.5,.4],faceY:1.0,h:1.3,w:.98}},
 prism(p){const c='#f6c936',pts=[new THREE.Vector2(0,0)];
  for(let i=0;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI/2;pts.push(new THREE.Vector2(.73+.12*Math.cos(a),.12+.12*Math.sin(a)))}
  for(let i=1;i<=10;i++){const t=i/10;pts.push(new THREE.Vector2(lerp(.85,.14,t),lerp(.12,1.44,t)))}
  pts.push(new THREE.Vector2(.08,1.53),new THREE.Vector2(0,1.56));
  addFur(mesh(p,new THREE.LatheGeometry(pts,48),furM(c),[0,0,0]),c,.012);
  const gl=new THREE.Group();gl.position.set(0,.64,.6);gl.rotation.x=-.42;p.add(gl);
  for(const s of[-1,1]){mesh(gl,new THREE.TorusGeometry(.17,.026,10,28),INK,[s*.21,0,0]);arc(gl,.065,[s*.21,.02,-.02],true,.016);mesh(gl,new THREE.BoxGeometry(.24,.025,.025),INK,[s*.47,0,-.12],[0,s*.6,0])}
  mesh(gl,new THREE.BoxGeometry(.1,.025,.025),INK,[0,.03,0]);
  return{ear:[.58,.82],glasses:gl,top:1.54,hatW:.32,neckY:.3,neckR:.86,neckZ:.78,chest:[0,.55,.3],faceY:.66,h:1.56,w:.88}},
 heart(p){const c='#f45fae';
  addFur(mesh(p,HEART_GEO,furM(c),[0,.85,0],null,[1.6,1.6,1.9]),c,.012);
  const gl=new THREE.Group();gl.position.set(0,.98,.52);p.add(gl);
  for(const s of[-1,1])mesh(gl,new THREE.CylinderGeometry(.16,.16,.04,28),INK,[s*.24,0,0],[Math.PI/2,0,0]);
  mesh(gl,new THREE.BoxGeometry(.18,.03,.03),INK,[0,.04,0]);
  return{ear:[.95,1.0],glasses:gl,top:1.36,hatW:.42,neckY:.45,neckR:.82,neckZ:.5,chest:[0,.85,.2],faceY:.98,h:1.75,w:.98}}
};
const RC=new THREE.Raycaster();
function measure(g,parts,A){g.updateMatrixWorld(true);const ms=[];parts.traverse(o=>{if(o.isMesh&&!o.userData.shell)ms.push(o)});
 const hit=(o,d)=>{RC.set(o,d);const h=RC.intersectObjects(ms,false)[0];return h&&h.point};
 let fz=-9;for(const x of[0,-.3,.3]){const h=hit(V(x,A.faceY,9),V(0,0,-1));if(h)fz=Math.max(fz,h.z)}A.faceZ=fz>-9?fz:A.neckZ;
 const b=hit(V(0,A.chest[1],-9),V(0,0,1));A.backZ=b?b.z:-A.neckZ}
/* swap the hand-built body for its plush model, fitted to the same bounds so clothes still sit right */
function plushify(parts,A,id){const P=window.PLUSH&&PLUSH[id];if(!P)return;const keep=[A.glasses,A.beret,A.eyes],box=new THREE.Box3(),b=new THREE.Box3();parts.updateMatrixWorld(true);
 for(const ch of parts.children.slice()){if(keep.includes(ch))continue;ch.traverse(o=>{if(o.isMesh&&!o.userData.shell){o.geometry.boundingBox||o.geometry.computeBoundingBox();box.union(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))}});parts.remove(ch)}
 if(!P.mat.userData.sheen){P.mat.userData.sheen=1;P.mat.onBeforeCompile=sh=>SHEEN(sh,.3);P.mat.customProgramCacheKey=()=>'plushBase';P.mat.needsUpdate=true}
 const s=box.getSize(V()),c=box.getCenter(V()),gs=P.geo.boundingBox.getSize(V()),m=new THREE.Mesh(P.geo,P.mat);
 m.scale.set(s.x/gs.x,s.y/gs.y,s.z/gs.z);m.position.set(c.x,box.min.y,c.z);m.castShadow=m.receiveShadow=true;parts.add(m);
 if(A.eyes){m.updateMatrixWorld(true);for(const e of A.eyes.children){const C=A.eyeC?V(...A.eyeC):V(e.position.x,e.position.y,0),d=e.position.clone().sub(C).normalize();RC.set(C.clone().addScaledVector(d,4),d.clone().negate());const h=RC.intersectObject(m,false)[0];if(h)e.position.copy(h.point).addScaledVector(d,.05)}}
 if(A.glasses)A.glasses.position.z+=.06;
 if(!NOFUR)for(let i=1;i<=PF;i++){const f=new THREE.Mesh(P.geo,plushShell(id,i));f.userData.shell=1;f.receiveShadow=true;m.add(f)}}
/* plush sheen: fabric catches light at grazing angles, which gives the soft glowing edge of a stuffed toy */
const SHEEN=(sh,a)=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n\tdiffuseColor.rgb *= 1.0 + '+a.toFixed(2)+' * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);')};
/* fluffy fur: a few see-through shells pushed out along the normals, darker near the skin and lighter at the tips */
const PF=5,FURL=.0075,FURNOISE=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,512);for(let i=0;i<70000;i++){const g=Math.random()*255|0;x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(Math.random()*512,Math.random()*512,1.4,1.4)}const t=new THREE.CanvasTexture(c);t.flipY=false;return t})();
const plushShell=(id,i)=>memo('ps'+id+i,()=>{const k=i/PF,m=new THREE.MeshStandardMaterial({map:PLUSH[id].mat.map,alphaMap:FURNOISE,alphaTest:.18+k*.62,roughness:1,envMapIntensity:.55});m.color.setScalar(.8+k*.32);m.userData.lin=1;m.userData.fur=1;
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\ttransformed += normal * '+(i*FURL).toFixed(5)+';');SHEEN(sh,.35+k*.5)};m.customProgramCacheKey=()=>'plushShell'+i;return m});
function makeChar(id){const g=new THREE.Group(),body=new THREE.Group(),parts=new THREE.Group(),clothes=new THREE.Group();g.add(body);body.add(parts);body.add(clothes);const A=BUILD[id](parts);plushify(parts,A,id);measure(g,parts,A);g.scale.setScalar(CH[id].sc*K);g.userData.act='char';g.userData.id=id;return{g,body,parts,clothes,A,id,squish:0}}
/* an empty skin: squash the friend nearly flat, then crumple it */
function flatSkin(id,seed){const c=makeChar(id);c.g.scale.setScalar(1);c.g.updateMatrixWorld(true);const out=new THREE.Group(),inv=new THREE.Matrix4().copy(c.g.matrixWorld).invert();
 c.g.traverse(o=>{if(!o.isMesh||o.userData.shell)return;const geo=o.geometry.clone();geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const nz=z*.05+Math.sin(x*2.6+seed)*.07+Math.sin(y*2.1+seed*1.7)*.06+Math.cos((x+y)*3.3+seed)*.03;p.setXYZ(i,x*1.12+Math.sin(y*2.4+seed)*.1,y*.96+Math.sin(x*1.9+seed*.6)*.08,nz)}
  geo.computeVertexNormals();const m=new THREE.Mesh(geo,o.material);m.castShadow=true;m.receiveShadow=true;out.add(m)});
 out.scale.setScalar(CH[id].sc*K*.92);return out}

/* ---------- clothes ---------- */
const cloth=c=>flat(c,{roughness:.85,side:THREE.DoubleSide});
const GOLD=flat('#f2c14e',{metalness:.5,roughness:.3,side:THREE.DoubleSide});
const GLOW=c=>memo('glow'+c,()=>new THREE.MeshBasicMaterial({color:c,toneMapped:false}));
const MATTE=c=>memo('mt'+c,()=>flat(c,{roughness:.42,metalness:.15}));
const tube=(p,pts,r,m)=>mesh(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,r,10),m,[0,0,0]);
const ITEMS={
 crown:{slot:'hat',make(g){mesh(g,new THREE.CylinderGeometry(1,.95,.6,32,1,true),GOLD,[0,.3,0]);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;mesh(g,new THREE.ConeGeometry(.17,.45,8),GOLD,[Math.sin(a)*.97,.8,Math.cos(a)*.97])}ball(g,flat('#e5306b',{roughness:.2}),.15,[0,.3,1.0])},put(g,A){g.scale.setScalar(A.hatW*.5);g.position.set(0,A.top-.08,0)}},
 party:{slot:'hat',make(g){mesh(g,new THREE.ConeGeometry(1,2.4,32),cloth('#5b8cff'),[0,1.2,0]);ball(g,flat('#fff'),.28,[0,2.45,0]);mesh(g,new THREE.TorusGeometry(1,.12,8,32),cloth('#ffd23f'),[0,.05,0],[Math.PI/2,0,0]);for(let i=0;i<5;i++){const a=i/5*Math.PI*2,y=.5+i%2*.7,r=1-y/2.4;ball(g,flat('#ff5f9e'),.12,[Math.sin(a)*r,y,Math.cos(a)*r])}},put(g,A){g.scale.setScalar(A.hatW*.42);g.position.set(0,A.top-.1,0);g.rotation.z=-.12}},
 antenna:{slot:'hat',name:'Antenna',make(g,A){const s=A.hatW,y=A.top-.03;mesh(g,new THREE.CylinderGeometry(.2*s,.26*s,.1,24),MATTE('#e9edf5'),[0,y,0]);
  [[-1,'#ff4f86'],[1,'#38e1ff']].forEach(([d,c])=>{const r=new THREE.Group();r.position.set(d*.1*s,y+.04,0);r.rotation.z=-d*.38;g.add(r);mesh(r,new THREE.CylinderGeometry(.022,.022,.62*s+.2,8),CHROME,[0,(.62*s+.2)/2,0]);ball(r,GLOW(c),.07+.05*s,[0,.62*s+.24,0]).castShadow=false})}},
 propeller:{slot:'hat',name:'Propeller cap',make(g){const c=['#ffd23f','#e5306b','#5b8cff','#2bb3a6'];for(let i=0;i<4;i++)mesh(g,new THREE.SphereGeometry(1,16,12,i*Math.PI/2,Math.PI/2,0,Math.PI/2),cloth(c[i]),[0,0,0]);
  mesh(g,new THREE.CylinderGeometry(.6,.6,.06,24,1,false,-Math.PI/2,Math.PI),cloth('#e5306b'),[0,.02,.55],[0,0,0],[1,1,1]);mesh(g,new THREE.CylinderGeometry(.06,.06,.4,10),CHROME,[0,1.15,0]);
  for(const d of[-1,1])mesh(g,new THREE.BoxGeometry(1.05,.04,.22),MATTE('#ff4f86'),[d*.55,1.36,0],[0,0,d*.12]);ball(g,MATTE('#ffd23f'),.11,[0,1.36,0])},put(g,A){g.scale.setScalar(A.hatW*.72);g.position.set(0,A.top-Math.min(.12,A.hatW*.14),0)}},
 bow:{slot:'hat',make(g){const m=cloth('#ff5f9e');for(const s of[-1,1])ball(g,m,1,[s*1.05,0,0],[1.2,.8,.5],[0,0,s*.4]);ball(g,m,.45,[0,0,.1])},put(g,A){g.scale.setScalar(A.hatW*.24);g.position.set(A.hatW*.55,A.top-.06,.12)}},
 headphones:{slot:'ears',name:'Headphones',make(g,A){const [ex,ey]=A.ear,ht=Math.max(.32,A.top-ey+.07),w=ex+.1,pts=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;pts.push(V(w*Math.cos(a),ey+ht*Math.sin(a),0))}
  tube(g,pts,.055,MATTE('#e9edf5'));const r=.2+.08*Math.min(1,ex);
  for(const d of[-1,1]){mesh(g,new THREE.CylinderGeometry(r,r,.2,28),MATTE('#1c1f2b'),[d*(w+.04),ey,0],[0,0,Math.PI/2]);mesh(g,new THREE.TorusGeometry(r*.92,.05,8,28),MATTE('#5b8cff'),[d*(w-.07),ey,0],[0,Math.PI/2,0]);
   mesh(g,new THREE.CylinderGeometry(r*.55,r*.55,.03,24),MATTE('#e9edf5'),[d*(w+.15),ey,0],[0,0,Math.PI/2]);ball(g,GLOW('#38e1ff'),.035,[d*(w+.17),ey+r*.25,0]).castShadow=false}}},
 visor:{slot:'face',name:'VR visor',make(g,A){const R=Math.max(.5,A.w*.62),L=1.7,h=.24+A.w*.1,z=A.faceZ+.07-R;
  mesh(g,new THREE.CylinderGeometry(R,R,h,40,1,true,-L/2,L),flat('#1a1f3a',{roughness:.12,metalness:.35,side:THREE.DoubleSide}),[0,A.faceY,z]);
  mesh(g,new THREE.CylinderGeometry(R+.012,R+.012,.04,40,1,true,-L/2+.15,L-.3),GLOW('#38e1ff'),[0,A.faceY-h*.12,z]).castShadow=false;
  mesh(g,new THREE.CylinderGeometry(R+.004,R+.004,.035,40,1,true,-L/2,L),MATTE('#e9edf5'),[0,A.faceY+h/2,z]);mesh(g,new THREE.CylinderGeometry(R+.004,R+.004,.035,40,1,true,-L/2,L),MATTE('#e9edf5'),[0,A.faceY-h/2,z])}},
 shades:{slot:'face',name:'Pixel shades',make(g,A){const u=Math.max(.075,A.w*.085),rows=['1111111111','0121001210','0011000110'],B=new THREE.BoxGeometry(u,u,u*.6);
  rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='0')mesh(g,B,ch==='2'?WHITE:INK,[(i-4.5)*u,A.faceY+u*(.6-j),A.faceZ+u*.45])}))}},
 scarf:{slot:'neck',make(g){const m=cloth('#ffb84d');mesh(g,new THREE.TorusGeometry(1,.16,12,40),m,[0,0,0],[Math.PI/2,0,0]);mesh(g,new THREE.BoxGeometry(.36,.9,.14),m,[.42,-.42,.92],[-.2,0,.15])},put(g,A){g.scale.set(A.neckR,A.neckR,A.neckR*.92);g.position.set(0,A.neckY,0)}},
 bowtie:{slot:'neck',make(g){const m=cloth('#e5306b');for(const s of[-1,1])mesh(g,new THREE.ConeGeometry(.5,1,4),m,[s*.45,0,0],[0,0,s*Math.PI/2]);ball(g,m,.22,[0,0,.08])},put(g,A){g.scale.setScalar(.32);g.position.set(0,A.neckY+.05,A.neckZ)}},
 lanyard:{slot:'neck',name:'Dev badge',make(g,A){const m=MATTE('#2346c9'),bz=A.neckZ+.05,by=A.neckY-.12,top=A.neckY+.2;
  for(const d of[-1,1])tube(g,[V(d*.34,top,bz-.2),V(d*.24,top-.06,bz-.02),V(d*.08,by+.1,bz+.01),V(0,by+.16,bz+.01)],.025,m);
  const bm=memo('badgeM',()=>new THREE.MeshStandardMaterial({roughness:.5,side:THREE.DoubleSide,map:ttex(220,300,(x,W,H)=>{x.fillStyle='#fff';rr(x,0,0,W,H,22);x.fill();x.fillStyle='#2346c9';x.fillRect(0,0,W,78);x.fillStyle='#fff';F(x,40);x.textAlign='center';x.textBaseline='middle';x.fillText('AGENT',W/2,42);
   clawdFace(x,W/2,140,44);x.fillStyle='#1b2a6b';for(let i=0;i<22;i++)x.fillRect(30+i*7.4,214,i%3?3:5,46);x.fillStyle='#38c172';x.fillRect(30,272,W-60,10)})}));
  const b=mesh(g,new THREE.PlaneGeometry(.22,.3),bm,[0,by,bz]);b.rotation.x=-.12}},
 cape:{slot:'back',make(g){const m=cloth('#e5306b');mesh(g,new THREE.CylinderGeometry(.82,1.2,1,40,1,true,Math.PI*.55,Math.PI*.9),m,[0,-.5,0]);mesh(g,new THREE.TorusGeometry(.8,.05,8,32),m,[0,0,0],[Math.PI/2,0,0])},put(g,A){g.scale.set(A.neckR*1.08,Math.max(.55,A.neckY*.95),A.neckR*1.02);g.position.set(0,A.neckY+.02,0)}},
 jetpack:{slot:'back',name:'Jetpack',make(g,A){const k=Math.min(1.25,Math.max(.8,A.w)),r=.17*k,h=.62*k,y=A.chest[1],z=A.backZ-r-.04;
  mesh(g,new THREE.BoxGeometry(.5*k,.5*k,.12),MATTE('#e5306b'),[0,y,A.backZ-.04]);
  for(const d of[-1,1]){const x=d*.21*k;mesh(g,new THREE.CylinderGeometry(r,r,h,24),CHROME,[x,y,z]);ball(g,CHROME,r,[x,y+h/2,z]);mesh(g,new THREE.TorusGeometry(r,.025,8,24),MATTE('#ffd23f'),[x,y+h*.2,z],[Math.PI/2,0,0]);
   mesh(g,new THREE.CylinderGeometry(r*.55,r*.8,.14,20),MATTE('#1c1f2b'),[x,y-h/2-.06,z]);mesh(g,new THREE.ConeGeometry(r*.5,.3*k,16),GLOW('#ffb020'),[x,y-h/2-.28*k,z],[Math.PI,0,0]).castShadow=false;
   mesh(g,new THREE.ConeGeometry(r*.28,.18*k,12),GLOW('#fff1b8'),[x,y-h/2-.2*k,z],[Math.PI,0,0]).castShadow=false}}}
};
const ITEM_NAME={crown:'Crown',party:'Party hat',bow:'Bow',scarf:'Scarf',bowtie:'Bow tie',cape:'Hero cape'};for(const k in ITEMS)if(ITEMS[k].name)ITEM_NAME[k]=ITEMS[k].name;
const OUTFIT=()=>[S.hat,S.ears,S.face,S.neck,S.back];
function wear(c,keys){for(const k of keys){if(!k)continue;const g=new THREE.Group();ITEMS[k].make(g,c.A);if(ITEMS[k].put)ITEMS[k].put(g,c.A);c.clothes.add(g)}
 const has=sl=>keys.some(k=>k&&ITEMS[k].slot===sl);if(c.A.beret)c.A.beret.visible=!has('hat');if(c.A.glasses)c.A.glasses.visible=!has('face')}
function dress(c){while(c.clothes.children.length)c.clothes.remove(c.clothes.children[0]);wear(c,OUTFIT())}

/* little display plush, undressed so the outfits stay a surprise */
let MSEED=3;
function mini(h=.2,id){const sd=MSEED++;id=id||ORDER[(sd*3+Math.floor(sd/7))%7];NOFUR=true;const c=makeChar(id);
 NOFUR=false;
 c.g.scale.setScalar(h/c.A.h);c.g.userData.act=null;c.g.rotation.y=(hash(sd+.17)-.5)*.5;c.g.traverse(o=>{if(o.isMesh)o.castShadow=false});return c.g}
function wallShelf(x,w,ys,n,h=.2,z=-2.84){for(const y of ys){plank(x,y,z,w);for(let i=0;i<n;i++){const m=mini(h);m.position.set(x-w/2+w*(i+.5)/n,y+.018,z+.03);scene.add(m)}}}

/* ---------- store ---------- */
const floor=new THREE.Mesh(new THREE.PlaneGeometry(60,20),new THREE.MeshStandardMaterial({map:WOOD,roughness:.55}));floor.rotation.x=-Math.PI/2;floor.position.set(11,0,5);floor.receiveShadow=true;scene.add(floor);
const wall=new THREE.Mesh(new THREE.PlaneGeometry(50,8),flat('#3a54ad',{roughness:.9}));lin(wall.material);const WSW=[wall,mesh(scene,new THREE.BoxGeometry(50,1.05,.03),flat('#f1efea',{roughness:.8}),[16,.525,-2.985]),mesh(scene,new THREE.BoxGeometry(50,.05,.06),flat('#ffffff'),[16,1.06,-2.97])];wall.position.set(16,4,-3);wall.receiveShadow=true;scene.add(wall);
WSW.push(mesh(scene,new THREE.BoxGeometry(50,.14,.04),flat('#ffffff'),[16,.07,-2.97]));
function rainbowText(x,text,cx,cy,size){FD(x,size);x.textBaseline='middle';x.textAlign='left';const w=x.measureText(text).width;let px=cx-w/2;[...text].forEach((ch,i)=>{x.fillStyle=RAIN[i%6];x.fillText(ch,px,cy);px+=x.measureText(ch).width})}
function sign(w,h,pos,draw){const t=ttex(Math.round(w*300),Math.round(h*300),draw);mesh(scene,rbox(w,h,.06,.025),flat('#ffffff'),pos);const face=new THREE.Mesh(new THREE.PlaneGeometry(w-.04,h-.04),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));face.position.set(pos[0],pos[1],pos[2]+.032);scene.add(face)}
const textSign=(t,pos)=>sign(t.length*.1+.3,.3,pos,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);F(c,H*.5);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1f2f6b';c.fillText(t,W/2,H*.55)});
const CTR=flat('#f3eee7',{roughness:.6}),CTOP=flat('#d6b088',{roughness:.5});
function counter(x,w,z=-.1,d=.8){mesh(scene,new THREE.BoxGeometry(w,.93,d),CTR,[x,.465,z]);mesh(scene,new THREE.BoxGeometry(w+.04,.04,d+.04),CTOP,[x,.95,z])}
function turntable(x,z){mesh(scene,new THREE.CylinderGeometry(.22,.24,.03,40),flat('#ffffff',{roughness:.3}),[x,.965,z])}

/* station 1: maple bins, finished friend on top, flat skins inside; plush towers and shelves all around */
const MAPLE=flat('#9a6440',{roughness:.5}),MAPLE2=flat('#7a4a2c',{roughness:.55});
/* a warm yellow workshop wall behind the bins: red rail, colourful studs and big gears */
{mesh(scene,new THREE.BoxGeometry(9.4,4.9,.02),flat('#f2cf6e',{roughness:.88}),[0,2.45,-2.955]).castShadow=false;
 mesh(scene,new THREE.BoxGeometry(9.4,.07,.05),flat('#d8322b',{roughness:.45}),[0,1.74,-2.93]);mesh(scene,new THREE.BoxGeometry(9.4,.07,.05),flat('#d8322b',{roughness:.45}),[0,.1,-2.93]);
 const stud=new THREE.CylinderGeometry(.028,.028,.02,16),sc=['#e5306b','#2bb3a6','#3a86ff','#f3a712','#7b5cd6','#7fbf2a'];
 for(let i=0;i<70;i++){const x=rnd(-4.5,4.5),y=rnd(.3,3.9);if(Math.abs(x)<2.1&&y>2.3&&y<3.1)continue;if(Math.abs(x)>3.0&&Math.abs(x)<3.9&&y<2.7)continue;if(y>1.25&&y<1.85&&Math.abs(x)<3.2)continue;
  mesh(scene,stud,flat(sc[i%6],{roughness:.4}),[x,y,-2.94],[Math.PI/2,0,0]).castShadow=false}
 const gearGeo=memo('gear',()=>{const sh=new THREE.Shape(),N=10,R=1,r=.8;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,d=Math.PI*2/N;
   [[a,r],[a+d*.12,R],[a+d*.42,R],[a+d*.54,r]].forEach(([q,rad],j)=>{const px=Math.cos(q)*rad,py=Math.sin(q)*rad;i===0&&j===0?sh.moveTo(px,py):sh.lineTo(px,py)})}
   sh.closePath();const h=new THREE.Path();h.absarc(0,0,.3,0,Math.PI*2,true);sh.holes.push(h);const g=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2,curveSegments:24});return g});
 [[2.72,3.38,.44,'#2346c9',.1],[3.5,3.62,.34,'#f2b705',.35],[3.62,2.98,.31,'#d8322b',.6],[3.06,2.86,.15,'#7fbf2a',.2],
  [-2.85,3.45,.36,'#d8322b',.4],[-3.5,3.08,.28,'#2346c9',.15],[-2.36,3.72,.18,'#f2b705',.7]].forEach(([x,y,r,c,rot])=>{
  const g=mesh(scene,gearGeo,flat(c,{roughness:.45}),[x,y,-2.93],[0,0,rot],[r,r,r]);g.castShadow=false;mesh(scene,new THREE.CylinderGeometry(r*.3,r*.3,.03,24),flat('#ffffff',{roughness:.4}),[x,y,-2.93+r*.17],[Math.PI/2,0,0]).castShadow=false})}
const BW0=.86,NB0=7,UNIT=BW0*NB0,BZ=-2.3;
mesh(scene,new THREE.BoxGeometry(UNIT+.1,1.3,.04),MAPLE2,[0,.65,-2.72]);
mesh(scene,new THREE.BoxGeometry(UNIT+.1,.45,.8),MAPLE,[0,.225,BZ]);
mesh(scene,new THREE.BoxGeometry(UNIT+.14,.05,.86),MAPLE,[0,1.29,BZ]);
for(let i=0;i<=NB0;i++)mesh(scene,new THREE.BoxGeometry(.035,.84,.8),MAPLE,[-UNIT/2+i*BW0,.87,BZ]);
const SHELF={};
ORDER.forEach((id,i)=>{const x=-UNIT/2+BW0*(i+.5);
 mesh(scene,new THREE.BoxGeometry(BW0-.04,.12,.035),MAPLE,[x,.51,-1.92]);mesh(scene,new THREE.CylinderGeometry(.025,.025,BW0-.04,12),MAPLE,[x,.575,-1.92],[0,0,Math.PI/2]);
 const disp=makeChar(id);disp.g.position.set(x,1.315,-2.38);disp.g.userData.act='pick';scene.add(disp.g);
 const skins=[];for(let k=0;k<3;k++){const sk=flatSkin(id,i*7+k*2.3);sk.position.set(x+rnd(-.1,.1),.47+k*.035,-2.0-k*.07);sk.rotation.set(-.62-k*.12+rnd(-.08,.08),rnd(-.3,.3),rnd(-.35,.35));sk.userData.act='pick';sk.userData.id=id;scene.add(sk);skins.push(sk)}
 const l=label(CH[id].name,{h:.085});l.position.set(x,.5,-1.88);scene.add(l);
 SHELF[id]={disp,skins,l}});
for(const s of[-1,1]){const tx=s*(UNIT/2+.4);mesh(scene,new THREE.BoxGeometry(.7,2.62,.04),MAPLE2,[tx,1.31,-2.92]);for(const sx of[-.35,.35])mesh(scene,new THREE.BoxGeometry(.035,2.62,.44),MAPLE,[tx+sx,1.31,-2.7]);
 [.02,.64,1.26,1.88,2.5].forEach((y,j)=>{mesh(scene,new THREE.BoxGeometry(.7,.035,.44),MAPLE,[tx,y+.017,-2.7]);if(j<4)for(const k of[-1,1]){const m=mini(.24);m.position.set(tx+k*.16,y+.035,-2.66);scene.add(m)}})}
for(const s of[-1,1])wallShelf(s*2.56,1.0,[1.98,2.56],3,.21);
sign(3.9,.62,[0,2.7,-2.95],(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);F(x,H*.31);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#1f2f6b';x.fillText('BUILD-AN-AGENT',W*.28,H*.54);clawdFace(x,W*.575,H/2,H*.3);rainbowText(x,'WORKSHOP',W*.81,H*.54,H*.33)});
/* bunting above the bins */
{const fm=RAIN.map(c=>flat(c,{roughness:.8,side:THREE.DoubleSide})),tri=new THREE.Shape();tri.moveTo(-.07,0);tri.lineTo(.07,0);tri.lineTo(0,-.15);const tg=new THREE.ShapeGeometry(tri);
 for(const [a,b] of[[-3.75,-2.05],[2.05,3.75]]){const cv=new THREE.QuadraticBezierCurve3(V(a,3.2,-2.9),V((a+b)/2,2.95,-2.9),V(b,3.2,-2.9));mesh(scene,new THREE.TubeGeometry(cv,20,.006,6,false),flat('#ffffff'),[0,0,0]);
  for(let i=1;i<12;i++){const p=cv.getPoint(i/12);mesh(scene,tg,fm[((i+Math.round(a))%6+6)%6],[p.x,p.y,p.z+.01])}}}
/* rug in front of the bins */
{const t=ctex(512,512,(x,W)=>{x.fillStyle='#2f5bc4';x.beginPath();x.arc(W/2,W/2,W/2,0,7);x.fill();x.fillStyle='#f6efe1';x.beginPath();x.arc(W/2,W/2,W*.44,0,7);x.fill();x.fillStyle='#f2c230';for(let i=0;i<24;i++){const a=i/24*Math.PI*2;x.beginPath();x.arc(W/2+Math.cos(a)*W*.47,W/2+Math.sin(a)*W*.47,W*.012,0,7);x.fill()}x.strokeStyle='#e8d9bd';x.lineWidth=6;x.beginPath();x.arc(W/2,W/2,W*.36,0,7);x.stroke()});
 const rug=new THREE.Mesh(new THREE.CircleGeometry(1.5,64),new THREE.MeshStandardMaterial({map:t,roughness:.95,transparent:true}));rug.rotation.x=-Math.PI/2;rug.scale.set(1.35,1,.8);rug.position.set(0,.004,-.6);rug.receiveShadow=true;scene.add(rug)}

/* station 2: the heart jar, a big clear heart full of hearts */
counter(5.8,2.0);turntable(5.35,.05);textSign('Hear My Heart',[5.8,2.2,-2.95]);
const HFRONT=V(5.86,1.2,.14);
const HJ=new THREE.Group();HJ.position.set(6.3,1.36,-.3);HJ.scale.setScalar(.75);scene.add(HJ);
{const outer=hs.getPoints(80),inner=outer.map(p=>p.clone().multiplyScalar(.9));const ring=new THREE.Shape(outer);ring.holes.push(new THREE.Path(inner));
 const jm=new THREE.MeshStandardMaterial({color:'#d92a3c',transparent:true,opacity:.62,roughness:.2});lin(jm);
 const rg=new THREE.ExtrudeGeometry(ring,{depth:.3,bevelEnabled:false,curveSegments:40});rg.translate(0,0,-.15);mesh(HJ,rg,jm,[0,0,0]);
 mesh(HJ,new THREE.ShapeGeometry(hs,40),flat('#b81f30',{roughness:.4}),[0,0,-.15]);
 const fr=new THREE.Mesh(new THREE.ShapeGeometry(hs,40),new THREE.MeshStandardMaterial({color:'#ff6b7a',transparent:true,opacity:.22,roughness:.05,depthWrite:false}));lin(fr.material);fr.position.z=.152;fr.renderOrder=2;HJ.add(fr);
 mesh(HJ,new THREE.BoxGeometry(.5,.06,.36),flat('#b81f30'),[0,-.52,0])}
const jp=hs.getPoints(64).map(p=>p.clone().multiplyScalar(.84));
const inHeart=(x,y)=>{let c=false;for(let i=0,j=jp.length-1;i<jp.length;j=i++){const a=jp[i],b=jp[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c};
const jarIM=HEARTS.map((h,i)=>{const m=new THREE.MeshStandardMaterial({color:h.c,roughness:.45,metalness:h.metal?.3:0});lin(m);const im=new THREE.InstancedMesh(HEART_LO,m,48);im.userData.n=0;im.userData.act='jar';im.userData.i=i;im.receiveShadow=true;HJ.add(im);return im});
{const dm=new THREE.Object3D();let placed=0,tries=0;while(placed<180&&tries<8000){tries++;const x=rnd(-.56,.56),y=rnd(-.47,.3);if(!inHeart(x,y))continue;const k=placed%4,im=jarIM[k],n=im.userData.n;if(n>=48)continue;
 dm.position.set(x,y,rnd(-.08,.08));dm.rotation.set(rnd(-.7,.7),rnd(-.9,.9),rnd(-1,1));dm.scale.setScalar(rnd(.075,.09));dm.updateMatrix();im.setMatrixAt(n,dm.matrix);im.setColorAt(n,HEARTS[k].rainbow?new THREE.Color(RAIN[n%6]).convertSRGBToLinear():new THREE.Color(1,1,1));im.userData.n++;placed++}
 jarIM.forEach(im=>{im.count=im.userData.n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true})}
const hearts=HEARTS.map((h,i)=>{const mat=new THREE.MeshStandardMaterial({color:h.c,roughness:.4,emissive:h.c,emissiveIntensity:0,metalness:h.metal?.35:0});if(h.rainbow){mat.map=RAINT;mat.emissiveMap=RAINT}const m=mesh(scene,HEART_GEO,mat,[0,0,0]);m.scale.setScalar(.1);m.visible=false;m.userData.act='heart';m.userData.i=i;return{m}});

/* kiosk cabinets: navy panel with yellow dashes, red counter */
function cabinet(x0,w,ph,title){mesh(scene,new THREE.BoxGeometry(w,.9,.6),NAVY,[x0,.45,-.45]);mesh(scene,rbox(w+.04,.08,.7,.02),REDK,[x0,.94,-.43]);
 const t=ttex(Math.round(w*260),Math.round(ph*260),(x,W,H)=>{x.fillStyle='#22307a';x.fillRect(0,0,W,H);const m=W*.05;x.strokeStyle='#f4b52c';x.lineWidth=W*.02;x.setLineDash([W*.045,W*.032]);x.strokeRect(m,m,W-2*m,H-2*m);x.setLineDash([]);x.fillStyle='#ffffff';FD(x,W*.09);x.textAlign='center';x.textBaseline='middle';x.fillText(title,W/2,m*2.5)});
 mesh(scene,new THREE.BoxGeometry(w,ph,.1),[NAVY,NAVY,NAVY,NAVY,new THREE.MeshStandardMaterial({map:t,roughness:.6}),NAVY],[x0,.98+ph/2,-.8])}
function screen(x,y,w,h,pw,ph,k){mesh(scene,rbox(w+.06,h+.06,.03,.012),flat('#0e1330',{roughness:.3}),[x,y,-.756]);const t=ctex(pw,ph,()=>{});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,y,-.726);m.userData.act="screen";m.userData.k=k;scene.add(m);return{m,t}}

/* station 3: the sound kiosk: screen, scanner, pod slot, a pile of empty sound pods */
cabinet(9.4,1.7,1.65,'Record-A-Sound');
const SND=screen(9.4,1.66,.72,.99,480,660,'snd');
for(const s of[-1,1]){mesh(scene,new THREE.CylinderGeometry(.1,.1,.02,28),flat('#11173a',{roughness:.8}),[9.4+s*.62,1.5,-.74],[Math.PI/2,0,0]);mesh(scene,new THREE.TorusGeometry(.1,.012,8,28),CHROME,[9.4+s*.62,1.5,-.73])}
mesh(scene,new THREE.BoxGeometry(.24,.012,.22),flat('#14182e',{roughness:.3}),[SCANP.x,.985,-.45]);
const scanGlow=new THREE.Mesh(new THREE.PlaneGeometry(.17,.15),new THREE.MeshBasicMaterial({color:'#c4262c',toneMapped:false}));scanGlow.rotation.x=-Math.PI/2;scanGlow.position.set(SCANP.x,.992,-.45);scene.add(scanGlow);
const beam=new THREE.Mesh(new THREE.PlaneGeometry(.3,.012),new THREE.MeshBasicMaterial({color:'#ff3b3b',toneMapped:false,transparent:true,opacity:.85}));beam.position.set(9.3,1.1,-.42);beam.visible=false;scene.add(beam);
mesh(scene,new THREE.CylinderGeometry(.065,.065,.012,28),flat('#14182e'),[PSLOT.x,.984,PSLOT.z]);
const slotRing=new THREE.Mesh(new THREE.TorusGeometry(.068,.011,10,32),new THREE.MeshBasicMaterial({color:'#7fbf2a',toneMapped:false}));slotRing.rotation.x=Math.PI/2;slotRing.position.set(PSLOT.x,.99,PSLOT.z);scene.add(slotRing);
const scanLab=label('Scanner',{h:.035,bg:'#ffffff'});scanLab.position.set(SCANP.x,1.02,-.24);scanLab.visible=false;scene.add(scanLab);
const PODW=flat('#f4f4f6',{roughness:.35}),PODB=flat('#3b5fd0',{roughness:.4}),PODR=flat('#d9dce6');
function pod(){const g=new THREE.Group();mesh(g,new THREE.CylinderGeometry(.045,.045,.028,24),PODW,[0,0,0]);mesh(g,new THREE.TorusGeometry(.045,.008,8,24),PODB,[0,0,0],[Math.PI/2,0,0]);for(const z of[-.02,0,.02])mesh(g,new THREE.BoxGeometry(.06,.004,.006),PODR,[0,.015,z]);return g}
const tray=new THREE.Group();tray.position.set(10.03,.98,-.45);scene.add(tray);tray.userData.act='pods';
{const cm=new THREE.MeshStandardMaterial({color:'#e8f4ff',transparent:true,opacity:.28,roughness:.05,depthWrite:false});lin(cm);mesh(tray,new THREE.BoxGeometry(.28,.11,.4),cm,[0,.055,0]);mesh(tray,new THREE.BoxGeometry(.28,.006,.4),flat('#cfd8e6'),[0,.003,0])}
const podPile=[];for(let i=0;i<16;i++){const p=pod();p.position.set(rnd(-.09,.09),.02+Math.floor(i/6)*.025+rnd(0,.01),rnd(-.15,.15));p.rotation.set(rnd(-.35,.35),rnd(0,3),rnd(-.35,.35));tray.add(p);podPile.push(p)}
const podLab=label('Sound pods',{h:.035});podLab.position.set(10.03,1.15,-.3);scene.add(podLab);

/* station 4: the stuffing machine: tall clear drum of fluff on a blue base, controls built into the front */
const MX=12.55,MZ=-.75;
{const st=ctex(512,640,(x,W,H)=>{x.fillStyle='#2346c9';x.fillRect(0,0,W,H);const bx=W*.5,sw=W*.17;x.fillStyle='#62bdf0';x.fillRect(bx,0,sw,H);x.save();x.beginPath();x.rect(bx,0,sw,H);x.clip();x.strokeStyle='#ffffff';x.lineWidth=7;for(let y=-W;y<H;y+=24){x.beginPath();x.moveTo(bx,y);x.lineTo(bx+sw,y+sw);x.stroke()}x.restore();
  x.fillStyle='#ffffff';x.fillRect(bx+sw,0,W*.06,H);x.fillStyle='#e23b3b';x.fillRect(bx+sw+W*.06,0,W*.2,H);x.fillStyle='#ffffff';for(let r=0;r<40;r++)for(let c=0;c<4;c++){x.beginPath();x.arc(bx+sw+W*.06+W*.025+c*W*.05+(r%2)*W*.025,10+r*16,4,0,7);x.fill()}});
 const fm=new THREE.MeshStandardMaterial({map:st,roughness:.45});mesh(scene,new THREE.BoxGeometry(.9,1.1,.7),[MBLUE,MBLUE,MBLUE,MBLUE,fm,MBLUE],[MX,.55,MZ]);
 mesh(scene,rbox(1.24,.08,.5,.03),MBLUE,[MX,1.03,-.2]);mesh(scene,new THREE.BoxGeometry(1.16,.012,.42),flat('#3f63de',{roughness:.4}),[MX,1.076,-.2]);
 mesh(scene,new THREE.CylinderGeometry(.47,.47,.08,40),MBLUE,[MX,1.14,MZ]);
 const gm=new THREE.MeshStandardMaterial({color:0xe6f6ff,transparent:true,opacity:.22,roughness:.04,depthWrite:false,side:THREE.DoubleSide});lin(gm);mesh(scene,new THREE.CylinderGeometry(.42,.42,1.0,48,1,true),gm,[MX,1.68,MZ]).renderOrder=2;
 mesh(scene,new THREE.CylinderGeometry(.56,.56,.12,48),MBLUE,[MX,2.24,MZ]);mesh(scene,new THREE.CylinderGeometry(.5,.5,.03,48),flat('#3f63de'),[MX,2.315,MZ]);
 const sp=makeChar('clawd'),gy=flat('#f2c230',{roughness:.3,metalness:.1});sp.g.traverse(o=>{if(!o.isMesh)return;if(o.userData.shell){o.visible=false;return}if(o.material!==INK)o.material=gy});sp.g.scale.setScalar(.48/sp.A.h);sp.g.position.set(MX,2.33,MZ);sp.g.rotation.y=-.2;sp.g.userData.act=null;scene.add(sp.g);
 mesh(sp.parts,HEART_GEO,flat('#e0303f',{roughness:.3}),[0,1.0,.6],null,[.35,.35,.2]);
 mesh(scene,new THREE.CylinderGeometry(.05,.05,.12,20),CHROME,[MX+.5,1.22,MZ+.12],[0,0,Math.PI/2]);ball(scene,MBLUE,.06,[MX+.57,1.22,MZ+.12])}
const FLUFFM=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,map:FUR,bumpMap:FUR,bumpScale:.012,emissive:'#e4e8f0',emissiveIntensity:.45});const fluffs=[];for(let i=0;i<80;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*.33,f=ball(scene,FLUFFM,.09+Math.random()*.07,[MX+Math.cos(a)*r,1.24+Math.random()*.82,MZ+Math.sin(a)*r]);f.castShadow=false;f.userData.o=f.position.clone();fluffs.push(f)}
fluffs.sort((a,b)=>b.userData.o.y-a.userData.o.y);
const fb=FIRM.map((f,i)=>{const b=mesh(scene,new THREE.CylinderGeometry(.075,.08,.04,32),flat(['#a9dcff','#ffd23f','#ff9f43'][i],{roughness:.35}),[MX-.44+i*.215,1.1,-.2]);b.userData.act='firm';b.userData.i=i;const l=label(f.l,{h:.075});l.position.set(b.position.x,1.2,-.12);l.userData.act='firm';l.userData.i=i;scene.add(l);return{b,l}});
const hold=new THREE.Group();hold.position.set(MX+.33,1.082,-.2);scene.add(hold);hold.userData.act='pedal';
mesh(hold,new THREE.CylinderGeometry(.165,.165,.03,36),flat('#1b2a6b'),[0,0,0]);const pedBtn=mesh(hold,new THREE.SphereGeometry(.135,32,16,0,Math.PI*2,0,Math.PI/2),flat('#e5306b',{roughness:.3}),[0,.01,0]);
const pedLab=label('Hold to stuff',{h:.075,bg:'#e5306b',color:'#fff'});pedLab.position.set(0,.2,.08);hold.add(pedLab);
counter(13.6,1.0);turntable(13.6,-.05);textSign('Stuff Me',[11.0,2.62,-2.95]);
const tubeCurve=new THREE.CatmullRomCurve3([V(MX+.62,1.22,MZ+.12),V(MX+.85,1.26,MZ+.2),V(13.4,1.2,-.3),V(13.52,1.07,-.13)]);
{const tm=new THREE.MeshStandardMaterial({color:0xd6f4ff,transparent:true,opacity:.45,roughness:.1});lin(tm);scene.add(new THREE.Mesh(new THREE.TubeGeometry(tubeCurve,60,.04,14,false),tm))}
const travelers=[];

/* station 5: bath time: clawfoot tub with a bubbly rim, tiled wall, two shower heads */
const TZ=-.55;
const tiles=ctex(1024,1024,(x,W,H)=>{const n=8,t=W/n;x.fillStyle='#cfd3da';x.fillRect(0,0,W,H);const spec={'1,2':'#2f5bc4','5,1':'#d8392b','2,5':'#f2c94c','6,4':'#2f5bc4','0,6':'#d8392b','4,6':'#f2c94c','7,2':'#2f5bc4'};
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){const col=spec[c+','+r]||'#fbfbfa';x.fillStyle=col;x.fillRect(c*t+4,r*t+4,t-8,t-8);if(col!=='#fbfbfa'){x.fillStyle='rgba(255,255,255,.25)';x.beginPath();const cx=c*t+t/2,cy=r*t+t/2;x.arc(cx-t*.16,cy-t*.14,t*.1,0,7);x.arc(cx+t*.16,cy-t*.14,t*.1,0,7);x.fill();x.beginPath();x.ellipse(cx,cy+t*.05,t*.24,t*.18,0,0,7);x.fill()}}});
mesh(scene,new THREE.BoxGeometry(2.6,2.6,.08),[flat('#e9ebef'),flat('#e9ebef'),flat('#e9ebef'),flat('#e9ebef'),new THREE.MeshStandardMaterial({map:tiles,roughness:.35}),flat('#e9ebef')],[16,1.3,-1.32]);
textSign('Bath Time',[16,2.78,-1.26]);
{const bm=new THREE.Shape();bm.moveTo(-1.3,-.4);bm.bezierCurveTo(-1.5,.3,-1.0,.75,-.3,.62);bm.bezierCurveTo(.3,.5,.6,.9,1.15,.6);bm.bezierCurveTo(1.6,.35,1.4,-.5,.9,-.75);bm.bezierCurveTo(.3,-1.0,-.4,-.7,-.8,-.85);bm.bezierCurveTo(-1.2,-.95,-1.25,-.7,-1.3,-.4);
 mesh(scene,new THREE.ExtrudeGeometry(bm,{depth:.01,bevelEnabled:false}),flat('#2a4fb0',{roughness:.8}),[16,.011,TZ+.2],[Math.PI/2,0,0])}
const TUBW=flat('#f6f3ee',{roughness:.35}),RIM=flat('#a9d0f2',{roughness:.35});
mesh(scene,rbox(1.5,.62,.82,.18),TUBW,[16,.6,TZ]);
for(const sx of[-1,1])for(const sz of[-1,1]){const f=new THREE.Group();f.position.set(16+sx*.6,0,TZ+sz*.28);scene.add(f);ball(f,TUBW,.1,[0,.2,0],[1,1.3,1]);ball(f,TUBW,.08,[0,.08,0],[1.2,.8,1.3]);for(let k=-1;k<=1;k++)ball(f,TUBW,.035,[k*.045,.03,.08],[1,.8,1.4])}
mesh(scene,new THREE.BoxGeometry(1.58,.08,.9),RIM,[16,.92,TZ]);
mesh(scene,new THREE.BoxGeometry(1.3,.02,.62),flat('#2d5fc4',{roughness:.6}),[16,.965,TZ]);
{const per=[],hw=.74,hd=.39;for(let i=0;i<=9;i++)per.push([-hw+i*(2*hw/9),-hd],[-hw+i*(2*hw/9),hd]);for(let i=1;i<5;i++)per.push([-hw,-hd+i*(2*hd/5)],[hw,-hd+i*(2*hd/5)]);per.forEach(([x,z])=>ball(scene,RIM,.1,[16+x,.98,TZ+z],[1,.62,1]))}
ball(scene,flat('#ff8fb1',{roughness:.9}),.05,[15.62,.985,TZ+.12],[1.3,.45,.9]);ball(scene,flat('#ff8fb1',{roughness:.9}),.05,[16.42,.985,TZ-.1],[1.3,.45,.9]);mesh(scene,new THREE.BoxGeometry(.1,.03,.05),flat('#8fd694'),[15.7,.985,TZ-.15]);
mesh(scene,new THREE.BoxGeometry(.5,.24,.36),flat('#2a4fb0',{roughness:.7}),[16.25,.12,.25]);mesh(scene,new THREE.BoxGeometry(.48,.02,.34),flat('#2b2b31',{roughness:.95}),[16.25,.25,.25]);
const nozzle=new THREE.Group();scene.add(nozzle);nozzle.userData.act='nozzle';
const HEADS=[];
for(const s of[-1,1]){const x=16+s*.42,fl=new THREE.Group();fl.position.set(x,1.95,-1.27);scene.add(fl);mesh(fl,new THREE.CylinderGeometry(.1,.1,.03,24),RED,[0,0,0],[Math.PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ball(fl,RED,.035,[Math.cos(a)*.1,Math.sin(a)*.1,0])}
 const cv=new THREE.CatmullRomCurve3([V(x,1.95,-1.25),V(x,2.12,-1.08),V(x-s*.03,2.08,-.86),V(x-s*.06,1.86,-.76)]);mesh(nozzle,new THREE.TubeGeometry(cv,40,.028,12,false),CHROME,[0,0,0]);
 const hd=new THREE.Group();hd.position.set(x-s*.06,1.8,-.76);hd.rotation.z=s*.25;nozzle.add(hd);mesh(hd,new THREE.ConeGeometry(.11,.11,28,1,true),flat('#c9ced6',{metalness:.75,roughness:.25,side:THREE.DoubleSide}),[0,0,0],[Math.PI,0,0]);mesh(hd,new THREE.CylinderGeometry(.108,.108,.012,28),flat('#9aa3ad',{metalness:.6,roughness:.4}),[0,-.055,0]);HEADS.push({x:x-s*.06,s})}
const nozLab=label('Hold a shower head',{h:.06,bg:'#2f5bc4',color:'#fff'});nozLab.position.set(16,2.28,-.8);nozzle.add(nozLab);

/* station 6: dress me: a slatwall with clothes on hooks and hangers */
const DX=19.5;counter(DX,2.3);turntable(18.85,0);
{const slat=ctex(256,256,(x,W,H)=>{x.fillStyle='#ebe9e5';x.fillRect(0,0,W,H);for(let y=0;y<H;y+=32){x.fillStyle='#c4c0b9';x.fillRect(0,y,W,5);x.fillStyle='#f8f7f4';x.fillRect(0,y+5,W,3)}},[3,5]);
 const g=flat('#dedbd5');mesh(scene,new THREE.BoxGeometry(2.3,1.6,.05),[g,g,g,g,new THREE.MeshStandardMaterial({map:slat,roughness:.7}),g],[DX,1.78,-.53]);
 const ht=ttex(690,150,(x,W,H)=>{x.fillStyle='#2f8a52';x.fillRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;
  const star=(cx,cy,r,f)=>{x.beginPath();for(let i=0;i<10;i++){const rr2=i%2?r*.45:r,a=Math.PI/5*i-Math.PI/2;x.lineTo(cx+rr2*Math.cos(a),cy+rr2*Math.sin(a))}x.closePath();f?x.fill():x.stroke()};
  [[50,40,22],[120,105,14],[560,38,18],[640,100,24],[190,40,10],[500,110,11],[600,62,8],[95,70,7]].forEach(([a,b,c])=>star(a,b,c));FD(x,H*.56);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText('Dress Me',W/2,H*.54)});
 mesh(scene,new THREE.BoxGeometry(2.3,.5,.08),[MBLUE,MBLUE,MBLUE,MBLUE,new THREE.MeshStandardMaterial({map:ht,roughness:.6}),MBLUE],[DX,2.83,-.52]);
 for(const s of[-1,1])mesh(scene,new THREE.BoxGeometry(.07,2.12,.12),MBLUE,[DX+s*1.18,2.03,-.52]);
 mesh(scene,new THREE.BoxGeometry(2.43,.05,.14),MBLUE,[DX,3.08,-.52]);
 plank(18.95,2.18,-.42,.95,.22,MBLUE);for(let i=0;i<2;i++){const m=mini(.26);m.position.set(18.7+i*.5,2.2,-.42);scene.add(m)}
 const bm=new THREE.MeshStandardMaterial({color:'#e8f4ff',transparent:true,opacity:.3,roughness:.05,depthWrite:false});lin(bm);
 [19.55,19.85,20.15].forEach((x,i)=>{mesh(scene,new THREE.BoxGeometry(.27,.1,.2),bm,[x,1.02,.16]);for(let k=0;k<6;k++)ball(scene,flat([['#ffd23f','#c8e64c'],['#ff7eb6','#ffffff'],['#5b8cff','#ff9f43']][i][k%2],{roughness:.8}),.03,[x+rnd(-.09,.09),1.0+rnd(0,.03),.16+rnd(-.06,.06)])})}
const DEF={ear:[.9,0],top:1,hatW:.8,neckY:0,neckR:1,neckZ:.7,chest:[0,0,.3],faceY:0,faceZ:.6,backZ:-.6,h:1,w:1.1};
const WALL=['crown','antenna','propeller','party','bow','headphones','visor','shades','scarf','bowtie','lanyard','cape','jetpack'];
const shopItems={};WALL.forEach((k,i)=>{const col=i<5?i:i<10?i-5:i-10+.5,row=i<5?0:i<10?1:2,x=19.12+col*.31+(row===2?.31:0),y=[2.1,1.72,1.34][row],sl=ITEMS[k].slot,hang=sl==='neck'||sl==='back';
 mesh(scene,new THREE.CylinderGeometry(.008,.008,.13,8),CHROME,[x,y+.14,-.44],[Math.PI/2,0,0]);
 if(hang){mesh(scene,new THREE.TorusGeometry(.11,.007,8,24,Math.PI),flat('#ffffff',{roughness:.4}),[x,y+.04,-.4]);mesh(scene,new THREE.TorusGeometry(.025,.005,8,16,Math.PI*1.3),CHROME,[x,y+.135,-.4],[0,0,-.2])}
 const inner=new THREE.Group();ITEMS[k].make(inner,DEF);if(ITEMS[k].put)ITEMS[k].put(inner,DEF);if(k==='cape'){inner.rotation.y=Math.PI;inner.scale.y*=2.4}if(k==='scarf')inner.rotation.x=1.25;
 const bb=new THREE.Box3().setFromObject(inner),sz=bb.getSize(V(0,0,0)),cn=bb.getCenter(V(0,0,0)),pivot=new THREE.Group();pivot.add(inner);inner.position.sub(cn);
 const g=new THREE.Group();g.add(pivot);g.scale.setScalar(.25/Math.max(sz.x,sz.y,sz.z*1.4));g.position.set(x,y-.02,-.38+sz.z*g.scale.x*.5*.6);
 g.userData.act='item';g.userData.k=k;g.userData.base=g.position.clone();scene.add(g);shopItems[k]=g});
const nextSign=new THREE.Group();nextSign.position.set(20.48,.98,.12);scene.add(nextSign);nextSign.userData.act='next';
{mesh(nextSign,new THREE.CylinderGeometry(.008,.008,.28,8),CHROME,[0,.14,0]);mesh(nextSign,new THREE.CylinderGeometry(.05,.05,.01,20),CHROME,[0,.005,0]);
 const t=ttex(360,150,(x,W,H)=>{x.fillStyle='#e5306b';x.beginPath();x.moveTo(12,20);x.lineTo(W-70,20);x.lineTo(W-70,4);x.lineTo(W-6,H/2);x.lineTo(W-70,H-4);x.lineTo(W-70,H-20);x.lineTo(12,H-20);x.closePath();x.fill();F(x,46);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText('Name me',W*.42,H/2+3)});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(.3,.125),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4,toneMapped:false,side:THREE.DoubleSide}));p.position.set(0,.33,0);nextSign.add(p)}

/* station 7: name me: a screen and a tag printer */
cabinet(22.6,1.3,1.45,'Name Me');
const NAM=screen(22.6,1.7,.62,.52,480,400,'name');
const printer=new THREE.Group();printer.position.set(23.0,.98,-.42);scene.add(printer);printer.userData.act='printer';
mesh(printer,rbox(.3,.16,.26,.03),flat('#f4f4f6',{roughness:.35}),[0,.08,0]);mesh(printer,new THREE.BoxGeometry(.2,.012,.01),flat('#14182e'),[0,.11,.131]);mesh(printer,new THREE.CylinderGeometry(.012,.012,.006,12),new THREE.MeshBasicMaterial({color:'#7fbf2a',toneMapped:false}),[.11,.161,.08]);
const paper=mesh(printer,new THREE.BoxGeometry(.16,.003,.1),flat('#ffffff',{roughness:.8}),[0,.11,.1]);paper.visible=false;

/* station 8: the home box */
counter(25.2,1.6);textSign('Take Me Home',[25.2,2.1,-2.95]);
const BOXP=V(25.42,.97,-.12),BS=.36;
const box=new THREE.Group();box.position.copy(BOXP);box.scale.setScalar(BS);scene.add(box);box.userData.act='box';
const BW=1.5,BH=1.7,BD=1.2,WY=1.0,WW=.86,WH=.6,RIDGE=.62,INKB='#2c47a6',PAPER='#f7f6f1',PX=300;
function cloud(x,cx,cy,r,lw){const cs=[[-.85,.12,.5],[0,-.18,.72],[.85,.12,.5],[-.35,.28,.5],[.4,.28,.5]];x.lineWidth=lw*2;x.strokeStyle=INKB;cs.forEach(([a,b,c])=>{x.beginPath();x.arc(cx+a*r,cy+b*r,c*r,0,7);x.stroke()});x.fillStyle=PAPER;cs.forEach(([a,b,c])=>{x.beginPath();x.arc(cx+a*r,cy+b*r,c*r,0,7);x.fill()})}
function arcText(x,t,cx,cy,r,mid,size,top){F(x,size);x.textAlign='center';x.textBaseline='middle';const ws=[...t].map(c=>x.measureText(c).width),d=top?1:-1;let a=mid-d*ws.reduce((p,q)=>p+q,0)/r/2;[...t].forEach((c,i)=>{const da=ws[i]/r,aa=a+d*da/2;x.save();x.translate(cx+Math.cos(aa)*r,cy+Math.sin(aa)*r);x.rotate(aa+d*Math.PI/2);x.fillText(c,0,0);x.restore();a+=d*da})}
function boxLogo(x,cx,cy,R){for(let i=0;i<20;i++){const a=i/20*Math.PI*2;x.lineWidth=R*.05;x.strokeStyle=INKB;x.beginPath();x.arc(cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9,R*.17,0,7);x.stroke()}x.fillStyle=PAPER;for(let i=0;i<20;i++){const a=i/20*Math.PI*2;x.beginPath();x.arc(cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9,R*.17,0,7);x.fill()}x.beginPath();x.arc(cx,cy,R*.9,0,7);x.fill();
 x.fillStyle=INKB;arcText(x,'BUILD-AN-AGENT',cx,cy,R*.66,-Math.PI/2,R*.2,true);arcText(x,'WORKSHOP',cx,cy,R*.66,Math.PI/2,R*.2,false);
 x.strokeStyle=INKB;x.lineWidth=R*.035;const r=R*.27;rr(x,cx-r,cy-r,2*r,2*r,r*.3);x.stroke();for(const s of[-1,1])x.fillRect(cx+s*r*.38-r*.09,cy-r*.3,r*.18,r*.34);x.beginPath();x.arc(cx,cy+r*.18,r*.18,.2,Math.PI-.2);x.stroke()}
const winR=W=>{const cx=W/2,cy=BH*PX*(1-WY/BH),w=WW*PX,h=WH*PX;return{cx,cy,w,h}};
function panes(x,W,fn){const {cx,cy,w,h}=winR(W),g=9;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>fn(a<0?cx-w/2:cx+g/2,b<0?cy-h/2:cy+g/2,w/2-g/2,h/2-g/2))}
const boxFront=ttex(BW*PX,BH*PX,(x,W,H)=>{x.fillStyle=PAPER;x.fillRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';
 cloud(x,62,70,30,2.5);cloud(x,392,96,24,2.5);cloud(x,70,300,20,2.5);cloud(x,400,330,22,2.5);
 x.fillStyle=INKB;F(x,19,800);x.textAlign='center';x.textBaseline='middle';x.fillText('Made with love, one friend at a time',W/2,30);
 x.strokeStyle=INKB;x.lineWidth=2.5;x.beginPath();x.moveTo(40,112);x.quadraticCurveTo(W/2,160,W-40,112);x.stroke();for(let i=1;i<10;i++){const t=i/10,px=lerp(40,W-40,t),py=112+Math.sin(t*Math.PI)*24;x.beginPath();x.ellipse(px,py+9,6,9,0,0,7);x.stroke()}
 const {cx,cy,w,h}=winR(W);x.lineWidth=4;rr(x,cx-w/2-12,cy-h/2-12,w+24,h+24,10);x.stroke();
 x.lineWidth=2.5;rr(x,60,392,120,68,8);x.stroke();rr(x,140,360,48,32,4);x.stroke();for(const wx of[85,150,250,330])for(const r of[16])x.beginPath(),x.arc(wx,470,r,0,7),x.stroke();rr(x,215,402,150,52,6);x.stroke();
 rr(x,262,362,52,44,10);x.stroke();for(const s of[-1,1])x.fillRect(288+s*9-2,376,4,8);x.beginPath();x.arc(288,390,6,.2,Math.PI-.2);x.stroke();
 for(const [a,b] of[[400,420],[30,420],[420,470]]){x.beginPath();x.arc(a,b,9,0,7);x.stroke();x.beginPath();x.moveTo(a-6,b-6);x.lineTo(a+6,b+6);x.stroke()}
 panes(x,W,(a,b,c,d)=>x.clearRect(a,b,c,d))});
const boxFrontA=ctex(BW*PX,BH*PX,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#000';panes(x,W,(a,b,c,d)=>x.fillRect(a,b,c,d))});boxFrontA.encoding=THREE.LinearEncoding;
const boxSide=ttex(BD*PX,BH*PX,(x,W,H)=>{x.fillStyle=PAPER;x.fillRect(0,0,W,H);cloud(x,80,90,32,2.5);cloud(x,270,220,26,2.5);cloud(x,110,380,22,2.5);x.strokeStyle=INKB;x.lineWidth=2.5;
 for(const [a,b,r] of[[260,80,12],[60,240,9],[290,420,14],[180,300,8]]){x.beginPath();for(let i=0;i<10;i++){const rr2=i%2?r*.45:r,ag=Math.PI/5*i-Math.PI/2;x.lineTo(a+rr2*Math.cos(ag),b+rr2*Math.sin(ag))}x.closePath();x.stroke()}
 x.lineWidth=6;x.beginPath();x.moveTo(200,470);x.lineTo(200,390);x.arc(180,390,20,0,Math.PI,true);x.stroke()});
const boxBack=ttex(BW*PX,BH*PX,(x,W,H)=>{x.fillStyle=PAPER;x.fillRect(0,0,W,H);boxLogo(x,W/2,H*.42,150);cloud(x,70,420,26,2.5);cloud(x,380,450,22,2.5)});
const boxRoof=ttex(BW*PX,300,(x,W,H)=>{x.fillStyle=PAPER;x.fillRect(0,0,W,H);boxLogo(x,W/2,H*.48,118);cloud(x,55,60,20,2.5);cloud(x,395,230,18,2.5)});
const boxFin=ttex(BW*PX,150,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle=PAPER;x.strokeStyle=INKB;x.lineWidth=3;x.beginPath();x.moveTo(0,H);x.lineTo(0,48);x.arc(46,48,46,Math.PI,Math.PI*1.75);x.lineTo(W-80,14);x.arc(W-46,48,46,-Math.PI*.75,0);x.lineTo(W,H);x.closePath();x.fill();x.stroke();x.globalCompositeOperation='destination-out';x.beginPath();x.ellipse(W/2,66,62,24,0,0,7);x.fill();x.globalCompositeOperation='source-over';x.beginPath();x.ellipse(W/2,66,62,24,0,0,7);x.stroke()});
{const IN=flat('#e6e1d6',{roughness:.95}),M=(map,o={})=>new THREE.MeshStandardMaterial(Object.assign({map,roughness:.85},o));
 mesh(box,new THREE.BoxGeometry(BW,.04,BD),IN,[0,.02,0]);
 mesh(box,new THREE.PlaneGeometry(BW,BH),M(boxFront,{alphaTest:.5}),[0,BH/2,BD/2]);mesh(box,new THREE.PlaneGeometry(BW,BH),new THREE.MeshStandardMaterial({color:'#e6e1d6',roughness:.95,alphaMap:boxFrontA,alphaTest:.5}),[0,BH/2,BD/2-.006],[0,Math.PI,0]);
 mesh(box,new THREE.PlaneGeometry(BW,BH),M(boxBack),[0,BH/2,-BD/2],[0,Math.PI,0]);mesh(box,new THREE.PlaneGeometry(BW,BH),IN,[0,BH/2,-BD/2+.006]);
 for(const s of[-1,1]){mesh(box,new THREE.PlaneGeometry(BD,BH),M(boxSide),[s*BW/2,BH/2,0],[0,s*Math.PI/2,0]);mesh(box,new THREE.PlaneGeometry(BD,BH),IN,[s*(BW/2-.006),BH/2,0],[0,-s*Math.PI/2,0])}}
const FLL=Math.hypot(BD/2,RIDGE)+.01,FTH=Math.atan2(BD/2,RIDGE),flaps=[];
for(const s of[1,-1]){const o=new THREE.Group();o.position.set(0,BH,s*BD/2);o.rotation.y=s>0?0:Math.PI;box.add(o);const p=new THREE.Group();o.add(p);mesh(p,new THREE.PlaneGeometry(BW,FLL),new THREE.MeshStandardMaterial({map:boxRoof,roughness:.85}),[0,FLL/2,0]);mesh(p,new THREE.PlaneGeometry(BW,FLL),flat('#e6e1d6',{roughness:.95}),[0,FLL/2,-.006],[0,Math.PI,0]);flaps.push(p)}
const gables=[-1,1].map(s=>{const tri=new THREE.Shape();tri.moveTo(-BD/2,0);tri.lineTo(BD/2,0);tri.lineTo(0,RIDGE);return mesh(box,new THREE.ShapeGeometry(tri),flat(PAPER,{side:THREE.DoubleSide,roughness:.85}),[s*BW/2,BH,0],[0,Math.PI/2,0])});
const fin=mesh(box,new THREE.PlaneGeometry(BW,.5),new THREE.MeshStandardMaterial({map:boxFin,alphaTest:.5,side:THREE.DoubleSide,roughness:.85}),[0,BH+RIDGE+.24,0]);
const boxLab=label('Tap the box to pack',{h:.2,bg:'#e5306b',color:'#fff'});boxLab.position.set(0,2.75,.4);box.add(boxLab);
function setFlaps(k){flaps.forEach(p=>p.rotation.x=lerp(.5,-FTH,k));const g=Math.max(0,(k-.88)/.12);gables.forEach(m=>{m.visible=g>0;m.scale.set(1,Math.max(.001,g),1)});fin.visible=k>.99}
setFlaps(0);

/* plush shelves on the back wall between stations */
wallShelf(4.15,.8,[1.5,2.0],2);wallShelf(7.65,.95,[1.5,2.0],3);wallShelf(11.0,.9,[1.45,1.95],3);wallShelf(17.9,.7,[1.5,2.0],2);wallShelf(21.25,.8,[1.5,2.0],2);wallShelf(23.85,.75,[1.5,2.0],2);

/* ---------- outside: the storefront in the mall ---------- */
let MALLFLOOR,SFIN=null;const SFK=1.45,SF0=scene.children.length;
{const MALL=ctex(512,512,(x,s)=>{x.fillStyle='#ecebe7';x.fillRect(0,0,s,s);x.strokeStyle='#d6d2ca';x.lineWidth=3;for(let i=0;i<=2;i++){x.beginPath();x.moveTo(i*s/2,0);x.lineTo(i*s/2,s);x.stroke();x.beginPath();x.moveTo(0,i*s/2);x.lineTo(s,i*s/2);x.stroke()}},[8,6]);
 MALLFLOOR=MALL.clone();MALLFLOOR.repeat.set(22,12);MALLFLOOR.needsUpdate=true;const mf=new THREE.Mesh(new THREE.PlaneGeometry(16,12),new THREE.MeshStandardMaterial({map:MALL,roughness:.25}));mf.rotation.x=-Math.PI/2;mf.position.set(OX,.004,6);mf.receiveShadow=true;scene.add(mf);
 const g=flat('#e7e5e0',{roughness:.8});
 mesh(scene,new THREE.BoxGeometry(16,3.0,.3),g,[OX,5.15,-.15]);
 const PIL=ctex(256,512,(x,W,H)=>{x.fillStyle='#a8b9e6';x.fillRect(0,0,W,H);const t=W/4;for(let r=0;r<H/t;r++)for(let c=0;c<4;c++){x.fillStyle=(r*3+c)%5?'#2c5fd6':'#2756c8';x.fillRect(c*t+2,r*t+2,t-4,t-4)}for(const yy of[.4,.78]){const y=H*yy;x.fillStyle='#e8c33a';x.fillRect(0,y,W,t*.5);x.fillStyle='#d8392b';x.fillRect(0,y-t*.25,W,t*.25);x.fillRect(0,y+t*.5,W,t*.25)}});
 for(const s of[-1,1]){mesh(scene,new THREE.BoxGeometry(1.15,3.1,.36),[MBLUE,MBLUE,MBLUE,MBLUE,new THREE.MeshStandardMaterial({map:PIL,roughness:.4}),MBLUE],[OX+s*3.32,1.55,0]);
  mesh(scene,new THREE.BoxGeometry(1.3,3.1,.1),flat('#23409e',{roughness:.7}),[OX+s*2.1,1.55,-.55]);
  mesh(scene,new THREE.BoxGeometry(.1,3.1,.62),MBLUE,[OX+s*1.47,1.55,-.26])}
 const fas=ttex(1950,238,(x,W,H)=>{x.fillStyle='#f6d34a';x.fillRect(0,0,W,H);const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,255,255,.2)');gr.addColorStop(1,'rgba(0,0,0,.07)');x.fillStyle=gr;x.fillRect(0,0,W,H);
  x.fillStyle='#2c4fd0';for(const y of[H*.08,H*.87])for(let px=12;px<W;px+=62)x.fillRect(px,y,38,H*.05);
  const word=(t,cx,size)=>{F(x,size);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.2;x.strokeStyle='#ffffff';x.strokeText(t,cx,H*.53);x.lineWidth=size*.09;x.strokeStyle='#d8392b';x.strokeText(t,cx,H*.53);x.fillStyle='#2349cf';x.fillText(t,cx,H*.53)};
  word('BUILD-AN-AGENT',W*.25,H*.36);word('WORKSHOP',W*.77,H*.4);x.fillStyle='#fff';rr(x,W*.52-H*.4,H*.1,H*.8,H*.8,H*.2);x.fill();clawdFace(x,W*.52,H/2,H*.33)});
 mesh(scene,new THREE.BoxGeometry(7.8,.95,.38),[YEL,YEL,YEL,YEL,new THREE.MeshStandardMaterial({map:fas,roughness:.5}),YEL],[OX,3.62,.02]);
 mesh(scene,new THREE.BoxGeometry(5.5,.16,.7),REDK,[OX,3.06,-.2]);
 for(const dx of[-.9,0,.9])mesh(scene,new THREE.CylinderGeometry(.06,.06,.01,16),new THREE.MeshBasicMaterial({color:'#fff6dd'}),[OX+dx,2.975,-.05]);
 /* interior: a full shop floor behind the whole storefront, not just a hallway */
 {const RW=3.7,RZ0=-.6,RZ1=-8.6,RD=RZ1-RZ0,RC=(RZ0+RZ1)/2,RH=3.0;const IN=new THREE.Group();IN.position.set(OX,0,0);scene.add(IN);SFIN=IN;
  const IY=flat('#f6c945',{roughness:.8}),IB=flat('#5b7be0',{roughness:.8});
  const FW=WOOD.clone();FW.repeat.set(WOOD.repeat.x*RW*2/60,WOOD.repeat.y*-RD/20);FW.needsUpdate=true;
  const fl=mesh(IN,new THREE.PlaneGeometry(RW*2,-RD),new THREE.MeshStandardMaterial({map:FW,roughness:.5}),[0,.003,RC],[-Math.PI/2,0,0]);fl.receiveShadow=true;fl.castShadow=false;
  mesh(IN,new THREE.PlaneGeometry(RW*2,RH),IY,[0,RH/2,RZ1]);
  for(const s of[-1,1]){mesh(IN,new THREE.PlaneGeometry(-RD,RH),IY,[s*RW,RH/2,RC],[0,-s*Math.PI/2,0]);
   mesh(IN,new THREE.PlaneGeometry(-RD,.5),IB,[s*(RW-.005),.25,RC],[0,-s*Math.PI/2,0]);
   mesh(IN,new THREE.PlaneGeometry(RW-1.4,RH),IY,[s*(1.4+(RW-1.4)/2),RH/2,RZ0-.02],[0,Math.PI,0])}
  mesh(IN,new THREE.PlaneGeometry(RW*2,.5),IB,[0,.25,RZ1+.005]);
  const ic=mesh(IN,new THREE.PlaneGeometry(RW*2,-RD),flat('#fbfaf6'),[0,RH,RC],[Math.PI/2,0,0]);ic.castShadow=false;
  const dl=new THREE.MeshBasicMaterial({color:'#fff6dd'});for(let xi=-2;xi<=2;xi++)for(let zi=0;zi<5;zi++)mesh(IN,new THREE.CylinderGeometry(.07,.07,.01,16),dl,[xi*1.4,RH-.006,RZ0-.9-zi*1.6]).castShadow=false;
  for(const [lx,lz,li] of[[0,-2.6,.7],[0,-6.4,.85]]){const pl=new THREE.PointLight(0xffe2b0,li,8,1.3);pl.position.set(lx,2.6,lz);IN.add(pl)}
  /* wall shelves full of friends */
  for(const s of[-1,1])for(const y of[.8,1.35,1.9,2.45]){mesh(IN,new THREE.BoxGeometry(.32,.035,5.6),flat('#ffffff'),[s*(RW-.17),y,-4.4]);for(let i=0;i<7;i++){const m=mini(.22);m.position.set(s*(RW-.18),y+.018,-1.85-i*.8);m.rotation.y=-s*Math.PI/2+(hash(i+y*3+s)-.5)*.5;IN.add(m)}}
  /* back wall sign */
  const bt=ttex(1000,140,(x,W,H)=>{const t='Where agent friends are made';let fs=H*.6;FD(x,fs);while(x.measureText(t).width>W*.94&&fs>20){fs-=2;FD(x,fs)}x.fillStyle='#d8392b';x.textAlign='center';x.textBaseline='middle';x.fillText(t,W/2,H*.55)});
  const bp=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.45),new THREE.MeshBasicMaterial({map:bt,transparent:true}));bp.position.set(0,2.68,RZ1+.02);IN.add(bp);
  /* the stuffing station, front and center at the back */
  {const SX=0,SZ=-7.4;mesh(IN,new THREE.BoxGeometry(1.5,.95,.8),REDK,[SX,.475,SZ]);mesh(IN,new THREE.BoxGeometry(1.56,.06,.86),MBLUE,[SX,.98,SZ]);
   mesh(IN,new THREE.CylinderGeometry(.5,.5,.08,40),MBLUE,[SX,1.05,SZ]);
   const gm=new THREE.MeshStandardMaterial({color:0xe6f6ff,transparent:true,opacity:.22,roughness:.04,depthWrite:false,side:THREE.DoubleSide});lin(gm);const tk=mesh(IN,new THREE.CylinderGeometry(.45,.45,1.05,40,1,true),gm,[SX,1.62,SZ]);tk.renderOrder=2;tk.castShadow=false;
   mesh(IN,new THREE.CylinderGeometry(.58,.58,.12,40),MBLUE,[SX,2.2,SZ]);
   for(let i=0;i<46;i++){const a=hash(i*3.1)*6.28,r=Math.sqrt(hash(i*5.7))*.36;const f=ball(IN,FLUFFM,.09+hash(i*7.3)*.06,[SX+Math.cos(a)*r,1.17+hash(i*9.9)*.9,SZ+Math.sin(a)*r]);f.castShadow=false}
   mesh(IN,new THREE.CylinderGeometry(.05,.05,.5,16),CHROME,[SX+.62,1.25,SZ+.15],[0,0,Math.PI/2]);
   for(let i=0;i<3;i++)mesh(IN,new THREE.CylinderGeometry(.07,.075,.04,24),flat(['#a9dcff','#ffd23f','#ff9f43'][i],{roughness:.35}),[SX-.4+i*.2,1.03,SZ+.3]);
   
   const fr=mini(.42);fr.position.set(SX-1.05,.003,SZ+.75);fr.rotation.y=.35;IN.add(fr)}
  /* heart jar on the left, checkout counter on the right */
  {const HX=-2.25,HZ=-6.6;mesh(IN,new THREE.CylinderGeometry(.42,.46,.8,32),YEL,[HX,.4,HZ]);mesh(IN,new THREE.CylinderGeometry(.47,.47,.06,32),REDK,[HX,.83,HZ]);
   const gm=new THREE.MeshStandardMaterial({color:0xffe9f0,transparent:true,opacity:.2,roughness:.04,depthWrite:false,side:THREE.DoubleSide});lin(gm);const jr=mesh(IN,new THREE.CylinderGeometry(.36,.36,.7,32,1,true),gm,[HX,1.21,HZ]);jr.renderOrder=2;jr.castShadow=false;
   mesh(IN,new THREE.CylinderGeometry(.38,.38,.06,32),REDK,[HX,1.58,HZ]);const hm=flat('#e0303f',{roughness:.3}),hp=flat('#ff7eb6',{roughness:.3});
   for(let i=0;i<14;i++){const a=hash(i*4.4)*6.28,r=Math.sqrt(hash(i*2.2))*.24;mesh(IN,HEART_GEO,i%3?hm:hp,[HX+Math.cos(a)*r,.92+hash(i*8.8)*.55,HZ+Math.sin(a)*r],[hash(i)*.6,hash(i*2)*6,0],[.13,.13,.08])}}
  {const CX=2.35,CZ=-6.8;mesh(IN,new THREE.BoxGeometry(1.6,.9,.6),REDK,[CX,.45,CZ]);mesh(IN,new THREE.BoxGeometry(1.66,.05,.66),flat('#ffffff'),[CX,.92,CZ]);mesh(IN,new THREE.BoxGeometry(.34,.24,.05),flat('#1b2a6b'),[CX+.4,1.08,CZ],[-.3,0,0]);
   for(let i=0;i<3;i++){const m=mini(.24);m.position.set(CX-.55+i*.3,.945,CZ+.05);IN.add(m)}}
  /* display tables out on the floor */
  for(const [tx,tz] of[[-1.25,-3.4],[1.25,-3.4]]){mesh(IN,new THREE.CylinderGeometry(.34,.34,.6,32),YEL,[tx,.3,tz]);mesh(IN,new THREE.CylinderGeometry(.38,.38,.06,32),REDK,[tx,.63,tz]);for(let i=0;i<3;i++){const m=mini(.24);const a=i/3*Math.PI*2+tx;m.position.set(tx+Math.sin(a)*.18,.66,tz+Math.cos(a)*.18);m.rotation.y=a;IN.add(m)}}
 }
 const md=ttex(512,512,(x,W)=>{x.fillStyle='#fbfaf6';x.beginPath();x.arc(W/2,W/2,W/2,0,7);x.fill();x.strokeStyle='#2c47a6';x.lineWidth=10;x.beginPath();x.arc(W/2,W/2,W/2-8,0,7);x.stroke();x.lineWidth=4;x.beginPath();x.arc(W/2,W/2,W*.3,0,7);x.stroke();x.fillStyle='#2c47a6';arcText(x,'BUILD-AN-AGENT',W/2,W/2,W*.39,-Math.PI/2,46,true);arcText(x,'WORKSHOP',W/2,W/2,W*.39,Math.PI/2,46,false);clawdFace(x,W/2,W/2,W*.13)});
 const mm=new THREE.Mesh(new THREE.CircleGeometry(.8,64),new THREE.MeshStandardMaterial({map:md,roughness:.3,transparent:true}));mm.rotation.x=-Math.PI/2;mm.scale.set(1.4,1,1);mm.position.set(OX,.007,1.0);mm.receiveShadow=true;scene.add(mm);
 function showcase(x,id){const c=new THREE.Group();c.position.set(x,0,-.05);scene.add(c);
  mesh(c,new THREE.CylinderGeometry(.57,.59,.1,40),REDK,[0,.05,0]);mesh(c,new THREE.CylinderGeometry(.53,.53,.52,40),YEL,[0,.36,0]);for(const y of[.2,.36,.52])mesh(c,new THREE.TorusGeometry(.535,.012,6,40),flat('#e3ad1f'),[0,y,0],[Math.PI/2,0,0]);
  mesh(c,new THREE.CylinderGeometry(.57,.57,.08,40),REDK,[0,.66,0]);mesh(c,new THREE.CylinderGeometry(.53,.53,.06,40),MBLUE,[0,.73,0]);
  const gm=new THREE.MeshStandardMaterial({color:0xe6f6ff,transparent:true,opacity:.16,roughness:.03,depthWrite:false,side:THREE.DoubleSide});lin(gm);const gl=mesh(c,new THREE.CylinderGeometry(.5,.5,1.66,48,1,true),gm,[0,1.59,0]);gl.renderOrder=2;gl.castShadow=false;
  mesh(c,new THREE.CylinderGeometry(.57,.57,.14,40),MBLUE,[0,2.49,0]);mesh(c,new THREE.CylinderGeometry(.2,.22,.1,28),REDK,[0,.81,0]);
  const f=makeChar(id);f.g.scale.setScalar(1.0/f.A.h);f.g.position.set(0,.86,0);f.g.userData.act=null;c.add(f.g)}
 showcase(OX-2.1,'clawd');showcase(OX+2.1,'muse');
 const pt=ttex(400,560,(x,W,H)=>{x.fillStyle='#7b5cd6';x.fillRect(0,0,W,H);x.fillStyle='#ffd23f';FD(x,72);x.textAlign='center';x.textBaseline='middle';x.fillText('NEW',W/2,80);x.fillStyle='#fff';F(x,40);x.fillText('friends inside',W/2,140);x.fillStyle='#0c0c10';x.beginPath();x.arc(W/2,330,110,0,7);x.fill();x.fillStyle='#fff';for(const [a,b] of[[30,-45],[75,-50]]){x.beginPath();x.ellipse(W/2+a,330+b,10,22,.4,0,7);x.fill()}F(x,36);x.fillText('Grokbot',W/2,490)});
 /* sandwich board out front instead of posters on the wall */
 {const sb=new THREE.Group();sb.position.set(OX+2.75,0,1.35);sb.rotation.y=-.35;scene.add(sb);const pm=new THREE.MeshStandardMaterial({map:pt,roughness:.5});
  for(const s of[-1,1]){const b=mesh(sb,new THREE.BoxGeometry(.62,.86,.03),[g,g,g,g,s>0?pm:g,s>0?g:pm],[0,.62,s*.13],[s*.16,0,0])}mesh(sb,new THREE.BoxGeometry(.66,.05,.06),REDK,[0,1.07,0])}}
/* the whole storefront is built at plush scale, then grown so it towers over the shoppers */
{const SF=new THREE.Group();SF.position.set(OX,0,0);for(const o of scene.children.slice(SF0)){scene.remove(o);o.position.x-=OX;SF.add(o)}SF.scale.setScalar(SFK);scene.add(SF);SF.traverse(o=>{if(o.isPointLight)o.distance*=SFK})}

/* ---------- the mall around the storefront: neighbouring shops, a ceiling, warm lights and shoppers (entrance only) ---------- */
const MALLG=new THREE.Group();scene.add(MALLG);const WALKERS=[],STANDERS=[];
{const G=MALLG,CEIL=6.6,HW=3.9*SFK;
 /* ceiling with a skylight strip and warm recessed lights */
 const MF=new THREE.Mesh(new THREE.PlaneGeometry(44,24),new THREE.MeshStandardMaterial({map:MALLFLOOR,color:new THREE.Color('#ecd9bf').convertSRGBToLinear(),roughness:.18,envMapIntensity:.5}));MF.rotation.x=-Math.PI/2;MF.position.set(OX,.012,10);MF.receiveShadow=true;G.add(MF);
 const cm=flat('#e9d8bf',{roughness:.9,envMapIntensity:.4});const ce=mesh(G,new THREE.PlaneGeometry(44,24),cm,[OX,CEIL,11.85],[Math.PI/2,0,0]);ce.castShadow=false;
 const sky=ctex(128,64,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#cfe3ff');g.addColorStop(.5,'#f4f9ff');g.addColorStop(1,'#cfe3ff');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='rgba(120,140,170,.6)';x.fillRect(0,0,4,H)},[26,1]);
 const sk=mesh(G,new THREE.PlaneGeometry(44,1.8),new THREE.MeshBasicMaterial({map:sky,toneMapped:false}),[OX,CEIL-.01,5.2],[Math.PI/2,0,0]);sk.castShadow=false;sk.receiveShadow=false;
 const lamp=new THREE.MeshBasicMaterial({color:'#fff1d2',toneMapped:false}),ring=flat('#d9d0c2',{roughness:.6});
 for(let i=-9;i<=9;i++)for(const z of[2.0,8.6]){const lx=OX+i*2.4;mesh(G,new THREE.CylinderGeometry(.13,.13,.012,20),lamp,[lx,CEIL-.008,z]).castShadow=false;mesh(G,new THREE.TorusGeometry(.14,.018,6,20),ring,[lx,CEIL-.01,z],[Math.PI/2,0,0]).castShadow=false}
 /* soffit edge above the shopfronts */
 mesh(G,new THREE.BoxGeometry(44,.5,.6),flat('#efe7da',{roughness:.8}),[OX,CEIL-.25,.15]);
 /* warm pools of light */
 for(const [dx,z,i] of[[-8.4,2.6,2.0],[0,3.0,2.3],[8.4,2.6,2.0]]){const p=new THREE.PointLight(0xffb36b,i,13,1.7);p.position.set(OX+dx,CEIL-.35,z);G.add(p)}
 /* soft contact shadow where the shopfronts meet the floor */
 const cs=ctex(16,64,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(40,24,10,.42)');g.addColorStop(1,'rgba(40,24,10,0)');x.fillStyle=g;x.fillRect(0,0,W,H)});
 const csm=mesh(G,new THREE.PlaneGeometry(44,1.4),new THREE.MeshBasicMaterial({map:cs,transparent:true,depthWrite:false}),[OX,.016,.7],[-Math.PI/2,0,0]);csm.castShadow=false;csm.receiveShadow=false;
 /* neighbouring shops */
 const window_=(kind,col)=>ctex(512,384,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fff3d6');g.addColorStop(1,col);x.fillStyle=g;x.fillRect(0,0,W,H);
  const R=(a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(a,b,c,d)},hue=i=>['#e4572e','#2a9d8f','#3a86ff','#f3a712','#7b5cd6','#e5306b'][i%6];
  if(kind==='boba'){for(let i=0;i<6;i++){const cx=50+i*80;R(cx-24,170,48,110,'rgba(255,255,255,.75)');R(cx-24,215,48,65,['#c89b6d','#f2a7c3','#a9d18e','#e8c07a','#b99be0','#f0d27a'][i]);x.fillStyle='#3b2418';for(let k=0;k<8;k++){x.beginPath();x.arc(cx-16+(k%4)*11,268-Math.floor(k/4)*9,4.5,0,7);x.fill()}R(cx+6,140,6,40,hue(i))}R(0,280,W,16,'#a0673d')}
  if(kind==='shoes'){for(const y of[120,240])R(10,y+52,W-20,10,'#d8cbb8');for(let i=0;i<10;i++){const cx=40+(i%5)*100,cy=i<5?150:270;x.fillStyle=hue(i+2);x.beginPath();x.ellipse(cx,cy,38,16,0,Math.PI,0);x.fill();R(cx-38,cy,76,12,'#ffffff')}}
  if(kind==='books'){for(const y of[110,220,330]){R(0,y,W,10,'#8a5a36');let px=10;while(px<W-20){const w=12+Math.random()*16,h=60+Math.random()*30;R(px,y-h,w,h,['#2f4596','#d8392b','#e9b949','#2a9d8f','#7b5cd6','#f4efe6'][Math.floor(Math.random()*6)]);px+=w+3}}}
  if(kind==='games'){R(40,60,200,140,'#1b1f3a');R(55,75,170,110,'#3a86ff');R(70,90,60,40,'#ffd23f');R(150,120,50,50,'#e5306b');R(280,60,190,240,'#262a4a');for(let i=0;i<9;i++)R(300+(i%3)*58,85+Math.floor(i/3)*68,44,52,hue(i));R(40,230,200,70,'#262a4a');for(let i=0;i<4;i++){x.fillStyle=hue(i);x.beginPath();x.arc(75+i*45,265,14,0,7);x.fill()}}
  const sh=x.createLinearGradient(0,0,W,H);sh.addColorStop(0,'rgba(255,255,255,.28)');sh.addColorStop(.35,'rgba(255,255,255,0)');sh.addColorStop(.6,'rgba(255,255,255,.12)');sh.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=sh;x.fillRect(0,0,W,H)});
 function shop(cx,w,o){const wall=flat(o.wall,{roughness:.7}),trim=flat(o.trim,{roughness:.5});
  mesh(G,new THREE.BoxGeometry(w,CEIL,.3),wall,[cx,CEIL/2,-.15]);
  const sign=ttex(900,150,(x,W,H)=>{x.fillStyle=o.trim;x.fillRect(0,0,W,H);x.fillStyle=o.ink;FD(x,H*.62);x.textAlign='center';x.textBaseline='middle';x.fillText(o.name,W/2,H*.56)});
  mesh(G,new THREE.BoxGeometry(w-.4,.6,.14),[trim,trim,trim,trim,new THREE.MeshStandardMaterial({map:sign,roughness:.5}),trim],[cx,3.25,.07]);
  const ww=w*.56,wx=cx-w/2+.3+ww/2;mesh(G,new THREE.PlaneGeometry(ww,2.15),new THREE.MeshBasicMaterial({map:window_(o.kind,o.glow),toneMapped:false}),[wx,1.5,.02]).castShadow=false;
  const dw=w-ww-.9,dx=cx+w/2-.3-dw/2;const dm=new THREE.MeshBasicMaterial({color:new THREE.Color(o.glow).lerp(new THREE.Color('#fff3d6'),.4),toneMapped:false});mesh(G,new THREE.PlaneGeometry(dw,2.45),dm,[dx,1.25,.02]).castShadow=false;
  for(const [fx,fw] of[[wx,ww],[dx,dw]]){mesh(G,new THREE.BoxGeometry(fw+.12,.08,.08),trim,[fx,fx===wx?2.6:2.5,.05]);mesh(G,new THREE.BoxGeometry(fw+.12,.08,.08),trim,[fx,fx===wx?.4:.02,.05]);for(const s of[-1,1])mesh(G,new THREE.BoxGeometry(.08,fx===wx?2.28:2.5,.08),trim,[fx+s*(fw/2+.02),fx===wx?1.5:1.25,.05])}
  mesh(G,new THREE.BoxGeometry(ww+.16,.4,.12),trim,[wx,.2,.06]);mesh(G,new THREE.BoxGeometry(.04,.5,.04),CHROME,[dx-dw/2+.15,1.15,.08]);
  if(Math.abs(cx-OX)<9){const L=new THREE.PointLight(new THREE.Color(o.glow).lerp(new THREE.Color('#ffd9a0'),.5),.55,4,2);L.position.set(wx,1.6,.9);G.add(L)}}
 shop(OX-HW-2.4,4.8,{name:'Boba Bar',kind:'boba',wall:'#2e8a7f',trim:'#f6efe3',ink:'#2e8a7f',glow:'#ffcf8a'});
 shop(OX+HW+2.4,4.8,{name:'Sole Lab',kind:'shoes',wall:'#3b3f58',trim:'#ff6a3d',ink:'#ffffff',glow:'#ffe0b8'});
 shop(OX-HW-7.3,5.0,{name:'Page & Pine',kind:'books',wall:'#7a4a2c',trim:'#f2cf6e',ink:'#5a3420',glow:'#ffd59a'});
 shop(OX+HW+7.3,5.0,{name:'Pixel Arcade',kind:'games',wall:'#5b3fa8',trim:'#1b1f3a',ink:'#ffd23f',glow:'#ffb3d9'});
 {const L=22-HW-.25,mx=HW+.25+L/2;for(const sx of[-1,1]){mesh(G,new THREE.BoxGeometry(L,.34,.7),flat('#efe7da',{roughness:.7}),[OX+sx*mx,4.35,.2]);mesh(G,new THREE.BoxGeometry(L,.05,.05),CHROME,[OX+sx*mx,5.25,.5])}}for(let i=-21;i<=21;i++)if(Math.abs(i)>HW+.3)mesh(G,new THREE.BoxGeometry(.035,.9,.035),CHROME,[OX+i,4.8,.5]);
 /* planters and benches in the walkway */
 const pot=flat('#c9b8a0',{roughness:.8}),leaf=flat('#4f8a3a',{roughness:.9}),leaf2=flat('#6aa84f',{roughness:.9}),wood=flat('#9a6440',{roughness:.7});
 for(const px of[-(HW+4.95),HW+4.95]){mesh(G,new THREE.CylinderGeometry(.34,.28,.6,24),pot,[OX+px,.3,.7]);for(let k=0;k<7;k++){const a=k*.9;ball(G,k%2?leaf:leaf2,.22+.06*(k%3),[OX+px+Math.cos(a)*.17,.75+(k%3)*.18,.7+Math.sin(a)*.17])}}
 for(const bx of[-7,7]){mesh(G,new THREE.BoxGeometry(1.5,.08,.42),wood,[OX+bx,.46,7.2]);for(const s of[-1,1])mesh(G,new THREE.BoxGeometry(.08,.44,.38),flat('#3b3f58',{roughness:.5}),[OX+bx+s*.65,.22,7.2])}
 /* shoppers: simple rounded figures with a walk cycle */
 const SKIN=['#f1c7a5','#d9a27a','#a8714f','#6e4630','#f6d7c0'],TOP=['#e4572e','#2a9d8f','#3a86ff','#f3a712','#7b5cd6','#e5306b','#2f4596','#f2f2f2','#3b3f58'],BOT=['#2b2f45','#4a5a7a','#6b4f3a','#22252f','#8a8f9c'],HAIR=['#2b1d14','#5a3a22','#d9b26a','#1b1b1f','#a0522d','#c9c4bd'];
 const pick=(a,i)=>a[Math.floor(hash(i)*a.length)],CAP=new THREE.CylinderGeometry(1,1,1,14),CAPS=new THREE.SphereGeometry(1,16,12);
 const limb=(p,m,r,len)=>{const g=new THREE.Group();p.add(g);const c=new THREE.Mesh(CAP,m);c.scale.set(r,len,r);c.position.y=-len/2;c.castShadow=true;g.add(c);const e=new THREE.Mesh(CAPS,m);e.scale.setScalar(r);e.position.y=-len;e.castShadow=true;g.add(e);return g};
 function person(i,o={}){const h=o.h||1.55+hash(i*3.1)*.3,sk=flat(pick(SKIN,i*1.7),{roughness:.7}),tp=flat(pick(TOP,i*2.3),{roughness:.8}),bt=flat(pick(BOT,i*4.1),{roughness:.8}),hr=flat(pick(HAIR,i*5.9),{roughness:.9});
  lin([sk,tp,bt,hr]);const p=new THREE.Group(),b=new THREE.Group();p.add(b);const leg=h*.46,hip=leg+.04;
  const L=[-1,1].map(s=>{const l=limb(b,bt,.075,leg);l.position.set(s*.1,hip,0);return l});
  const tor=new THREE.Mesh(CAP,tp);tor.scale.set(.2,h*.32,.13);tor.position.y=hip+h*.16;tor.castShadow=true;b.add(tor);for(const y of[hip,hip+h*.32]){const c=new THREE.Mesh(CAPS,tp);c.scale.set(.2,.08,.13);c.position.y=y;c.castShadow=true;b.add(c)}
  const A=[-1,1].map(s=>{const a=limb(b,tp,.06,h*.3);a.position.set(s*.25,hip+h*.3,0);return a});
  const hk=o.kid?1.35:1,hy=hip+h*.32+.17*hk;ball(b,sk,.135*hk,[0,hy,0],[1,1.08,1]);ball(b,hr,.142*hk,[0,hy+.035*hk,-.02],[1,.9,1]);
  if(o.hug){const m=mini(.3);m.position.set(0,hip+h*.12,.17);b.add(m);A.forEach((a,k)=>{a.rotation.x=-1.0;a.rotation.z=(k?1:-1)*.35})}
  if(!o.kid&&!o.hug&&hash(i*7.7)>.45){const bag=mesh(A[1],new THREE.BoxGeometry(.26,.3,.1),flat(pick(['#ffffff','#f2cf6e','#e5306b','#2a9d8f'],i*8.3),{roughness:.6}),[.04,-h*.3-.12,0]);bag.userData.bag=1}
  return{p,b,L,A,h}}
 for(let i=0;i<18;i++){const {p,b,L,A,h}=person(i);
  const dir=hash(i*9.3)>.5?1:-1,z=2.7+hash(i*11.1)*3.6;p.rotation.y=dir>0?Math.PI/2:-Math.PI/2;p.position.set(OX-19+hash(i*13.7)*38,0,z);G.add(p);
  WALKERS.push({p,b,L,A,dir,v:.9+hash(i*15.1)*.5,ph:hash(i*17.3)*6.28,h})}
 /* families shopping inside: kids at the stuffing station, the heart jar and the shelves */
 const FAC={b:Math.PI,l:-Math.PI/2,r:Math.PI/2,f:0};
 for(const [i,lx,lz,face,o] of[[31,.35,-6.45,'b',{id:'k5',kid:1,h:1.05,wave:1}],[32,-1.05,-6.0,'b',{id:'a7',h:1.7}],[33,-2.2,-5.75,'b',{id:'k6',kid:1,h:.98}],[34,-1.55,-5.5,'b',{id:'k1',kid:1,h:1.12,wave:1}],
   [35,-2.75,-3.2,'l',{id:'k4',kid:1,h:1.0,hug:1}],[36,1.75,-2.75,'b',{id:'k2',kid:1,h:1.08}],[37,2.3,-2.35,'b',{id:'a10',h:1.65}],[38,2.4,-7.45,'f',{id:'a9',h:1.62}],[39,2.85,-4.6,'r',{id:'k3',kid:1,h:1.1,hug:1}],[40,-.9,-1.9,'f',{id:'k4',kid:1,h:1.0,hug:1}]]){
  const q=person(i,o);if(o.kid)q.p.scale.setScalar(.72);q.p.position.set(OX+lx*SFK,0,lz*SFK);q.p.rotation.y=FAC[face]+(hash(i)-.5)*.5;G.add(q.p);STANDERS.push({...q,ph:hash(i*3)*6.28,wave:o.wave,kid:o.kid,h:o.kid?1.08+hash(i*5)*.16:1.66+hash(i*5)*.12,id:o.id})}}
/* Tripo-made shoppers: rigged + animated models replace the simple figures once they load */
const MIXERS=[];
let RIGYAW=-Math.PI/2;
function cloneRig(src){const c=src.clone(),bones={};c.traverse(o=>{if(o.isBone)bones[o.name]=o});
 c.traverse(o=>{if(o.isSkinnedMesh){const sk=o.skeleton;o.skeleton=new THREE.Skeleton(sk.bones.map(b=>bones[b.name]),sk.boneInverses);o.bind(o.skeleton,o.bindMatrix)}if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});return c}
function rigged(g,h,clip,speed,t0){const m=cloneRig(g.scene);const bb=new THREE.Box3().setFromObject(g.scene),sz=bb.getSize(new THREE.Vector3()),k=h/sz.y;
 const w=new THREE.Group();w.rotation.y=RIGYAW;m.scale.setScalar(k);m.position.set(-(bb.min.x+bb.max.x)/2*k,-bb.min.y*k,-(bb.min.z+bb.max.z)/2*k);w.add(m);
 const mx=new THREE.AnimationMixer(m),a=g.animations.find(c=>c.name===clip)||g.animations[0];if(a){const ac=mx.clipAction(a);ac.timeScale=speed;ac.play();mx.setTime(t0*a.duration)}MIXERS.push(mx);return w}
{const PEOPLE={},WALK_IDS=['a1','a5','k4','a2','a6','a3','k5','a7','a4','a8','k6','a9','a10','k2','a5','a8','k1','k3'],ids=['a1','a2','a3','a4','a5','a6','a7','a8','a9','a10','k1','k2','k3','k4','k5','k6'];
 if(!window.NO_TRIPO&&THREE.GLTFLoader){const L=new THREE.GLTFLoader();Promise.all(ids.map(id=>new Promise(r=>L.load('models/people/'+id+'.json?v=1',g=>{PEOPLE[id]=g;r()},undefined,()=>r())))).then(()=>{
  WALKERS.forEach((w,i)=>{const id=WALK_IDS[i%WALK_IDS.length],g=PEOPLE[id];if(!g)return;const kid=id[0]==='k',h=kid?1.12+hash(i*2.7)*.14:1.62+hash(i*3.1)*.2;
   w.b.visible=false;w.p.add(rigged(g,h,'walk',w.v*(kid?1.25:.95),hash(i*6.1)));w.rig=1});
  STANDERS.forEach((q,i)=>{const g=PEOPLE[q.id];if(!g)return;q.b.visible=false;q.p.scale.setScalar(1);q.p.add(rigged(g,q.h,'idle',.8+hash(i*4.4)*.4,hash(i*8.2)));q.rig=1});
 })}}
/* a dimmer, warmer sky dome for the mall so the lamps make pools of light instead of everything glowing evenly */
const WARMENV=(()=>{const f=(top,mid,bot,blob)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,top);g.addColorStop(.55,mid);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,64,64);if(blob){const r=x.createRadialGradient(32,22,2,32,22,34);r.addColorStop(0,blob);r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64)}return c},
 s=f('#a88a6c','#6e5a4c','#2a2026','rgba(255,214,160,.7)'),t=new THREE.CubeTexture([s,s,f('#c9ab88','#c9ab88','#c9ab88'),f('#3a2c28','#3a2c28','#3a2c28'),f('#b09070','#6e5a4c','#2a2026','rgba(255,220,170,.8)'),s]);t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t})(),COOLENV=scene.environment;
const HEMI=scene.children.find(o=>o.isHemisphereLight),BASE={sun:sun.color.clone(),si:sun.intensity,hi:HEMI.intensity,hc:HEMI.color.clone(),fi:fill.intensity};
let mallOn=null;
function mallTick(dt,st){const on=st===0;if(mallOn!==on){mallOn=on;MALLG.visible=on;for(const o of WSW)o.visible=!on;if(SFIN)SFIN.visible=on;
  scene.environment=on?WARMENV:COOLENV;if(on){sun.color.set('#ffc58f');sun.intensity=.7;HEMI.intensity=.14;HEMI.color.set('#ffd9b0');fill.intensity=.06}else{sun.color.copy(BASE.sun);sun.intensity=BASE.si;HEMI.intensity=BASE.hi;HEMI.color.copy(BASE.hc);fill.intensity=BASE.fi}const c=new THREE.Color(on?'#d8c4a8':'#2f4596').convertSRGBToLinear();scene.background=c;scene.fog.color.copy(c)}
 if(!on)return;for(const w of WALKERS){w.p.position.x+=w.dir*w.v*dt;if(w.p.position.x>OX+19)w.p.position.x=OX-19;if(w.p.position.x<OX-19)w.p.position.x=OX+19;w.ph+=dt*w.v*5.2;const s=Math.sin(w.ph);
  w.L[0].rotation.x=s*.5;w.L[1].rotation.x=-s*.5;w.A[0].rotation.x=-s*.4;w.A[1].rotation.x=w.A[1].children.some(c=>c.userData.bag)?s*.12:s*.4;w.b.position.y=Math.abs(Math.cos(w.ph))*.035}
 for(const m of MIXERS)m.update(dt);
 for(const q of STANDERS){q.ph+=dt*(q.wave?6:1.6);q.b.position.y=Math.max(0,Math.sin(q.ph*.5))*(q.wave?.05:.012);if(q.wave){q.A[1].rotation.x=-2.6;q.A[1].rotation.z=.25+Math.sin(q.ph)*.35}}}


/* particles (sized for teddy-scale work) */
const parts=[];
function puff(tex,pos,vel,life=1,size=.06,grav=0){if(parts.length>280)return;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.position.copy(pos);s.scale.setScalar(size);scene.add(s);parts.push({s,vel,life,max:life,grav})}
function burst(tex,pos,n=14,spd=.45,size=.06){for(let i=0;i<n;i++)puff(tex,pos.clone(),V(rnd(-1,1)*spd,rnd(.4,1.4)*spd,rnd(-.5,1)*spd),rnd(.8,1.4),size*rnd(.7,1.3),.35)}

/* ---------- screens ---------- */
const scrBg=(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3d8ff0');g.addColorStop(1,'#1c4db6');x.fillStyle=g;x.fillRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle'};
const ROW0=118,ROWH=74,ROWG=88,REC={record:[240,320,120],recorded:[240,240,84]};
function drawSound(){const c=SND.t.image,x=c.getContext('2d'),W=c.width,H=c.height,ph=S.sphase;scrBg(x,W,H);const title=t=>{F(x,40);x.fillStyle='#fff';x.fillText(t,W/2,62)};
 if(['choose','pod','scan','scanning'].includes(ph)){title(ph==='scan'||ph==='scanning'?"Scan your friend's tag":'Pick a sound');
  SOUNDS.forEach((s,i)=>{const y0=ROW0+i*ROWG,on=S.snd===s.k;rr(x,28,y0,W-56,ROWH,22);x.fillStyle=on?'#ffd23f':'rgba(255,255,255,.93)';x.fill();F(x,32,800);x.fillStyle='#1b2a6b';x.textAlign='left';x.fillText(s.l,96,y0+39);x.textAlign='center';
   if(s.k==='rec'){x.fillStyle='#e5306b';x.beginPath();x.arc(64,y0+37,14,0,7);x.fill()}else{x.fillStyle=on?'#1b2a6b':'#3d8ff0';x.beginPath();x.moveTo(54,y0+22);x.lineTo(78,y0+37);x.lineTo(54,y0+52);x.closePath();x.fill()}});
  F(x,26,800);x.fillStyle='#fff';x.fillText({choose:'Tap a sound to hear it',pod:'Next: drop a sound pod in the slot',scan:'Next: tap your friend to scan it',scanning:'Scanning…'}[ph],W/2,H-44)}
 else if(ph==='record'||ph==='recorded'){title('Record your sound');const [cx,cy,r]=REC[ph],vo=!!(VOICE&&VOICE.hold),on=!!recProc||vo,lvl=vo?.35+.3*Math.sin(performance.now()/140):recLevel;
  if(on){x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.arc(cx,cy,r+12+lvl*70,0,7);x.fill()}
  x.fillStyle=on?'#ff2f5b':'#e5306b';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.fillStyle='#fff';F(x,on?(vo?34:48):ph==='record'?32:28);x.fillText(vo?'Listening…':on?(AC.currentTime-recProc.t0).toFixed(1)+'s':ph==='record'?'Hold to record':'Hold to redo',cx,cy);
  const heard=vo?(VOICE.fin+' '+VOICE.live).trim():'',line=(t,y,max)=>{let fs=26;F(x,fs,800);while(fs>17&&x.measureText(t).width>W-60){fs-=1;F(x,fs,800)}if(x.measureText(t).width>W-60){while(t.length>4&&x.measureText(t+'…"').width>W-60)t=t.slice(0,-1);t+='…"'}x.fillText(t,W/2,y)};
  if(ph==='record'){x.fillStyle='#fff';if(heard)line('"'+heard+'"',H-60);else{F(x,25,800);x.fillText(on?'Let go to stop':VOICE?'Hold and say something sweet':'Say something sweet, up to 4 seconds',W/2,H-60)}}
  else{x.fillStyle='#ffd23f';if(heard)line('"'+heard+'"',362);else if(S.recText)line('"'+S.recText+'"',362);
  ['Play it back','Use this sound'].forEach((t,i)=>{const y0=400+i*96;rr(x,28,y0,W-56,78,22);x.fillStyle=i?'#ffd23f':'rgba(255,255,255,.93)';x.fill();F(x,32,800);x.fillStyle='#1b2a6b';x.fillText(t,W/2,y0+41)})}}
 else if(ph==='load'||ph==='fly'){title('Loading your sound');const k=ph==='fly'?1:Math.min(1,S.loadT/.5);rr(x,60,310,W-120,40,20);x.fillStyle='rgba(255,255,255,.3)';x.fill();rr(x,60,310,Math.max(40,(W-120)*k),40,20);x.fillStyle='#ffd23f';x.fill()}
 else{title('Sound saved!');x.strokeStyle='#ffd23f';x.lineWidth=26;x.lineCap='round';x.beginPath();x.moveTo(170,330);x.lineTo(225,385);x.lineTo(320,270);x.stroke()}
 SND.t.needsUpdate=true}
function drawName(){const c=NAM.t.image,x=c.getContext('2d'),W=c.width,H=c.height;scrBg(x,W,H);F(x,36);x.fillStyle='#fff';x.fillText('Name your friend',W/2,46);
 rr(x,30,82,W-60,96,24);x.fillStyle='#fff';x.fill();if(S.typing&&!S.printing){x.strokeStyle='#ffd23f';x.lineWidth=6;x.stroke()}const n=S.name;let fs=60;F(x,fs);while(x.measureText(n).width>W-110&&fs>24){fs-=2;F(x,fs)}
 if(n){x.fillStyle='#1b2a6b';x.fillText(n,W/2,132)}else{F(x,38,800);x.fillStyle='#9aa3c7';x.fillText(S.typing?'Start typing…':'Tap to type a name',W/2,132);F(x,fs)}
 if(S.typing&&!S.printing){const tw=n?x.measureText(n).width:0;x.fillStyle='#e5306b';x.fillRect(n?W/2+tw/2+6:W/2-150,104,5,56)}
 rr(x,30,200,W-60,62,20);x.fillStyle='rgba(255,255,255,.93)';x.fill();F(x,28,800);x.fillStyle='#1b2a6b';x.fillText('Shuffle a name',W/2,232);
 const ok=!!S.name.trim();rr(x,30,284,W-60,86,26);x.fillStyle=S.printing?'#a3375f':ok?'#e5306b':'rgba(229,48,107,.45)';x.fill();F(x,34);x.fillStyle='#fff';x.fillText(S.printing?'Printing…':'Print name tag',W/2,328);NAM.t.needsUpdate=true}

/* the paper tag that stays on the friend */
let tagTex=null;
function drawTag(){if(!tagTex)return;const c=tagTex.image,x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);x.fillStyle='#ffffff';rr(x,2,2,W-4,H-4,18);x.fill();x.strokeStyle='#2c47a6';x.lineWidth=5;x.setLineDash([12,8]);rr(x,10,10,W-20,H-20,12);x.stroke();x.setLineDash([]);
 x.fillStyle='#d9dce6';x.beginPath();x.arc(30,30,9,0,7);x.fill();x.fillStyle='#14182e';for(let i=0,px=56;px<W-30;i++){const w=1+Math.floor(hash(i*3.1)*4);x.fillRect(px,22,w*2,44);px+=w*2+3}
 x.textAlign='center';x.textBaseline='middle';const t=S.printed?S.name:'Hi! Name me';F(x,S.printed?48:30);let fs=S.printed?48:30;while(x.measureText(t).width>W-40&&fs>16){fs-=2;F(x,fs)}x.fillStyle=S.printed?'#1b2a6b':'#8a91b8';x.fillText(t,W/2,H*.7);tagTex.needsUpdate=true}
function attachTag(c){tagTex=ctex(256,168,()=>{});drawTag();const A=c.A,g=new THREE.Group();g.userData.tag=1;g.position.set(-(A.w+.16),A.h*.42,.25);g.rotation.z=.15;c.parts.add(g);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.44,.29),new THREE.MeshStandardMaterial({map:tagTex,side:THREE.DoubleSide,roughness:.7,transparent:true,alphaTest:.3}));g.add(m);mesh(g,new THREE.TorusGeometry(.06,.012,6,16),flat('#e5306b'),[.2,.17,0],[0,0,.4])}

/* ---------- HUD ---------- */
const hintEl=$('#hint'),meterEl=$('#meter'),toastEl=$('#toast'),certEl=$('#cert'),fadeEl=$('#fade'),nameIn=$('#nameIn');
let toastT;const toast=t=>{toastEl.textContent=t;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('show'),1500)};
const who=()=>S.printed&&S.name?S.name:S.kind?CH[S.kind].name:'your friend';
function hud(){const n=who(),ph=S.phase,st=S.st;
 const h=st===0?'Tap anywhere to step inside':
  st===1?(innerWidth<innerHeight*1.1?'Swipe to browse, then tap a friend to adopt it':'Tap a friend to adopt it'):
  st===2?{pick:'Tap a heart in the big heart jar',rub:'Rub the heart to warm it up',kiss:'Now tap the heart to give it a kiss',hug:`Tap ${n} for a big hug`,drop:`Drag the heart into the opening on ${n}`,tuck:'The heart is in!'}[ph]:
  st===3?{choose:'Pick a sound on the screen',pod:'Drag a sound pod from the pile into the glowing slot',scan:`Tap ${n} to scan their tag`,scanning:'Scanning…',record:'Hold the red circle and say something sweet',recorded:'Play it back, or tap "Use this sound"',load:'Loading your sound…',fly:'Loading your sound…',done:'Sound saved!'}[S.sphase]:
  st===4?(S.stuff>=100?'All stuffed!':S.stuff>0?'Keep holding the red button…':'Tap Soft, Medium or Firm, then hold the red button'):
  st===5?(S.clean>=100?'Fresh and fluffy!':'Hold a shower head for a bubble bath, or rub the fur to brush it'):
  st===6?'Tap clothes on the wall to try them on, then tap the Name me sign':
  st===7?(S.printing?'Printing your tag…':S.name.trim()?'Looking good! Tap Print name tag, or press Enter':'Type a name for your friend, or tap Shuffle'):
  S.done?'Welcome home!':S.packing?'Packing up…':`Tap the box to pack ${n}`;
 if(hintEl.textContent!==h){hintEl.textContent=h;hintEl.classList.remove('new');void hintEl.offsetWidth;hintEl.classList.add('new')}
 const tr=$('#trail'),pct=Math.round(Math.max(.05,Math.min(1,(st-1+(S.done?1:.5))/TRAIL.length))*100);tr.style.display=st===0?'none':'block';tr.firstChild.style.width=pct+'%';tr.setAttribute('aria-valuenow',pct);
}
function meter(v){if(v==null){meterEl.classList.remove('show');return}meterEl.classList.add('show');meterEl.firstChild.style.width=v+'%'}

/* ---------- flow ---------- */
let pan=0,active=null,down=null,holding=false,stopLoop=null,lastRub=0,takenSkin=null;
const stopSound=()=>{stopLoop&&stopLoop();stopLoop=null};
function go(n){S.st=n;holding=false;stopSound();
 if(n===2)S.phase='pick';
 if(n===3){S.sphase='choose';drawSound()}
 if(n===7){startTyping();drawName()}
 boxLab.visible=false;pedLab.visible=n===4&&S.stuff<100;nozLab.visible=n===5&&S.clean<100;nextSign.visible=n===6;
 hud()}
function addHole(c){const g=c.g;g.updateMatrixWorld(true);const rc=new THREE.Raycaster(c.parts.localToWorld(V(0,Math.min(c.A.chest[1],c.A.h*.4),6)),V(0,0,-1));const hit=rc.intersectObject(c.parts,true)[0];if(!hit)return;
 const pl=c.parts.worldToLocal(hit.point.clone()),n=hit.face?hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize():V(0,0,1);
 const h=new THREE.Group();h.position.copy(pl).addScaledVector(n,.012);h.quaternion.setFromUnitVectors(V(0,0,1),n);c.parts.add(h);
 ball(h,flat('#3a2028',{roughness:1}),1,[0,0,0],[.09,.26,.03]);ball(h,flat('#0e080c',{roughness:1}),1,[0,0,.004],[.055,.22,.02]);
 const st=flat('#fff8ee',{roughness:.8});for(let i=0;i<6;i++){const y=-.2+i*.08;for(const s of[-1,1])mesh(h,new THREE.BoxGeometry(.02,.1,.014),st,[0,y,.014],[0,0,s*.9])}
 c.hole=h}
function pickChar(id){const sh=SHELF[id];takenSkin=sh.skins[sh.skins.length-1];active=makeChar(id);addHole(active);attachTag(active);active.g.position.copy(takenSkin.position);scene.add(active.g);takenSkin.visible=false;
 S.kind=id;S.rot=0;chime();burst(T_STAR,takenSkin.position.clone().add(V(0,.25,.1)),10);go(2)}
function pickHeart(i,pt){S.heart=i;S.phase='rub';S.hsz=.04;const m=hearts[i].m;m.position.copy(pt);m.visible=true;chime();burst(T_HEART,pt,8,.3,.04);toast(HEARTS[i].label+' heart');hud()}
function relabelFirm(){fb.forEach((f,i)=>{relabel(f.l,null,i===S.firm?{bg:'#e5306b',color:'#fff'}:{bg:'#ffffff',color:'#1b2a6b'});f.b.position.y=i===S.firm?1.09:1.1})}
const playFriend=()=>{if(S.snd==='rec'&&(S.rec||S.recText))playRec();else if(S.snd&&PLAY[S.snd])PLAY[S.snd]();else boop()};
const preScan=()=>{if(['choose','pod','scan'].includes(S.sphase))S.sphase=!S.snd?'choose':!S.podIn?'pod':'scan'};
function soundTap(px,py){const ph=S.sphase;
 if(['choose','pod','scan'].includes(ph)){for(let i=0;i<SOUNDS.length;i++){const y0=ROW0+i*ROWG;if(px>28&&px<452&&py>y0&&py<y0+ROWH){const k=SOUNDS[i].k;S.snd=k;
  if(k==='rec'){boop();if(!VOICE)getMic().then(ok=>{if(!ok&&S.snd==='rec'&&!VOICE){toast("Recording isn't available here. Pick another sound.");S.snd=null;preScan();drawSound();hud()}})}else PLAY[k]();
  preScan();drawSound();hud();return}}return}
 if(ph==='recorded'){if(px>28&&px<452){if(py>400&&py<478)playRec();else if(py>496&&py<574){S.sphase='load';S.loadT=0;click();drawSound();hud()}}}}
const inRec=(px,py)=>{const r=REC[S.sphase];return r&&Math.hypot(px-r[0],py-r[1])<r[2]+12};
function startTyping(){if(S.printing||S.printed)return;S.typing=true;nameIn.value=S.name;try{nameIn.focus({preventScroll:true})}catch(e){nameIn.focus()}}
function nameTap(px,py){if(S.printing)return;if(py>82&&py<178){startTyping();click();drawName()}
 else if(py>200&&py<262){let n;do n=NAMES[Math.random()*NAMES.length|0];while(n===S.name);S.name=n;nameIn.value=n;click();startTyping();drawName()}
 else if(py>284&&py<370){if(S.name.trim())printTag();else{toast('Type a name first');startTyping();drawName()}}}
function printTag(){if(S.printing||!S.name.trim())return;S.name=S.name.trim();nameIn.blur();S.typing=false;S.printing=true;S.printT=0;noise(.7,.12,2600);drawName();hud()}
nameIn.addEventListener('input',()=>{S.name=nameIn.value.replace(/\s+/g,' ').slice(0,14);drawName();hud()});
window.addEventListener('keydown',e=>{if(S.st===7&&!S.typing&&!S.printing&&!S.printed&&e.key.length===1&&!e.metaKey&&!e.ctrlKey){startTyping();drawName()}});
nameIn.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(S.name.trim())printTag();else nameIn.blur()}});
nameIn.addEventListener('blur',()=>{S.typing=false;S.name=S.name.trim();if(S.st===7)drawName()});
function reset(){certEl.classList.remove('show');if(active)scene.remove(active.g);active=null;if(takenSkin)takenSkin.visible=true;takenSkin=null;
 hearts.forEach(h=>{h.m.visible=false;h.m.material.emissiveIntensity=0});if(S.podM)scene.remove(S.podM);podPile.forEach(p=>p.visible=true);paper.visible=false;slotRing.material.color.set('#7fbf2a');
 setFlaps(0);S=fresh();relabelFirm();go(1)}
/* ---------- keepsakes: birth certificate, PNG and GIFs ---------- */
const FURN={clawd:'Terracotta',grok:'Midnight black',muse:'Blush pink',cloud:'Sky blue',frog:'Lime green',prism:'Sunflower yellow',heart:'Hot pink'};
const EYEN={clawd:'Pixel black',grok:'Starlight white',muse:'Button black',cloud:'Button black',frog:'Bright black',prism:'Behind the specs',heart:'Behind the shades'};
const CB='#2346c9',CINK='#1b2a6b',CREAM='#fffdf7';
let PR=null,PS=null,PC=null;
function photoRig(){if(PR)return;PR=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});PR.setPixelRatio(1);PR.outputEncoding=THREE.sRGBEncoding;PR.toneMapping=R3.toneMapping;PR.toneMappingExposure=R3.toneMappingExposure;PR.setClearColor(0x000000,0);
 PS=new THREE.Scene();PS.environment=scene.environment;PS.add(new THREE.HemisphereLight(0xfff3e6,0x4a3d5c,.3));const k=new THREE.DirectionalLight(0xffe8d0,.8);k.position.set(-2,4,5);PS.add(k);const f=new THREE.DirectionalLight(0xcfe0ff,.22);f.position.set(3,1,2);PS.add(f);PC=new THREE.PerspectiveCamera(26,1,.01,60)}
/* fur shells cut holes with alphaTest but still write partial alpha; on a transparent photo that washes colours out, so photos use an opaque copy */
const SOLID=new Map();function solidShell(m){let q=SOLID.get(m);if(!q){q=m.clone();const pre=m.userData.fur?m.onBeforeCompile:null;q.onBeforeCompile=sh=>{if(pre)pre(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n\tdiffuseColor.a = 1.0;')};q.customProgramCacheKey=()=>'solidShell'+(pre?m.customProgramCacheKey():'');SOLID.set(m,q)}return q}
function friendModel(){photoRig();const g=active.g.clone(true);g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);const b=g.children[0];b.position.set(0,0,0);b.rotation.set(0,0,0);b.scale.setScalar(FIRM[S.firm].s);
 g.traverse(o=>{if(o.userData.tag)o.visible=false;if(o.isMesh&&o.material&&o.material.alphaTest>0)o.material=solidShell(o.material)});g.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(g),sz=box.getSize(V(0,0,0)),cn=box.getCenter(V(0,0,0));g.position.set(-cn.x,-box.min.y,-cn.z);
 const piv=new THREE.Group();piv.add(g);PS.add(piv);return{piv,h:sz.y,r:Math.max(sz.x,sz.z)/2,done(){PS.remove(piv)}}}
function shoot(fm,w,h,room=1.18,lift=0){const R=Math.sqrt(fm.h*fm.h/4+fm.r*fm.r)*room,d=R/Math.sin(THREE.MathUtils.degToRad(PC.fov/2))*(h>w?1:Math.max(1,h/w));
 PC.aspect=w/h;PC.position.set(0,fm.h*(.55+lift),d);PC.lookAt(0,fm.h*(.5+lift),0);PC.updateProjectionMatrix();PR.setSize(w,h,false);PR.render(PS,PC);return PR.domElement}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function star5(x,cx,cy,r,fill){x.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.45:r,a=Math.PI/5*i-Math.PI/2;x.lineTo(cx+q*Math.cos(a),cy+q*Math.sin(a))}x.closePath();fill?x.fill():x.stroke()}
function heart2d(x,cx,cy,s){x.beginPath();x.moveTo(cx,cy+s*.35);x.bezierCurveTo(cx-s*.9,cy-s*.25,cx-s*.45,cy-s*.95,cx,cy-s*.45);x.bezierCurveTo(cx+s*.45,cy-s*.95,cx+s*.9,cy-s*.25,cx,cy+s*.35);x.fill()}
function balloon(x,cx,cy,r,tilt){x.save();x.translate(cx,cy);x.rotate(tilt);x.beginPath();x.ellipse(0,0,r,r*1.18,0,0,7);x.stroke();x.beginPath();x.moveTo(-r*.12,r*1.18+r*.16);x.lineTo(0,r*1.18);x.lineTo(r*.12,r*1.18+r*.16);x.closePath();x.stroke();
 x.beginPath();x.arc(-r*.32,-r*.38,r*.42,Math.PI*1.05,Math.PI*1.45);x.stroke();x.beginPath();x.moveTo(0,r*1.34);x.bezierCurveTo(r*.5,r*1.9,-r*.5,r*2.3,r*.1,r*2.9);x.stroke();x.restore()}
function rocket(x,cx,cy,s){x.save();x.translate(cx,cy);x.rotate(.62);x.scale(s,s);x.lineJoin='round';x.lineCap='round';
 x.beginPath();x.moveTo(0,-112);x.bezierCurveTo(46,-80,44,-10,36,60);x.lineTo(-36,60);x.bezierCurveTo(-44,-10,-46,-80,0,-112);x.stroke();
 x.beginPath();x.arc(0,-34,17,0,7);x.stroke();x.beginPath();x.arc(0,-34,9,0,7);x.stroke();x.beginPath();x.moveTo(-38,-72);x.quadraticCurveTo(0,-62,38,-72);x.stroke();
 for(const d of[-1,1]){x.beginPath();x.moveTo(d*38,14);x.lineTo(d*70,74);x.lineTo(d*66,86);x.lineTo(d*34,60);x.stroke()}
 x.beginPath();x.moveTo(-6,60);x.lineTo(-6,82);x.moveTo(6,60);x.lineTo(6,82);x.stroke();
 x.beginPath();x.moveTo(-22,64);x.quadraticCurveTo(-26,100,-8,112);x.quadraticCurveTo(-4,128,0,146);x.quadraticCurveTo(6,126,10,112);x.quadraticCurveTo(26,100,22,64);x.stroke();
 for(const d of[-1,0,1]){x.beginPath();x.moveTo(d*26,160+Math.abs(d)*-14);x.lineTo(d*30,196+Math.abs(d)*-14);x.stroke()}x.restore()}
function scroll(x,cx,cy,sx,sy){x.save();x.translate(cx,cy);x.scale(sx,sy);x.fillStyle=CREAM;x.fillRect(-14,-14,82,82);x.beginPath();
 for(let a=0;a<=Math.PI*3.4;a+=.08){const r=3+a*2.6;x.lineTo(30+Math.cos(a+2.4)*r,30+Math.sin(a+2.4)*r)}x.stroke();
 x.beginPath();x.moveTo(-24,64);x.bezierCurveTo(-26,20,-8,0,30,6);x.stroke();x.beginPath();x.moveTo(64,-24);x.bezierCurveTo(20,-26,0,-8,6,30);x.stroke();
 x.beginPath();x.moveTo(-24,64);x.lineTo(-24,92);x.moveTo(64,-24);x.lineTo(92,-24);x.stroke();x.restore()}
function certFacts(){const A=active.A,Fm=FIRM[S.firm],m=A.h*CH[S.kind].sc*K*Fm.s,inch=m*39.37,oz=Math.round(inch*(.55+.25*S.firm)+3);
 const fit=OUTFIT().filter(Boolean).map(k=>ITEM_NAME[k]).join(', ')||'Just their fluff';
 return{dob:new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),name:S.name,height:`${inch.toFixed(1)} in`,weight:`${oz} oz · ${Fm.l} fill`,eye:EYEN[S.kind],fur:FURN[S.kind],
  heart:HEARTS[S.heart].label,sound:S.snd==='rec'?(S.recText?'"'+S.recText+'"':'My own recording'):(SOUNDS.find(s=>s.k===S.snd)||{l:'Boop'}).l.replace(/"/g,''),fit,model:CH[S.kind].name}}
function field(x,label,value,x0,x1,y){FD(x,40);x.fillStyle=CB;x.textAlign='left';x.textBaseline='alphabetic';x.fillText(label,x0,y);const lx=x0+x.measureText(label).width+14;
 x.strokeStyle=CB;x.lineWidth=2.5;x.beginPath();x.moveTo(lx,y+9);x.lineTo(x1,y+9);x.stroke();let fs=36;F(x,fs);while(fs>18&&x.measureText(value).width>x1-lx-20){fs-=2;F(x,fs)}x.fillStyle=CINK;x.fillText(value,lx+12,y-2)}
function drawCert(){const W=1000,H=1100,c=cv(W,H),x=c.getContext('2d'),f=certFacts();x.fillStyle=CREAM;x.fillRect(0,0,W,H);
 x.strokeStyle=CB;x.lineWidth=12;x.strokeRect(30,30,W-60,H-60);x.lineWidth=3;x.strokeRect(54,54,W-108,H-108);x.lineWidth=4.5;
 scroll(x,54,54,1,1);scroll(x,W-54,54,-1,1);scroll(x,54,H-54,1,-1);scroll(x,W-54,H-54,-1,-1);
 x.lineWidth=4;[[128,150,34,-.2],[192,118,29,.15],[170,206,25,.05]].forEach(([a,b,r,t])=>balloon(x,a,b,r,t));[[W-128,150,34,.2],[W-192,118,29,-.15],[W-170,206,25,-.05]].forEach(([a,b,r,t])=>balloon(x,a,b,r,t));
 x.lineWidth=3;[[330,110,15],[370,210,9],[W-330,110,15],[W-370,210,9],[110,420,8],[W-110,420,8],[110,640,7],[W-110,640,7]].forEach(([a,b,r])=>star5(x,a,b,r));
 boxLogo(x,W/2,138,80);FD(x,88);x.fillStyle=CB;x.textAlign='center';x.textBaseline='alphabetic';x.fillText('Birth Certificate',W/2,306);
 const L=[100,486],R=[516,900],F2=[100,900];let y=380;const G=62;
 field(x,'Date of Birth',f.dob,...F2,y);y+=G;field(x,'Full Name',f.name,...F2,y);y+=G;
 field(x,'Height',f.height.replace(' in',' in'),...L,y);field(x,'Weight',f.weight.split(' · ')[0],...R,y);y+=G;
 field(x,'Eye Color',f.eye,...L,y);field(x,'Fur Color',f.fur,...R,y);y+=G;
 field(x,'Heart',f.heart,...L,y);field(x,'Stuffing',FIRM[S.firm].l,...R,y);y+=G;
 field(x,'Sound',f.sound,...F2,y);y+=G;field(x,'Outfit',f.fit,...F2,y);y+=G;field(x,'Belongs to','You',...F2,y);y+=G;field(x,'Stuffed with love by','You + the Workshop crew',...F2,y);
 x.save();x.strokeStyle=CINK;x.lineWidth=3;x.lineCap='round';x.beginPath();for(let i=0;i<=120;i++){const t=i/120,px=330+t*260+Math.sin(t*41)*14,py=968-Math.sin(t*Math.PI)*14+Math.cos(t*41)*13*(1-t*.6);i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();x.restore();
 x.strokeStyle=CB;x.lineWidth=2.5;x.beginPath();x.moveTo(280,994);x.lineTo(640,994);x.stroke();F(x,22);x.fillStyle=CB;x.textAlign='center';x.fillText('Chief Workshop Agent',460,1024);
 x.strokeStyle=CB;x.lineWidth=4;rocket(x,W-170,960,.52);x.lineWidth=3;star5(x,W-300,1010,9);star5(x,150,960,9);star5(x,200,1020,6);
 return c}
function keepsakePNG(fm){const W=1080,H=1920,c=cv(W,H),x=c.getContext('2d');x.fillStyle='#dfe8ff';x.fillRect(0,0,W,H);x.fillStyle='#cbd8fb';for(let i=0;i<W;i+=44)for(let j=(i/44%2)*22;j<H;j+=44){x.beginPath();x.arc(i,j,3.5,0,7);x.fill()}
 const g=x.createRadialGradient(W/2,430,30,W/2,470,470);g.addColorStop(0,'#fff6dd');g.addColorStop(1,'rgba(255,246,221,0)');x.fillStyle=g;x.fillRect(0,0,W,900);
 F(x,30);x.fillStyle=CB;x.textAlign='center';x.textBaseline='alphabetic';x.fillText('BUILD-AN-AGENT WORKSHOP',W/2,92);
 fm.piv.rotation.set(0,-.35,0);const img=shoot(fm,860,640,.8);x.fillStyle='rgba(27,42,107,.16)';x.beginPath();x.ellipse(W/2,690,260,32,0,0,7);x.fill();x.drawImage(img,(W-860)/2,90,860,640);
 let fs=112;FD(x,fs);while(fs>50&&x.measureText(S.name).width>W-120){fs-=6;FD(x,fs)}x.fillStyle=CB;x.fillText(S.name,W/2,790);
 F(x,32);x.fillStyle=CINK;x.fillText(`${CH[S.kind].name} · Born ${new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`,W/2,838);
 const cert=drawCert();x.save();x.translate(W/2,1394);x.rotate(-.012);x.scale(.94,.94);x.fillStyle='rgba(15,47,153,.2)';x.fillRect(-500+8,-550+12,1000,1100);x.drawImage(cert,-500,-550);x.restore();return c}
/* GIF89a encoder: global palette by colour popularity, LZW in 255-byte sub-blocks */
function gifPalette(frames){const cnt=new Uint32Array(32768),sr=new Float64Array(32768),sg=new Float64Array(32768),sb=new Float64Array(32768);
 for(const d of frames)for(let i=0;i<d.length;i+=8){if(d[i+3]<128)continue;const r=d[i],g=d[i+1],b=d[i+2],k=(r>>3)<<10|(g>>3)<<5|b>>3;cnt[k]++;sr[k]+=r;sg[k]+=g;sb[k]+=b}
 const ks=[];for(let k=0;k<32768;k++)if(cnt[k])ks.push(k);ks.sort((a,b)=>cnt[b]-cnt[a]);const pal=[[0,0,0]];
 for(const k of ks){if(pal.length>=256)break;const c=[sr[k]/cnt[k]|0,sg[k]/cnt[k]|0,sb[k]/cnt[k]|0];if(pal.length>41&&pal.slice(1).some(p=>Math.abs(p[0]-c[0])+Math.abs(p[1]-c[1])+Math.abs(p[2]-c[2])<10))continue;pal.push(c)}
 while(pal.length<256)pal.push([0,0,0]);return pal}
function gifIndex(d,pal,lut){const n=d.length/4,out=new Uint8Array(n);for(let i=0;i<n;i++){if(d[i*4+3]<128){out[i]=0;continue}const r=d[i*4],g=d[i*4+1],b=d[i*4+2],k=(r>>3)<<10|(g>>3)<<5|b>>3;let v=lut[k];
  if(v<0){let best=1e9;const R=(r&248)+4,G=(g&248)+4,B=(b&248)+4;for(let j=1;j<256;j++){const p=pal[j],e=(p[0]-R)**2*3+(p[1]-G)**2*4+(p[2]-B)**2*2;if(e<best){best=e;v=j}}lut[k]=v}out[i]=v}return out}
function gifLZW(px,out){const MIN=8,CLR=256,EOI=257;out.push(MIN);const bytes=[];let cur=0,shift=0,size=9,next=258,dict=new Map();
 const emit=c=>{cur|=c<<shift;shift+=size;while(shift>=8){bytes.push(cur&255);cur>>>=8;shift-=8}};
 emit(CLR);let ib=px[0];
 for(let i=1;i<px.length;i++){const k=px[i],key=ib<<8|k,c=dict.get(key);if(c!==undefined){ib=c;continue}
  emit(ib);if(next===4096){emit(CLR);next=258;size=9;dict=new Map()}else{if(next>=(1<<size))size++;dict.set(key,next++)}ib=k}
 emit(ib);emit(EOI);if(shift>0)bytes.push(cur&255);
 for(let i=0;i<bytes.length;i+=255){const n=Math.min(255,bytes.length-i);out.push(n);for(let j=0;j<n;j++)out.push(bytes[i+j])}out.push(0)}
function gifEncode(W,H,frames,delay){const pal=gifPalette(frames),lut=new Int16Array(32768).fill(-1),out=[],b=v=>out.push(v&255),w16=v=>{b(v);b(v>>8)},str=s=>{for(const ch of s)b(ch.charCodeAt(0))};
 str('GIF89a');w16(W);w16(H);b(0xF7);b(0);b(0);for(const p of pal){b(p[0]);b(p[1]);b(p[2])}
 b(0x21);b(0xFF);b(11);str('NETSCAPE2.0');b(3);b(1);w16(0);b(0);
 for(const d of frames){b(0x21);b(0xF9);b(4);b(0x09);w16(delay);b(0);b(0);b(0x2C);w16(0);w16(0);w16(W);w16(H);b(0);gifLZW(gifIndex(d,pal,lut),out)}
 b(0x3B);return new Blob([new Uint8Array(out)],{type:'image/gif'})}
const GIFS=[{k:'spin',l:'Spin',bg:'#dfe8ff'},{k:'hop',l:'Happy hop',bg:'#fff1c9'},{k:'love',l:'Big love',bg:'#ffe0ee'}];
const tick=()=>new Promise(r=>setTimeout(r,0));
async function makeGif(fm,G,N=30,S2=360){const c=cv(S2,S2),x=c.getContext('2d'),frames=[];
 for(let i=0;i<N;i++){const t=i/N;let y=0,sy=1,ry=0,rz=0;
  if(G.k==='spin')ry=t*Math.PI*2;
  if(G.k==='hop'){const u=(t*2)%1,air=Math.sin(Math.PI*u);y=air*fm.h*.26;sy=1+.07*air-(air<.3?(.3-air)*.55:0);ry=-.3}
  if(G.k==='love'){rz=Math.sin(t*Math.PI*2)*.14;ry=Math.sin(t*Math.PI*4)*.25-.2;sy=1+Math.sin(t*Math.PI*4)*.03}
  fm.piv.position.y=y;fm.piv.rotation.set(0,ry,rz);const sx=1/Math.sqrt(sy);fm.piv.scale.set(sx,sy,sx);
  x.clearRect(0,0,S2,S2);
  x.drawImage(shoot(fm,S2,S2,1.25,.02),0,0);
  if(G.k==='love')for(let j=0;j<6;j++){const p=(t+j/6)%1;x.globalAlpha=Math.min(1,(1-p)*2.2);x.fillStyle=j%2?'#ff4f86':'#e5306b';heart2d(x,S2*(.18+.64*((j*37)%6)/5)+Math.sin(p*9+j)*8,S2*(.82-p*.7),14+j%3*5)}
  x.globalAlpha=1;if(G.k==='spin'){x.fillStyle='#ffd23f';[[.16,.2,10],[.84,.26,8],[.8,.62,6]].forEach(([a,b2,r])=>star5(x,S2*a,S2*b2,r*(1+.25*Math.sin((t*2+a)*Math.PI*2)),true))}
  
  frames.push(x.getImageData(0,0,S2,S2).data);if(i%6===5)await tick()}
 fm.piv.position.set(0,0,0);fm.piv.rotation.set(0,0,0);fm.piv.scale.set(1,1,1);await tick();return gifEncode(S2,S2,frames,6)}
const slug=s=>(s||'friend').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'friend';
let KEEP_URLS=[];
let DLNS=null;const dlns=()=>DLNS||(DLNS=(window.claude&&typeof window.claude.use==='function')?window.claude.use('downloads').catch(()=>null):Promise.resolve(null));
function keepTip(t){const p=certEl.querySelector('.tip');if(p)p.textContent=t}
async function saveFile(blob,name){const dl=await dlns();
 if(dl){try{await dl.save({filename:name,data:blob})}catch(e){const c=e&&e.code;if(c==='declined')return;keepTip(c==='rate_limited'?'One download at a time. Try again in a moment.':c==='host_unavailable'?'Open this page in a browser or on a computer to save files.':'Download isn’t available here. Right-click or long-press any picture to save it.')}return}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function setDl(btn,blob,name){btn.disabled=false;btn.onclick=()=>{click();saveFile(blob,name)}}
async function showCert(){KEEP_URLS.forEach(u=>URL.revokeObjectURL(u));KEEP_URLS=[];const nm=slug(S.name);
 certEl.innerHTML=`<div class="keep"><header><h2>${esc(S.name)} is officially yours</h2><p>Your keepsakes are printing. The GIFs have see-through backgrounds, ready for stories and chats.</p></header>
 <figure class="main"><img alt="${esc(S.name)} and their birth certificate"><figcaption><button class="btn pri" type="button" disabled>Download PNG</button></figcaption></figure>
 <div class="gifs">${GIFS.map(G=>`<figure><img style="background:${G.bg}" alt="${esc(S.name)}: ${G.l}"><figcaption><span>${G.l}</span><button class="btn" type="button" disabled>Download GIF</button></figcaption></figure>`).join('')}</div>
 <footer><button class="btn again" type="button">Build another friend</button><p class="tip">Download not working? Right-click or long-press any picture to save it.</p></footer></div>`;
 certEl.classList.add('show');certEl.querySelector('.again').addEventListener('click',()=>{click();reset()});
 dlns();await tick();const fm=friendModel();
 try{const png=keepsakePNG(fm),blob=await new Promise(r=>png.toBlob(r,'image/png')),u=URL.createObjectURL(blob);KEEP_URLS.push(u);const mf=certEl.querySelector('.main');if(!mf)return;mf.querySelector('img').src=u;setDl(mf.querySelector('button'),blob,`${nm}-birth-certificate.png`);
  const figs=certEl.querySelectorAll('.gifs figure');for(let i=0;i<GIFS.length;i++){const b=await makeGif(fm,GIFS[i]);if(!certEl.classList.contains('show'))break;const gu=URL.createObjectURL(b);KEEP_URLS.push(gu);figs[i].querySelector('img').src=gu;setDl(figs[i].querySelector('button'),b,`${nm}-${GIFS[i].k}.gif`)}
  const p=certEl.querySelector('header p');if(p)p.textContent='Sized for stories. The GIFs have see-through backgrounds.'}
 catch(e){console.error(e);const p=certEl.querySelector('header p');if(p)p.textContent='We couldn’t print your keepsakes this time.'}
 finally{fm.done()}}

/* ---------- input ---------- */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
const shown=o=>{while(o){if(!o.visible)return false;o=o.parent}return true};
function setRay(e){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam)}
const pickTargets=[];ORDER.forEach(id=>{pickTargets.push(SHELF[id].disp.g,...SHELF[id].skins)});
const staticTargets=[...pickTargets,...jarIM,...hearts.map(h=>h.m),...fb.map(f=>f.b),...fb.map(f=>f.l),hold,nozzle,...Object.values(shopItems),nextSign,box,SND.m,NAM.m,tray,printer];
function cast(e){setRay(e);const targets=active?[...staticTargets,active.g]:staticTargets;
 for(const h of ray.intersectObjects(targets,true)){if(!shown(h.object))continue;let o=h.object;while(o&&!o.userData.act)o=o.parent;if(o)return{o,act:o.userData.act,point:h.point,uv:h.uv}}return null}
const scrPx=(hit,t)=>[hit.uv.x*t.image.width,(1-hit.uv.y)*t.image.height];
function startHold(kind){holding=true;stopSound();stopLoop=loopNoise(kind==='pedal'?380:1800,kind==='pedal'?.25:.12)}
canvas.addEventListener('pointerdown',e=>{ac();startMusic();const hit=cast(e);down={lx:e.clientX,ly:e.clientY,moved:0,hit,mode:'spin'};try{canvas.setPointerCapture(e.pointerId)}catch(_){}
 if(!hit)return;const st=S.st;
 if(hit.act==='pedal'&&st===4&&S.stuff<100){down.mode='hold';startHold('pedal')}
 else if(hit.act==='nozzle'&&st===5&&S.clean<100){down.mode='hold';startHold('nozzle')}
 else if(hit.act==='heart'&&st===2&&hit.o.userData.i===S.heart){if(S.phase==='rub')down.mode='rub';if(S.phase==='drop')down.mode='drag'}
 else if(hit.act==='char'&&st===5)down.mode='brush';
 else if(hit.act==='pods'&&st===3&&!S.podIn&&['choose','pod'].includes(S.sphase)){const src=podPile.filter(p=>p.visible).pop();if(!src)return;src.visible=false;S.podSrc=src;S.podM=pod();src.getWorldPosition(S.podM.position);scene.add(S.podM);S.podDrag=S.podM.position.clone().setY(1.06);down.mode='pod';click()}
 else if(hit.act==='screen'&&hit.o.userData.k==='snd'&&st===3&&(S.sphase==='record'||S.sphase==='recorded')){const [px,py]=scrPx(hit,SND.t);if(inRec(px,py)){if(VOICE){voiceStart();down.mode='vrec';drawSound();hud()}else if(recStart()){down.mode='rec';drawSound();hud()}else toast("Recording isn't available here")}}});
canvas.addEventListener('pointermove',e=>{if(!down){if(e.pointerType==='mouse'){const h=cast(e);canvas.style.cursor=S.st===0||h&&h.act!=='char'?'pointer':'grab'}return}
 const dx=e.clientX-down.lx,dy=e.clientY-down.ly,d=Math.abs(dx)+Math.abs(dy);down.lx=e.clientX;down.ly=e.clientY;down.moved+=d;
 if(down.mode==='rub'){const h=cast(e);if(h&&h.act==='heart'){S.warmth=Math.min(100,S.warmth+d*.45);if(performance.now()-lastRub>130){lastRub=performance.now();puff(T_HEART,h.point,V(rnd(-.1,.1),rnd(.15,.3),.08),1,.035);tone(220+S.warmth*3,0,.08,'sine',.05)}if(S.warmth>=100){S.phase='kiss';chime();toast('Warm and glowing!');down.mode='none';hud()}}return}
 if(down.mode==='drag'){setRay(e);const p=new THREE.Vector3();const hy=active.hole.getWorldPosition(V(0,0,0)).y+.05;if(ray.ray.intersectPlane(new THREE.Plane(V(0,1,0),-hy),p))S.dragTo=p;return}
 if(down.mode==='pod'){setRay(e);const p=new THREE.Vector3();if(ray.ray.intersectPlane(new THREE.Plane(V(0,1,0),-1.06),p))S.podDrag=p;return}
 if(down.mode==='brush'){const h=cast(e);if(h&&h.act==='char'&&S.clean<100){S.clean=Math.min(100,S.clean+d*.3);if(Math.random()<.35)puff(T_STAR,h.point,V(rnd(-.12,.12),rnd(.08,.25),.1),.7,.03)}return}
 if(down.mode==='spin'&&S.st===1&&cam.aspect<1.1)pan=Math.max(-2.6,Math.min(2.6,pan-dx*.006));
 if(down.mode==='spin'&&S.st>=2&&S.st<=7&&active)S.rot+=dx*.012});
canvas.addEventListener('pointerup',e=>{if(!down)return;const m=down;down=null;const st=S.st;
 if(m.mode==='hold'){holding=false;stopSound();return}
 if(m.mode==='rec'){recStop();return}if(m.mode==='vrec'){voiceStop();return}
 if(m.mode==='pod'){const p=S.podDrag;S.podDrag=null;if(m.moved<8||(p&&Math.hypot(p.x-PSLOT.x,p.z-PSLOT.z)<.14)){S.podTo=V(PSLOT.x,1.0,PSLOT.z);S.podIn=true;slotRing.material.color.set('#b6ff4a');click();preScan();drawSound();hud()}else{scene.remove(S.podM);S.podM=null;S.podSrc.visible=true}return}
 if(m.mode==='drag'){const chest=active.hole.getWorldPosition(V(0,0,0));if(S.dragTo&&Math.hypot(S.dragTo.x-chest.x,S.dragTo.z-chest.z)<.16){S.phase='tuck';S.tuckT=0;S.tuck0=hearts[S.heart].m.position.clone();hud()}S.dragTo=null;return}
 if(m.moved>8)return;
 if(st===0){if(!S.enterT){S.enterT=.001;chime()}return}
 if(!m.hit)return;const {act,o,point}=m.hit;
 if(act==='pick'&&st===1)return pickChar(o.userData.id);
 if(act==='jar'&&st===2&&S.phase==='pick')return pickHeart(o.userData.i,point);
 if(act==='heart'&&st===2&&o.userData.i===S.heart&&S.phase==='kiss'){smooch();S.pulse=1;burst(T_LIPS,o.position.clone().add(V(0,0,.08)),5,.25,.06);burst(T_HEART,o.position,10,.35,.04);S.phase='hug';hud();return}
 if(act==='char'&&active){active.squish=1;
  if(st===2&&S.phase==='hug'){PLAY.giggle();burst(T_HEART,point,16,.4,.045);S.phase='drop';hud()}
  else if(st===3&&S.sphase==='scan'){S.scanned=true;S.sphase='scanning';S.scanT=0;S.ph.beep=0;hud()}
  else if(st===3&&['choose','pod'].includes(S.sphase)){boop();toast(S.snd?'Add a sound pod first':'Pick a sound first')}
  else if(S.sndDone){playFriend();burst(T_NOTE,point,6,.3,.04)}else boop();return}
 if(act==='screen'&&o.userData.k==='snd'&&st===3){const [px,py]=scrPx(m.hit,SND.t);soundTap(px,py);return}
 if(act==='screen'&&o.userData.k==='name'&&st===7){const [px,py]=scrPx(m.hit,NAM.t);nameTap(px,py);return}
 if(act==='printer'&&st===7)return printTag();
 if(act==='firm'&&st===4){if(S.stuff>0){toast('Already stuffing!');return}S.firm=o.userData.i;click();relabelFirm();return}
 if(act==='item'&&st===6){const k=o.userData.k,sl=ITEMS[k].slot;S[sl]=S[sl]===k?null:k;dress(active);active.squish=.7;click();burst(T_STAR,active.g.position.clone().add(V(0,.45,.15)),8,.3,.04);return}
 if(act==='next'&&st===6){chime();go(7);return}
 if(act==='box'&&st===8&&!S.packing){chime();S.packing=true;S.homeT=0;S.home0=active.g.position.clone();S.homeS=active.g.scale.x;boxLab.visible=false;hud();return}
});
canvas.addEventListener('pointercancel',()=>{down=null;holding=false;stopSound();if(recProc)recStop();voiceStop()});

/* ---------- loop ---------- */
function resize(){const w=innerWidth,h=innerHeight;R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);
const camT=V(0,0,0),lookT=V(0,0,0),tf=Math.tan(THREE.MathUtils.degToRad(20)),clock=new THREE.Clock();
function camTarget(st){const C=CAM[st],narrow=cam.aspect<1.1;let cw=C.w;if(narrow&&st===1)cw=3.3;if(narrow&&st===0)cw=6.6;if(!(narrow&&st===1))pan=0;
 const dist=Math.max(cw/(2*tf*cam.aspect),C.h/(2*tf)),z=C.z||0,cx=C.x+pan;camT.set(cx,C.ly+Math.min(C.upMax||.6,dist*(C.up??.3)),z+dist+.3);lookT.set(cx,C.ly,z);return dist}
function snapCam(){camTarget(S.st);cam.position.copy(camT);camLook.copy(lookT);cam.lookAt(camLook)}
const spotFor=st=>SPOT[st]||SPOT[2];
let simT=0;
function frame(){requestAnimationFrame(frame);step(Math.min(clock.getDelta(),.05));R3.render(scene,cam)}
function step(dt){simT+=dt;const t=simT,st=S.st;
 const dist=camTarget(st);let snap=false;
 if(st===0&&S.enterT>0){S.enterT+=dt;const k=ease(S.enterT/1.3);camT.set(OX,lerp(camT.y,1.45*SFK,k),lerp(camT.z,-3.2*SFK,k));lookT.set(OX,lerp(lookT.y,1.4*SFK,k),lerp(0,-7.4*SFK,k));snap=true;
  if(S.enterT>.9&&!S.ph.fade){S.ph.fade=1;fadeEl.classList.add('on')}
  if(S.enterT>1.3){go(1);snapCam();setTimeout(()=>fadeEl.classList.remove('on'),80);return}}
 if(snap){cam.position.copy(camT);camLook.copy(lookT)}else{cam.position.lerp(camT,Math.min(1,dt*2.4));camLook.lerp(lookT,Math.min(1,dt*2.4))}cam.lookAt(camLook);
 scene.fog.near=dist+3;scene.fog.far=dist+18;mallTick(dt,st);
 sun.position.set(cam.position.x+5,7,4.5);sunT.position.set(cam.position.x,0,-.5);
 if(holding&&st===4){S.stuff=Math.min(100,S.stuff+dt*42);pedBtn.position.y=-.012;if(Math.random()<.6){const m=new THREE.Mesh(SPH,furM('#ffffff'));m.scale.setScalar(rnd(.022,.034));scene.add(m);travelers.push({m,t:0})}
  if(S.stuff>=100){holding=false;stopSound();chime();pedLab.visible=false;burst(T_FLUFF,active.g.position.clone().add(V(0,.15,0)),18,.4,.08);toast(`Perfectly ${FIRM[S.firm].l.toLowerCase()}!`);hud();setTimeout(()=>S.st===4&&go(5),900)}else if(S.stuff>0&&!S.ph.stuffing){S.ph.stuffing=1;hud()}}else pedBtn.position.y=.01;
 if(holding&&st===5){S.clean=Math.min(100,S.clean+dt*65);for(const hd of HEADS)for(let i=0;i<2;i++)puff(Math.random()<.75?T_BUB:T_STAR,V(hd.x+rnd(-.07,.07),1.73,-.76+rnd(-.07,.07)),V(-hd.s*rnd(.1,.3),rnd(-.8,-.5),rnd(.05,.25)),1.1,rnd(.025,.05))}
 if(st===5&&S.clean>=100&&!S.ph.clean){S.ph.clean=1;holding=false;stopSound();nozLab.visible=false;chime();toast('Fresh and fluffy!');hud();setTimeout(()=>S.st===5&&go(6),900)}
 meter(st===2&&S.phase==='rub'?S.warmth:st===4&&S.stuff<100?S.stuff:st===5&&S.clean<100?S.clean:null);
 /* heart station */
 if(S.heart>=0){const m=hearts[S.heart].m,mat=m.material;
  if(S.tucked)m.visible=false;else{let sz=.1;
   if(S.phase==='tuck'){S.tuckT+=dt;const k=ease(S.tuckT/.9),chest=active.hole.getWorldPosition(V(0,0,0));m.position.copy(S.tuck0).lerp(chest,k);m.position.y+=Math.sin(k*Math.PI)*.08;sz=lerp(.1,.006,k);
    if(S.tuckT>.9){S.tucked=true;S.sewT=0;PLAY.beat();burst(T_HEART,chest,26,.45,.05);active.squish=1;toast('Heart is in!');setTimeout(()=>S.st===2&&go(3),900)}}
   else if(S.phase==='drop'&&S.dragTo)m.position.lerp(S.dragTo,Math.min(1,dt*14));
   else m.position.lerp(HFRONT,Math.min(1,dt*4));
   S.hsz=S.phase==='tuck'?sz:lerp(S.hsz||.04,sz,Math.min(1,dt*5));S.pulse=Math.max(0,(S.pulse||0)-dt*1.5);m.scale.setScalar(S.hsz*(1+S.pulse*.18));m.rotation.set(0,0,0);
   mat.emissiveIntensity=S.warmth*.0045+S.pulse*.3+(S.phase==='drop'?.15:0)}}
 /* sound station */
 if(st===3&&S.podM){if(S.podDrag)S.podM.position.lerp(S.podDrag,Math.min(1,dt*16));else if(S.podTo){S.podM.position.lerp(S.podTo,Math.min(1,dt*9));S.podM.rotation.set(0,0,0)}}
 if(st===3&&S.sphase==='scanning'){S.scanT+=dt;beam.visible=true;beam.position.z=-.42+Math.sin(S.scanT*20)*.12;scanGlow.material.color.set('#ff4040');
  if(!S.ph.beep){S.ph.beep=1;beep()}
  if(S.scanT>.3){beam.visible=false;scanGlow.material.color.set('#c4262c');S.sphase=S.snd==='rec'?'record':'load';S.loadT=0;drawSound();hud()}}
 if(st===3&&S.sphase==='load'){S.loadT+=dt;drawSound();if(S.loadT>.5){if(!S.podM){S.podM=pod();S.podM.position.set(PSLOT.x,1.0,PSLOT.z);scene.add(S.podM)}S.sphase='fly';S.flyT=0;S.flyFrom=S.podM.position.clone();S.podTo=null}}
 if(st===3&&S.sphase==='fly'){S.flyT+=dt;const k=ease(S.flyT/.45),tgt=active.g.position.clone().add(V(0,.06,0));S.podM.position.copy(S.flyFrom).lerp(tgt,k);S.podM.position.y+=Math.sin(k*Math.PI)*.15;S.podM.scale.setScalar(1-k*.8);
  if(S.flyT>.45){S.podM.visible=false;S.sphase='done';S.sndDone=true;slotRing.material.color.set('#7fbf2a');burst(T_NOTE,tgt,10,.35,.05);burst(T_HEART,tgt,10,.35,.04);active.squish=1;playFriend();drawSound();toast('Sound saved!');hud();setTimeout(()=>S.st===3&&go(4),1000)}}
 if(recProc){drawSound();if(AC.currentTime-recProc.t0>4)recStop()}
 if(VOICE&&VOICE.hold){drawSound();if(performance.now()-VOICE.t0>8000)voiceStop()}
 /* name station */
 if(st===7&&S.printing){S.printT+=dt;const k=ease(S.printT/.7);paper.visible=true;paper.position.z=lerp(.1,.2,k);
  if(S.printT>.8&&!S.printed){S.printed=true;drawTag();chime();active.squish=1;burst(T_STAR,active.g.position.clone().add(V(0,.1,0)),12,.35,.045);toast(`Hi, ${S.name}!`);hud()}
  if(S.printT>1.4){S.printing=false;paper.visible=false;go(8)}}
 fluffs.forEach((f,i)=>{const amp=holding&&st===4?.06:0,o=f.userData.o;f.position.set(o.x+Math.sin(t*9+i)*amp,o.y+Math.cos(t*11+i*2)*amp,o.z+Math.sin(t*7+i*3)*amp);f.visible=st!==4||i/fluffs.length>=S.stuff/115});
 for(let i=travelers.length-1;i>=0;i--){const tr=travelers[i];tr.t+=dt*1.6;if(tr.t>=1){scene.remove(tr.m);travelers.splice(i,1);continue}tubeCurve.getPoint(tr.t,tr.m.position)}
 for(const k in shopItems){const g=shopItems[k],on=S[ITEMS[k].slot]===k;g.position.z=g.userData.base.z+(on?.06:0);g.visible=!on}
 if(active&&active.hole&&S.tucked){S.sewT+=dt;const k=ease(S.sewT/.6);active.hole.scale.set(1,1-k*.97,1);if(k>=1)active.hole.visible=false}
 if(active){const c=active,A=c.A,sc=CH[c.id].sc*K;
  const p=ease(S.stuff/100),Fm=FIRM[S.firm];c.squish=Math.max(0,c.squish-dt*2.2);const sq=Math.sin(c.squish*Math.PI*3)*c.squish*Fm.w;
  const lay=1-ease(Math.min(1,p*1.6));c.body.scale.set(lerp(1.1,Fm.s,p)*(1+sq),lerp(.94,Fm.s,p)*(1-sq),lerp(.06,Fm.s,p)*(1+sq));c.body.rotation.x=-lay*Math.PI/2;c.body.position.set(0,lay*.08,lay*A.h*.5);
  if(st===8&&S.packing){S.homeT+=dt;const h=S.homeT,k=ease(h/1.1),fitS=BS*Math.min(WY/A.faceY,(BH-.15)/A.h,(BW*.45)/A.w)*.98;
   c.g.position.copy(S.home0).lerp(V(BOXP.x,BOXP.y+.04*BS,BOXP.z),k);c.g.position.y+=Math.sin(k*Math.PI)*.45;c.g.scale.setScalar(lerp(S.homeS,fitS,k));S.rot=lerp(S.rot,0,Math.min(1,dt*5));
   setFlaps(ease((h-1.3)/.9));
   if(h>2.4&&!S.done){S.done=true;PLAY.lullaby();burst(T_HEART,V(BOXP.x,1.75,.2),26,.45,.06);burst(T_STAR,V(BOXP.x,1.75,.2),12,.4,.05);hud();setTimeout(showCert,900)}}
  else{const tgt=spotFor(st);const kk=Math.min(1,dt*2.6);c.g.position.x=lerp(c.g.position.x,tgt.x,kk);c.g.position.z=lerp(c.g.position.z,tgt.z,kk);const far=Math.abs(c.g.position.x-tgt.x);c.g.position.y=lerp(c.g.position.y,tgt.y+Math.min(.5,far*.15),Math.min(1,dt*4));c.g.scale.setScalar(c.g.scale.x+(sc-c.g.scale.x)*Math.min(1,dt*3))}
  c.g.rotation.y=S.rot}
 for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.life-=dt;if(q.life<=0){scene.remove(q.s);q.s.material.dispose();parts.splice(i,1);continue}q.vel.y-=q.grav*dt;q.s.position.addScaledVector(q.vel,dt);q.s.material.opacity=Math.min(1,q.life/q.max*2.2)}
}
$('#mute').addEventListener('click',()=>{ac();startMusic();setMuted(!MUTED)});setMuted(MUTED);relabelFirm();resize();go(0);drawSound();drawName();snapCam();frame();
if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('900 40px Kabel'),document.fonts.load('40px Aklatan')]).then(()=>{SIGNS.forEach(f=>f());LABELS.forEach(drawLabel);drawSound();drawName();drawTag()}).catch(()=>{});
}
