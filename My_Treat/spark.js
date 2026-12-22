'use strict';
// Small geometry and one light rig. The food art, shadows and accessible controls are independent of WebGL.
function celebrate(node){
  if(!node||!window.THREE||!window.WebGL2RenderingContext||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return ()=>{};
  const T=window.THREE,canvas=node.querySelector('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});if(!context)return ()=>{};
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,5,-5,.1,40);
  camera.position.z=12;
  const sun=new T.DirectionalLight(0xfff0d8,3.1);sun.position.set(-3,8,9);scene.add(sun,new T.HemisphereLight(0xffffff,0xffcec3,2));
  const group=new T.Group();scene.add(group);
  const colors=[0xff6625,0xffb019,0x39b990,0xe55c92,0x8862dd].map(color=>new T.MeshStandardMaterial({color,roughness:.35}));
  const ribbon=[];
  for(let i=0;i<=54;i++)ribbon.push(new T.Vector3(.21*Math.sin(i*.23),i/42-.64,.2*Math.cos(i*.23)));
  const geos=[new T.TubeGeometry(new T.CatmullRomCurve3(ribbon),60,.046,5,false),new T.BoxGeometry(.16,.36,.06),new T.TorusGeometry(.15,.055,8,25),new T.OctahedronGeometry(.2)];
  for(let j=0;j<24;j++){
    const a=j*2.4,g=new T.Mesh(geos[j%7===0?0:1+j%3],colors[j%5]);
    g.position.set((4+j%3*.58)*Math.cos(a),(3.4+j%4*.35)*Math.sin(a),1+Math.sin(j));
    g.userData=g.position.clone();g.rotation.set(a*.07,a*.13,a);
    group.add(g);
  }
  let x=0,y=0,pulse=0,raf=0,last=-100,visible=true;
  const move=e=>{const r=node.getBoundingClientRect();x=(e.clientX-r.left)/r.width-.5;y=(e.clientY-r.top)/r.height-.5};
  const reset=()=>{x=0;y=0};
  node.onpointermove=move;node.onpointerleave=reset;node.onpointerdown=()=>pulse=1;
  function resize(){renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.setSize(node.clientWidth,node.clientHeight,false)}
  resize();window.addEventListener('resize',resize);
  function draw(t){
    if(!visible)return;
    raf=requestAnimationFrame(draw);if(t-last<33)return;last=t;
    group.rotation.y+=(x*.36-group.rotation.y)*.08;group.rotation.x+=(y*.42-group.rotation.x)*.08;
    pulse*=.92;
    group.children.forEach((g,i)=>{
      g.rotation.y+=.016;g.rotation.x+=.008;
      g.position.x=g.userData.x*(1+pulse*.16);
      g.position.y=g.userData.y*(1+pulse*.17)+Math.sin(t/750+i)*.21;
    });
    renderer.render(scene,camera);
  }
  const observer=window.IntersectionObserver?new IntersectionObserver(([entry])=>{
    if(visible===entry.isIntersecting)return;visible=entry.isIntersecting;
    if(!visible)cancelAnimationFrame(raf);else draw(performance.now());
  }):null;
  observer?.observe(node);draw(0);
  return ()=>{observer?.disconnect();cancelAnimationFrame(raf);window.removeEventListener('resize',resize);[...colors,...geos].forEach(m=>m.dispose());renderer.dispose()};
}
