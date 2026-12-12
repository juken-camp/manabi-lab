segment('kind','前線の種類',['寒冷前線','温暖前線']);
slider('time','通過の何時間前・後？',-10,10,.1,-1,' 時間');
slider('speed','前線が進む速さ',20,50,5,30,' km/h');
slider('difference','寒気と暖気の温度差',4,12,1,8,' ℃');
play('▶ 前線を進める',()=>{params.time=params.time>=10?-10:round(params.time+.1);return params.time<10},85);
action('雨が降り始める',()=>params.time=Math.ceil(-10*(params.kind?180:12)/params.speed)/10);
action('通過の直後へ',()=>params.time=1);
start('<h3>同じ場所で空を見上げよう</h3><p>寒冷前線では寒気が暖気の下にもぐりこむ。暖気が急に持ち上がり、積乱雲と狭い範囲の強い雨が生じやすい。</p><p>温暖前線では暖気が寒気の上をゆるやかにはい上がる。乱層雲などが広がり、通過前から弱い雨が長く続きやすい。</p><p>左から右に進む典型例の断面。縦方向は拡大。雨域の幅は比較用に36 kmと180 kmに固定し、気温は前線付近でなめらかに変化させた。実際の雨や気温は水蒸気量などにも左右される。</p>',({kind:k,time:t,speed:v,difference:d})=>{
  const f=300+t*v,lo=k?0:-24,hi=k?180:12,rain=-t*v>=lo-1e-8&&-t*v<=hi+1e-8;
  const width=hi-lo,duration=width/v;
  const temp=s=>20+(k?1:-1)*d/2*clamp(s*v/(k?45:13),-1,1);
  model={rain,duration,temp:temp(t)};
  let picture=txt(300,28,(t===0?'通過中':Math.abs(t)+'時間'+(t>0?'後':'前'))+'　'+(rain?k?'弱い雨':'強い雨':'雨なし')+'　'+round(temp(t))+' ℃',mint,22);
  picture+='<defs><clipPath id="sky"><rect x="20" y="54" width="560" height="183" rx="14"/></clipPath></defs><g clip-path="url(#sky)">';
  picture+=box(20,54,560,183,'#562e39',0);
  const u=f+(k?328:-103);
  picture+=polygon([[f,237],[u,54],[k?980:-500,54],[k?980:-500,237]],'#204575','ff');
  picture+=line(f,237,u,54,k?pink:blue,4);

  const cloudX=f+(lo+hi)/2;
  if(k)picture+=times(9,j=>dot(f+j*22,130-j*6,22+j%3*3,'#9eafc1'));
  else picture+=times(6,j=>dot(cloudX+(j%2?7:-7),152-j*14,23+j%3*3,'#b8c7db'));
  for(let i=0;i<(k?15:8);i++){
    const x=f+lo+i*width/(k?14:7),top=k?160-i*4:177;
    picture+=line(x,top,x,233,blue,k?2:3,'class="flow"');
  }
  picture+=k?arrow(f+12,206,f+95,159,pink,5):arrow(f+46,222,f-5,111,pink,5);
  picture+='</g>'+line(20,237,580,237,dim,3);
  for(const x of [74,526]){
    const isCold=k?x>f:x<f;
    picture+=box(x-36,192,72,34,'#0b192b',9)+txt(x,209,isCold?'寒気':'暖気',isCold?blue:pink,18);
  }
  picture+=path('M284 237V216L300 205L316 216V237Z',gold,2,'#4c3c25')+txt(300,254,'観測地点',gold,16);
  picture+=txt(78,269,'前線 →',dim,16);
  const X=s=>300+s*24,Y=c=>325-(c-20)*6;
  picture+=line(60,325,540,325,grey)+txt(51,325,'20°',dim,14,'end');
  picture+=box(X(-hi/v),278,24*width/v,89,blue+'38',2);
  picture+=path('M'+times(201,i=>X(i/10-10)+' '+Y(temp(i/10-10))+' '),pink,3);
  for(const i of [-10,-5,0,5,10])picture+=txt(X(i),383,i===0?'通過':Math.abs(i)+'h'+(i>0?'後':'前'),dim,15);
  picture+=line(X(t),275,X(t),366,gold,2,dash)+grip(X(t),Y(temp(t)),'time',x=>params.time=clamp(round((x-300)/24),-10,10));
  return {picture,summary:round(temp(t))+' ℃・'+(rain?'雨':'雨なし'),rows:[['主な雲',k?'乱層雲':'積乱雲'],['雨域の幅',width+' km'],['雨の長さ',round(duration,2)+' 時間'],['通過後',k?'気温が上がる':'気温が下がる']],note:'下のグラフの赤い線は気温、青い帯は雨。進む速さを変えると雨の長さはどうなる？'};
});
