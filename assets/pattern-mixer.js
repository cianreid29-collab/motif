// Atelier uniquement. Le projet conserve source.mix (volume en dB, pan en %, mute, solo)
// et mixMaster en dB. refresh() suit les changements de pistes actives, updateFX()
// relaie les réglages du rack en direct et stop() libère le transport du mix.
// Les graphes de lecture et d’export partagent la chaîne d’effets de la piste.
window.installPatternMixer=function installPatternMixer(api){
  const panel=document.createElement('details');
  panel.className='advancedOnly';
  panel.id='patternMixer';
  panel.innerHTML=`
    <summary>Console de mixage <span data-count></span></summary>
    <div class="mixBody">
      <small>Les pistes actives jouent ensemble depuis le début. Le mixage s’applique à cette écoute et au MP3 du mix.</small>
      <div class="mixTransport">
        <button type="button" data-play>Lire le mix</button>
        <button type="button" data-stop>Arrêter</button>
        <input type="range" min="0" max="0" value="0" step="0.01" title="Déplace le curseur pour écouter le mix à partir de cette position." aria-label="Position dans le mix">
        <span data-time></span>
      </div>
      <div class="mixChannels"></div>
      <div class="mixMaster">
        <label>Sortie <span></span><input type="range" min="-36" max="6" step="0.5" value="0" title="Règle le volume final du mix." aria-label="Volume de sortie"></label>
        <meter aria-label="Niveau de sortie" min="0" max="60" low="10" high="57" optimum="44" value="0"></meter>
        <button type="button" data-export>Exporter le mix en MP3</button>
      </div>
      <small data-clip hidden>Risque de saturation. Baisse le volume de sortie.</small>
      <small role="status"></small>
    </div>`;
  const style=document.createElement('style');
  style.textContent=`
    #patternMixer{flex:none;padding:0 14px;background:var(--halo-glass);color:var(--halo-ink);border:1px solid var(--halo-border);border-radius:14px;min-width:0;font-variant-numeric:tabular-nums}
    #patternMixer summary{padding:13px 0;font-size:14px;color:var(--halo-ink);font-weight:700;cursor:pointer}
    #patternMixer summary span{float:right;color:var(--halo-muted);font-weight:500}
    #patternMixer .mixBody{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding-bottom:12px}
    #patternMixer small{color:var(--halo-muted);line-height:1.4}
    #patternMixer small:empty{display:none}
    #patternMixer [data-clip]{color:#ffbc9b}
    #patternMixer :is(input,summary,button):focus-visible{outline:3px solid #e48a43;outline-offset:2px}
    #patternMixer .mixTransport,#patternMixer .mixMaster,#patternMixer .mixSwitches{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    #patternMixer button{border:1px solid var(--halo-border);padding:6px 10px;border-radius:8px;min-height:36px;font-weight:600;background:var(--halo-soft);color:var(--halo-ink)}
    #patternMixer button:hover:not(:disabled){border-color:var(--halo-accent)}
    #patternMixer button[data-play],#patternMixer button[aria-pressed=true]{background:#86f0f0;color:#113e43}
    #patternMixer button[data-mute][aria-pressed=true]{background:#ffbb99;color:#492415}
    #patternMixer button:disabled{opacity:.55}
    #patternMixer .mixChannels{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,178px),1fr))}
    #patternMixer fieldset{margin:0;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:5px;border:1px solid var(--halo-border);border-radius:10px;padding:10px;background:var(--halo-tray)}
    #patternMixer legend{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-left:5px solid var(--channel);font-weight:700;padding:0 7px}
    #patternMixer meter{display:block;width:100%;height:13px}
    #patternMixer label{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px;align-items:center;color:inherit;font-size:12px;font-weight:600}
    #patternMixer label span{text-align:right;color:var(--halo-muted)}
    #patternMixer input[type=range]{grid-column:1/-1;min-width:0;width:100%;height:24px;padding:0;margin:0;accent-color:var(--halo-accent);cursor:pointer}
    #patternMixer .mixTransport input,#patternMixer .mixMaster label,#patternMixer .mixMaster meter{flex:1 1 106px;min-width:0}
    #patternMixer .mixSwitches button{flex:1}
    #patternMixer .mixMaster button{color:var(--halo-accent-ink);font-weight:700}
    #patternMixer .mixMaster{border-top:1px solid var(--halo-border);padding-top:10px;gap:14px}
    body[data-editor-size=fullscreen] #patternMixer{margin:0 16px}
    @media(pointer:coarse){#patternMixer button{min-height:44px}#patternMixer input[type=range]{height:36px}}`;
  document.head.append(style);
  api.workshopVoice.panel.before(panel);

  const get=selector=>panel.querySelector(selector);
  const channels=get('.mixChannels'),play=get('[data-play]'),stopButton=get('[data-stop]');
  const seek=get('.mixTransport input'),time=get('[data-time]'),message=get('[role=status]');
  const save=get('[data-export]'),master=get('.mixMaster input'),meter=get('.mixMaster meter');
  const clip=get('[data-clip]');
  const limit=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||0));
  const dB=v=>(v>0?'+':'')+String(v).replace('.',',')+' dB';
  const linear=v=>10**(v/20);
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  let tracks=[],duration=0,position=0,session=null,revision=0,animation=0,exporting=false;

  function paintPosition(){
    seek.value=position;
    const label=clock(position)+' / '+clock(duration);
    if(time.textContent!==label){
      time.textContent=label;
      seek.setAttribute('aria-valuetext',clock(position));
    }
  }
  function paint(){
    paintPosition();
    play.textContent=session?'Pause':position?'Reprendre':'Lire le mix';
    play.disabled=seek.disabled=!duration;
    stopButton.disabled=!session&&!position;
    save.disabled=exporting||!duration;
  }
  function applyLevels(graph,rows,volume,live){
    const solo=rows.some(track=>track.mix.solo);
    function set(param,value){
      if(live)param.setTargetAtTime(value,graph.context.currentTime,.008);
      else param.value=value;
    }
    for(const track of rows){
      const {gain,panner}=graph.inputs.get(track.id);
      const mix=track.mix;
      set(gain.gain,mix.mute||(solo&&!mix.solo)?0:linear(mix.volume));
      set(panner.pan,mix.pan/100);
    }
    set(graph.master.gain,linear(volume));
  }
  function levels(){
    if(session?.graph)applyLevels(session.graph,tracks,+master.value,true);
  }
  function setMaster(value){
    master.value=limit(value,-36,6);
    get('.mixMaster label span').textContent=dB(+master.value);
    master.setAttribute('aria-valuetext',dB(+master.value));
    levels();
  }
  master.oninput=()=>setMaster(master.value);
  setMaster(0);

  function strip(id,source){
    const mix={
      volume:limit(source.mix?.volume,-60,6),pan:limit(source.mix?.pan,-100,100),
      mute:source.mix?.mute===true,solo:source.mix?.solo===true
    };
    const field=document.createElement('fieldset');
    field.style.setProperty('--channel',api.colorFor(id));
    field.innerHTML=`
      <legend></legend>
      <meter min="0" max="60" low="10" high="57" optimum="44" value="0"></meter>
      <label>Volume <span></span><input data-volume title="Règle le niveau de cette piste dans le mix." type="range" min="-60" max="6" step="0.5"></label>
      <label>Panoramique <span></span><input data-pan title="Place cette piste à gauche, au centre ou à droite." type="range" min="-100" max="100"></label>
      <div class="mixSwitches">
        <button type="button" data-mute title="Couper cette piste">Muet</button>
        <button type="button" data-solo title="Écouter uniquement les pistes en solo">Solo</button>
      </div>`;
    const q=s=>field.querySelector(s);
    const name=source.label||source.name;
    q('legend').textContent=q('legend').title=name;
    q('meter').setAttribute('aria-label','Niveau de '+name);
    const saveMix=()=>{source.mix={...mix};levels()};
    for(const key of ['volume','pan']){
      const slider=q('[data-'+key+']');
      slider.value=mix[key];
      const show=()=>{
        const value=+slider.value;
        const text=key==='volume'?dB(value):!value?'Centre':Math.abs(value)+' % '+(value<0?'gauche':'droite');
        slider.previousElementSibling.textContent=text;
        slider.setAttribute('aria-valuetext',text);
      };
      slider.oninput=()=>{mix[key]=+slider.value;show();saveMix()};
      show();
    }
    const switches=()=>{
      q('[data-mute]').setAttribute('aria-pressed',String(mix.mute));
      q('[data-solo]').setAttribute('aria-pressed',String(mix.solo));
    };
    for(const key of ['mute','solo']){
      q('[data-'+key+']').onclick=()=>{
        mix[key]=!mix[key];
        if(mix[key])mix[key==='solo'?'mute':'solo']=false;
        switches();
        saveMix();
      };
    }
    switches();
    channels.append(field);
    return {id,source,mix,meter:q('meter')};
  }

  // Les deux canaux sont mesurés séparément, même en cas d’opposition de phase.
  function analyser(context,node){
    const split=context.createChannelSplitter(2);
    node.connect(split);
    const channels=[0,1].map(i=>{
      const tap=context.createAnalyser();
      tap.fftSize=1024;
      split.connect(tap,i);
      return tap;
    });
    const data=new Float32Array(1024);
    return ()=>{
      let peak=0;
      for(const tap of channels){
        tap.getFloatTimeDomainData(data);
        for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]));
      }
      return Math.max(0,60+20*Math.log10(peak||1e-6));
    };
  }
  function connect(context,rows,buffers,volume,live){
    const master=context.createGain();
    const inputs=new Map();
    const graph={context,master,inputs,latency:0};
    for(const [n,track] of rows.entries()){
      const node=context.createBufferSource();
      node.buffer=buffers[n];
      const chain=api.createVoiceChain(context,node,track.fx);
      const gain=context.createGain(),panner=context.createStereoPanner();
      chain.output.connect(gain).connect(panner).connect(master);
      inputs.set(track.id,{node,chain,gain,panner,read:live?analyser(context,panner):null});
      graph.latency=Math.max(graph.latency,chain.latency||0);
    }
    applyLevels(graph,rows,volume,false);
    if(live)graph.read=analyser(context,master);
    master.connect(context.destination);
    return graph;
  }
  function schedule(graph,when,offset){
    for(const {node,chain} of graph.inputs.values()){
      if(node.buffer.duration>offset)node.start(when+graph.latency-(chain.latency||0),offset);
    }
  }

  function stop(reset=true){
    if(reset)seeking=false;
    const graph=session?.graph;
    if(graph){
      if(!reset)position=Math.min(duration,session.offset+Math.max(0,graph.context.currentTime-session.start));
      for(const {node} of graph.inputs.values()){
        try{node.stop()}catch{} // Une piste plus courte peut être déjà terminée.
        node.disconnect();
      }
      graph.master.disconnect();
    }
    session=null;
    cancelAnimationFrame(animation);
    meter.value=0;
    clip.hidden=true;
    for(const track of tracks)track.meter.value=0;
    if(reset)position=0;
    paint();
  }
  function tick(){
    const {graph,offset,start}=session;
    position=offset+Math.max(0,graph.context.currentTime-start);
    if(position>=duration){stop();return}
    if(!session.nextPaint||graph.context.currentTime>=session.nextPaint){
      session.nextPaint=graph.context.currentTime+.03;
      paintPosition();
      for(const track of tracks)track.meter.value=graph.inputs.get(track.id).read();
      const peak=graph.read();
      meter.value=peak;
      if(peak>60)session.overload=graph.context.currentTime+1;
      clip.hidden=!(graph.context.currentTime<session.overload);
    }
    animation=requestAnimationFrame(tick);
  }
  async function start(){
    if(api.workshopVoice.panel.querySelector('[data-record]')?.disabled){
      message.textContent='Termine la prise avant de lancer le mix.';
      return;
    }
    if(!exporting)message.textContent='';
    const offset=position>=duration?0:position;
    api.stop();
    api.workshopVoice.deactivate();
    document.querySelector('.voiceInbox audio')?.pause();
    position=offset;
    const run=session={offset};
    paint();
    try{
      const context=api.ac();
      await context.resume();
      if(session!==run)return;
      const buffers=await Promise.all(tracks.map(track=>api.dryTrackBuffer(track.id)));
      if(session!==run)return;
      const rows=tracks.map(({id,mix})=>({id,mix,fx:api.currentTrackFX(id)}));
      const graph=run.graph=connect(context,rows,buffers,+master.value,true);
      const when=context.currentTime+.025;
      run.start=when+graph.latency;
      schedule(graph,when,offset);
      tick();
    }catch(error){
      if(session!==run)return;
      stop();
      message.textContent='Lecture du mix impossible. '+error.message;
    }
  }
  play.onclick=()=>session?stop(false):start();
  stopButton.onclick=()=>stop();
  let seeking=false;
  seek.oninput=()=>{
    const target=+seek.value;
    if(session){stop();seeking=true}
    position=target;
    paint();
  };
  seek.onchange=()=>{if(seeking){seeking=false;start()}};
  panel.ontoggle=()=>{if(!panel.open)stop()};
  window.addEventListener('pagehide',()=>stop());

  function refresh(){
    const ids=api.getActiveIds(),sources=api.getSources();
    const changed=ids.length!==tracks.length||ids.some((id,n)=>tracks[n].id!==id||tracks[n].source!==sources[id]);
    if(changed){
      revision++;
      stop();
      channels.replaceChildren();
      tracks=ids.map(id=>strip(id,sources[id]));
      message.textContent='';
    }else{
      tracks.forEach((track,n)=>{
        const legend=channels.children[n].querySelector('legend');
        const name=track.source.label||track.source.name;
        legend.textContent=legend.title=name;
        track.meter.setAttribute('aria-label','Niveau de '+name);
      });
    }
    if(!tracks.length)message.textContent='Active une piste dans les sources pour préparer ton mix.';
    duration=Math.max(0,...ids.map(id=>api.getDuration(id)));
    seek.max=duration;
    get('[data-count]').textContent=tracks.length+' piste'+(tracks.length===1?'':'s');
    paint();
  }
  function updateFX(id,fx){
    session?.graph?.inputs.get(id)?.chain.update(fx);
  }

  // Le panoramique d’un mix est intentionnel. Même un canal silencieux doit rester dans le MP3.
  async function exportMix(){
    if(exporting||!duration)return;
    const token=revision;
    const rows=tracks.map(({id,mix})=>({id,mix:{...mix},fx:structuredClone(api.currentTrackFX(id))}));
    const volume=+master.value;
    exporting=true;
    paint();
    message.textContent='Préparation du mix…';
    try{
      const buffers=await Promise.all(rows.map(row=>session?.graph?.inputs.get(row.id)?.node.buffer||api.dryTrackBuffer(row.id)));
      if(revision!==token)return;
      const rate=44100,frames=Math.ceil(duration*rate);
      const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
      const context=new Offline(2,frames+Math.ceil(.006*rate),rate);
      const graph=connect(context,rows,buffers,volume,false);
      schedule(graph,0,0);
      const result=await context.startRendering();
      if(revision!==token)return;
      const skip=Math.round(graph.latency*rate);
      const pcm=[0,1].map(i=>result.getChannelData(i).subarray(skip,skip+frames));
      let peak=0;
      for(const data of pcm)for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]));
      if(peak===0){message.textContent='Mix silencieux. Vérifie les boutons Muet et Solo.';return}
      const scale=32767/Math.max(1,peak);
      const encoder=window.createRecordZoneMP3Encoder(2,rate,192);
      const blocks=[new Int16Array(1152),new Int16Array(1152)],parts=[];
      for(let offset=0;offset<frames;offset+=1152){
        const size=Math.min(1152,frames-offset);
        for(let channel=0;channel<2;channel++){
          for(let i=0;i<size;i++)blocks[channel][i]=pcm[channel][offset+i]*scale;
        }
        const bytes=encoder.encodeBuffer(blocks[0].subarray(0,size),blocks[1].subarray(0,size));
        if(bytes.length)parts.push(bytes);
        if(offset%(48*1152)===0){
          message.textContent='Encodage MP3 · '+Math.round(offset/frames*100)+' %';
          await new Promise(resolve=>setTimeout(resolve,0));
          if(revision!==token)return;
        }
      }
      parts.push(encoder.flush());
      api.download('Mix Pattern.mp3',new Blob(parts,{type:'audio/mpeg'}),'audio/mpeg');
      message.textContent=peak>1?'MP3 prêt. Niveau abaissé pour éviter la saturation.':'MP3 stéréo prêt.';
    }catch(error){
      if(token===revision)message.textContent='Export du mix impossible. '+error.message;
    }finally{
      exporting=false;
      paint();
    }
  }
  save.onclick=exportMix;
  refresh();
  return {stop:()=>stop(),refresh,updateFX,setMaster,get master(){return +master.value}};
};
