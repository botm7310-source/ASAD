import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import * as THREE from 'three';
export class PlayerController{
  constructor(camera,physics,dom){
    this.camera=camera;this.physics=physics;this.controls=new PointerLockControls(camera,dom);
    this.keys=new Set();this.velocity=new THREE.Vector3();this.stamina=100;this.walkSpeed=3.5;this.runSpeed=6.5;this.bob=0;this.onInteract=null;this.onFlashlight=null;this.onDamage=null;
    this.touchEnabled=window.matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
    this.touchMove={x:0,y:0};
    window.addEventListener('keydown',e=>{this.keys.add(e.code);if(e.code==='KeyE')this.onInteract?.();if(e.code==='KeyF')this.onFlashlight?.();});
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    if(this.touchEnabled)this.bindTouchControls(dom);
  }
  bindTouchControls(dom){
    let lookPointer=null,lastX=0,lastY=0;
    dom.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch')return;
      lookPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;dom.setPointerCapture(e.pointerId);
    });
    dom.addEventListener('pointermove',e=>{
      if(e.pointerId!==lookPointer)return;
      const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;
      this.camera.rotation.order='YXZ';
      this.camera.rotation.y-=dx*.005;
      this.camera.rotation.x=THREE.MathUtils.clamp(this.camera.rotation.x-dy*.005,-Math.PI/2,Math.PI/2);
    });
    const stopLooking=e=>{if(e.pointerId===lookPointer)lookPointer=null;};
    dom.addEventListener('pointerup',stopLooking);dom.addEventListener('pointercancel',stopLooking);

    const pad=document.querySelector('#touch-move'),knob=document.querySelector('#touch-knob');
    let movePointer=null;
    const updateMove=e=>{
      const rect=pad.getBoundingClientRect(),radius=rect.width*.36;
      const x=THREE.MathUtils.clamp((e.clientX-(rect.left+rect.width/2))/radius,-1,1);
      const y=THREE.MathUtils.clamp((e.clientY-(rect.top+rect.height/2))/radius,-1,1);
      this.touchMove={x,y};knob.style.left=`calc(50% + ${x*radius}px)`;knob.style.top=`calc(50% + ${y*radius}px)`;
    };
    const resetMove=e=>{if(e.pointerId!==movePointer)return;movePointer=null;this.touchMove={x:0,y:0};knob.style.left='50%';knob.style.top='50%';};
    pad.addEventListener('pointerdown',e=>{e.preventDefault();movePointer=e.pointerId;pad.setPointerCapture(e.pointerId);updateMove(e);});
    pad.addEventListener('pointermove',e=>{if(e.pointerId===movePointer)updateMove(e);});
    pad.addEventListener('pointerup',resetMove);pad.addEventListener('pointercancel',resetMove);

    document.querySelector('#touch-interact').addEventListener('click',()=>this.onInteract?.());
    document.querySelector('#touch-flashlight').addEventListener('click',()=>this.onFlashlight?.());
    const run=document.querySelector('#touch-run');
    run.addEventListener('pointerdown',e=>{e.preventDefault();this.keys.add('ShiftLeft');run.setPointerCapture(e.pointerId);});
    const stopRun=()=>this.keys.delete('ShiftLeft');
    run.addEventListener('pointerup',stopRun);run.addEventListener('pointercancel',stopRun);run.addEventListener('lostpointercapture',stopRun);
  }
  requestLock(){if(!this.touchEnabled&&!this.controls.isLocked)this.controls.lock();}unlock(){if(this.controls.isLocked)this.controls.unlock();}
  reset(){this.camera.position.set(0,1.65,7);this.stamina=100;this.velocity.set(0,0,0);this.keys.clear();this.touchMove={x:0,y:0};}
  getPosition(){return this.camera.position.clone();}
  update(dt){
    if(!this.touchEnabled&&!this.controls.isLocked)return;
    const forward=Number(this.keys.has('KeyW')||this.keys.has('ArrowUp'))-Number(this.keys.has('KeyS')||this.keys.has('ArrowDown'))-this.touchMove.y;
    const side=Number(this.keys.has('KeyD')||this.keys.has('ArrowRight'))-Number(this.keys.has('KeyA')||this.keys.has('ArrowLeft'))+this.touchMove.x;
    const moving=forward!==0||side!==0,run=this.keys.has('ShiftLeft')&&this.stamina>0&&moving;
    if(run)this.stamina=Math.max(0,this.stamina-26*dt);else this.stamina=Math.min(100,this.stamina+15*dt);
    const speed=run?this.runSpeed:this.walkSpeed,dir=new THREE.Vector3(side,0,-forward).normalize().applyQuaternion(this.camera.quaternion);dir.y=0;dir.normalize();
    const delta=dir.multiplyScalar(speed*dt);this.physics.move(this.camera.position,delta,.28);
    if(moving){this.bob+=dt*(run?13:8);this.camera.position.y=1.65+Math.sin(this.bob)*.025;}else this.camera.position.y=THREE.MathUtils.lerp(this.camera.position.y,1.65,dt*8);
  }
}
