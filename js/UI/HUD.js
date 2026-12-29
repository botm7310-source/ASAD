const quests=[
 ['استيقظ... واكتشف أين أنت','افحص المكان من حولك.'],
 ['ابحث عن الكشاف اليدوي','التقط المفتاح الصدئ قرب المكتب.'],
 ['اقرأ الكتابات على الجدران','اقترب من الكتابات الحمراء.'],
 ['اعثر على المفتاح الأول','لقد وجدت شيئاً يفتح طريقاً جديداً.'],
 ['افتح الباب الغربي','استخدم المفتاح عند الباب.'],
 ['حل لغز المرايا','اكتشف الرمز المخفي.'],
 ['اكتشف سر الغرفة 13','حل بقية الألغاز الخمسة.'],
 ['اهرب من المنزل','افتح باب الخروج قبل انتهاء الوقت.']
];
export class HUD{
 constructor(){this.title=document.querySelector('#quest-title');this.desc=document.querySelector('#quest-description');this.list=document.querySelector('#quest-list');this.prompt=document.querySelector('#interaction-prompt');this.toastNode=document.querySelector('#toast');this.index=0;this.done=new Set();this.render();}
 render(){this.title.textContent=quests[this.index][0];this.desc.textContent=quests[this.index][1];this.list.innerHTML=quests.map((q,i)=>`<div class="${this.done.has(i)?'quest-done':''}">${this.done.has(i)?'☑':'□'} ${q[0]}</div>`).slice(0,4).join('');document.querySelector('#full-quest-list').innerHTML=quests.map((q,i)=>`<div class="quest-row ${this.done.has(i)?'done':''}">${this.done.has(i)?'☑':'□'} ${q[0]}<br><small>${q[1]}</small></div>`).join('');}
 reset(){this.index=0;this.done.clear();this.render();this.setTimer(480);this.updateStamina(100);this.setFlashlight(false);this.setPrompt('');this.toggleQuestLog(false);}
 setQuest(i){this.index=Math.min(i,quests.length-1);this.render();}
 completeQuest(i){this.done.add(i);if(i+1>this.index)this.index=Math.min(i+1,7);this.render();this.toast('✓ '+quests[i][0]);}
 setPrompt(s){this.prompt.textContent=s;}
 toast(s){this.toastNode.textContent=s;this.toastNode.classList.add('show');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>this.toastNode.classList.remove('show'),2400);}
 setTimer(s){const m=Math.floor(s/60),sec=Math.floor(s%60);document.querySelector('#timer').textContent=`${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;}
 updateStamina(v){document.querySelector('#stamina').textContent=`STAMINA ${'▰'.repeat(Math.ceil(v/20))}${'▱'.repeat(5-Math.ceil(v/20))}`;}
 setFlashlight(v){document.querySelector('#flashlight-state').textContent=`F · الكشاف: ${v?'مضاء':'مغلق'}`;}
 toggleQuestLog(v){document.querySelector('#tab-overlay').classList.toggle('hidden',!v);}
}
