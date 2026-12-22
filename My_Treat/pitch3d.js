'use strict';
// Decorative WebGL for the pitch deck. Every figure stays in the HTML, so a missing GPU or reduced motion loses nothing.
function pitchWorlds(root){
 const none={drift(){},demand(){},pulse(){},stop(){}};
 const T=window.THREE;
 if(!root||!T||!window.WebGL2RenderingContext)return none;
 const still=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const intro=root.querySelector('.pcIntro'),math=root.querySelector('.pcMath');
 const hero=glLayer(intro,intro?.querySelector('.pc3d'),heroWorld(intro),still);
 const ring=glLayer(math,math?.querySelector('.pcPulse'),ringWorld(),still);
 if(ring)math.classList.add('pcLive');
 return {
  drift(d){if(hero){hero.world.drift(d);hero.refresh()}},
  demand(busy){if(ring){ring.world.demand(busy);ring.refresh()}},
  pulse(){if(ring){ring.world.pulse();ring.refresh()}},
  stop(){hero?.stop();ring?.stop();math?.classList.remove('pcLive')}
 };
}

// One renderer per layer: resize, pause offscreen, render a single frame for reduced motion, dispose on exit.
function glLayer(node,canvas,build,still){
 if(!node||!canvas)return null;
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)return null;
 const T=window.THREE;
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
 const world=build(renderer,node);
 let raf=0,visible=true,prev=0;
 const frame=t=>{const dt=Math.min(.05,prev?(t-prev)/1000:0);prev=t;world.tick(t/1000,dt,still);renderer.render(world.scene,world.camera)};
 const loop=t=>{raf=0;if(!visible)return;frame(t);if(!still&&world.busy(t/1000))raf=requestAnimationFrame(loop)};
 const wake=()=>{if(!raf&&visible)raf=requestAnimationFrame(loop)};
 const size=()=>{
  const w=node.clientWidth,h=node.clientHeight;if(!w||!h)return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.setSize(w,h,false);world.resize(w,h);wake();
 };
 const io=window.IntersectionObserver?new IntersectionObserver(([e])=>{
  visible=e.isIntersecting;prev=0;
  if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}
 }):null;
 const ro=window.ResizeObserver?new ResizeObserver(size):null;
 io?.observe(node);ro?.observe(node);window.addEventListener('resize',size);size();
 return {world,refresh:wake,stop(){
  io?.disconnect();ro?.disconnect();if(raf)cancelAnimationFrame(raf);window.removeEventListener('resize',size);
  world.dispose();renderer.dispose();
 }};
}

// A soft studio for glossy reflections without loading an HDR file.
function studioLight(renderer){
 const T=window.THREE,scene=new T.Scene(),pm=new T.PMREMGenerator(renderer),parts=[];
 const box=(color,w,h,d,x,y,z,glow=1)=>{
  const g=new T.BoxGeometry(w,h,d),m=new T.MeshBasicMaterial({color,side:w>9?T.BackSide:T.FrontSide});
  m.color.multiplyScalar(glow);parts.push(g,m);
  const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);scene.add(mesh);
 };
 box(0xfff3e6,10,10,10,0,0,0);
 box(0xffffff,6,.2,3,0,4.6,0,7);
 box(0xff8a4c,.2,4,6,-4.6,0,0,3);
 box(0xffc2d6,.2,3,4,4.6,.5,0,2.2);
 box(0xffffff,4,3,.2,0,0,4.6,2.5);
 const env=pm.fromScene(scene,.04).texture;
 pm.dispose();parts.forEach(p=>p.dispose());
 return env;
}

