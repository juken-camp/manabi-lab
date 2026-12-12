slider('site','地点Bまでの距離',10,100,10,60,' m');
slider('slope','100 m先での層の高低差',-10,10,1,-5,' m');
segment('level','柱状図のそろえ方',['標高','地表からの深さ']);
start('<h3>同じ火山灰層をつなごう</h3><p>地面の高さは場所によって違う。地表からの深さだけで地層の傾きを決められるかな？</p><p>火山灰層の上面の標高 ＝ 地表の標高 − 上面までの深さ。両地点の標高をそろえて同じ層の上面を結ぼう。</p><p>同じ噴火による火山灰が広がり、その後全体が一様に傾いた地層を地形が切っているモデル。断層や地層の逆転はない。縦方向を強調している。</p>',({site,slope,level})=>{
  const ground=40+site*.05,ash=22+slope*site/100;
  model={depth:ground-ash,ash};
  const x=145+site*3.45;
  const y=(z,g)=>90+(level?g-z:45-z)*5;
  let picture=txt(300,26,level?'深さ 0 m をそろえた図':'標高をそろえた図',mint,22);
  for(const [cx,g,a,label] of [[145,40,22,'A'],[x,ground,ash,'B']]){
    picture+=txt(cx,y(g,g)-18,label,white,18);
    const heights=[g,a+5,a,a-2,a-7,0];
    [gold,'#c79461',white,'#8797af','#b78558'].forEach((c,i)=>{
      const top=y(heights[i],g),height=y(heights[i+1],g)-top;
      picture+=box(cx-14,top,28,height,c,0);
      if(i===2)picture+=line(cx-14,top,cx+14,top,pink,3);
      if(i===1||i===4)picture+=times(Math.floor(height/8),j=>line(cx-11,top+5+j*8,cx+11,top+5+j*8,'#764830',1));
    });
  }
  picture+=line(145,y(22,40),x,y(ash,ground),pink,3,dash)+txt(116,y(22,40),level?'18 m':'22 m',white,16,'end')+txt(x+22,y(ash,ground),round(level?ground-ash:ash)+' m',white,15,'start');
  picture+=line(145,337,x,337,dim,2)+txt((145+x)/2,355,site+' m',dim,16);
  picture+=txt(300,381,'赤い線 ＝ 火山灰層の上面',pink,17);
  return {picture,summary:'Bの標高 '+round(ground)+' m',rows:[['Aの地表', '標高 40 m'],['Bの地表','標高 '+round(ground)+' m'],['Bの火山灰まで',round(ground-ash)+' m'],['Bの火山灰上面','標高 '+round(ash)+' m']],note:'AからBへ地層は'+(slope===0?'水平。':round(Math.abs(ash-22))+' m'+(slope>0?'高くなる。':'低くなる。'))};
});
