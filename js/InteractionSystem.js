import * as THREE from 'three';
export class InteractionSystem{
  constructor(scene,player,puzzles,hud,audio,writing){this.scene=scene;this.player=player;this.puzzles=puzzles;this.hud=hud;this.audio=audio;this.writing=writing;this.ray=new THREE.Raycaster();this.target=null;}
  update(){
    this.ray.setFromCamera(new THREE.Vector2(0,0),this.scene.camera);
    const list=this.scene.interactables.filter(o=>o.mesh.visible&&!o.taken);
    const hits=this.ray.intersectObjects(list.map(o=>o.mesh),false);this.target=null;
    if(hits.length&&hits[0].distance<3){this.target=list.find(o=>o.mesh===hits[0].object)||null;}
    this.hud.setPrompt(this.target?`[E] ${this.target.label}`:'');
  }
  interact(){
    if(!this.target)return;const o=this.target;
    if(o.type==='key'){o.taken=true;o.mesh.visible=false;this.puzzles.hasKey=true;this.hud.completeQuest(1);this.hud.toast('حصلت على المفتاح الصدئ');this.audio.pickup();return;}
    if(o.type==='door'){
      if(o.id==='west-door'&&!this.puzzles.hasKey){this.hud.toast('الباب مغلق. ابحث عن المفتاح.');this.audio.locked();return;}
      if(o.id==='exit-door'&&!this.puzzles.allSolved){this.hud.toast('هناك خمسة ألغاز لم تُحل بعد.');return;}
      o.open=!o.open;o.mesh.visible=!o.open;if(o.id==='west-door')this.hud.completeQuest(4);if(o.id==='exit-door')this.puzzles.escaped=true;this.audio.door();return;
    }
    if(o.type==='puzzle')this.puzzles.open(o.puzzle);
  }
}
