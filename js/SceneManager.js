import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export class SceneManager{
  constructor(canvas){
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x030407);this.scene.fog=new THREE.FogExp2(0x050609,.055);
    this.camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,90);this.camera.position.set(0,1.65,7);
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));this.renderer.setSize(innerWidth,innerHeight);
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;
    this.clock=new THREE.Clock();this.colliders=[];this.interactables=[];this.lights=[];this.flashlightOn=false;
    this.flashlight=new THREE.SpotLight(0xffe6c2,0,18,Math.PI/7,.45,1.5);this.flashlight.castShadow=true;this.flashlight.shadow.mapSize.set(512,512);
    this.camera.add(this.flashlight);this.flashlight.position.set(0,0,0);this.flashlight.target.position.set(0,0,-1);this.camera.add(this.flashlight.target);
    this.scene.add(this.camera);this.buildWorld();window.addEventListener('resize',()=>this.resize());
  }
  material(color,roughness=.92,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
  box(name,pos,size,mat,collide=true,radius=.06){
    const geo=new RoundedBoxGeometry(size[0],size[1],size[2],3,radius),mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;this.scene.add(mesh);
    if(collide)this.colliders.push({min:new THREE.Vector3(pos[0]-size[0]/2,pos[1]-size[1]/2,pos[2]-size[2]/2),max:new THREE.Vector3(pos[0]+size[0]/2,pos[1]+size[1]/2,pos[2]+size[2]/2)});
    return mesh;
  }
  buildWorld(){
    const wall=this.material(0x343238),floor=this.material(0x242329),wood=this.material(0x382b27),rust=this.material(0x552b2d);
    this.box('floor',[0,-.18,0],[18,.35,22],floor,false);
    this.box('ceiling',[0,3.7,0],[18,.25,22],this.material(0x17171b),false);
    // Outer shell and internal partitions; corridor joins the puzzle rooms.
    [[0,1.8,-11,18,.35],[0,1.8,11,18,.35],[-9,1.8,0,.35,22],[9,1.8,0,.35,22],
     [-3.2,1.8,-4,.25,7],[3.2,1.8,-4,.25,7],[-3.2,1.8,4,.25,7],[3.2,1.8,4,.25,7]].forEach(([x,y,z,w,d])=>this.box('wall',[x,y,z],[w,3.6,d],wall,true,.09));
    // Furniture
    this.box('bed',[6,0.55,-7],[2.8,.65,1.8],wood,true,.16);this.box('cabinet',[-6,1,-7],[1.5,2,1],wood,true,.12);
    this.box('desk',[6,0.9,7],[2.3,1.5,.8],wood,true,.12);
    this.addLamp(-6,2.8,-7);this.addLamp(6,2.8,-7);this.addLamp(0,2.9,0);this.addLamp(-6,2.8,7);this.addLamp(6,2.8,7);
    this.addDoor('الباب الغربي',[-3.2,1.25,0],[.18,2.5,1.5],'west-door');
    this.addDoor('باب الهروب',[0,1.25,-10.7],[2,2.5,.18],'exit-door');
    this.addKey([5,1.1,6]);
    this.addRomanPuzzle();this.addMirrorPuzzle();this.addPictures();this.addAudioClues();this.addLightsPuzzle();
    const amb=new THREE.AmbientLight(0x1a1a2e,.12);this.scene.add(amb);
    const moon=new THREE.DirectionalLight(0x59627c,.22);moon.position.set(-4,8,3);moon.castShadow=true;this.scene.add(moon);
  }
  addLamp(x,y,z){
    const lamp=this.box('lamp',[x,y,z],[.35,.22,.35],this.material(0x75604b),false,.07);
    const light=new THREE.PointLight(0xffbd83,.75,7,2);light.position.set(x,y-.2,z);light.castShadow=true;this.scene.add(light);this.lights.push({light,base:.75,phase:Math.random()*8});
  }
  addDoor(label,pos,size,id){
    const mesh=this.box(id,pos,size,this.material(0x35201e),false,.08);
    this.interactables.push({id,label,mesh,type:'door',locked:true,open:false});
  }
  addKey(pos){
    const mesh=new THREE.Mesh(new THREE.TorusGeometry(.18,.045,8,18),this.material(0xc49a50,.35,.7));mesh.position.set(...pos);mesh.rotation.x=Math.PI/2;this.scene.add(mesh);
    this.interactables.push({id:'first-key',label:'التقط المفتاح الصدئ',mesh,type:'key',taken:false});
  }
  addRomanPuzzle(){
    const vals=['IV','IX','II','VII'];vals.forEach((v,i)=>this.addSign(v,[-7+i*1.25,1.8,-10.7],0));
    const pad=this.box('roman-keypad',[-6,1.1,-5.8],[.7,.8,.12],this.material(0x17191c),false);
    this.interactables.push({id:'roman-pad',label:'افحص لوحة الأرقام',mesh:pad,type:'puzzle',puzzle:'roman'});
  }
  addMirrorPuzzle(){
    for(let i=0;i<3;i++){const m=this.box('mirror-'+i,[5+i*1.1,1.65,-9.8],[.8,1.5,.09],this.material(i===1?0x64717b:0x272c31,.12,.7),false,.04);m.userData.mirror=i;}
    const box=this.box('mirror-lock',[7,1,-5.7],[.8,.7,.6],this.material(0x493a2e),false);
    this.interactables.push({id:'mirror-lock',label:'افحص صندوق المرايا',mesh:box,type:'puzzle',puzzle:'mirror'});
  }
  addPictures(){
    for(let i=0;i<6;i++){const p=this.box('picture-'+i,[-7+i*1.25,1.7,10.7],[.65,.9,.1],this.material([0x413a38,0x34383c,0x493b35][i%3]),false);p.rotation.z=(i%2?Math.PI:0);}
    const frame=this.box('picture-frame',[-6,1,7.8],[.8,.8,.15],this.material(0x292327),false);
    this.interactables.push({id:'picture-puzzle',label:'رتّب الصور المبعثرة',mesh:frame,type:'puzzle',puzzle:'pictures'});
  }
  addAudioClues(){
    const obj=this.box('whisper-source',[6,1.2,2],[.35,.35,.35],this.material(0x242428),false);
    this.interactables.push({id:'audio-puzzle',label:'استمع إلى الهمسات',mesh:obj,type:'puzzle',puzzle:'audio'});
  }
  addLightsPuzzle(){
    this.interactables.push({id:'light-puzzle',label:'افحص لوحة المصابيح',mesh:this.box('light-panel',[0,1.1,6],[.7,.8,.12],this.material(0x25252a),false),type:'puzzle',puzzle:'lights'});
  }
  addSign(text,pos,rot=0){
    const c=document.createElement('canvas');c.width=512;c.height=160;const ctx=c.getContext('2d');
    ctx.clearRect(0,0,512,160);ctx.shadowColor='#9d1019';ctx.shadowBlur=18;ctx.fillStyle='#a83238';ctx.font='bold 58px serif';ctx.textAlign='center';ctx.fillText(text,256,100);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide});
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.5),mat);plane.position.set(...pos);plane.rotation.y=rot;this.scene.add(plane);
  }
  toggleFlashlight(){this.flashlightOn=!this.flashlightOn;this.flashlight.intensity=this.flashlightOn?38:0;}
  update(dt,t){this.lights.forEach(o=>{o.phase+=dt;o.light.intensity=o.base*(.78+.22*Math.sin(o.phase*3))*(Math.random()>.997?.15:1);});this.renderer.render(this.scene,this.camera);}
  resize(){this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix();this.renderer.setSize(innerWidth,innerHeight);this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));}
  resetWorld(){this.interactables.forEach(o=>{if(o.type==='door'){o.locked=true;o.open=false;o.mesh.visible=true;}if(o.type==='key'){o.taken=false;o.mesh.visible=true;}});this.toggleFlashlight();this.toggleFlashlight();}
}
