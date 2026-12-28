segment('power','式',['y = ax + b','y = ax²']);
slider('a','係数 a',-3,3,0.25,1);
slider('b','切片 b',-6,6,1,-4);
slider('x','点の位置 x',-5,5,0.5,1);
const presets=document.createElement('div');
presets.className='seg';
for(const value of [.5,1,2]){
  const button=document.createElement('button');
  button.textContent='a = '+value;
  button.onclick=()=>{params.a=value;refresh()};
  fields.push(()=>button.classList.toggle('on',params.a===value));
  presets.append(button);
}
document.getElementById('a').parentElement.after(presets);
const flip=action('a の符号を逆にする',()=>params.a=-params.a);
const reference=action('基準の放物線と比べる',()=>params.compare=!params.compare);
params.compare=true;
segment('scale','縦軸の表示範囲',['−12 〜 12','−80 〜 80']);
start('<h3>同じ目盛りで比べよう</h3><p>y ＝ ax² の頂点はいつも原点。a が正なら上向き、負なら下向き。符号だけ変えると x 軸をはさんで上下が逆になる。</p><p>0.5、1、2の順に a を変えよう。|a| は0からの距離。|a| が大きいほど同じ高さまでの横幅が小さくなる。</p><p>y ＝ ax ＋ b は x が1増えると y が a だけ変わり、y 軸と交わるところの値は b。どちらの式も a ＝ 0 にすると、y が一定の横線になる。</p>',({power,a,b,x,compare,scale})=>{
  const intercept=power?0:b;
  document.getElementById('b').parentElement.hidden=!!power;
  reference.hidden=presets.hidden=!power;
  reference.textContent=compare?'基準の破線を隠す':'y = x² を重ねる';
  flip.disabled=a===0;
  const fn=u=>a*(power?u*u:u)+intercept;
  const y=fn(x),limit=scale?80:12;
  const X=u=>300+u*47,Y=v=>191-v*126/limit;
  const roots=a===0?[]:power?[0]:[-b/a];
  model={y,roots,limit,intercept};
  const coefficient=a===1?'':a===-1?'−':a;
  const formula=a===0?String(intercept):coefficient+(power?'x²':'x')+(intercept===0?'':(intercept<0?' − ':' ＋ ')+Math.abs(intercept));
  let picture=txt(50,26,'y ＝ '+formula,mint,25,'start');
  if(power&&compare)picture+=line(395,27,442,27,gold,3,dash)+txt(454,26,'y ＝ x²',gold,20,'start');
  for(let i=-5;i<=5;i++)picture+=line(X(i),65,X(i),317,grey,1)+txt(X(i),347,i,dim,18);
  for(let i=-1;i<=1.001;i+=scale ? .25 : 1/3){
    const tick=Math.round(i*limit);
    picture+=line(65,Y(tick),535,Y(tick),grey,1)+txt(37,Y(tick),tick,dim,18,'end');
  }
  picture+=arrow(65,191,554,191,dim,2)+arrow(300,317,300,52,dim,2)+txt(574,191,'x')+txt(321,54,'y');
  // Clip the curve, never rescale the axes in response to a coefficient.
  picture+='<defs><clipPath id="plot"><rect x="65" y="64" width="470" height="254"/></clipPath></defs><g clip-path="url(#plot)">';
  const curve=(f,color,style='')=>path('M'+times(201,i=>X(i/20-5)+' '+Y(f(i/20-5))+' '),color,style?3:4,'none',style);
  if(power&&compare)picture+=curve(u=>u*u,gold,dash);
  picture+=curve(fn,mint)+'</g>';
  if(!power){
    // Follow the selected point with a one-unit step inside the visible axes.
    const start=clamp(x,-5,4);
    const x0=[start,start-1,0].find(u=>u>=-5&&Math.max(Math.abs(fn(u)),Math.abs(fn(u+1)))<=limit);
    const x1=x0+1,y0=Y(fn(x0)),y1=Y(fn(x1));
    picture+=line(X(x0),y0,X(x1),y0,gold,4)+line(X(x1),y0,X(x1),y1,blue,4);
    picture+=dot(X(x0),y0,4,gold)+dot(X(x1),y1,4,blue);
    picture+=txt(373,26,'x ＋1',gold,19)+txt(495,26,'y '+(a<0?'− ':'＋ ')+Math.abs(a),blue,19);
  }
  if(power)picture+=dot(300,191,5,white);
  else if(roots.length&&Math.abs(roots[0])<=5)picture+=dot(X(roots[0]),191,6,gold);
  const beyond=Math.abs(y)>limit,py=Y(clamp(y,-limit,limit));
  picture+=line(X(x),191,X(x),py,pink,2,dash);
  if(beyond){
    const direction=Math.sign(y);
    picture+=arrow(X(x),py+direction*14,X(x),py-direction*17,pink,4);
  }
  else if(power&&x)picture+=line(X(-x),py,X(x),py,pink+'88',2,dash)+dot(X(-x),py,6,'#10253a',pink);
  if(!beyond)picture+=grip(X(x),py,'point',u=>params.x=clamp(Math.round((u-300)*2/47)/2,-5,5),pink);
  else picture+='<rect data-grip="point" x="'+(X(x)-24)+'" y="'+(py-24)+'" width="48" height="48" fill="transparent" style="cursor:grab"/>';
  const opening=Math.abs(a)===1?'同じ開き':Math.abs(a)>1?'狭い':'広い';
  const label=!a?'横一直線':power?(a>0?'上向き':'下向き')+'・'+opening:'傾き '+a;
  picture+=txt(53,380,'( '+x+' , '+y+' )',pink,21,'start')+txt(548,380,beyond?'点は範囲外':label,white,20,'end');
  const rows=power?[['原点を通る','( 0 , 0 )'],['a の絶対値',Math.abs(a)]]:[['切片',b],['y＝0 の解',a?round(roots[0],3):b?'なし':'すべての実数']];
  rows.push(...[x-1,x,x+1].map(v=>['x = '+v,'y = '+fn(v)]));
  const note=beyond?'縦軸を「−80 〜 80」にすると点が見えるよ。':!a?'a が0だと x の項が消えて、y は一定。':power?'y = x² と比べると、開きは |a| が1より大きいと狭く、小さいと広い。x と −x で y は同じだよ。':'ピンクの点を左右に動かそう。x が1増えると y が '+a+' だけ変わるよ。';
  const record='y = '+formula+'　点（'+x+', '+y+'）';
  return {picture,record,summary:power?'|a| = '+Math.abs(a):'y = '+y,rows,note};
});