function heroWorld(node){
 return renderer=>{
  const T=window.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,60),trash=[];
  camera.position.set(0,0,15);
  const env=studioLight(renderer);scene.environment=env;trash.push(env);
  const key=new T.DirectionalLight(0xffffff,1.4);key.position.set(-5,7,9);scene.add(key,new T.HemisphereLight(0xfff4e8,0xffa070,.5));
  const keep=x=>{trash.push(x);return x};
  const gloss=(color,o={})=>keep(new T.MeshPhysicalMaterial({color,roughness:.22,clearcoat:1,clearcoatRoughness:.12,...o}));

  // Shapes
  const face=coinFace(T);trash.push(face);
  const coinGeo=keep(new T.CylinderGeometry(.62,.62,.14,64));
  const coinMats=[gloss(0xf2a922,{metalness:.9,roughness:.25,clearcoat:.4}),keep(new T.MeshPhysicalMaterial({map:face,metalness:.75,roughness:.3,clearcoat:.6})),keep(new T.MeshPhysicalMaterial({map:face,metalness:.75,roughness:.3,clearcoat:.6}))];
  const starShape=new T.Shape();
  for(let i=0;i<10;i++){const r=i%2?.24:.6,a=i/10*Math.PI*2+Math.PI/2;i?starShape.lineTo(Math.cos(a)*r,Math.sin(a)*r):starShape.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
  const starGeo=keep(new T.ExtrudeGeometry(starShape,{depth:.16,bevelEnabled:true,bevelThickness:.07,bevelSize:.06,bevelSegments:3}));starGeo.center();
  const donutGeo=keep(new T.TorusGeometry(.46,.22,28,64)),sprinkleGeo=keep(new T.CapsuleGeometry(.025,.1,3,6));
  const candyGeo=keep(new T.CapsuleGeometry(.17,.46,10,20));
  const boxGeo=keep(new T.BoxGeometry(.78,.78,.78,1,1,1)),bandGeo=keep(new T.BoxGeometry(.8,.8,.16)),bowGeo=keep(new T.TorusGeometry(.13,.05,10,24));
  const sprinkleMats=[0xffffff,0xffd23f,0x3fd0a2,0x8e6bff].map(c=>gloss(c,{roughness:.4}));

  const make={
   coin(){const g=new T.Group(),m=new T.Mesh(coinGeo,coinMats);m.rotation.x=Math.PI/2;g.add(m);g.userData.spin=[0,1.1,0];return g},
   star(){const m=new T.Mesh(starGeo,gloss(0xffcc33,{metalness:.25}));m.userData.spin=[0,0,.6];return m},
   donut(){
    const g=new T.Group();g.add(new T.Mesh(donutGeo,gloss(0xff7aa8)));
    for(let k=0;k<26;k++){
     const u=k*2.399,v=.35+(k*.618%1)*1.6,R=.46,r=.225,s=new T.Mesh(sprinkleGeo,sprinkleMats[k%4]);
     s.position.set((R+r*Math.cos(v))*Math.cos(u),(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v));
     s.rotation.set(u,v,k);g.add(s);
    }
    g.userData.spin=[.25,.5,0];return g;
   },
   candy(c){const m=new T.Mesh(candyGeo,gloss(c));m.userData.spin=[.4,0,.7];return m},
   gift(){
    const g=new T.Group(),ribbon=gloss(0xfff6e8,{roughness:.35});
    g.add(new T.Mesh(boxGeo,gloss(0xff5200,{roughness:.3})));
    const a=new T.Mesh(bandGeo,ribbon),b=new T.Mesh(bandGeo,ribbon);a.scale.set(1.02,1.02,1);b.rotation.y=Math.PI/2;b.scale.set(1.02,1.02,1);g.add(a,b);
    [-1,1].forEach(side=>{const bow=new T.Mesh(bowGeo,ribbon);bow.position.set(side*.13,.46,0);bow.rotation.set(Math.PI/2,0,side*.5);g.add(bow)});
    g.userData.spin=[.3,.6,0];return g;
   }
  };
  // Normalised screen anchors that avoid the headline and the photo.
  const spots=[
   ['coin',-.99,.99,-5,.75],['star',-.5,.93,-3,.8],['candy',-.02,.84,-2,1,0x3fd0a2],['coin',.04,-.12,.5,1.05],
   ['donut',-.12,-.82,-1,1.05],['gift',-.9,-.74,0,.85],['coin',-.6,-.96,-4,.8],['candy',.97,.12,-1,.9,0x8e6bff],
   ['donut',.93,-.86,-.5,.8],['coin',.48,.96,-3,.85],['star',.42,-.97,-2,.85],['candy',-.33,.97,-5,.8,0xffd23f],['gift',.98,.84,-2,.7]
  ];
  const crowd=new T.Group();scene.add(crowd);
  const items=spots.map(([kind,nx,ny,z,scale,color],i)=>{
   const o=make[kind](color);o.userData={...o.userData,nx,ny,z,scale,phase:i*1.7};
   o.rotation.set(i*.6,i*1.1,i*.3);crowd.add(o);return o;
  });
  let aim=[0,0],drift=0,narrow=false,burst=0;
  node.addEventListener('pointermove',e=>{const r=node.getBoundingClientRect();aim=[(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5]});
  node.addEventListener('pointerleave',()=>aim=[0,0]);
  node.addEventListener('pointerdown',()=>burst=1);
  return {scene,camera,
   resize(w,h){
    camera.aspect=w/h;camera.updateProjectionMatrix();narrow=w<760;
    const tan=Math.tan(camera.fov*Math.PI/360);
    for(const o of items){
     const {nx,ny,z,scale}=o.userData,hh=tan*(camera.position.z-z),hw=hh*camera.aspect;
     o.userData.base=new T.Vector3(nx*hw*(narrow?.94:.9),ny*hh*(narrow?.94:.86),z);
     o.scale.setScalar(scale*(narrow?.62:1));o.visible=!narrow||Math.abs(nx)>.8;
    }
   },
   drift(d){drift=d},
   busy(){return true},
   tick(t,dt,still){
    burst*=.94;
    camera.position.x+=(aim[0]*1.6-camera.position.x)*(still?1:.05);
    camera.position.y+=(-aim[1]*1.1-camera.position.y)*(still?1:.05);
    camera.lookAt(0,0,0);
    crowd.position.y=drift*3.2;crowd.rotation.z=drift*.08;
    for(const o of items){
     const {base,phase,spin}=o.userData;if(!base)continue;
     const wave=still?0:Math.sin(t*.9+phase);
     o.position.set(base.x*(1+burst*.1),base.y*(1+burst*.1)+wave*.16,base.z);
     if(!still){o.rotation.x+=spin[0]*dt;o.rotation.y+=spin[1]*dt;o.rotation.z+=spin[2]*dt}
    }
   },
   dispose(){trash.forEach(x=>x.dispose())}
  };
 };
}

function coinFace(T){
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d'),shine=g.createRadialGradient(96,84,8,128,128,132);
 shine.addColorStop(0,'#fff3c4');shine.addColorStop(.55,'#ffc23a');shine.addColorStop(1,'#e48d06');
 g.fillStyle=shine;g.fillRect(0,0,256,256);
 g.strokeStyle='#d08004';g.lineWidth=9;g.beginPath();g.arc(128,128,106,0,Math.PI*2);g.stroke();
 g.fillStyle='#b86b00';g.font='800 148px -apple-system,"Segoe UI",Helvetica,Arial,sans-serif';
 g.textAlign='center';g.textBaseline='middle';g.fillText('₹',128,136);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 tex.center.set(.5,.5);tex.rotation=Math.PI/2;
 return tex;
}

// Each dot is one local order. The inner ring is a usual sitting of 40; busier sittings spill into the outer ring.
function ringWorld(){
 return (renderer,node)=>{
  const T=window.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,80),trash=[];
  const usual=40,extra=20,total=usual+extra;
  const pos=new Float32Array(total*3),col=new Float32Array(total*3),goal=new Float32Array(total*3);
  for(let i=0;i<total;i++){
   const outer=i>=usual,k=outer?i-usual+.5:i,n=outer?extra:usual,a=k/n*Math.PI*2,r=outer?7:6;
   pos.set([Math.cos(a)*r,outer?.35*Math.sin(a*3):0,Math.sin(a)*r],i*3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3));
  const dot=document.createElement('canvas');dot.width=dot.height=64;
  const d=dot.getContext('2d'),glow=d.createRadialGradient(32,32,0,32,32,32);
  glow.addColorStop(0,'rgba(255,255,255,1)');glow.addColorStop(.28,'rgba(255,255,255,.9)');glow.addColorStop(1,'rgba(255,255,255,0)');
  d.fillStyle=glow;d.fillRect(0,0,64,64);
  const sprite=new T.CanvasTexture(dot);
  // Add light without writing canvas alpha, so unlit dots vanish instead of compositing as dark spots.
  const mat=new T.PointsMaterial({size:.9,map:sprite,vertexColors:true,transparent:true,depthWrite:false,blending:T.CustomBlending,
   blendEquation:T.AddEquation,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
  const loop=r=>{const g=new T.BufferGeometry().setFromPoints(Array.from({length:129},(_,i)=>new T.Vector3(Math.cos(i/128*Math.PI*2)*r,0,Math.sin(i/128*Math.PI*2)*r)));trash.push(g);return g};
  const usualLine=new T.LineBasicMaterial({color:0x6b6880,transparent:true,opacity:.55});
  const spillLine=new T.LineDashedMaterial({color:0xff965e,dashSize:.3,gapSize:.3,transparent:true,opacity:0});
  const inner=new T.Line(loop(6),usualLine),outer=new T.Line(loop(7),spillLine);outer.computeLineDistances();
  const spin=new T.Group();spin.add(new T.Points(geo,mat),inner,outer);
  const tilt=new T.Group();tilt.rotation.set(.85,0,-.1);tilt.add(spin);scene.add(tilt);
  trash.push(geo,sprite,mat,usualLine,spillLine);
  const lit=[1,.42,.16],empty=[.2,.19,.27],off=[0,0,0];
  let busy=false,burst=0,speed=.12,settle=1;
  const target=()=>{
   for(let i=0;i<total;i++)goal.set(i<usual?(busy||i<30?lit:empty):(busy?lit:off),i*3);
   settle=1;
  };
  target();col.set(goal);
  return {scene,camera,
   // Centre the ring on the bill card so the dots orbit behind it, never over the copy.
   resize(w,h){
    camera.aspect=w/h;camera.position.set(0,0,20);camera.lookAt(0,0,0);camera.updateProjectionMatrix();
    const card=node.querySelector('.pcLedger'),box=node.getBoundingClientRect(),r=card?.getBoundingClientRect();
    const hh=Math.tan(camera.fov*Math.PI/360)*20,hw=hh*camera.aspect;
    const cx=r?r.left-box.left+r.width/2:w*.7,cy=r?r.top-box.top+r.height/2:h/2;
    const reach=Math.min(r?r.width/2+42:w*.3,w*.42);
    tilt.position.set((cx/w*2-1)*hw,-(cy/h*2-1)*hh,0);
    tilt.scale.setScalar(reach/(w/2)*hw/6);tilt.visible=w>=760;
   },
   demand(b){busy=b;target()},
   pulse(){burst=1;settle=1},
   busy(){return true},
   tick(t,dt,still){
    speed+=((busy?.42:.12)-speed)*(still?1:.04);
    if(!still)spin.rotation.y+=speed*dt;
    burst*=.93;spin.scale.setScalar(1+burst*.12);mat.size=.9+burst*.6;
    spillLine.opacity+=((busy?.5:0)-spillLine.opacity)*(still?1:.06);
    if(settle>.001){
     const k=still?1:.08;settle=0;
     for(let i=0;i<col.length;i++){const gap=goal[i]-col[i];col[i]+=gap*k;settle=Math.max(settle,Math.abs(gap))}
     geo.attributes.color.needsUpdate=true;
    }
   },
   dispose(){trash.forEach(x=>x.dispose())}
  };
 };
}
