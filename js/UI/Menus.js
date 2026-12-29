export class Menus{
 constructor(){this.start=document.querySelector('#start-screen');this.pause=document.querySelector('#pause-screen');this.end=document.querySelector('#end-screen');this.hud=document.querySelector('#hud');this.callbacks={};document.querySelector('#mobile-pause-button').onclick=()=>this.callbacks.pause?.();}
 onStart(fn){this.callbacks.start=fn;document.querySelector('#start-button').onclick=fn;}
 onResume(fn){document.querySelector('#resume-button').onclick=fn;}
 onRestart(fn){document.querySelector('#restart-button').onclick=fn;}
 onAgain(fn){document.querySelector('#again-button').onclick=fn;}
 onPause(fn){this.callbacks.pause=fn;}
 onEnd(fn){this.callbacks.end=fn;}
 hide(){[this.start,this.pause,this.end].forEach(x=>x.classList.add('hidden'));}
 showGame(){this.hide();this.hud.classList.remove('hidden');}
 showPause(){this.pause.classList.remove('hidden');}
 showEnd(win,message){this.hide();this.end.classList.remove('hidden');document.querySelector('#end-title').textContent=win?'نجوت... مؤقتاً':'لقد أمسك بك';document.querySelector('#end-message').textContent=message;this.hud.classList.add('hidden');}
}
