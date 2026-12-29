import * as THREE from 'three';
export class Physics{
  constructor(sceneManager){this.world=sceneManager;}
  // Lightweight capsule-vs-AABB approximation; sufficient for corridor-scale movement.
  move(position,delta,radius=.28){
    const next=position.clone();
    for(const axis of ['x','z']){
      next[axis]+=delta[axis];
      for(const c of this.world.colliders){
        const insideX=next.x+radius>c.min.x&&next.x-radius<c.max.x;
        const insideZ=next.z+radius>c.min.z&&next.z-radius<c.max.z;
        if(insideX&&insideZ&&next.y-1.55<c.max.y&&next.y-.15>c.min.y)next[axis]=position[axis];
      }
    }
    position.x=next.x;position.z=next.z;
  }
}
