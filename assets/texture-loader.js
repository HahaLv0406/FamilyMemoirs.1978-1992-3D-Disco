/* Resilient photo loading. Keep scene usable; never require a page reload. */
(function(root){
'use strict';
class DiscoTextureLoader {
 constructor(){
  this.queue=[];this.active=0;this.jobs=[];this.limit=3;this.serial=0;
  this.element=document.createElement('div');this.element.id='photo-loading';this.element.setAttribute('role','status');this.element.setAttribute('aria-live','polite');
  this.message=document.createElement('span');this.retry=document.createElement('button');this.retry.type='button';this.retry.textContent='重试图片';this.retry.onclick=()=>this.retryFailed();
  this.element.append(this.message,this.retry);document.body.append(this.element);
  root.addEventListener('online',()=>this.retryFailed());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.retryFailed();});
 }
 load(img,src){
  const job={img,src,upload:img.onload,state:'queued',attempts:0,token:0};
  this.jobs.push(job);this.queue.push(job);this.update();setTimeout(()=>this.pump(),0);
 }
 pump(){while(this.active<this.limit&&this.queue.length){const j=this.queue.shift();if(j.state==='queued')this.start(j);}}
 start(j){
  this.active++;j.state='loading';j.attempts++;const token=++this.serial;j.token=token;
  let timer;const finish=(ok)=>{
   if(j.token!==token||j.state!=='loading')return;
   clearTimeout(timer);j.img.onload=null;j.img.onerror=null;this.active--;
   if(ok){try{if(j.upload)j.upload.call(j.img);j.state='loaded';}catch(e){j.state='failed';console.warn('Photo texture upload failed:',j.src,e);}}
   else j.state='failed';
   if(j.state==='failed'&&j.attempts<3){j.state='waiting';setTimeout(()=>{if(j.state==='waiting'){j.state='queued';this.queue.push(j);this.pump();this.update();}},800*j.attempts);}
   this.update();this.pump();
  };
  j.img.onload=()=>finish(true);j.img.onerror=()=>finish(false);
  j.img.decoding='async';timer=setTimeout(()=>finish(false),20000);
  const embedded=root.__localRoomTextures?.[j.src];
  // A fresh query on retries avoids reusing an interrupted/cached error response.
  j.img.src=embedded||(j.src+(j.attempts>1?(j.src.includes('?')?'&':'?')+'photoRetry='+j.attempts:''));
 }
 retryFailed(){
  for(const j of this.jobs)if(j.state==='failed'){j.attempts=0;j.state='queued';this.queue.push(j);}
  this.update();this.pump();
 }
 update(){
  const done=this.jobs.filter(j=>j.state==='loaded').length,total=this.jobs.length;
  const failed=this.jobs.filter(j=>j.state==='failed').length;
  this.element.hidden=total===0||done===total;this.retry.hidden=!failed;
  const text=failed?'部分图片暂未加载，可继续浏览或重试':'正在加载照片 '+done+'/'+total+'，可以继续浏览';
  this.retry.textContent=typeof root.discoTranslate==='function'?root.discoTranslate('重试图片'):'重试图片';
  this.message.textContent=typeof root.discoTranslate==='function'?root.discoTranslate(text):text;
 }
}
root.DiscoTextureLoader=DiscoTextureLoader;
})(window);
