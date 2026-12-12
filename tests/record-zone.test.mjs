import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const html=read('../index.html');
const conversion=html.slice(html.indexOf('async function encodeRecordZoneMP3('),html.indexOf('function createVoiceStudio('));
const encoder=read('../assets/vendor/lamejs/encoder.js');

// Seul le décodage de la capture est simulé. Le MP3 passe par l’encodeur de Pattern.
async function mp3(...channels){
  class AudioContext {
    async decodeAudioData(){
      return {sampleRate:44100,numberOfChannels:channels.length,getChannelData:i=>channels[i]};
    }
    async close(){}
  }
  const encode=runInNewContext(encoder+'\n'+conversion+'\nencodeRecordZoneMP3',{
    window:{AudioContext},File,setTimeout
  });
  const file=await encode(new Blob());
  assert.equal(file.type,'audio/mpeg');
  const bytes=new Uint8Array(await file.arrayBuffer());
  assert.equal(bytes[0],0xff);
  assert.equal(bytes[1]&0xe0,0xe0);
  return bytes;
}

const signal=Float32Array.from({length:4410},(_,i)=>0.5*Math.sin(2*Math.PI*440*i/44100));

test('Record zone conserve le canal actif à gauche ou à droite comme une prise mono',async()=>{
  const mono=await mp3(signal);
  assert.equal(mono[3]>>6,3); // Mode mono dans l’en-tête MPEG.
  assert.deepEqual(await mp3(signal,new Float32Array(signal.length)),mono);
  assert.deepEqual(await mp3(signal.map(x=>x*0.001),signal),mono);
});

test('Record zone garde la stéréo avec deux entrées de niveaux différents',async()=>{
  const stereo=await mp3(signal,signal.map(x=>x*0.1));
  assert.notEqual(stereo[3]>>6,3);
});
