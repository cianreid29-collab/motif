import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('Un export allégé prépare les extraits et leurs variantes pour la lecture native',async()=>{
  const start=html.indexOf('async function compactAudio(');
  const end=html.indexOf('\n}',start)+2;
  const stops=[], wavSettings=[];
  class OfflineAudioContext {
    constructor(channels,frames,rate) {
      this.duration=frames/rate;
      assert.equal(channels,2);
      assert.equal(rate,32000);
    }
    createBufferSource() {
      return {connect(){}, start(...args){stops.push(args);}};
    }
    async startRendering() {
      return {duration:this.duration};
    }
  }
  const prepare=runInNewContext('('+html.slice(start,end)+')',{
    window:{OfflineAudioContext},
    wav(buffer,settings) {
      wavSettings.push([buffer.duration,settings.start,settings.end,settings.fi,settings.fo]);
      return 'data:audio/wav;base64,AAAA';
    },
    read:async value=>value,
  });
  const project={
    clips:[{source:0,start:1,end:4,name:'Voix',fi:.2,fo:.3,
      variants:[{source:1,start:2,end:5,name:'Instrumental',fi:.1,fo:.4}]}],
    zones:[{p:0,c:0}],
    sources:[{name:'Voix'},{name:'Instrumental'}],
  };
  const result=await prepare(project,'medium',async()=>({duration:5,numberOfChannels:2}));
  assert.deepEqual(stops,[[0,1,3],[0,2,3]]);
  assert.deepEqual(wavSettings,[[3,0,3,.2,.3],[3,0,3,.1,.4]]);
  assert.equal(result.clips[0].variants[0].source,1);
  for (const clip of [result.clips[0],result.clips[0].variants[0]]) {
    assert.equal(clip.start,0);
    assert.equal(clip.end,3);
    assert.equal(clip.fi,0);
    assert.equal(clip.fo,0);
    assert.equal(result.sources[clip.source].prepared,true);
  }
  assert.equal(project.clips[0].start,1);
  assert.deepEqual(result.zones,project.zones);
});
