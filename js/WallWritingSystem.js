import * as THREE from 'three';
export class WallWritingSystem{
  constructor(scene,hud){this.scene=scene;this.hud=hud;this.writings=[];this.messages=['إنه خلفك','لا تنظر للخلف','لن تخرج من هنا','الوقت ينفد','هم يراقبونك','الغرفة 13 ملعونة','اقتل النور','اتبع الدم','لا تثق بالمرايا','٤-٩-٢'];this.create();}
  create(){
    const spots=[[-8,1.9,-5,Math.PI/2],[8,1.8,-2,-Math.PI/2],[-8,1.8,5,Math.PI/2],[8,1.8,7,-Math.PI/2],[0,2,10,0],[0,1.9,-10,Math.PI]];
    spots.forEach((s,i)=>{const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.clearRect(0,0,512,160);x.shadowColor='#b20d18';x.shadowBlur=24;x.fillStyle='#9e252b';x.font='bold 54px serif';x.textAlign='center';x.fillText(this.messages[(i+Math.floor(Math.random()*this.messages.length))%this.messages.length],256,95);const tex=new THREE.CanvasTexture(c);const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.7),m);mesh.position.set(s[0],s[1],s[2]);mesh.rotation.y=s[3];mesh.visible=false;this.scene.scene.add(mesh);this.writings.push({mesh,shown:false,phase:Math.random()*8});});
  }
  update(dt,pos){this.writings.forEach(w=>{const d=w.mesh.position.distanceTo(pos);if(d<5)w.shown=true;w.mesh.visible=w.shown;w.phase+=dt;if(w.shown)w.mesh.material.opacity=.72+.28*Math.sin(w.phase*4);});}
  reset(){this.writings.forEach(w=>{w.shown=false;w.mesh.visible=false;});}
}
