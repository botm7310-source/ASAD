import { SceneManager } from './SceneManager.js';
import { PlayerController } from './PlayerController.js';
import { Physics } from './Physics.js';
import { InteractionSystem } from './InteractionSystem.js';
import { PuzzleManager } from './PuzzleManager.js';
import { WallWritingSystem } from './WallWritingSystem.js';
import { HorrorEvents } from './HorrorEvents.js';
import { AudioManager } from './AudioManager.js';
import { HUD } from './UI/HUD.js';
import { Menus } from './UI/Menus.js';

const audio = new AudioManager();
const hud = new HUD();
const menus = new Menus();
const sceneManager = new SceneManager(document.querySelector('#game-canvas'));
const physics = new Physics(sceneManager);
const player = new PlayerController(sceneManager.camera, physics, sceneManager.renderer.domElement);
const puzzles = new PuzzleManager(sceneManager, hud, audio);
const writing = new WallWritingSystem(sceneManager, hud);
const horror = new HorrorEvents(sceneManager, audio, player);
const interactions = new InteractionSystem(sceneManager, player, puzzles, hud, audio, writing);

let running = false, elapsed = 0, last = performance.now(), tabOpen = false;
const TOTAL_TIME = 8 * 60;

function startGame(){
  menus.showGame(); running = true; elapsed = 0; last = performance.now();
  audio.start(); player.reset(); sceneManager.resetWorld(); puzzles.reset(); writing.reset(); horror.reset();
  hud.reset(); hud.setQuest(0); hud.toast('استيقظ... ابحث عن مخرج'); player.requestLock();
}
menus.onStart(startGame);
menus.onResume(()=>{menus.showGame();player.requestLock();});
menus.onRestart(startGame);
menus.onAgain(startGame);
menus.onPause(()=>{running=false;player.unlock();menus.showPause();});
menus.onEnd(()=>{running=false;player.unlock();});

window.addEventListener('keydown',e=>{
  if(e.code==='Escape' && running){running=false;player.unlock();menus.showPause();}
  if(e.code==='Tab' && running){e.preventDefault();tabOpen=!tabOpen;hud.toggleQuestLog(tabOpen);}
});
player.onInteract=()=>interactions.interact();
player.onFlashlight=()=>{sceneManager.toggleFlashlight();hud.setFlashlight(sceneManager.flashlightOn);audio.click();};
player.onDamage=()=>{document.querySelector('#damage-flash').style.opacity='.8';setTimeout(()=>document.querySelector('#damage-flash').style.opacity='0',180);};

function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min((now-last)/1000,.05);last=now;
  if(!running)return;
  elapsed+=dt;
  player.update(dt);
  sceneManager.update(dt,elapsed);
  interactions.update(dt);
  puzzles.update(dt);
  writing.update(dt,player.getPosition());
  horror.update(dt,elapsed,puzzles.solvedCount);
  hud.updateStamina(player.stamina);
  hud.setTimer(Math.max(0,TOTAL_TIME-elapsed));
  if(elapsed>=TOTAL_TIME){menus.showEnd(false,'انتهى الوقت... وقد وجدك الشيء.');running=false;player.unlock();}
  if(puzzles.escaped){menus.showEnd(true,'خرجت من المستشفى، لكن الهمسات ما زالت تتبعك.');running=false;player.unlock();}
}
requestAnimationFrame(frame);
