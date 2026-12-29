// Asset loader placeholder: add GLTF/texture loading here when custom assets are available.
import { TextureLoader, SRGBColorSpace } from 'three';
export class AssetLoader{
 constructor(){this.textures=new TextureLoader();}
 loadTexture(url){return new Promise((resolve,reject)=>this.textures.load(url,t=>{t.colorSpace=SRGBColorSpace;resolve(t);},undefined,reject));}
}
