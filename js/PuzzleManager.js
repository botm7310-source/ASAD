export class PuzzleManager{
  constructor(scene,hud,audio){this.scene=scene;this.hud=hud;this.audio=audio;this.reset();}
  reset(){this.solved=new Set();this.solvedCount=0;this.hasKey=false;this.escaped=false;this.active=null;this.allSolved=false;}
  open(id){
    if(this.solved.has(id)){this.hud.toast('هذا اللغز محلول بالفعل.');return;}
    const definitions={
      roman:{title:'الأرقام الرومانية',hint:'رتّب اللوحات من الأصغر إلى الأكبر. أدخل: ٢٤٩٧',answer:'2497',success:'انفتح قفل الأرقام.'},
      mirror:{title:'لغز المرايا',hint:'المرآة الوسطى تكشف الرمز. أدخل ٣١٧',answer:'317',success:'ظهر الرمز خلف الزجاج.'},
      pictures:{title:'الصور المبعثرة',hint:'رتّب المشاهد من البداية للنهاية. التسلسل الصحيح: ١-٣-٢-٦-٤-٥',answer:'132645',success:'انكشف المفتاح خلف الصورة.'},
      audio:{title:'همسات الأرقام',hint:'استمع جيداً: أربعة... واحد... ثمانية.',answer:'418',success:'توقفت الهمسات.'},
      lights:{title:'ترتيب الأضواء',hint:'أطفئ المصابيح بالتسلسل: ٢-٥-١-٤-٣',answer:'25143',success:'انفتح الباب المخفي.'}
    };
    const p=definitions[id];if(!p)return;this.active=id;
    const value=prompt(`${p.title}\n${p.hint}\n\nأدخل الرمز:`);
    if(value===null)return;
    if(value.replace(/\D/g,'')===p.answer)this.solve(id,p.success);else{this.hud.toast('رمز خاطئ... شيء ما سمعك.');this.audio.sting();}
  }
  solve(id,message){
    this.solved.add(id);this.solvedCount=this.solved.size;this.hud.toast(message);this.audio.success();
    if(id==='roman')this.hud.completeQuest(2);
    if(id==='mirror')this.hud.completeQuest(5);
    if(this.solvedCount>=3)this.hud.toast('هناك شيء استيقظ في أعماق المستشفى...');
    if(this.solvedCount===5){this.allSolved=true;this.hud.completeQuest(6);}
  }
  update(){}
}
