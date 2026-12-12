(function(){
"use strict";
var stage=document.querySelector('.stage'), cvEl=document.getElementById('cv');
/* --- 図のパン＆ズーム --- */
if(stage && cvEl && typeof VIEW!=='undefined'){
  var pts=new Map(), pan=null, pinch=null, lastUp=0;
  function grabbed(){ try{ return (typeof dragging!=='undefined' && dragging) || (typeof drag!=='undefined' && drag); }catch(err){ return false; } }
  function refresh(){ try{ if(typeof resize==='function') resize(); }catch(err){} }
  function local(x,y){ var r=stage.getBoundingClientRect(); return {x:x-r.left, y:y-r.top}; }
  function zoomAt(px,py,k){
    var w=stage.clientWidth, h=stage.clientHeight;
    var nz=Math.min(6, Math.max(1, VIEW.z*k)); k=nz/VIEW.z;
    VIEW.x=k*VIEW.x+(k-1)*(w/2-px);
    VIEW.y=k*VIEW.y+(k-1)*(h/2-py);
    VIEW.z=nz; refresh();
  }
  function resetView(){ VIEW.z=1; VIEW.x=0; VIEW.y=0; refresh(); }

  cvEl.addEventListener('wheel',function(e){
    e.preventDefault();
    var p=local(e.clientX,e.clientY);
    zoomAt(p.x,p.y, Math.pow(1.0016, -e.deltaY));
  },{passive:false});

  cvEl.addEventListener('pointerdown',function(e){
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    try{ cvEl.setPointerCapture(e.pointerId); }catch(err){}
    if(pts.size===2){
      /* 2本目の指：ページ側のドラッグを解放してピンチへ */
      try{ window.dispatchEvent(new PointerEvent('pointerup')); }
      catch(err){ window.dispatchEvent(new Event('pointerup')); }
      var a=Array.from(pts.values());
      pinch={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,
             mx:(a[0].x+a[1].x)/2, my:(a[0].y+a[1].y)/2};
      pan=null;
    }else if(pts.size===1 && !grabbed()){
      pan={x:e.clientX,y:e.clientY};
    }
  });

  cvEl.addEventListener('pointermove',function(e){
    if(!pts.has(e.pointerId)) return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch && pts.size>=2){
      var a=Array.from(pts.values());
      var d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;
      var mx=(a[0].x+a[1].x)/2, my=(a[0].y+a[1].y)/2;
      var p=local(mx,my);
      zoomAt(p.x,p.y, d/pinch.d);
      VIEW.x+=mx-pinch.mx; VIEW.y+=my-pinch.my; refresh();
      pinch={d:d,mx:mx,my:my};
      e.preventDefault();
    }else if(pan && !grabbed()){
      VIEW.x+=e.clientX-pan.x; VIEW.y+=e.clientY-pan.y;
      pan={x:e.clientX,y:e.clientY}; refresh();
      e.preventDefault();
    }
  });

  function endPt(e){
    if(!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if(pts.size<2) pinch=null;
    if(pts.size===0){
      pan=null;
      if(e.type==='pointerup'){
        var now=Date.now();
        if(now-lastUp<330 && !grabbed()) resetView();   /* ダブルタップでリセット */
        lastUp=now;
      }
    }else if(pts.size===1){
      var a=Array.from(pts.values())[0];
      pan = grabbed()? null : {x:a.x,y:a.y};
    }
  }
  window.addEventListener('pointerup',endPt);
  window.addEventListener('pointercancel',endPt);
  cvEl.addEventListener('dblclick',function(){ if(!grabbed()) resetView(); });

  var zc=document.getElementById('zoomCtl');
  if(zc){
    zc.addEventListener('pointerdown',function(e){ e.stopPropagation(); });
    Array.prototype.forEach.call(zc.querySelectorAll('button'),function(b){
      b.addEventListener('click',function(){
        var w=stage.clientWidth/2, h=stage.clientHeight/2;
        if(b.dataset.zz==='in') zoomAt(w,h,1.35);
        else if(b.dataset.zz==='out') zoomAt(w,h,1/1.35);
        else resetView();
      });
    });
  }
}
})();
