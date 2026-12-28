import test from 'node:test';
import assert from 'node:assert/strict';
import { introFilm } from '../js/intro.js';

function setup(muted=false, fail=false) {
 const calls=[];
 const video={pause(){calls.push('pause')},removeAttribute(n){delete this[n]},load(){calls.push('load')},play(){return fail?Promise.reject(new Error('blocked')):Promise.resolve()}};
 const button={};
 const dialog={open:false,querySelector(s){return s==='video'?video:button},showModal(){this.open=true},close(){this.open=false}};
 introFilm(dialog,!muted,weg=>calls.push(weg?'uebersprungen':'fertig'),()=>calls.push('ersatz'));
 return {dialog,video,button,calls};
}
test('new intro plays the MP4; ended cleans up once',()=>{
 const {dialog,video,button,calls}=setup();
 assert.equal(dialog.open,true); assert.equal(video.src,'video/intro.mp4');
 assert.equal(video.muted,false);
 const late=video.onerror; video.onended(); late();
 assert.deepEqual(calls,['pause','load','fertig']);
 assert.equal(dialog.open,false); assert.equal(video.src,undefined); assert.equal(button.onclick,null);
});
test('muted setting, skip and Escape',()=>{
 let x=setup(true);assert.equal(x.video.muted,true);x.button.onclick();assert.equal(x.calls.at(-1),'uebersprungen');
 x=setup();let prevented=false;x.dialog.oncancel({preventDefault(){prevented=true}});assert.equal(prevented,true);assert.equal(x.calls.at(-1),'uebersprungen');
});
test('missing file uses original dialogue',()=>{
 const x=setup();x.video.onerror();assert.equal(x.calls.at(-1),'ersatz');
});
test('blocked playback uses original dialogue',async()=>{
 const x=setup(false,true);await Promise.resolve();assert.equal(x.calls.at(-1),'ersatz');
});
