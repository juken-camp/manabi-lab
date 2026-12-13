(async()=>{
  const id=location.pathname.split('/').pop().replace(/\.html$/,'');
  const template=document.getElementById('experiment');
  const detail=new URLSearchParams(location.search).get('view')==='lab';
  const home=document.querySelector('header .home');
  home.href='./#lesson-'+id;
  try{
    if(!detail){
      const {start}=await import('./first/view.js');
      start(id);
      return;
    }
    // Leave the original canvases, data and animation loops dormant until requested.
    const fragment=template.content;
    const scripts=[...fragment.querySelectorAll('script')];
    for(const script of scripts)script.remove();
    template.replaceWith(fragment);
    for(const source of scripts){
      const script=document.createElement('script');
      if(source.src){
        await new Promise((resolve,reject)=>{
          script.onload=resolve;
          script.onerror=reject;
          script.src=source.src;
          document.body.append(script);
        });
      }else{
        script.textContent=source.textContent;
        document.body.append(script);
      }
    }
    const back=document.createElement('a');
    back.className='try-again';
    back.href=location.pathname;
    back.textContent='最初の体験に戻る';
    document.querySelector('.controls').append(back);
    document.dispatchEvent(new Event('labready'));
  }catch(e){
    console.error(e);
    const retry=document.createElement('a');
    retry.href=location.href;
    retry.textContent='読み込みに失敗しました。もう一度開く';
    document.body.prepend(retry);
  }
})();
