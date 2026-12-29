export class AudioManager{
  constructor(){this.ctx=null;this.master=null;this.started=false;}
  start(){if(this.started)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();this.master=this.ctx.createGain();this.master.gain.value=.22;this.master.connect(this.ctx.destination);this.started=true;this.drone();}
  tone(freq,duration=.18,type='sine',gain=.12){if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+duration);o.connect(g);g.connect(this.master);o.start();o.stop(this.ctx.currentTime+duration);}
  drone(){if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='sawtooth';o.frequency.value=42;g.gain.value=.018;o.connect(g);g.connect(this.master);o.start();}
  click(){this.tone(480,.05,'square',.04)}pickup(){this.tone(740,.16,'sine',.09)}
  success(){this.tone(520,.2);setTimeout(()=>this.tone(780,.25),120)}
  locked(){this.tone(90,.2,'square',.1)}door(){this.tone(68,.45,'sawtooth',.12)}
  sting(){this.tone(48,.8,'sawtooth',.2);this.tone(190,.4,'triangle',.08)}
  whisper(){this.tone(130+Math.random()*70,.65,'triangle',.025)}
}
