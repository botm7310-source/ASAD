import * as THREE from 'three';
export class HorrorEvents{
  constructor(scene,audio,player){this.scene=scene;this.audio=audio;this.player=player;this.reset();}
  reset(){this.next=12+Math.random()*10;this.elapsed=0;this.chase=false;this.shadow=null;}
  update(dt,time,solved){
    this.elapsed+=dt;if(solved>=3&&!this.chase){this.chase=true;this.audio.sting();this.spawnShadow();}
    if(this.elapsed>this.next){this.elapsed=0;this.next=18+Math.random()*20;this.audio.whisper();this.scene.lights.forEach(l=>l.light.intensity=.08);setTimeout(()=>this.scene.lights.forEach(l=>l.light.intensity=l.base),450);}
    if(this.chase&&this.shadow){this.shadow.material.opacity=.25+.18*Math.sin(time*5);if(this.shadow.position.distanceTo(this.player.getPosition())<2.3){this.player.onDamage?.();this.audio.sting();this.shadow.position.set(0,1.6,-9);}}
  }
  spawnShadow(){
    const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.35,1.25,4,6),new THREE.MeshBasicMaterial({color:0x020203,transparent:true,opacity:.4}));body.position.y=1;g.add(body);g.position.set(0,0,-8.5);this.scene.scene.add(g);this.shadow=g;
  }
}
