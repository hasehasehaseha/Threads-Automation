import test from 'node:test';import assert from 'node:assert/strict';
import {savePost} from '../public/save-post.js';
const data={body:'予約する本文',planned:'2099-01-02T22:00',settings_id:null};
test('reservation validates future JST time before saving anything',async()=>{
 for(const planned of ['', '2020-01-01T22:00'])await assert.rejects(savePost({data:{...data,planned},reserve:true,api:()=>assert.fail('must not save')}),/未来の投稿日時/);
});
test('save and reserve approves the returned post version',async()=>{
 const calls=[];await savePost({data,post:{id:'post',version:3},reserve:true,api:async(path,d)=>{calls.push(d);return {id:'post',version:4};}});
 assert.equal(calls[0].action,'edit');assert.equal(calls[0].version,3);assert.deepEqual(calls[1],{action:'approve',id:'post',version:4});
});
test('failed approval retains the saved draft and retry does not create another',async()=>{
 let retained=null;const actions=[];
 const api=async(path,d)=>{actions.push(d.action);if(d.action==='approve')throw Error('日時を確認してください。');return {id:'saved',version:d.action==='create'?1:2};};
 await assert.rejects(savePost({api,data,reserve:true,onSaved:p=>{retained=p;}}),/下書きは保存/);
 assert.equal(retained.id,'saved');
 await assert.rejects(savePost({api,data,post:retained,reserve:true,onSaved:p=>{retained=p;}}),/下書きは保存/);
 assert.deepEqual(actions,['create','approve','edit','approve']);assert.equal(retained.version,2);
});
test('ordinary draft save still accepts no date and never approves',async()=>{
 const actions=[];await savePost({data:{...data,planned:''},api:async(path,d)=>{actions.push(d.action);return [{id:'draft',version:1}];}});assert.deepEqual(actions,['create']);
});
