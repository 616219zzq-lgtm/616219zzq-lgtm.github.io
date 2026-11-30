(async function(){
 const status=document.getElementById('status');
 try{
  const encoded=decodeURIComponent(location.hash.slice(1)),data=VoiceCard.decode(encoded);
  const labels={ne:'东北官话 · 哈尔滨',bj:'北京官话 · 北京',jl:'冀鲁官话 · 济南',zy:'中原官话 · 开封',sw:'西南官话 · 成都',jh:'江淮官话 · 扬州',wu:'吴语 · 江苏苏州',gan:'赣语 · 江西赣州',xiang:'湘语 · 湖南长沙',yue:'粤语 · 广东广州',min:'闽语 · 福建厦门',wuxi:'吴语 · 江苏无锡',jiangyin:'吴语 · 江苏江阴',yixing:'吴语 · 江苏宜兴'};
  let scene=await VoiceCard.prepare(data,{},labels[data.d]),card=document.getElementById('card'),canvas=document.getElementById('animatedCard'),link=document.getElementById('download'),replay=document.getElementById('replay');
  card.src=scene.png();card.hidden=false;link.href=card.src;link.hidden=false;replay.hidden=false;status.textContent='';status.hidden=true;clearTimeout(window.cardLoadingTimer);
  canvas.width=scene.canvas.width;canvas.height=scene.canvas.height;
  let frame=0;
  function stop(){cancelAnimationFrame(frame);scene.draw();canvas.getContext('2d').drawImage(scene.canvas,0,0);replay.disabled=false;replay.textContent='播放跳动音纹'}
  replay.textContent='播放跳动音纹';
  replay.onclick=()=>{
   stop();card.hidden=true;canvas.hidden=false;replay.disabled=true;replay.textContent='音纹播放中…';const started=performance.now();
   function tick(){const elapsed=(performance.now()-started)/1000;scene.draw(elapsed,true);canvas.getContext('2d').drawImage(scene.canvas,0,0);if(elapsed>=Math.max(1,data.t)){stop();return}frame=requestAnimationFrame(tick)}
   tick();
  };
  fetch('assets/card-patterns/'+data.d+'.json?v=1').then(r=>{if(!r.ok)throw Error();return r.json()}).then(async pattern=>{window.VoiceCardAssets.patterns[data.d]=pattern;const detailed=await VoiceCard.prepare(data,{},labels[data.d]);scene=detailed;card.src=scene.png();link.href=card.src;}).catch(()=>{});
  window.addEventListener('pagehide',stop);
 }catch(error){clearTimeout(window.cardLoadingTimer);status.hidden=false;status.textContent=error.message||'卡片链接无效，请重新扫码。'}
})();
