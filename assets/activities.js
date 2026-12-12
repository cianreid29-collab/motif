// Le lecteur embarque seulement activityList et createActivityPath dans la fiche autonome.
window.PatternActivities=(()=>{
  function activityList(oral){
    if(!oral)return [];
    const {more,...first}=oral;
    if(!first.activity&&['prompt','model','limit','prep','script','criteria','words'].some(k=>first[k])){
      first.activity=first.prompt?'respond':'compare';
    }
    const kinds=['choose','truth','pairs','odd','order','match','write','compare','respond','read','describe','dialogue'];
    return [first,...(Array.isArray(more)?more:[])].filter(item=>kinds.includes(item?.activity)).map(item=>{
      const task={...item};
      for(const field of ['model','options','prompt','answer','script','words','criteria']){
        if(typeof task[field]!=='string')delete task[field];
      }
      if(task.activity==='match')task.matches=Array.isArray(task.matches)?
        task.matches.filter(row=>typeof row?.label==='string'&&typeof row.model==='string'):[];
      return task;
    });
  }
  const families=['Comprendre','Écrire','Parler'];
  const catalogue={
    choose:[0,'Listen & Choose','Choisir la bonne réponse','M4 5h4v4H4zM12 7h8M4 15h4v4H4zM12 17h8'],
    truth:[0,'True or False','Vérifier une affirmation','M2 12l4 4 6-8m3 1 7 7m0-7-7 7'],
    pairs:[0,'Minimal Pairs','Distinguer deux sons proches','M3 9v6m4-10v14m4-10v6m5-8v10m4-7v4'],
    odd:[0,'Odd One Out','Repérer l’intrus','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 13l4 4-4 4-4-4z'],
    order:[0,'Listen & Order','Remettre dans l’ordre','M4 5h9M4 12h6M4 19h8M18 5v14l-3-3m3 3 3-3'],
    match:[0,'Listen & Match','Relier les extraits aux mots','M3 5h5v5H3zM16 14h5v5h-5zM8 7h2q2 0 2 2v6q0 2 2 2h2'],
    write:[1,'Listen & Write','Écrire sous la dictée','M4 16 16 4l4 4L8 20H4zM13 7l4 4M12 20h8'],
    compare:[2,'Listen & Compare','Comparer sa voix au modèle','M3 9v6m4-10v14m5-12v10m5-14v18m4-12v6'],
    respond:[2,'Listen & Respond','Répondre à une question','M8 17l-5 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H8ZM8 8h8m-8 4h5'],
    read:[2,'Read Aloud','Lire un texte à voix haute','M12 6Q8 3 3 5v14q5-2 9 1 4-3 9-1V5q-5-2-9 1v14'],
    describe:[2,'Describe It','Décrire une image du document','M3 4h18v16H3zM3 16l5-5 4 4 4-6 5 7M8 8h1'],
    dialogue:[2,'Complete the Dialogue','Jouer la réplique manquante','M3 4h13v9H8l-5 4zM19 9h2v12l-4-4h-6']
  };
  const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  function tabs({root,studio,activities,stop,redraw,exitFull}){
    const header=document.createElement('div');
    header.className='creationHead';
    header.innerHTML='<h2 id="creationTitle">Création de la fiche</h2><div role="tablist" aria-labelledby="creationTitle"></div>';
    const list=header.lastElementChild;
    root.prepend(header);
    studio.panel.id='recordZone';
    const panels=[root.querySelector('#editor'),studio.panel,activities.panel];
    const buttons=[
      ['edit','Éditeur multipiste','M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8M7 4h4v4H7zM14 10h4v4h-4zM9 16h4v4H9z'],
      ['record','Record zone','M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3'],
      ['activities','Intégration d’activités','M5 4h14v17H5zM9 2h6v4H9zM8 11l1 1 2-2m2 1h3m-8 5 1 1 2-2m2 1h3']
    ].map(([id,label,path],i)=>{
      const button=document.createElement('button');
      button.dataset.tab=id;
      button.type='button';
      button.id='creation-'+id;
      button.setAttribute('role','tab');
      button.setAttribute('aria-controls',panels[i].id);
      button.innerHTML=icon(path)+'<span>'+label+'</span>';
      panels[i].setAttribute('role','tabpanel');
      panels[i].setAttribute('aria-labelledby',button.id);
      button.onclick=()=>open(i);
      button.onkeydown=e=>{
        const to={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
        if(to===undefined)return;
        e.preventDefault();e.stopPropagation();
        if(!studio.busy()){open(to);buttons[to].focus()}
      };
      list.append(button);
      return button;
    });
    let selected=-1;
    function open(index){
      if(selected===index||studio.busy())return;
      if(selected>=0){
        stop();
        if(selected===1)studio.deactivate();
        root.querySelector('.voiceInbox audio')?.pause();
        if(document.body.dataset.editorSize==='fullscreen')exitFull();
      }
      selected=index;
      buttons.forEach((b,i)=>{
        b.tabIndex=i===index?0:-1;
        b.setAttribute('aria-selected',String(index===i));
        panels[i].hidden=i!==index;
      });
      const mixer=root.querySelector('#patternMixer');
      if(mixer)mixer.hidden=index!==0;
      root.querySelector('.voiceInbox').hidden=index!==2;
      if(index===2)activities.refresh();
      if(index===0)requestAnimationFrame(redraw);
    }
    studio.panel.addEventListener('voicechange',()=>buttons.forEach((b,i)=>b.disabled=i!==1&&studio.busy()));
    open(0);
  }

  function setup({root,lesson,preview}){
    const panel=document.createElement('div');
    panel.id='activityBuilder';
    panel.className='voiceSetup';
    root.append(panel);
    const el=sel=>panel.querySelector(sel);
    const linked=()=>{
      const {zones,clips}=lesson(),ids=new Set(zones.map(z=>z.c));
      return clips.filter((_,i)=>ids.has(i));
    };
    let items=[],family=0,current=null;
    const lines=s=>(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
    const usesAudio=kind=>!['read','describe','match'].includes(kind);
    function issue(item){
      const kind=item.activity,tracks=linked();
      const available=value=>value?tracks.filter(c=>c.name===value).length===1:tracks.length;
      if(usesAudio(kind)&&!available(item.model))return 'Associe un extrait à une zone du document et vérifie que son nom est unique.';
      if(['read','truth'].includes(kind)&&!item.prompt?.trim())return kind==='read'?'Ajoute le texte à lire.':'Saisis une affirmation.';
      if(kind==='describe'&&!lesson().pages[item.page||0])return 'Sélectionne une page du document.';
      if(kind==='write'&&!item.answer?.trim())return 'Indique la réponse attendue.';
      if(kind==='match'){
        const rows=item.matches||[];
        if(rows.length<2||rows.some(r=>!r.label.trim()||!r.model||!available(r.model)))return 'Associe au moins deux extraits à des mots.';
        if(['label','model'].some(key=>new Set(rows.map(r=>r[key].trim())).size!==rows.length))return 'Utilise des mots et des extraits distincts.';
      }
      if(['choose','odd','order','pairs'].includes(kind)){
        const words=lines(item.options);
        if(kind==='pairs'&&words.length!==2)return 'Saisis deux mots, un par ligne.';
        if(words.length<(kind==='odd'?3:2))return 'Ajoute '+(kind==='odd'?'trois':'deux')+' propositions au minimum.';
        if(new Set(words).size!==words.length)return 'Utilise des propositions distinctes.';
        if(kind!=='order'&&!words.includes(item.answer))return 'Sélectionne la bonne réponse.';
      }
      return '';
    }
    function validation(){
      const i=items.findIndex(issue);
      return i<0?'':'Activité '+(i+1)+' · '+issue(items[i]);
    }
    function update(){
      const message=validation();
      const hint=el('[data-hint]');
      hint.textContent=message;
      hint.hidden=!message;
      el('[data-try]').disabled=!!message||!lesson().pages.length;
      if(items.length&&!message&&!lesson().pages.length){
        hint.hidden=false;hint.textContent='Ajoute un document pour essayer la fiche.';
      }
    }
    function refresh(){
      if(current){
        for(const field of panel.querySelectorAll('[data-track]')){
          const tracks=linked(),value=field.read();
          const first=field.name==='model'&&tracks.length?'Premier extrait · '+tracks[0].name:'Choisir un extrait';
          field.replaceChildren(new Option(first,''),...tracks.map(c=>new Option(c.name,c.name)));
          if(value&&!tracks.some(c=>c.name===value))field.add(new Option(value+' (non associé)',value));
          field.value=value;
        }
        const page=el('[name=page]');
        if(page){
          page.replaceChildren(...lesson().pages.map((_,i)=>new Option('Page '+(i+1),i)));
          page.value=current.page||0;
        }
      }
      update();
    }
    function actions(){
      el('[data-try]').onclick=preview;
      refresh();
    }
    function overview(){
      current=null;
      panel.innerHTML=`
        <div class="activityHeading"><h3>Activités de la fiche <span>${items.length}</span></h3>
        <button data-try ${items.length?'':'hidden'}>Essayer côté élève</button></div>
        <div class="playlist"></div><small data-hint role="status"></small>
        <p>${items.length?'Ajouter une activité':'Choisis une activité pour créer le parcours de l’élève.'}</p>
        <div class="families" role="group" aria-label="Objectif"></div>
        <div class="activityCards"></div>`;
      items.forEach((item,i)=>{
        const row=document.createElement('div');
        row.innerHTML=`<button data-edit><span>${i+1}</span><b></b></button>
          <button data-up aria-label="Monter l’activité ${i+1}" ${i?'':'disabled'}>↑</button>
          <button data-down aria-label="Descendre l’activité ${i+1}" ${i+1===items.length?'disabled':''}>↓</button>
          <button data-delete-activity aria-label="Retirer l’activité ${i+1}">×</button>`;
        row.querySelector('b').textContent=catalogue[item.activity][1];
        row.querySelector('[data-edit]').onclick=()=>edit(item);
        function move(step){
          items.splice(i+step,0,...items.splice(i,1));
          overview();
          panel.querySelectorAll('[data-edit]')[i+step].focus();
        }
        row.querySelector('[data-up]').onclick=()=>move(-1);
        row.querySelector('[data-down]').onclick=()=>move(1);
        row.querySelector('[data-delete-activity]').onclick=()=>remove(item);
        el('.playlist').append(row);
      });
      families.forEach((title,i)=>{
        const b=document.createElement('button');
        b.textContent=title;b.dataset.family=i;
        b.onclick=()=>{family=i;cards()};
        el('.families').append(b);
      });
      cards();
      actions();
    }
    function cards(){
      for(const b of el('.families').children)b.setAttribute('aria-pressed',String(+b.dataset.family===family));
      const grid=el('.activityCards');
      grid.replaceChildren();
      for(const [kind,[group,name,desc,path]] of Object.entries(catalogue)){
        if(family!==group)continue;
        const b=document.createElement('button');
        b.dataset.goal=kind;
        b.setAttribute('aria-label','Ajouter '+name+' · '+desc);
        b.innerHTML=icon(path)+'<b>'+name+'</b><span>'+desc+'</span>';
        b.onclick=()=>{
          const item={activity:kind};
          if(kind==='truth')item.answer='True';
          if(kind==='match')item.matches=[{model:'',label:''},{model:'',label:''}];
          items.push(item);edit(item);
        };
        grid.append(b);
      }
    }
    function remove(item){
      if(!confirm('Retirer cette activité de la fiche ? Les extraits et les prises seront conservés.'))return;
      items.splice(items.indexOf(item),1);overview();
      el('[aria-pressed=true]').focus();
    }
    function edit(item){
      current=item;
      const kind=item.activity,[group,name,desc,path]=catalogue[kind];
      family=group;
      const label={read:'Texte à lire',truth:'Affirmation en anglais',choose:'Question',dialogue:'Réplique à compléter ou contexte'}[kind]||'Consigne pour l’élève';
      const options=['choose','odd','order','pairs'].includes(kind);
      panel.innerHTML=`
        <div class="activityHeading"><button data-done>‹ Toutes les activités</button><button data-remove>Retirer</button></div>
        <div data-settings>
        <h3>${icon(path)}${name}</h3>
        ${usesAudio(kind)?'<label>Extrait à écouter<select name="model" data-track></select></label>':''}
        ${kind==='describe'?'<label>Image à décrire<select name="page"></select></label>':''}
        <label>${label}<textarea name="prompt" rows="2" maxlength="3000" placeholder="${desc}"></textarea></label>
        ${options?`<label>${kind==='order'?'Éléments dans le bon ordre':kind==='pairs'?'Deux mots':'Propositions'} · un par ligne<textarea rows="3" name="options" placeholder="${kind==='pairs'?'ship&#10;sheep':'London&#10;Paris&#10;New York'}"></textarea></label>`:''}
        ${kind==='truth'||options&&kind!=='order'?'<label>Bonne réponse<select name="answer"></select></label>':''}
        ${kind==='write'?'<label>Réponse attendue<textarea name="answer" rows="2"></textarea></label><small>La casse et la ponctuation finale sont ignorées.</small>':''}
        ${kind==='match'?'<div data-matches></div><button data-pair>+ Ajouter une paire</button>':''}
        ${group===2?`<details data-help-fields>
          <summary>Minuterie et aides facultatives</summary>
          <div class="timing"><label>Préparation (s)<input name="prep" type="number" min="0" max="300"></label>
          <label>Prise (s)<input name="limit" type="number" min="0" max="600"></label></div>
          <small>0 désactive la limite.</small>
          ${usesAudio(kind)?'<label>Transcription · une ligne par étape<textarea name="script" placeholder="I [live] in London."></textarea></label><label>Lexique · expression | nom de l’extrait<textarea name="words" placeholder="How are you? | Dialogue 1"></textarea></label>':''}
          <label>Autoévaluation · un critère par ligne<textarea name="criteria" placeholder="J’ai respecté l’intonation."></textarea></label>
        </details>`:''}
        </div><small data-hint role="status"></small>
        <div class="activityHeading"><button data-finish>Terminer</button><button data-try>Essayer côté élève</button></div>`;
      function answers(){
        const select=el('select[name=answer]');
        if(!select)return;
        const values=kind==='truth'?['True','False']:lines(item.options);
        select.replaceChildren(new Option('Choisir…',''),...values.map(v=>new Option(v,v)));
        select.value=item.answer||'';
      }
      answers();
      for(const f of panel.querySelectorAll('[name]')){
        if(f.name==='model')f.read=()=>item.model||'';
        f.value=item[f.name]??(f.type==='number'?0:'');
        f.oninput=()=>{
          item[f.name]=f.type==='number'?Math.max(0,Math.min(+f.max,Math.round(+f.value))):f.name==='page'?+f.value:f.value;
          if(f.name==='options')answers();
          update();
        };
        if(f.type==='number')f.onchange=()=>f.value=item[f.name]||0;
      }
      if(kind==='match'){
        function pairs(){
          el('[data-matches]').replaceChildren();
          item.matches.forEach((pair,i)=>{
            const row=document.createElement('div');
            row.innerHTML=`<select data-track aria-label="Extrait ${i+1}"></select><input placeholder="Mot ou expression" aria-label="Mot ${i+1}"><button aria-label="Retirer la paire ${i+1}" ${item.matches.length<=2?'disabled':''}>×</button>`;
            const [select,input,drop]=row.children;
            select.read=()=>pair.model;
            select.onchange=()=>{pair.model=select.value;update()};
            input.value=pair.label;
            input.oninput=()=>{pair.label=input.value;update()};
            drop.onclick=()=>{item.matches.splice(i,1);pairs()};
            el('[data-matches]').append(row);
          });
          refresh();
        }
        el('[data-pair]').onclick=()=>{item.matches.push({model:'',label:''});pairs()};
        pairs();
      }
      el('[data-remove]').onclick=()=>remove(item);
      el('[data-done]').onclick=el('[data-finish]').onclick=()=>{
        overview();panel.querySelectorAll('[data-edit]')[items.indexOf(item)].focus();
      };
      actions();
      el('[data-done]').focus();
    }
    function set(data){
      items=structuredClone(activityList(data));
      family=items.length?catalogue[items[0].activity][0]:0;
      overview();
    }
    function read(){
      if(!items.length)return {};
      return structuredClone(items.length===1?items[0]:{...items[0],more:items.slice(1)});
    }
    set();
    return {panel,refresh,set,read,validation};
  }

  function createActivityPath(p,player){
    const tasks=activityList(p.oral);
    const panel=document.createElement('div');
    panel.className='activityPath';
    panel.innerHTML=`<style>
      .activityPath{color:#134954;margin:12px auto;width:calc(100% - 16px);max-width:740px;font-size:16px;line-height:1.45}
      .activityPath [hidden],.activityPath[hidden]{display:none!important}
      .activityPath .journey{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:10px auto}
      .activityPath button,.activityPath select,.activityPath textarea{font:inherit;color:#10575e;min-width:0;max-width:100%;border:1px solid #b7dede;border-radius:10px;background:white;padding:8px 12px;min-height:44px}
      .activityPath button{cursor:pointer;font-weight:600}
      .activityPath button:disabled{opacity:.5;cursor:default}
      .activityPath .journey button{font-size:14px;padding:8px}
      .activityPath .journey b{font-size:14px;text-align:center}
      .reader81 .activityPath .voiceStudio{margin:0;width:100%}
      .activityPath .voiceStudio .simpleSteps [data-step]:before{display:none}
      .activityPath .taskImage{display:block;width:100%;height:auto;max-height:40vh;object-fit:contain;margin:8px 0 16px}
      .activityPath .quiz{display:grid;gap:14px;background:white;border-radius:16px;padding:clamp(14px,4vw,24px);border:1px solid #c5e6ea;border-top:4px solid #0b8387;overflow-wrap:anywhere}
      .activityPath .quiz h2{color:#124e5b;font-size:20px;margin:0}
      .activityPath .quiz p{margin:0;white-space:pre-line}
      .activityPath .quiz button{justify-self:start}
      .activityPath .quiz [data-check]{background:#086669;color:white;border-color:#086669}
      .activityPath .answers{display:grid;gap:8px;min-width:0}
      .activityPath .answers textarea{width:100%;resize:vertical}
      .activityPath .answers label,.activityPath .answerRow{display:flex;gap:10px;align-items:center;background:#f1fafa;border-radius:10px;padding:8px 12px;min-height:46px;cursor:pointer}
      .activityPath .answers label:has(:checked){background:#daf6f0;box-shadow:inset 0 0 0 2px #118483}
      .activityPath .answers input{accent-color:#086669;width:18px;height:18px;flex-shrink:0}
      .activityPath .answerRow{justify-content:space-between;gap:6px;padding:6px}
      .activityPath .answerRow select{flex:1}
      .activityPath .answerRow span{flex:1}
      .activityPath .answerRow button{min-width:44px}
      .activityPath .quiz [role=status]{font-weight:650}
      .activityPath .quiz [role=status]:empty{display:none}
      @media print{.activityPath{display:none!important}}
    </style>
    <div class="journey"><button aria-label="Activité précédente">‹ Retour</button><b aria-live="polite"></b><button aria-label="Activité suivante">Suivant ›</button></div>`;
    const journey=panel.querySelector('.journey');
    const [back,counter,next]=journey.children;
    journey.hidden=tasks.length<2;
    const views=[];
    let active=-1;
    const path={
      panel,assigned:!!tasks.length,
      busy:()=>!!views[active]?.busy?.(),
      deactivate:()=>{player.stop();views[active]?.deactivate?.()},
      recordings:()=>views.flatMap((v,i)=>{
        const item=v.current?.();
        return item?[{item,step:i+1,criteria:v.criteria()}]:[];
      }),
      responses:()=>views.flatMap((v,i)=>v.response?[{step:i+1,...v.response()}]:[])
    };
    function sync(){
      back.disabled=path.busy()||active===0;
      next.disabled=path.busy()||active===tasks.length-1;
      panel.dispatchEvent(new Event('voicechange'));
    }
    function spoken(task){
      const simple=['read','describe'].includes(task.activity);
      const oral={...task,activity:task.activity==='compare'?'compare':'respond'};
      const titles={read:'Lis à voix haute',describe:'Décris cette image',dialogue:'Complète le dialogue'};
      if(!oral.prompt&&task.activity==='describe')oral.prompt='Décris ce que tu vois en anglais.';
      if(!oral.prompt&&task.activity==='dialogue')oral.prompt='Écoute, puis joue la réplique manquante.';
      const data={...p,oral,clips:simple?[]:p.clips};
      const studio=createVoiceStudio({lesson:()=>data,onRecord:()=>player.stop(),onPlayback:()=>player.stop()});
      const get=s=>studio.panel.querySelector(s);
      if(titles[task.activity])get('h2').textContent=titles[task.activity];
      if(simple){
        get('[data-step="1"]').hidden=true;
        get('[data-steps]').classList.add('simpleSteps');
        if(task.activity==='describe'){
          const img=document.createElement('img');
          img.src=p.pages[task.page||0];img.alt='Image à décrire';img.className='taskImage';
          get('[data-prompt]').after(img);
        }
      }
      studio.panel.addEventListener('voicechange',sync);
      studio.submitTake.onclick=()=>path.onSubmit?.();
      return studio;
    }
    function quiz(task,index){
      const kind=task.activity;
      const title={
        choose:'Choisis la bonne réponse',truth:'Vrai ou faux ?',pairs:'Quel mot entends-tu ?',
        odd:'Trouve l’intrus',order:'Remets dans l’ordre',match:'Associe chaque extrait à un mot',write:'Écris ce que tu entends'
      }[kind];
      const card=document.createElement('div');
      card.className='quiz';
      card.innerHTML='<h2></h2><p></p><div class="answers"></div><button data-check>Vérifier</button><p role="status"></p>';
      card.querySelector('h2').textContent=title;
      const prompt=card.querySelector('p');
      prompt.textContent=task.prompt||'';
      prompt.hidden=!prompt.textContent;
      const answers=card.querySelector('.answers'),feedback=card.querySelector('[role=status]');
      const normalize=s=>s.trim().replace(/\s+/g,' ').replace(/[’]/g,"'").replace(/[.!?]+$/,'').toLowerCase();
      function shuffle(values){
        const result=values.slice();
        for(let i=result.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [result[i],result[j]]=[result[j],result[i]];
        }
        if(result.length>1&&result.every((v,i)=>v===values[i]))result.push(result.shift());
        return result;
      }
      function listen(model,label){
        const b=document.createElement('button');
        b.textContent='▶ '+label;
        b.onclick=()=>player.select(model?p.clips.findIndex(c=>c.name===model):0,label);
        return b;
      }
      if(kind!=='match')answers.before(listen(task.model,'Écouter'));
      const values=(task.options||'').split('\n').map(s=>s.trim()).filter(Boolean);
      let read,expected=[task.answer],ordered=false;
      if(kind==='write'){
        const field=document.createElement('textarea');
        field.setAttribute('aria-label','Ma dictée');field.rows=3;field.spellcheck=false;field.lang='en';
        field.placeholder='Ta réponse en anglais…';answers.append(field);
        read=()=>[field.value.trim()];
      }else if(kind==='order'){
        expected=values;
        const sequence=shuffle(values);
        function draw(){
          answers.replaceChildren();
          sequence.forEach((value,i)=>{
            const row=document.createElement('div');row.className='answerRow';
            row.innerHTML='<span></span><button>↑</button><button>↓</button>';
            row.firstChild.textContent=(i+1)+'. '+value;
            for(const step of [-1,1]){
              const b=row.children[step===1?2:1],to=i+step;
              b.setAttribute('aria-label',(step===1?'Descendre ':'Monter ')+value);
              b.disabled=to<0||to>=sequence.length;
              b.onclick=()=>{
                ordered=true;
                sequence.splice(to,0,...sequence.splice(i,1));feedback.textContent='';
                draw();
                answers.children[to].querySelector('button:enabled').focus();
              };
            }
            answers.append(row);
          });
        }
        draw();
        read=()=>ordered?sequence.slice():[''];
      }else if(kind==='match'){
        expected=task.matches.map(pair=>pair.label);
        const labels=shuffle(expected);
        task.matches.forEach((pair,i)=>{
          const row=document.createElement('div');row.className='answerRow';
          const field=document.createElement('select');
          field.setAttribute('aria-label','Mot de l’extrait '+(i+1));
          field.append(new Option('Choisir…',''),...labels.map(v=>new Option(v,v)));
          row.append(listen(pair.model,'Extrait '+(i+1)),field);answers.append(row);
        });
        read=()=>[...answers.querySelectorAll('select')].map(s=>s.value);
      }else{
        for(const value of kind==='truth'?['True','False']:values){
          const label=document.createElement('label'),input=document.createElement('input');
          input.type='radio';input.name='option-'+index;input.value=value;
          label.append(input,value);answers.append(label);
        }
        read=()=>[answers.querySelector('input:checked')?.value||''];
      }
      function response(){
        const values=read();
        const correct=values.every((v,i)=>v&&(kind==='write'?normalize(v)===normalize(expected[i]):v===expected[i]));
        return {question:task.prompt||title,answer:values.some(Boolean)?values.map(v=>v||'…').join(' → '):'',correct};
      }
      answers.oninput=()=>feedback.textContent='';
      card.querySelector('[data-check]').onclick=()=>{
        feedback.textContent=read().some(v=>!v)?'Complète ta réponse.':response().correct?'Bravo, c’est juste !':'Réécoute et essaie encore.';
      };
      return {panel:card,response};
    }
    function show(i){
      if(path.busy()||!tasks[i])return;
      if(active>=0){path.deactivate();views[active].panel.hidden=true;window.scrollTo(0,0)}
      active=i;
      if(!views[i]){
        const task=tasks[i];
        views[i]=['compare','respond','read','describe','dialogue'].includes(task.activity)?spoken(task):quiz(task,i);
        panel.append(views[i].panel);
      }
      views[i].panel.hidden=false;
      counter.textContent='Activité '+(i+1)+' / '+tasks.length;
      sync();
    }
    next.onclick=()=>show(active+1);
    back.onclick=()=>show(active-1);
    show(0);
    return path;
  }
  return {activityList,createActivityPath,setup,tabs};
})();
