// Canvas has no per-object touch-action. Only a handle captures a drag.
function dragHandle(canvas, move, start, end=()=>{}) {
  const zone=document.createElement('span');
  zone.className='drag-zone';
  zone.setAttribute('aria-hidden','true');
  canvas.parentElement.append(zone);
  let pointer=null, down;
  zone.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    pointer=e.pointerId;
    down=e;
    zone.setPointerCapture(pointer);
  });
  zone.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return;
    if(down){
      if(Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<4)return;
      start(down);
      down=null;
    }
    move(e);
  });
  const release=e=>{if(e.pointerId===pointer){if(!down)end();pointer=null;down=null;}};
  for(const type of ['pointercancel','pointerup','lostpointercapture'])zone.addEventListener(type,release);
  let lastX,lastY;
  return (x,y)=>{
    if(x===lastX && y===lastY && zone.hidden===(x==null))return;
    lastX=x;lastY=y;
    zone.hidden=x==null;
    if(!zone.hidden)zone.style.transform='translate('+(x-21)+'px,'+(y-21)+'px)';
  };
}
