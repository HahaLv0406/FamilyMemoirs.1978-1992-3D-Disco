(function(root){
'use strict';
class DiscoWalkthrough{
 constructor(change){this.change=change;this.stage='off';this.distance=0;this.turn=0;}
 start(){this.distance=0;this.turn=0;this.stage='walk';this.change(this.stage);}
 walk(distance){if(this.stage!=='walk'||!Number.isFinite(distance)||distance<=0)return;this.distance+=Math.min(distance,.15);if(this.distance>=.65){this.stage='look';this.turn=0;this.change(this.stage);}}
 look(delta){if(this.stage!=='look'||!Number.isFinite(delta)||delta<=0)return;this.turn+=Math.min(delta,.15);if(this.turn>=.30)this.finish(true);}
 finish(completed=false){if(this.stage==='off')return;this.stage='off';this.change('off',completed);}
}
root.DiscoWalkthrough=DiscoWalkthrough;
})(window);
