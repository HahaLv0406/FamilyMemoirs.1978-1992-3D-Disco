(function(root){
'use strict';
function stickVector(dx,dy,radius){
 const distance=Math.hypot(dx,dy),clamped=Math.min(distance,radius),dead=radius*.15;
 const scale=distance>dead?(clamped-dead)/(radius-dead):0;
 return {right:distance?dx/distance*scale:0,forward:distance?-dy/distance*scale:0,x:distance?dx/distance*clamped:0,y:distance?dy/distance*clamped:0};
}
class DiscoJoystick{
 constructor(base){
  this.base=base;this.thumb=base.querySelector('.joystick-thumb');this.right=0;this.forward=0;this.pointer=null;
  base.addEventListener('pointerdown',e=>{if(this.pointer!==null||e.button>0)return;e.preventDefault();if(document.querySelector('dialog[open]')||document.body.classList.contains('more-is-open'))return;
   this.pointer=e.pointerId;base.setPointerCapture(e.pointerId);base.classList.add('is-dragging');this.move(e);
  });
  base.addEventListener('pointermove',e=>{if(e.pointerId===this.pointer){e.preventDefault();this.move(e);}});
  const release=e=>{if(e.pointerId===this.pointer)this.reset();};
  base.addEventListener('pointerup',release);base.addEventListener('pointercancel',release);base.addEventListener('lostpointercapture',release);
  document.addEventListener('pointerup',release,true);document.addEventListener('pointercancel',release,true);
  base.addEventListener('contextmenu',e=>e.preventDefault());base.addEventListener('selectstart',e=>e.preventDefault());
  root.addEventListener('blur',()=>this.reset());root.addEventListener('pagehide',()=>this.reset());root.addEventListener('resize',()=>this.reset());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.reset();});
 }
 move(e){const r=this.base.getBoundingClientRect(),radius=r.width*.28;const v=stickVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,radius);this.right=v.right;this.forward=v.forward;this.thumb.style.transform='translate('+v.x+'px,'+v.y+'px)';}
 reset(){const id=this.pointer;this.pointer=null;this.right=0;this.forward=0;this.thumb.style.transform='translate(0px,0px)';this.base.classList.remove('is-dragging');if(id!==null&&this.base.hasPointerCapture(id))this.base.releasePointerCapture(id);}
}
root.DiscoJoystick=DiscoJoystick;root.discoStickVector=stickVector;
})(window);
