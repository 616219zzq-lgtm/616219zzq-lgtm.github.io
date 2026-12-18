
(async function(){
var catalog=window.__xiangyinCatalog;try{if(!catalog){var response=await fetch("/record-catalog.json");if(!response.ok)throw new Error("catalog");catalog=await response.json()}}catch(error){document.getElementById("toast").textContent="页面资料加载失败，请刷新重试";document.getElementById("toast").classList.add("show");return}

var wavePatterns={};
fetch('/wave-patterns.json').then(function(response){
 if(response.ok)return response.json();
}).then(function(patterns){if(patterns)wavePatterns=patterns})
 .catch(function(error){console.warn('地区音波纹样加载失败',error)});
var dialects=[
 {id:'ne',name:'东北官话',label:'东北官话 · 哈尔滨',mat:'黑土冻砖',css:'material-ne',district:'东北',x:290,y:68,count:381,phrase:'这饭菜嘎嘎香啊 浑身舒坦',topic:'日常问候',pitch:174,timbre:'爽朗',speed:'轻快'},
 {id:'bj',name:'北京官话',label:'北京官话 · 北京',mat:'胡同青砖',css:'material-bj',district:'北京',x:270,y:103,count:326,phrase:'嘿呦 这玩意儿地道 瞅着不赖',topic:'日常问候',pitch:204,timbre:'清亮',speed:'利落'},
 {id:'jl',name:'冀鲁官话',label:'冀鲁官话 · 济南',mat:'夯土硬砖',css:'material-jl',district:'冀鲁',x:247,y:132,count:218,phrase:'真膈应 别瞎咧咧 心里没点数啊',topic:'日常问候',pitch:143,timbre:'厚实',speed:'从容'},
 {id:'zy',name:'中原官话',label:'中原官话 · 开封',mat:'青铜纹砖',css:'material-zy',district:'中原',x:225,y:170,count:204,phrase:'中 别熬慌 啥坎都能趟',topic:'家乡味道',pitch:189,timbre:'浑厚',speed:'明快'},
 {id:'sw',name:'西南官话',label:'西南官话 · 成都',mat:'红油砖',css:'material-sw',district:'西南',x:143,y:205,count:298,phrase:'安逸惨 巴适得板 心头真舒坦',topic:'今日心情',pitch:228,timbre:'松弛',speed:'舒缓'},
 {id:'jh',name:'江淮官话',label:'江淮官话 · 扬州',mat:'运河泥砖',css:'material-jh',district:'江淮',x:286,y:164,count:0,phrase:'蛮摆的莫急吵 有话慢慢儿讲',topic:'日常问候',pitch:198,timbre:'温润',speed:'从容'},
 {id:'wu',name:'吴语',label:'吴语 · 江苏苏州',mat:'丝绸砖',css:'material-wu',district:'吴语',x:306,y:193,count:470,phrase:'侬好 到啥地方去啊 有空一道白相',topic:'家乡味道',pitch:218,timbre:'温润',speed:'从容'},
 {id:'gan',name:'赣语',label:'赣语 · 江西赣州',mat:'瓷土砖',css:'material-gan',district:'赣语',x:254,y:207,count:0,phrase:'好嫩 捧碗汤鲜 喝起暖乎乎',topic:'家乡味道',pitch:202,timbre:'清脆',speed:'爽快'},
 {id:'xiang',name:'湘语',label:'湘语 · 湖南长沙',mat:'辣椒砖',css:'material-xiang',district:'湘语',x:215,y:211,count:0,phrase:'你要哦改，不服气就当面搞',topic:'日常问候',pitch:245,timbre:'明亮',speed:'快'},
 {id:'yue',name:'粤语',label:'粤语 · 广东广州',mat:'老火汤砖',css:'material-yue',district:'粤语',x:275,y:249,count:366,phrase:'正啊 唔好捻口甘多 行落去先算',topic:'家乡味道',pitch:267,timbre:'柔和',speed:'舒缓'},
 {id:'min',name:'闽语',label:'闽语 · 福建厦门',mat:'功夫茶砖',css:'material-min',district:'闽语',x:329,y:248,count:196,phrase:'夭寿哦。这件代志办 甲真赞',topic:'家乡味道',pitch:227,timbre:'清润',speed:'利落'},
 {id:'sha',name:'闽南·潮汕',label:'闽南/潮汕 · 汕头',mat:'沙茶酱砖',css:'material-sha',district:'沙茶',x:312,y:263,count:0,phrase:'来碗沙茶面，正啊！',topic:'家乡味道',pitch:252,timbre:'饱满',speed:'轻快'}
];
dialects.push({id:'wuxi',name:'无锡',label:'吴语 · 江苏无锡',mat:'吴语 · 无锡',css:'material-wu',district:'无锡',x:302,y:188,count:0,phrase:'',topic:'日常问候',pitch:218,timbre:'温润',speed:'从容'},{id:'jiangyin',name:'江阴',label:'吴语 · 江苏江阴',mat:'吴语 · 江阴',css:'material-wu',district:'江阴',x:300,y:182,count:0,phrase:'',topic:'日常问候',pitch:218,timbre:'温润',speed:'从容'},{id:'yixing',name:'宜兴',label:'吴语 · 江苏宜兴',mat:'吴语 · 宜兴',css:'material-wu',district:'宜兴',x:296,y:195,count:0,phrase:'',topic:'日常问候',pitch:218,timbre:'温润',speed:'从容'});
var topics=['家乡味道','今日心情','小时候常听的话','日常问候'],topicPrompts=Object.fromEntries(catalog.topics.map(function(t){return[t.name,t.prompt]})),current=0,selectedTopic=topics[0],recordedBlob=null,recordedUrl=null,mediaStream=null,mediaRecorder=null,recParts=[],recStarted=0,timerId=null,audioEnabled=true,playback=null,wallFromHome=false,wallReturnScreen=8,keepsakeReturnScreen=8,speechRecognition=null,recognizedTranscript='',analysis={pitch:218,timbre:'温润',speed:'从容',seed:6},screenTitle=['听见你的家乡','选择一个话题','录音准备','正在录音','识别确认','选择方言地区','生成专属声纹','加入公共声音墙','公共声音墙','扫码带走','按方言地区浏览'],PUBLIC_VOICES_KEY='xiangyin-public-voices-v1',PRIVATE_VOICES_KEY='xiangyin-private-voices-v1';
function readVoiceStore(key){try{var value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]}catch(e){return[]}}
function writeVoiceStore(key,value){localStorage.setItem(key,JSON.stringify(value))}
var publicVoices=readVoiceStore(PUBLIC_VOICES_KEY),privateVoices=readVoiceStore(PRIVATE_VOICES_KEY);
dialects.forEach(function(d){d.count=0});
var voiceDbPromise=null;
function voiceDb(){if(!voiceDbPromise)voiceDbPromise=new Promise(function(resolve,reject){var req=indexedDB.open("xiangyin-audio",1);req.onupgradeneeded=function(){req.result.createObjectStore("recordings")};req.onsuccess=function(){resolve(req.result)};req.onerror=function(){reject(req.error)}});return voiceDbPromise}
function saveVoiceAudio(id,blob){return voiceDb().then(function(db){return new Promise(function(resolve,reject){var tx=db.transaction("recordings","readwrite");tx.objectStore("recordings").put(blob,id);tx.oncomplete=resolve;tx.onerror=tx.onabort=function(){reject(tx.error||new Error("录音保存已中断"))}})})}
function loadVoiceAudio(id){return voiceDb().then(function(db){return new Promise(function(resolve,reject){var req=db.transaction("recordings").objectStore("recordings").get(id);req.onsuccess=function(){resolve(req.result||null)};req.onerror=function(){reject(req.error)}})})}
publicVoices.forEach(function(v){if(!v.hasAudio)return;var d=dialects.find(function(x){return x.id===v.dialectId});if(d)d.count++});
window.xiangyinDialects=dialects;var stage=document.getElementById('stage'),screens=Array.from(document.querySelectorAll('.screen')),progress=document.getElementById('progressFill'),toastEl=document.getElementById('toast'),regionReturnScreen=8;
function toast(message){toastEl.textContent=message;toastEl.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(function(){toastEl.classList.remove('show')},2200)}
function syncPrompt(){var example=topicPrompts[selectedTopic]||topicPrompts[topics[0]];document.getElementById('prepTopic').textContent=selectedTopic;var artwork=document.getElementById('prepTopicArtwork');artwork.src='assets/topics/'+({'家乡味道':'food','今日心情':'mood','小时候常听的话':'childhood','日常问候':'greeting'}[selectedTopic]||'food')+'.webp';artwork.alt=selectedTopic+'话题卡片';var promptArtwork=document.getElementById('prepPromptArtwork');promptArtwork.src='assets/prep-prompts/'+({'家乡味道':'food','今日心情':'mood','小时候常听的话':'childhood','日常问候':'greeting'}[selectedTopic]||'food')+'.webp';promptArtwork.alt='用家乡话说：'+example;document.getElementById('prepExample').textContent='“'+example+'”';document.getElementById('recordTopic').textContent=selectedTopic;document.getElementById('recordPhrase').textContent='“'+example+'”'}
function setScreen(n){if(voiceSaving){toast('正在保存录音，请稍候');return}if(n<0||n>10)return;if(current===3&&n!==3)cancelCapture();if(current===4&&n!==4)cancelTranscription();if(n===9&&current!==9)keepsakeReturnScreen=current;stopPlayback();if(n!==8&&n!==10)wallFromHome=false;if(n===3){document.getElementById('recordHint').textContent='点击麦克风，用家乡话说出这句话，也可以换成家乡的说法';document.getElementById('recordTimer').textContent='00:00'}current=n;if(n===3)drawLiveWave(false);screens.forEach(function(s){s.classList.toggle('active',Number(s.dataset.screen)===n)});document.getElementById('journey').textContent=n===0?'声音的旅程，从一句家乡话开始':screenTitle[n];window.dispatchEvent(new CustomEvent('xiangyin:screen',{detail:n}));document.getElementById('backButton').hidden=n===0;progress.style.width=(Math.min(n,9)/9*100)+'%';if(n===1){document.querySelectorAll('.topic-card').forEach(function(c){c.classList.toggle('selected',c.dataset.topic===selectedTopic);c.setAttribute('aria-pressed',String(c.dataset.topic===selectedTopic))})}if(n===2||n===3)syncPrompt();if(n===4){document.getElementById('confirmTopic').textContent=selectedTopic;fillDialect()}if(n===8){window.refreshWall?.();var frame=document.getElementById('discGallery');if(!frame.getAttribute('src'))frame.src='public/gallery.html?embedded=1&v=fastwall1'+'&canSaveCard='+(hasKeepsake()?'1':'0')+(pendingWallVoiceId?'&focusVoice='+encodeURIComponent(pendingWallVoiceId):'');frame.contentWindow.postMessage({type:'gallery:show',voiceId:pendingWallVoiceId,canSaveCard:hasKeepsake()},location.origin);pendingWallVoiceId=null;renderWall()}if(n!==8){var frame=document.getElementById('discGallery');if(frame&&frame.contentWindow)frame.contentWindow.postMessage('gallery:stop',location.origin);}if(n===6)renderPublishDisc();if(n===9)renderKeepsake();if(n===10){var mapScreen=document.querySelector('.region-screen');mapScreen.classList.add('map-entering');clearMapSelection();renderMap();renderRegionVoices();requestAnimationFrame(function(){requestAnimationFrame(function(){mapScreen.classList.remove('map-entering')})})}}
function goBack(){if(current===5){setScreen(4);return}if(current===10){if(new URLSearchParams(location.search).get('from')==='gallery'){wallFromHome=true;setScreen(8);return}setScreen(wallReturnScreen);return}if(current===8&&wallFromHome){wallFromHome=false;setScreen(0);return}if(current===9){setScreen(keepsakeReturnScreen);return}if(current===6){setScreen(5);return}if(current===8){setScreen(recordedBlob?7:0);return}if(current>0)setScreen(current-1)}document.getElementById('backButton').onclick=goBack;document.getElementById('homeButton').onclick=function(){if(current===0)return;setScreen(0)};document.getElementById('beginButton').onclick=function(){setScreen(1)};document.getElementById('topicContinue').onclick=function(){setScreen(2)};document.getElementById('skipTopic').onclick=function(){setScreen(3)};document.getElementById('changeTopic').onclick=function(){setScreen(1)};document.getElementById('readyButton').onclick=function(){setScreen(3)};document.getElementById('lookButton').onclick=function(){wallFromHome=true;setScreen(8)};document.getElementById('topicGrid').addEventListener('click',function(e){var card=e.target.closest('.topic-card');if(!card)return;selectedTopic=card.dataset.topic;this.querySelectorAll('.topic-card').forEach(function(c){c.classList.toggle('selected',c===card);c.setAttribute('aria-pressed',String(c===card))})});
function fillDialect(){var sel=document.getElementById('dialectSelect'),val=sel.value;sel.innerHTML='';var first=document.createElement('option');first.value='';first.textContent='请选择方言地区';sel.appendChild(first);dialects.filter(function(d){return d.id!=='sha'}).forEach(function(d){var o=document.createElement('option');o.value=d.id;o.textContent=d.name;sel.appendChild(o)});sel.value=Array.from(sel.options).some(function(o){return o.value===val})?val:''}
document.getElementById('dialectSelect').addEventListener('change',function(){dialectManuallySet=true;syncTranscript();document.getElementById('dialectHint').textContent='以你确认的方言类别为准。'});
var dialectManuallySet=false;
var speechStopRequested=false,speechFinished=false,speechWaitTimer=null,captureFinished=false;
function recognitionStatus(message){var el=document.getElementById('recordHint');if(el)el.textContent=message}
function bufferToWav(audio){var channelCount=audio.numberOfChannels,length=audio.length,rate=audio.sampleRate,mono=new Float32Array(length);for(var ch=0;ch<channelCount;ch++){var data=audio.getChannelData(ch);for(var i=0;i<length;i++)mono[i]+=data[i]/channelCount}var buffer=new ArrayBuffer(44+length*2),view=new DataView(buffer);function writeString(offset,value){for(var i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i))}writeString(0,'RIFF');view.setUint32(4,36+length*2,true);writeString(8,'WAVE');writeString(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);writeString(36,'data');view.setUint32(40,length*2,true);for(var n=0;n<length;n++){var sample=Math.max(-1,Math.min(1,mono[n]));view.setInt16(44+n*2,sample<0?sample*32768:sample*32767,true)}return new Blob([buffer],{type:'audio/wav'})}
function normalizeTranscript(text){return String(text||'').replace(/([\u3400-\u9fff\uf900-\ufaff])\s+(?=[\u3400-\u9fff\uf900-\ufaff])/g,'$1').replace(/[ \t]+/g,' ').trim()}
function setTranscript(text){document.getElementById('transcript').value=normalizeTranscript(text)}
var transcriptionController=null,transcriptionVersion=0,recordingVersion=0,recordingPending=false,recordedDuration=0,recognitionSession=0;
var hostedRecognition=location.hostname.endsWith('github.io'),browserTranscription=window.createBrowserTranscription();
function transcriptionBusy(busy){var button=document.getElementById('retryTranscription');button.disabled=busy;button.textContent=busy?'正在识别…':'重新识别';document.getElementById('transcript').setAttribute('aria-busy',String(busy))}
function cancelTranscription(){transcriptionVersion++;recognitionSession++;if(transcriptionController)transcriptionController.abort();transcriptionController=null;browserTranscription.abort();transcriptionBusy(false);if(hostedRecognition)document.getElementById('retryTranscription').textContent='重新录制并识别'}
document.getElementById('retryTranscription').onclick=function(){if(!recordedBlob||current!==4)return;if(hostedRecognition){setScreen(3);startRecording();return}transcribeRecording(recordedBlob)};
function syncTranscript(){recognizedTranscript=document.getElementById('transcript').value.trim();document.getElementById('confirmVoice').disabled=!recordedBlob||!recognizedTranscript}
document.getElementById('transcript').addEventListener('input',function(){cancelTranscription();syncTranscript();document.getElementById('recognitionNote').textContent='以你确认的文字为准，原始录音会保留。'});
function cancelCapture(){var awaitingHostedResult=hostedRecognition&&current===3&&mediaRecorder&&mediaRecorder.state!=='recording';if(mediaRecorder&&mediaRecorder.state==='recording')browserTranscription.abort();stopLiveAudio();recordingVersion++;recordingPending=false;clearInterval(timerId);timerId=null;if(mediaRecorder){mediaRecorder.onstop=null;if(mediaRecorder.state==='recording')mediaRecorder.stop()}if(!awaitingHostedResult&&mediaStream){mediaStream.getTracks().forEach(function(track){track.stop()});mediaStream=null}recordButton.disabled=false;recordButton.classList.remove('recording');document.getElementById('holdLabel').textContent='开始录音'}
async function transcribeRecording(blob){
 if(hostedRecognition){var session=recognitionSession;transcriptionBusy(true);document.getElementById('recognitionNote').textContent='正在完成在线语音识别…';var result=await browserTranscription.finish();if(session!==recognitionSession||current!==4)return;if(result.text){setTranscript(result.text);suggestDialect();syncTranscript();document.getElementById('recognitionNote').textContent='转写完成，请核对并修改方言文字。'}else{var errors={'unsupported':'当前浏览器不支持在线语音识别，请使用 Chrome 或手动填写。','not-allowed':'语音识别权限未允许，请允许麦克风后重新录制。','network':'无法连接浏览器的在线语音识别服务，请检查网络后重新录制。','service-not-allowed':'当前浏览器无法使用在线识别服务，请换用 Chrome。'};document.getElementById('recognitionNote').textContent=(errors[result.error]||'没有识别到文字，请重新录制或手动填写。')+' 原始录音已保留。'}if(mediaStream){mediaStream.getTracks().forEach(function(track){track.stop()});mediaStream=null}transcriptionBusy(false);document.getElementById('retryTranscription').textContent='重新录制并识别';syncTranscript();return}
 cancelTranscription();var version=transcriptionVersion,controller=new AbortController(),ctx=null;
 transcriptionController=controller;transcriptionBusy(true);syncTranscript();var timeout=setTimeout(function(){controller.abort()},30000);
 try{
  var AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)throw new Error('当前浏览器不支持自动转写');
  ctx=new AudioCtx();var audio=await ctx.decodeAudioData(await blob.arrayBuffer());if(version!==transcriptionVersion)return;
  var response=await fetch('/api/transcribe',{method:'POST',headers:{'Content-Type':'audio/wav'},body:bufferToWav(audio),signal:controller.signal});
  var raw=await response.text(),data;try{data=JSON.parse(raw)}catch(e){throw new Error(location.hostname.endsWith('github.io')?'在线预览不包含语音识别服务。请启动本机识别后在 http://127.0.0.1:4173/ 录音':'本机识别服务尚未启动')}
  if(!response.ok)throw new Error(data.error||'本机识别服务暂不可用');if(version!==transcriptionVersion)return;
  setTranscript(String(data.text||'').trim());syncTranscript();suggestDialect(recognizedTranscript);syncTranscript();
  document.getElementById('recognitionNote').textContent=recognizedTranscript?'转写完成。可以直接修改不准确的文字。':'没有识别到文字。请试听录音后填写，或重新录制。';
 }catch(error){if(version!==transcriptionVersion)return;document.getElementById('recognitionNote').textContent=(error.name==='AbortError'?'识别等待超时':error.message)+'。录音已保留，可试听后手动填写。';syncTranscript()}
 finally{clearTimeout(timeout);if(ctx)ctx.close();if(version===transcriptionVersion){transcriptionController=null;transcriptionBusy(false)}}
}
function suggestDialect(){var hint=document.getElementById('dialectHint');if(hint)hint.textContent='请在下一步选择方言地区。';document.getElementById('dialectSelect').value='';}function startRecording(){
 if(recordingPending||current!==3)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){toast('当前浏览器无法录音，请检查浏览器支持');return}
 cancelTranscription();var version=++recordingVersion;recordingPending=true;recordButton.disabled=true;recognitionStatus('正在等待麦克风授权…');
 navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
  if(version!==recordingVersion||current!==3){stream.getTracks().forEach(function(t){t.stop()});return}
  mediaStream=stream;recParts=[];dialectManuallySet=false;document.getElementById('dialectSelect').value='';setTranscript('');recognizedTranscript='';recordedDuration=0;addedVoice=null;document.getElementById('confirmVoice').disabled=true;
  var recorder=new MediaRecorder(stream);mediaRecorder=recorder;
  recorder.ondataavailable=function(e){if(e.data&&e.data.size)recParts.push(e.data)};
  recorder.onstop=function(){
   if(!hostedRecognition){stream.getTracks().forEach(function(t){t.stop()});mediaStream=null}
   if(version!==recordingVersion||current!==3)return;
   recordedBlob=new Blob(recParts,{type:recorder.mimeType||'audio/webm'});
   if(!recordedBlob.size){toast('没有录到声音，请重试');return}
   if(recordedUrl)URL.revokeObjectURL(recordedUrl);recordedUrl=URL.createObjectURL(recordedBlob);analyseRecording();setScreen(4);
   document.getElementById('recognitionNote').textContent=hostedRecognition?'正在使用浏览器的在线语音服务转写，你也可以直接填写。':'正在本机转写，你也可以直接填写刚才说的话。';transcribeRecording(recordedBlob);
  };
  if(hostedRecognition)browserTranscription.start(function(text){if(current===3&&text){setTranscript(text);document.getElementById('recognitionNote').textContent='正在实时识别，请说完后结束录音。'}})
  recorder.start();recStarted=Date.now();recordingPending=false;recordButton.disabled=false;recordButton.classList.add('recording');document.getElementById('holdLabel').textContent='录音中 · 点击结束';document.getElementById('recordTimer').textContent='00:00';recognitionStatus(hostedRecognition?'正在录音并使用浏览器在线语音服务转写，说完后点击结束':'正在录音，说完后点击结束');document.getElementById('recordStatus').textContent='点击圆形按钮结束 · 最长 20 秒';
  timerId=setInterval(function(){var elapsed=Math.min(20,Math.floor((Date.now()-recStarted)/1000));document.getElementById('recordTimer').textContent='00:'+String(elapsed).padStart(2,'0');if(elapsed>=20)stopRecording()},250);drawLiveWave(true);
 }).catch(function(error){if(version!==recordingVersion)return;if(mediaStream)mediaStream.getTracks().forEach(function(t){t.stop()});mediaStream=null;recordingPending=false;recordButton.disabled=false;recognitionStatus(error.name==='NotFoundError'?'没有找到麦克风，请连接设备后重试':'麦克风不可用，请检查浏览器麦克风权限');toast('无法开始录音，请检查麦克风')});
}
function stopRecording(){
 if(!mediaRecorder||mediaRecorder.state!=='recording')return;
 recordedDuration=Math.max(1,Math.min(20,Math.round((Date.now()-recStarted)/1000)));clearInterval(timerId);timerId=null;mediaRecorder.stop();recordButton.classList.remove('recording');document.getElementById('holdLabel').textContent='开始录音';document.getElementById('recordTimer').textContent=durationLabel();drawLiveWave(false);
}
window.addEventListener('pagehide',function(){cancelCapture();cancelTranscription();stopPlayback()});
var recordButton=document.getElementById('holdRecord');recordButton.addEventListener('click',function(){if(mediaRecorder&&mediaRecorder.state==='recording')stopRecording();else startRecording()});document.getElementById('redoRecording').onclick=function(){setTranscript('等待录音识别…');recognizedTranscript='';document.getElementById('confirmVoice').disabled=true;var n=document.getElementById('recognitionNote');if(n)n.textContent=hostedRecognition?'在线识别会将语音交由浏览器的云端语音服务处理。':'录音由本机 TeleSpeech 模型处理，不会发送到云端。';setScreen(3)};
function analyseRecording(){if(!recordedBlob)return;var sourceBlob=recordedBlob;var AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;var ctx=new AudioCtx();recordedBlob.arrayBuffer().then(function(buf){return ctx.decodeAudioData(buf)}).then(function(audio){if(sourceBlob!==recordedBlob){ctx.close();return}var data=audio.getChannelData(0),rate=audio.sampleRate,hop=Math.max(256,Math.floor(rate*.01)),frames=[],hash=2166136261,rmsTotal=0,brightness=0;for(var p=0;p<data.length;p+=hop){var end=Math.min(data.length,p+hop),energy=0,diff=0;for(var i=p;i<end;i++){var sample=data[i];energy+=sample*sample;if(i>p)diff+=Math.abs(sample-data[i-1]);hash^=Math.floor((sample+1)*32767);hash=Math.imul(hash,16777619)}var rms=Math.sqrt(energy/Math.max(1,end-p));frames.push(rms);rmsTotal+=rms;brightness+=diff/Math.max(1,end-p)}var frameSize=2048,frameStart=Math.max(0,Math.floor((data.length-frameSize)/3)),minLag=Math.max(2,Math.floor(rate/360)),maxLag=Math.min(Math.floor(rate/80),frameSize-2),bestLag=minLag,best=-1;for(var lag=minLag;lag<=maxLag;lag++){var score=0;for(var j=0;j<frameSize-lag;j+=2)score+=data[frameStart+j]*data[frameStart+j+lag];if(score>best){best=score;bestLag=lag}}var pitch=Math.round(rate/bestLag),duration=Math.max(.1,audio.duration),mean=rmsTotal/Math.max(1,frames.length),threshold=Math.max(.012,mean*.42),peaks=0,lastPeak=-20;for(var f=1;f<frames.length-1;f++){if(frames[f]>threshold&&frames[f]>=frames[f-1]&&frames[f]>frames[f+1]&&f-lastPeak>12){peaks++;lastPeak=f}}var syllablesPerSecond=peaks/duration,nonce=(Math.random()*0x7fffffff)|0;hash^=pitch;hash=Math.imul(hash,16777619);hash^=Math.round(brightness/Math.max(1,frames.length)*10000);hash=Math.imul(hash,16777619);hash^=Math.round(syllablesPerSecond*100);hash=Math.imul(hash,16777619);hash^=nonce;analysis={pitch:Math.max(80,Math.min(360,pitch)),timbre:classifyTimbre(brightness/Math.max(1,frames.length),mean,rate),speed:syllablesPerSecond>4.5?'轻快':syllablesPerSecond<2?'舒缓':'从容',rate:Math.max(0,Math.min(100,Math.round(syllablesPerSecond/6*100))),seed:hash>>>0,envelope:frames};if(current===6){document.getElementById('personalWave').innerHTML=waveformBars(frames,document.getElementById('dialectSelect').value,wavePatterns,analysis);document.getElementById('resultTimbre').textContent=analysis.timbre;}ctx.close()}).catch(function(){analysis.seed=(Math.random()*0xffffffff)>>>0;ctx.close()})}
function waveformBars(frames,dialectId,patterns,voiceFeatures){
 if(!frames||!frames.length)return '<span>音波正在准备，请稍候</span>';
 var peak=Math.max(.001,...frames),out='',motifs=patterns&&patterns[dialectId],gradient=timbreGradient(voiceFeatures&&voiceFeatures.timbre);
 for(var i=0;i<64;i++){
  var start=Math.floor(i*frames.length/64),end=Math.max(start+1,Math.floor((i+1)*frames.length/64)),value=0;
  for(var j=start;j<end;j++)value=Math.max(value,frames[j]||0);
  var height=Math.max(3,value/peak*92);
  var motif=motifs&&motifs.length?motifs[i%motifs.length]:null;
  out+='<i class="wave-bar'+(motif?' wave-pattern-bar':' wave-color-bar')+'" style="height:'+height+'%;--voice-gradient:'+gradient+';--voice-position:'+(i/63*100)+'%;'+(motif?'--voice-mask:url('+motif+');':'')+'"></i>';
 }
 return out;
}
function timbreGradient(timbre){
 var palettes={'明亮':'bright','温润':'warm','轻柔':'soft'};
 return 'url(/assets/voice-gradients/'+(palettes[timbre]||palettes['温润'])+'.png)';
}
function classifyTimbre(brightness,rms,sampleRate){
 var normalized=brightness/Math.max(.00001,rms)*sampleRate/48000;
 return normalized>.22?'明亮':normalized>.10?'温润':'轻柔';
}
function makeBars(seed,count,variance){var out='',s=Math.max(1,Math.floor(seed*1000));for(var i=0;i<count;i++){s=(s*9301+49297)%233280;var rnd=s/233280,env=.18+.82*Math.pow(Math.abs(Math.sin(i*.31+seed))*Math.abs(Math.sin(i*.073+seed*2)),.55),h=Math.round((.17+rnd*.83)*env*variance);out+='<i class="wave-bar" style="height:'+Math.max(9,h)+'%"></i>'}return out}
var liveAudioContext=null,liveAnalyser=null,liveSamples=null,liveFrame=0,liveLevel=0;
function stopLiveAudio(){cancelAnimationFrame(liveFrame);liveFrame=0;if(liveAudioContext)liveAudioContext.close().catch(function(){});liveAudioContext=null;liveAnalyser=null;liveSamples=null;liveLevel=0}
function drawLiveWave(active){
 stopLiveAudio();
 if(active&&mediaStream){try{var AC=window.AudioContext||window.webkitAudioContext;liveAudioContext=new AC();liveAnalyser=liveAudioContext.createAnalyser();liveAnalyser.fftSize=256;liveAudioContext.createMediaStreamSource(mediaStream).connect(liveAnalyser);liveSamples=new Uint8Array(liveAnalyser.fftSize)}catch(e){}}
 function frame(time){
  if(current!==3){stopLiveAudio();return}
  var energy=0;if(liveAnalyser){liveAnalyser.getByteTimeDomainData(liveSamples);for(var k=0;k<liveSamples.length;k++){var v=(liveSamples[k]-128)/128;energy+=v*v}energy=Math.min(1,Math.sqrt(energy/liveSamples.length)*5)}
  liveLevel+=(energy-liveLevel)*.18;
  var layout=document.querySelector('.recording-layout');layout.style.setProperty('--voice-level',liveLevel.toFixed(3));layout.classList.toggle('is-capturing',active);
  var c=document.getElementById('liveWave'),ctx=c.getContext('2d'),w=c.width,h=c.height,t=time*.0006;ctx.clearRect(0,0,w,h);
  ctx.lineWidth=1.5;ctx.lineCap='round';ctx.lineJoin='round';
  for(var layer=0;layer<5;layer++){ctx.beginPath();for(var x=0;x<=w;x+=4){var nx=x/w,envelope=Math.sin(nx*Math.PI),swell=Math.sin(nx*6.28+t+layer*.6)*.35+Math.sin(nx*12.56-t*.8+layer)*.2;var y=h-(18+layer*8+(32+liveLevel*65)*envelope*(1+swell));if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle=['#24231f50','#24231f70','#24231f90','#24231fb0','#24231fd0'][layer];ctx.stroke()}
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)liveFrame=requestAnimationFrame(frame)
 }
 liveFrame=requestAnimationFrame(frame)
}
document.getElementById('confirmVoice').onclick=function(){var input=recognizedTranscript.trim();if(!input){toast('请先完成语音识别');return}setScreen(5)};window.addEventListener('xiangyin:select-dialect',function(event){var d=dialects.find(function(x){return x.id===event.detail});if(!d||current!==5||!recordedBlob)return;var phrase=document.getElementById('transcript').value.trim();document.getElementById('resultPhrase').textContent='「'+phrase+'」';document.getElementById('resultDialect').textContent=d.label;document.getElementById('resultRegion').textContent=d.label;document.getElementById('resultPitch').innerHTML=(analysis.pitch||d.pitch)+' <i>Hz</i>';document.getElementById('resultTimbre').textContent=analysis.timbre||d.timbre;document.getElementById('resultSpeed').textContent=analysis.speed||d.speed;document.getElementById('soundDuration').textContent=durationLabel();document.getElementById('playTime').textContent=durationLabel();document.getElementById('personalWave').innerHTML=waveformBars(analysis.envelope,d.id,wavePatterns,analysis);document.getElementById('publishWave').innerHTML=makeBars(analysis.seed,36,74);setScreen(6)});
function showResult(){var d=dialects.find(function(x){return x.id===document.getElementById('dialectSelect').value})||dialects[6],phrase=document.getElementById('transcript').value.trim();document.getElementById('resultPhrase').textContent='「'+phrase+'」';document.getElementById('resultDialect').textContent=d.name;document.getElementById('resultRegion').textContent=d.name;document.getElementById('resultPitch').innerHTML=(analysis.pitch||d.pitch)+' <i>Hz</i>';document.getElementById('resultTimbre').textContent=analysis.timbre||d.timbre;document.getElementById('resultSpeed').textContent=analysis.speed||d.speed;document.getElementById('soundDuration').textContent=durationLabel();document.getElementById('playTime').textContent=durationLabel();document.getElementById('personalWave').innerHTML=waveformBars(analysis.envelope,d.id,wavePatterns,analysis);document.getElementById('publishWave').innerHTML=makeBars(analysis.seed,36,74);setScreen(6)}
function durationLabel(){return'00:'+String(recordedDuration||0).padStart(2,'0')}
var clipPlayer=null,clipUtterance=null;
function clipState(state){
 var playing=state==='playing',loading=state==='loading',paused=state==='paused';
 ['playVoice','playRecording'].forEach(function(id){
  var b=document.getElementById(id),recording=id==='playRecording';
  b.querySelector('.play-icon').textContent=playing?'Ⅱ':loading?'…':'▶';
  b.querySelector('.play-label').textContent=playing?(recording?'暂停录音':'暂停声音'):paused?'继续播放':loading?'正在加载':recording?'播放录音':'播放声音';
  b.classList.toggle('is-playing',playing);b.setAttribute('aria-label',playing?'暂停播放':paused?'继续播放':recording?'播放录音':'播放声音');b.setAttribute('aria-pressed',String(playing));b.setAttribute('aria-busy',String(loading));
 });
 document.querySelector('.confirm-audio-row').classList.toggle('is-playing',playing);
 document.getElementById('personalWave').classList.toggle('is-playing',playing);animateKeepsake(playing);
}
function playClip(){
 if(!audioEnabled){toast('请点击顶部开启声音');return}
 stopPlayback();
 if(recordedUrl){
  var player=new Audio(recordedUrl);clipPlayer=playback=player;
  player.onplaying=function(){if(clipPlayer===player)clipState('playing')};
  player.onpause=function(){if(clipPlayer===player&&!player.ended)clipState('paused')};
  player.onended=function(){if(clipPlayer===player){clipPlayer=null;playback=null;clipState('idle')}};
  player.onerror=function(){if(clipPlayer===player){stopPlayback();toast('无法播放这段录音')}};
  clipState('loading');player.play().catch(function(){if(clipPlayer===player){stopPlayback();toast('无法播放这段录音')}});return
 }
 if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(recognizedTranscript||'阿要辣油啊');clipUtterance=u;u.lang='zh-CN';u.rate=.88;u.onstart=function(){if(clipUtterance===u)clipState('playing')};u.onend=u.onerror=function(){if(clipUtterance===u){clipUtterance=null;clipState('idle')}};clipState('loading');window.speechSynthesis.speak(u)}else toast('示例声音播放在当前浏览器不可用')
}
function stopPlayback(){clipPlayer=null;clipUtterance=null;if(playback){playback.pause();playback.currentTime=0;playback=null}if(window.speechSynthesis)window.speechSynthesis.cancel();clipState('idle')}
function toggleClip(){
 if(!audioEnabled){toast('请点击顶部开启声音');return}
if(clipPlayer){if(clipPlayer.paused){var player=clipPlayer;clipState('loading');player.play().catch(function(){if(clipPlayer===player){stopPlayback();toast('无法播放这段录音')}})}else clipPlayer.pause();return}if(clipUtterance){if(window.speechSynthesis.paused){window.speechSynthesis.resume();clipState('playing')}else{window.speechSynthesis.pause();clipState('paused')}return}playClip()}
document.getElementById('playRecording').onclick=toggleClip;
document.getElementById('playVoice').onclick=toggleClip;
document.getElementById('hearAgain').onclick=playClip;document.getElementById('againFromResult').onclick=function(){setScreen(3)};var previewBack=false;
function currentArtwork(){var t=catalog.topics.find(function(t){return t.name===selectedTopic});return catalog.artwork[t.id+'/'+document.getElementById('dialectSelect').value]}
function syncPreviewSide(){var frame=document.getElementById('publishDiscPreview');if(frame.contentWindow)frame.contentWindow.postMessage({type:'preview:side',back:previewBack},location.origin)}
function renderPublishDisc(){var t=catalog.topics.find(function(t){return t.name===selectedTopic}),frame=document.getElementById('publishDiscPreview'),src='public/gallery.html?preview=1&topic='+encodeURIComponent(t.id)+'&dialect='+encodeURIComponent(document.getElementById('dialectSelect').value);if(frame.getAttribute('src')!==src)frame.src=src;else syncPreviewSide();var b=document.getElementById('previewFlip');b.textContent=previewBack?'翻回正面 ↙':'翻面看看 ↗';b.setAttribute('aria-pressed',String(previewBack))}
window.addEventListener('message',function(e){var frame=document.getElementById('publishDiscPreview');if(e.origin!==location.origin||e.source!==frame.contentWindow)return;if(e.data==='preview:ready')syncPreviewSide();if(e.data==='preview:play'&&current===7)playClip()});
document.getElementById('previewFlip').onclick=function(){previewBack=!previewBack;renderPublishDisc()};
document.getElementById('toPublish').onclick=function(){var d=dialects.find(function(x){return x.id===document.getElementById('dialectSelect').value});if(!d)return;document.getElementById('publishQuote').innerHTML='「'+escapeXml(topicPrompts[selectedTopic])+'」<span>'+d.name+' · '+d.mat+'</span>';previewBack=false;renderPublishDisc();setScreen(7)};document.getElementById('privateSave').onclick=function(){voicePrivate=true;setScreen(9);toast('已仅保存在本次浏览器会话中')};
audioEnabled=localStorage.getItem('xiangyin-audio-enabled')!=='false';document.getElementById('audioToggle').setAttribute('aria-pressed',String(audioEnabled));document.getElementById('audioLabel').textContent=audioEnabled?'声音已开启':'声音已关闭';var voicePrivate=false,addedVoice=null,pendingWallVoiceId=null,voiceSaving=false;function voiceRecordFromCurrent(d){return{id:'new-'+(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2)),dialectId:d.id,phrase:recognizedTranscript.trim(),prompt:topicPrompts[selectedTopic],label:d.name,mat:d.mat,css:d.css,district:d.district,topic:selectedTopic,seed:analysis.seed,pitch:analysis.pitch,timbre:analysis.timbre,speed:analysis.speed,rate:analysis.rate||50,duration:recordedDuration,savedAt:Date.now()}}if(window.voiceApi){
 document.querySelector('.publish-layout .screen-subtitle').innerHTML='加入后，任何人都可以试听和下载你的录音，并看到方言和话题。<br>选择“只保存给自己”，录音仅保留在本机。';
 document.getElementById('joinPublic').textContent='确认公开到声音墙';
 window.addEventListener('wallstatus',function(e){toastEl.style.zIndex='1000';toast(e.detail)});
}
// Fetch the gallery module during idle time without running the 3D scene.
function warmGallery(){
 if(document.getElementById('galleryWarm')||current!==0)return;
 var link=document.createElement('link');
 link.id='galleryWarm';link.rel='modulepreload';link.crossOrigin='anonymous';
 link.href='/public/assets/gallery.js?v=fast1';link.fetchPriority='low';
 document.head.appendChild(link);
}
if(!navigator.connection?.saveData)setTimeout(warmGallery,300);
document.getElementById('lookButton').addEventListener('pointerenter',warmGallery);
window.addEventListener('wallchange' ,function(){if(current===10)renderMap()});
async function commitVoice(isPublic){
 if(voiceSaving)return;
 if(!recordedBlob||!recognizedTranscript.trim()){toast('请先录制你的乡音');setScreen(1);return}
 var d=dialects.find(function(x){return x.id===document.getElementById('dialectSelect').value});
 if(!d){toast('请先确认方言地区');setScreen(4);return}
 if(addedVoice&&addedVoice.hasAudio&&voicePrivate===!isPublic){pendingWallVoiceId=isPublic?addedVoice.id:null;setScreen(isPublic?8:9);return}
 var join=document.getElementById('joinPublic'),save=document.getElementById('privateSave'),status=document.getElementById('publishStatus');
 voiceSaving=true;join.disabled=save.disabled=true;status.textContent='正在保存你的录音，请稍候…';
 var voice=addedVoice||voiceRecordFromCurrent(d),success=false;
 try{
  await saveVoiceAudio(voice.id,recordedBlob);
  var savedVoice=Object.assign({},voice,{hasAudio:true,wallConsent:!!(isPublic&&window.voiceApi)}),key=isPublic?PUBLIC_VOICES_KEY:PRIVATE_VOICES_KEY,records=isPublic?publicVoices:privateVoices;
  var next=records.filter(function(v){return v.id!==voice.id}).concat([savedVoice]);
  writeVoiceStore(key,next);
  if(isPublic){publicVoices=next;d.count=next.filter(function(v){return v.hasAudio&&v.dialectId===d.id}).length;pendingWallVoiceId=voice.id}else privateVoices=next;
  addedVoice=savedVoice;voicePrivate=!isPublic;success=true;status.textContent='录音已保存';
 }catch(error){status.textContent='保存失败，录音仍保留在当前页面。请检查浏览器存储空间后重试。';toast('录音未能保存，请重试')}
 finally{voiceSaving=false;join.disabled=save.disabled=false}
 if(success){setScreen(isPublic?8:9);if(isPublic&&typeof window!=='undefined'&&window.syncXiangyinBackend)window.syncXiangyinBackend();if(!isPublic)toast('录音已保存在本机')}
}document.getElementById('joinPublic').onclick=function(){commitVoice(true)};document.getElementById('privateSave').onclick=function(){commitVoice(false)};
var wallMode='topic',wallFilter='全部',activeVoiceId=null;
function currentVoices(){var seen=new Set();return publicVoices.slice().reverse().filter(function(v){var id=String(v.recordingId||v.id||'');if(!v.hasAudio||!id||seen.has(id))return false;seen.add(id);return true}).map(function(v){var topic=catalog.topics.find(function(t){return t.name===v.topic}),art=topic&&catalog.artwork[topic.id+'/'+v.dialectId];return Object.assign({},v,{frontImage:art&&art.front,backImage:art&&art.back})})}
function dialectForVoice(v){return dialects.find(function(x){return x.id===v.dialectId||x.id===v.id||v.id.indexOf(x.id+'-')===0})||dialects.find(function(x){return x.label===v.label})}
// Original 8192 × 5752 map coordinates, back to front.
var mapTileLayout={
  "sw": {
    "x": 2502.87,
    "y": 3241.99,
    "w": 2441.47,
    "h": 2142.97,
    "name": "西南"
  },
  "min": {
    "x": 5287.58,
    "y": 3806.5,
    "w": 657.06,
    "h": 1200.24,
    "name": "闽语"
  },
  "wu": {
    "x": 5301.74,
    "y": 3371.2,
    "w": 712.63,
    "h": 1012.21,
    "name": "吴语"
  },
  "jh": {
    "x": 4975.83,
    "y": 3118.03,
    "w": 817.35,
    "h": 567.09,
    "name": "江淮"
  },
  "zy": {
    "x": 2449.3,
    "y": 2384.07,
    "w": 3123.94,
    "h": 1350.87,
    "name": "中原"
  },
  "gan": {
    "x": 4285.28,
    "y": 3623.05,
    "w": 1384.69,
    "h": 1098.94,
    "name": "赣语"
  },
  "xiang": {
    "x": 4127.07,
    "y": 3856.23,
    "w": 830.1,
    "h": 785.11,
    "name": "湘语"
  },
  "yue": {
    "x": 3898.39,
    "y": 4679.08,
    "w": 1101.85,
    "h": 821.68,
    "name": "粤语"
  },
  "bj": {
    "x": 4993.41,
    "y": 1885.63,
    "w": 566.59,
    "h": 619.99,
    "name": "北京"
  },
  "ne": {
    "x": 5273.5,
    "y": 327.57,
    "w": 1656.28,
    "h": 2161.97,
    "name": "东北"
  },
  "jl": {
    "x": 4827.54,
    "y": 2227.62,
    "w": 662.06,
    "h": 764.12,
    "name": "冀鲁"
  }
};
function mapRecordsFor(d){var ids=d.id==='wu'?['wu','wuxi','jiangyin','yixing','sha']:[d.id];var seen=new Set();return window.wallVoices().filter(function(v){var id=String(v.recordingId||v.id||'');if(!v.hasAudio||!id||seen.has(id)||ids.indexOf(v.dialectId)<0)return false;seen.add(id);return true})}
var mapTileClips={
  "min": "polygon(99.24% 29.00%,87.21% 29.00%,87.06% 28.83%,85.84% 29.00%,85.39% 28.42%,85.39% 24.75%,84.78% 24.50%,69.41% 24.50%,68.65% 24.92%,68.80% 30.33%,68.19% 30.67%,58.60% 30.67%,58.30% 30.42%,57.69% 30.67%,45.51% 30.58%,44.90% 30.33%,44.90% 28.50%,44.60% 28.33%,44.90% 27.83%,44.60% 27.67%,44.90% 27.50%,44.90% 27.00%,44.60% 26.92%,44.90% 26.58%,44.90% 26.17%,44.60% 26.08%,44.90% 24.17%,44.14% 23.75%,39.12% 23.75%,37.90% 23.92%,37.60% 23.75%,22.98% 23.83%,22.98% 25.17%,22.68% 25.25%,22.68% 25.67%,22.98% 25.75%,22.98% 26.25%,22.68% 26.33%,22.98% 26.67%,22.98% 28.42%,23.29% 28.58%,29.07% 28.50%,29.53% 28.67%,29.53% 29.25%,29.22% 29.42%,29.22% 30.58%,29.53% 30.67%,29.53% 31.67%,29.22% 31.75%,29.22% 36.33%,30.59% 36.92%,36.23% 36.83%,36.53% 37.00%,36.53% 37.42%,36.23% 37.50%,36.23% 38.17%,36.53% 38.25%,36.53% 39.92%,36.23% 40.17%,36.53% 40.58%,36.07% 40.92%,30.90% 40.92%,30.59% 41.25%,30.59% 45.00%,30.90% 45.25%,30.44% 45.42%,20.09% 45.42%,20.09% 47.50%,19.48% 47.75%,19.33% 47.58%,15.98% 47.58%,15.83% 47.75%,9.44% 47.58%,9.28% 47.75%,7.76% 47.75%,7.46% 48.00%,7.46% 51.58%,7.91% 51.75%,7.91% 52.17%,8.37% 52.33%,9.13% 52.25%,9.13% 53.92%,9.59% 54.42%,9.59% 55.33%,9.13% 55.50%,9.13% 56.33%,9.59% 56.42%,9.59% 57.33%,9.13% 57.50%,9.13% 59.92%,9.59% 60.42%,8.68% 60.92%,0.00% 60.92%,0.00% 73.25%,1.22% 73.17%,1.37% 78.25%,1.83% 78.50%,5.94% 78.42%,6.54% 78.58%,6.54% 83.75%,6.85% 83.83%,6.54% 83.92%,6.54% 88.17%,5.63% 88.25%,5.18% 88.50%,5.18% 99.33%,5.63% 99.75%,9.28% 99.75%,9.74% 99.92%,9.89% 99.75%,10.65% 99.75%,10.65% 99.33%,11.11% 99.17%,11.11% 97.17%,10.65% 97.00%,10.65% 94.42%,11.11% 94.33%,11.11% 93.75%,10.65% 93.58%,10.65% 92.25%,11.11% 92.08%,10.65% 91.50%,11.11% 90.92%,10.81% 90.33%,11.26% 90.00%,16.29% 90.00%,16.59% 89.83%,17.05% 90.00%,18.57% 90.00%,18.72% 89.83%,19.63% 89.83%,19.79% 90.00%,21.92% 90.00%,22.07% 89.83%,22.83% 90.00%,22.98% 89.83%,25.57% 90.00%,26.18% 89.67%,26.03% 86.42%,28.16% 86.42%,28.31% 86.25%,28.61% 86.42%,37.44% 86.42%,37.75% 85.58%,38.05% 85.50%,38.05% 84.50%,37.75% 84.42%,37.75% 82.00%,38.05% 81.92%,38.05% 81.42%,37.75% 81.33%,37.75% 80.58%,39.27% 80.67%,40.64% 80.25%,40.64% 77.00%,40.94% 76.75%,43.23% 76.67%,44.75% 76.83%,45.51% 76.67%,45.81% 76.83%,45.97% 76.67%,47.18% 76.67%,47.34% 76.83%,49.77% 76.83%,50.99% 76.67%,51.29% 76.83%,52.82% 76.83%,53.12% 76.67%,53.42% 76.83%,54.64% 76.83%,55.40% 76.50%,55.10% 75.58%,55.40% 75.25%,55.40% 71.33%,55.10% 71.25%,55.10% 70.83%,55.40% 70.75%,55.40% 69.92%,55.10% 69.83%,55.40% 69.50%,55.40% 67.42%,55.10% 67.25%,55.56% 67.08%,65.91% 67.17%,66.67% 66.67%,66.67% 63.92%,66.36% 63.67%,66.67% 63.33%,66.67% 61.58%,66.36% 61.33%,66.67% 61.17%,66.36% 60.58%,66.67% 60.25%,66.67% 58.67%,66.36% 58.50%,66.67% 57.92%,66.67% 56.08%,66.36% 55.83%,66.67% 55.42%,66.67% 54.42%,66.36% 54.33%,66.67% 53.25%,66.36% 52.92%,66.36% 51.00%,72.15% 50.92%,72.60% 51.08%,72.75% 50.92%,74.89% 50.92%,75.80% 50.58%,75.80% 49.92%,76.26% 49.75%,75.80% 49.25%,76.10% 48.42%,75.80% 45.83%,76.26% 45.67%,75.80% 45.08%,76.26% 44.25%,84.17% 44.25%,84.32% 44.08%,85.54% 44.17%,86.45% 43.83%,86.30% 42.75%,86.76% 42.58%,86.76% 41.25%,86.30% 41.17%,86.30% 40.50%,86.76% 40.25%,86.76% 39.33%,86.30% 39.17%,86.30% 38.25%,86.91% 37.92%,98.78% 38.00%,99.54% 37.75%,99.54% 35.67%,99.24% 35.42%,99.54% 35.25%,99.54% 29.42%)",
  "bj": "polygon(38.87% 5.16%,69.79% 5.16%,69.79% 21.77%,89.40% 21.77%,89.40% 67.74%,53.00% 67.74%,53.00% 73.39%,42.40% 73.39%,42.40% 85.48%,12.37% 85.48%,12.37% 70.48%,24.73% 70.48%,24.73% 55.65%,21.20% 55.65%,21.20% 16.94%,38.87% 16.94%)",
  "zy": "polygon(0.00% 0.39%,0.17% 4.62%,0.08% 16.38%,0.33% 17.15%,2.58% 17.15%,2.92% 18.30%,2.75% 22.54%,0.75% 22.54%,0.58% 22.93%,0.67% 36.22%,1.08% 36.80%,6.92% 36.61%,7.08% 34.68%,7.00% 25.24%,7.75% 26.01%,8.67% 26.20%,15.33% 26.01%,15.50% 30.83%,15.92% 31.21%,18.25% 31.41%,18.25% 51.25%,18.08% 51.64%,16.58% 51.45%,16.33% 52.02%,16.33% 55.30%,16.50% 55.49%,16.33% 66.86%,16.50% 67.63%,20.00% 67.63%,20.33% 68.02%,20.17% 77.26%,20.42% 78.03%,24.25% 78.23%,24.67% 77.07%,24.58% 68.02%,24.92% 67.44%,25.00% 63.01%,25.42% 62.43%,25.50% 61.08%,25.83% 60.69%,26.33% 64.16%,27.50% 64.35%,27.50% 72.06%,27.67% 72.64%,30.67% 72.83%,31.08% 71.87%,31.75% 72.83%,31.67% 86.32%,32.08% 86.90%,37.75% 86.90%,38.33% 85.55%,38.33% 82.47%,39.33% 82.85%,44.58% 82.66%,45.42% 81.89%,45.58% 83.82%,45.25% 89.79%,45.50% 91.52%,53.17% 91.52%,53.42% 95.76%,56.75% 95.95%,57.17% 94.80%,57.17% 81.50%,56.83% 75.92%,57.83% 75.53%,58.08% 76.30%,63.33% 76.30%,63.42% 89.60%,63.58% 90.17%,75.67% 90.17%,76.00% 90.56%,75.92% 93.83%,76.08% 94.22%,78.33% 94.22%,78.50% 94.61%,78.50% 99.04%,78.75% 99.81%,84.50% 99.81%,84.75% 99.04%,84.75% 84.59%,81.33% 84.20%,81.33% 74.95%,81.58% 74.57%,81.67% 73.60%,81.92% 73.41%,82.33% 74.37%,82.33% 76.69%,82.58% 77.65%,87.42% 77.65%,87.67% 76.88%,87.67% 71.29%,87.83% 70.91%,96.42% 70.91%,96.58% 70.33%,96.58% 65.13%,96.42% 64.35%,93.17% 64.16%,93.33% 62.04%,94.00% 58.96%,94.00% 57.03%,93.25% 56.26%,93.17% 55.68%,94.00% 55.49%,94.33% 55.88%,94.42% 58.19%,94.75% 58.96%,94.75% 61.27%,94.92% 61.85%,96.58% 61.85%,97.00% 60.89%,97.00% 53.76%,99.33% 53.56%,99.92% 52.99%,99.83% 46.82%,98.00% 46.82%,97.92% 43.55%,97.67% 43.16%,94.25% 43.35%,94.25% 36.99%,94.00% 36.61%,91.75% 36.61%,91.42% 37.19%,91.50% 39.11%,89.08% 38.92%,88.92% 39.50%,89.08% 41.81%,88.83% 42.20%,88.00% 42.20%,88.00% 40.08%,88.17% 39.69%,87.92% 38.92%,86.58% 38.92%,86.33% 39.69%,86.33% 44.12%,86.00% 43.55%,80.67% 43.55%,80.58% 51.25%,80.42% 51.64%,76.25% 51.64%,76.17% 57.23%,68.25% 57.03%,68.00% 57.80%,68.08% 61.08%,59.58% 61.27%,59.50% 60.69%,60.00% 59.92%,60.08% 54.72%,60.58% 54.72%,60.92% 53.56%,60.92% 47.21%,60.75% 46.24%,62.83% 46.05%,63.17% 45.66%,63.17% 37.96%,63.00% 37.57%,60.92% 37.38%,61.25% 36.03%,61.25% 29.67%,60.92% 27.94%,53.42% 28.13%,53.25% 27.75%,53.25% 18.30%,52.92% 17.34%,46.42% 17.53%,46.25% 28.13%,43.75% 27.94%,43.33% 28.52%,43.08% 27.36%,28.17% 27.36%,28.00% 27.75%,28.08% 35.65%,27.75% 36.61%,27.50% 35.65%,26.50% 35.84%,26.75% 31.41%,26.75% 26.59%,26.58% 25.63%,22.58% 25.63%,22.50% 17.53%,16.08% 17.34%,15.92% 13.29%,15.75% 12.91%,13.42% 12.91%,13.42% 7.13%,13.17% 4.82%,10.33% 4.82%,10.33% 0.00%,0.17% 0.00%)",
  "sw": "polygon(0.08% 78.94%,0.42% 79.41%,8.33% 79.51%,8.25% 94.69%,10.92% 94.97%,18.00% 94.97%,18.25% 95.26%,18.17% 99.53%,18.42% 99.81%,24.67% 99.81%,24.92% 99.53%,25.00% 88.61%,39.92% 88.61%,40.25% 88.05%,40.25% 86.43%,40.08% 86.15%,40.25% 85.67%,49.25% 85.77%,49.50% 85.39%,49.42% 84.72%,49.67% 84.25%,49.67% 78.84%,49.42% 78.27%,49.42% 76.66%,49.67% 76.38%,49.67% 73.81%,50.75% 73.62%,53.25% 73.72%,53.50% 73.53%,53.58% 71.16%,53.75% 70.87%,53.58% 70.21%,53.67% 68.60%,57.33% 68.60%,57.50% 68.41%,62.33% 68.60%,62.75% 68.22%,62.67% 67.65%,62.83% 67.27%,68.25% 67.17%,68.50% 66.98%,69.00% 67.17%,69.42% 66.89%,69.42% 60.15%,69.25% 59.77%,68.00% 59.68%,67.83% 59.20%,67.92% 55.41%,67.83% 53.61%,67.67% 53.42%,67.83% 52.85%,67.83% 44.02%,67.58% 43.74%,66.33% 43.64%,66.33% 29.51%,66.08% 29.22%,66.33% 28.65%,66.67% 28.56%,67.58% 28.84%,67.58% 31.50%,67.83% 31.88%,68.00% 31.69%,72.17% 31.78%,72.75% 31.97%,74.67% 31.78%,82.58% 31.78%,82.75% 32.07%,82.67% 34.63%,82.75% 36.34%,82.92% 36.62%,84.33% 36.62%,84.75% 37.10%,85.92% 37.10%,86.08% 36.91%,87.67% 37.10%,87.75% 36.91%,90.50% 37.00%,90.75% 40.89%,91.08% 41.08%,93.92% 40.99%,95.50% 41.18%,96.42% 40.89%,96.33% 38.99%,96.50% 37.86%,96.33% 36.72%,96.50% 34.16%,96.33% 33.68%,96.33% 31.31%,99.33% 31.40%,99.50% 31.21%,99.67% 30.36%,99.92% 30.08%,99.67% 26.09%,99.25% 25.81%,98.25% 25.81%,98.08% 25.62%,98.08% 22.39%,97.75% 22.01%,96.50% 22.01%,96.25% 21.73%,96.17% 20.11%,95.25% 19.83%,95.33% 18.79%,95.17% 18.41%,94.42% 18.12%,92.92% 18.03%,92.83% 15.56%,92.50% 15.28%,78.33% 15.28%,78.17% 14.52%,78.25% 7.97%,77.92% 7.69%,71.83% 7.78%,71.58% 7.97%,71.25% 6.93%,70.92% 6.74%,70.58% 6.93%,69.92% 6.83%,69.67% 8.06%,69.75% 18.98%,69.42% 19.26%,65.00% 19.17%,64.75% 18.88%,64.67% 16.51%,62.83% 16.51%,62.42% 16.32%,60.67% 16.32%,60.42% 16.51%,59.92% 16.32%,55.58% 16.32%,55.50% 11.20%,55.25% 10.91%,46.25% 10.91%,45.92% 11.29%,45.92% 13.00%,46.08% 13.38%,45.75% 13.76%,38.67% 13.76%,38.50% 13.19%,38.58% 5.50%,38.17% 5.31%,33.83% 5.50%,33.58% 5.31%,32.42% 5.31%,32.17% 5.03%,32.17% 3.80%,32.42% 2.94%,32.42% 1.52%,32.17% 0.28%,28.75% 0.19%,28.50% 0.47%,28.42% 7.87%,27.75% 8.16%,27.42% 7.97%,23.92% 7.97%,23.67% 2.75%,23.25% 2.28%,22.33% 2.28%,21.92% 2.75%,22.00% 10.72%,21.58% 11.10%,20.17% 11.10%,20.00% 10.91%,10.08% 10.91%,10.08% 1.71%,9.83% 1.04%,9.92% 0.47%,8.33% 0.09%,0.50% 0.09%,0.08% 0.57%,0.08% 11.39%,0.25% 11.67%,0.17% 12.05%,0.33% 12.14%,0.33% 17.08%,0.17% 17.27%,0.33% 17.74%,0.33% 20.11%,5.42% 20.11%,5.92% 20.30%,6.08% 20.97%,5.83% 21.82%,5.83% 25.90%,6.67% 26.28%,8.92% 26.38%,8.92% 44.21%,8.75% 44.40%,3.08% 44.50%,2.83% 46.68%,2.83% 48.58%,3.08% 49.24%,2.92% 49.53%,3.08% 50.19%,3.00% 56.36%,3.33% 57.02%,8.75% 56.83%,9.00% 57.12%,9.00% 61.20%,8.83% 61.39%,6.08% 61.20%,4.08% 61.57%,4.17% 63.76%,4.00% 63.85%,3.92% 69.83%,3.58% 70.02%,0.75% 70.02%,0.25% 70.40%,0.33% 70.97%,0.17% 71.16%)",
  "gan": "polygon(99.75% 11.75%,99.25% 11.44%,94.67% 11.44%,94.58% 8.50%,94.08% 7.97%,91.33% 8.08%,90.50% 7.87%,89.58% 8.08%,89.08% 7.87%,89.00% 8.08%,88.17% 8.08%,87.92% 7.66%,88.00% 0.84%,87.50% 0.00%,85.50% 0.00%,84.92% 0.63%,84.92% 1.47%,85.25% 1.78%,85.17% 2.10%,78.50% 2.31%,78.17% 2.73%,78.17% 5.67%,77.92% 5.88%,73.75% 5.77%,73.58% 5.98%,71.92% 5.98%,71.83% 5.77%,68.67% 5.88%,68.50% 5.46%,68.58% 1.26%,67.92% 0.52%,55.50% 0.52%,55.00% 0.94%,54.83% 1.47%,55.00% 7.56%,54.75% 7.87%,46.58% 7.76%,44.83% 8.08%,44.67% 8.50%,44.67% 16.58%,45.17% 17.10%,48.50% 17.10%,48.67% 17.31%,48.67% 21.20%,48.50% 21.51%,48.67% 22.77%,48.67% 27.39%,47.25% 27.60%,42.25% 27.60%,41.92% 28.44%,41.92% 40.71%,42.08% 41.55%,41.92% 46.80%,41.67% 47.01%,40.75% 47.01%,40.50% 48.06%,40.92% 48.69%,46.00% 48.69%,46.25% 48.90%,46.25% 55.93%,46.00% 56.24%,43.00% 56.24%,42.92% 56.03%,42.50% 56.24%,38.67% 56.24%,38.50% 56.03%,38.50% 47.74%,38.33% 47.22%,38.00% 47.01%,33.17% 47.01%,32.83% 46.69%,32.92% 39.66%,32.67% 38.93%,32.33% 38.61%,21.42% 38.51%,21.17% 37.88%,20.67% 37.46%,18.17% 37.46%,17.92% 37.15%,18.08% 36.83%,17.92% 35.99%,17.92% 28.65%,17.58% 28.23%,6.67% 28.23%,5.75% 28.02%,5.58% 28.23%,2.00% 28.23%,1.83% 28.54%,1.83% 35.99%,1.67% 36.41%,2.42% 37.15%,2.50% 38.20%,1.50% 38.30%,0.75% 38.09%,0.00% 39.14%,0.00% 42.39%,0.50% 43.44%,7.83% 43.65%,9.17% 43.55%,9.83% 42.81%,19.42% 43.02%,19.83% 43.34%,19.67% 43.97%,19.67% 46.90%,20.00% 47.64%,20.50% 47.85%,23.42% 47.85%,23.83% 48.16%,23.67% 48.58%,23.67% 52.78%,23.83% 53.31%,24.42% 53.73%,26.83% 53.73%,27.00% 53.93%,26.92% 56.24%,27.17% 57.29%,26.83% 57.61%,25.33% 57.61%,25.00% 58.03%,24.92% 68.00%,25.17% 68.52%,28.42% 68.52%,28.58% 68.73%,28.58% 73.03%,27.83% 73.45%,27.67% 73.87%,27.67% 79.75%,27.42% 79.96%,25.92% 80.06%,25.58% 80.80%,23.42% 80.80%,23.25% 80.48%,23.33% 76.81%,23.17% 76.18%,22.67% 75.76%,13.83% 75.76%,13.33% 76.18%,13.17% 76.81%,13.17% 87.62%,13.33% 88.04%,13.75% 88.25%,21.33% 88.25%,21.50% 88.46%,21.50% 89.19%,21.33% 89.30%,21.50% 91.29%,21.33% 91.71%,21.67% 92.55%,22.17% 92.76%,23.17% 92.55%,24.00% 92.76%,27.50% 92.76%,27.67% 92.97%,27.67% 96.12%,28.42% 96.96%,28.25% 97.59%,28.42% 98.11%,29.50% 99.06%,29.75% 99.90%,31.92% 99.90%,31.75% 98.64%,32.00% 98.32%,33.92% 98.53%,34.58% 98.32%,34.83% 97.90%,34.83% 88.77%,34.50% 88.35%,31.50% 88.35%,31.58% 86.88%,31.25% 86.46%,31.25% 85.94%,31.42% 85.73%,34.42% 85.73%,34.83% 85.31%,34.83% 84.16%,35.00% 83.95%,34.83% 83.42%,34.83% 75.87%,35.00% 75.66%,34.83% 75.13%,34.83% 65.58%,36.08% 65.27%,36.33% 64.85%,36.17% 64.22%,36.42% 63.69%,43.08% 63.59%,43.33% 63.90%,43.17% 64.32%,43.08% 67.68%,43.17% 74.19%,43.33% 74.40%,44.83% 74.61%,48.42% 74.50%,49.00% 73.77%,48.92% 63.80%,49.08% 63.59%,51.67% 63.80%,51.75% 68.42%,52.00% 68.73%,59.25% 68.73%,59.67% 68.21%,59.58% 65.79%,59.83% 65.27%,60.42% 65.48%,73.58% 65.48%,74.00% 65.27%,74.33% 64.64%,78.42% 64.74%,78.83% 64.53%,79.33% 63.59%,79.17% 62.64%,79.42% 62.33%,81.00% 62.33%,81.50% 61.70%,81.58% 58.66%,85.33% 58.55%,85.75% 57.71%,85.67% 48.37%,85.17% 47.95%,81.92% 47.95%,81.67% 47.64%,81.67% 33.26%,81.83% 29.59%,81.42% 28.96%,79.17% 28.96%,79.00% 28.75%,79.00% 27.70%,79.17% 27.60%,79.00% 26.76%,79.42% 26.44%,85.00% 26.44%,85.50% 26.23%,85.75% 25.39%,85.67% 17.84%,85.92% 17.31%,89.00% 17.31%,89.50% 17.52%,90.17% 17.31%,94.17% 17.31%,94.75% 17.52%,95.25% 17.31%,99.50% 17.31%,99.92% 16.58%,99.92% 12.17%)",
  "jh": "polygon(99.92% 39.06%,99.58% 38.58%,93.50% 38.58%,93.33% 38.34%,93.42% 33.05%,92.92% 32.57%,91.75% 32.69%,91.42% 32.45%,91.50% 12.62%,91.17% 12.14%,77.92% 12.14%,77.75% 11.66%,78.00% 8.65%,78.00% 1.08%,77.58% 0.48%,75.42% 0.48%,75.33% 0.12%,74.42% 0.12%,74.33% 0.48%,69.50% 0.48%,69.25% 0.12%,69.17% 0.48%,68.50% 0.60%,67.25% 0.36%,62.50% 0.60%,61.50% 0.36%,57.75% 0.36%,57.25% 0.84%,57.17% 17.31%,44.83% 17.07%,44.33% 17.79%,44.42% 28.49%,45.17% 28.73%,55.67% 28.61%,55.83% 28.85%,55.92% 39.90%,55.75% 40.14%,47.25% 40.14%,45.33% 39.78%,40.50% 40.02%,23.75% 39.78%,23.33% 40.38%,23.33% 53.00%,0.00% 52.88%,0.00% 73.56%,11.67% 73.56%,11.75% 89.78%,12.08% 90.38%,32.75% 90.38%,32.67% 99.64%,32.83% 99.88%,49.50% 99.88%,49.50% 95.55%,49.67% 94.71%,60.50% 94.83%,61.17% 94.35%,61.33% 79.93%,74.67% 80.17%,75.75% 80.05%,76.33% 79.57%,76.17% 79.21%,76.33% 78.49%,76.17% 77.28%,76.33% 75.84%,76.17% 74.88%,76.17% 68.87%,81.17% 68.87%,81.50% 68.51%,81.58% 54.57%,81.42% 50.24%,81.58% 48.20%,90.00% 48.44%,90.08% 55.05%,90.50% 55.65%,99.58% 55.65%,99.92% 55.17%)",
  "jl": "polygon(20.39% 8.77%,40.79% 8.77%,40.79% 15.45%,44.56% 15.45%,44.56% 22.91%,59.21% 22.91%,59.21% 12.83%,68.73% 12.83%,68.73% 8.64%,78.55% 8.64%,78.55% 20.29%,84.59% 20.29%,84.59% 28.80%,90.63% 28.80%,90.63% 42.54%,85.35% 42.54%,85.35% 47.77%,78.55% 47.77%,78.55% 56.94%,71.75% 56.94%,71.75% 59.55%,91.39% 59.55%,91.39% 66.75%,96.07% 66.75%,96.07% 98.17%,80.66% 98.17%,80.66% 88.35%,74.02% 88.35%,74.02% 91.10%,64.95% 91.10%,64.95% 96.86%,55.14% 96.86%,55.14% 90.97%,54.38% 90.97%,54.38% 98.43%,37.76% 98.43%,37.76% 90.97%,28.40% 90.97%,28.40% 79.19%,25.68% 79.19%,25.68% 74.61%,12.84% 74.61%,12.84% 54.32%,21.90% 54.32%,21.90% 47.77%,13.90% 47.77%,13.90% 42.54%,3.02% 42.54%,3.02% 28.53%,21.90% 28.53%,21.90% 21.60%,20.39% 21.60%)",
  "wu": "polygon(57.62% 0.08%,57.38% 0.25%,44.76% 0.25%,44.76% 12.17%,45.36% 12.33%,45.00% 12.67%,43.81% 12.67%,43.81% 12.50%,42.86% 12.50%,42.74% 12.67%,40.00% 12.67%,39.64% 12.50%,39.05% 12.67%,39.05% 13.08%,38.69% 13.17%,38.69% 16.58%,39.05% 17.92%,38.69% 18.08%,38.57% 18.67%,34.88% 18.67%,34.88% 18.50%,34.52% 18.67%,21.55% 18.67%,21.31% 18.50%,20.36% 19.08%,20.24% 25.75%,20.83% 26.25%,20.36% 26.50%,20.36% 26.83%,24.76% 26.92%,24.76% 29.92%,25.00% 30.00%,25.12% 30.67%,25.00% 31.75%,24.76% 31.75%,24.76% 34.58%,25.12% 34.83%,35.83% 34.83%,35.83% 36.33%,36.19% 37.17%,35.83% 37.67%,36.79% 38.33%,38.33% 38.33%,38.45% 38.17%,46.19% 38.17%,46.67% 38.50%,46.67% 40.08%,46.31% 40.42%,46.67% 42.42%,46.19% 42.67%,45.36% 42.50%,43.81% 42.67%,43.81% 44.08%,43.33% 44.42%,34.88% 44.42%,34.88% 53.25%,29.76% 53.33%,29.76% 63.67%,14.29% 63.75%,14.29% 71.50%,14.88% 71.92%,33.81% 71.92%,33.93% 72.33%,33.33% 72.67%,33.33% 79.25%,33.93% 79.67%,59.17% 79.67%,59.29% 79.33%,58.93% 79.25%,59.17% 78.83%,58.93% 73.08%,59.29% 72.83%,71.90% 72.83%,72.02% 73.17%,71.55% 73.50%,71.43% 73.33%,71.43% 77.92%,72.02% 78.33%,75.48% 78.33%,75.48% 78.17%,75.71% 78.33%,76.19% 78.17%,77.02% 78.17%,77.02% 78.33%,80.48% 78.33%,80.60% 78.17%,82.98% 78.33%,83.10% 78.17%,89.64% 78.08%,89.64% 72.92%,93.10% 72.83%,93.45% 72.58%,93.45% 60.50%,93.69% 60.33%,98.81% 60.33%,99.17% 60.58%,99.52% 60.33%,99.52% 53.58%,99.88% 53.42%,99.52% 53.00%,99.52% 52.17%,85.60% 52.08%,85.60% 46.42%,85.95% 46.17%,94.40% 46.17%,94.76% 45.92%,94.76% 36.67%,94.40% 36.42%,82.98% 36.33%,82.98% 36.00%,83.33% 35.92%,83.33% 34.67%,82.98% 34.58%,83.10% 33.92%,98.21% 33.92%,98.21% 28.42%,97.86% 28.25%,97.62% 28.42%,95.60% 28.42%,95.60% 28.25%,97.38% 28.25%,94.88% 28.25%,94.64% 28.42%,94.40% 28.17%,94.76% 27.92%,94.76% 23.08%,94.40% 22.92%,81.55% 22.92%,80.60% 23.33%,80.48% 12.67%,74.17% 12.67%,74.05% 12.50%,73.33% 12.50%,73.21% 12.67%,67.98% 12.67%,67.86% 4.50%,61.43% 4.42%,61.43% 4.25%,58.33% 4.42%,57.98% 4.17%,57.98% 0.67%,58.21% 0.50%)",
  "yue": "polygon(0.00% 72.74%,0.25% 73.41%,24.67% 73.41%,24.92% 72.96%,24.92% 70.61%,27.00% 70.50%,27.00% 86.26%,27.67% 86.93%,30.33% 87.04%,30.33% 99.33%,30.75% 99.89%,40.17% 99.89%,40.50% 99.44%,40.58% 83.02%,40.25% 82.12%,38.08% 82.12%,37.92% 81.90%,37.92% 76.20%,38.08% 75.87%,59.33% 75.87%,59.67% 75.64%,59.67% 70.95%,59.83% 70.61%,70.17% 70.61%,70.58% 69.94%,70.42% 67.60%,70.58% 67.15%,81.50% 67.26%,81.83% 66.59%,81.83% 55.42%,83.58% 55.31%,84.08% 54.64%,84.17% 54.08%,99.75% 54.08%,99.92% 53.85%,99.92% 42.01%,99.67% 41.68%,93.25% 41.68%,93.17% 36.87%,92.83% 36.42%,89.83% 36.31%,89.92% 35.42%,99.42% 35.42%,99.75% 34.75%,99.75% 20.89%,99.58% 20.34%,99.17% 20.00%,91.00% 20.00%,90.50% 20.78%,90.50% 26.82%,83.50% 26.82%,83.17% 27.37%,83.25% 31.73%,79.42% 31.73%,79.33% 21.79%,81.25% 21.68%,81.83% 20.89%,81.83% 8.72%,81.67% 8.38%,81.17% 8.16%,72.50% 8.16%,72.00% 8.60%,72.08% 14.64%,68.00% 14.86%,67.92% 12.85%,67.25% 12.51%,67.33% 5.92%,67.00% 5.14%,60.17% 5.03%,59.75% 5.36%,59.67% 12.63%,51.25% 12.74%,51.00% 12.51%,51.08% 0.56%,50.67% 0.00%,36.58% 0.00%,36.25% 0.34%,36.17% 6.26%,26.67% 6.26%,26.33% 6.59%,26.33% 17.65%,26.75% 18.21%,32.08% 18.21%,32.00% 24.80%,32.17% 25.47%,32.00% 25.70%,17.75% 25.70%,17.50% 26.15%,17.50% 35.08%,17.92% 35.64%,24.75% 35.53%,24.83% 35.87%,24.58% 36.09%,24.58% 40.00%,24.83% 40.45%,18.17% 40.56%,17.83% 40.78%,17.50% 41.34%,17.50% 47.37%,7.42% 47.37%,7.00% 48.16%,7.00% 55.75%,0.50% 55.75%,0.00% 56.42%)",
  "ne": "polygon(11.47% 0.93%,49.21% 0.93%,49.21% 15.73%,56.16% 15.73%,56.16% 22.20%,73.67% 22.20%,73.67% 30.30%,80.01% 30.30%,80.01% 27.29%,86.05% 27.29%,86.05% 21.74%,97.22% 21.74%,97.22% 34.69%,94.81% 34.69%,94.81% 49.95%,85.45% 49.95%,85.45% 69.61%,70.95% 69.61%,70.95% 78.86%,58.88% 78.86%,58.88% 81.17%,57.37% 81.17%,57.37% 85.57%,48.91% 85.57%,48.91% 90.19%,45.59% 90.19%,45.59% 93.43%,36.23% 93.43%,36.23% 95.74%,34.42% 95.74%,34.42% 97.59%,32.00% 97.59%,32.00% 98.98%,25.66% 98.98%,25.66% 91.12%,27.48% 91.12%,27.48% 87.88%,30.19% 87.88%,30.19% 85.57%,25.36% 85.57%,25.36% 91.12%,20.53% 91.12%,20.53% 93.43%,16.00% 93.43%,16.00% 95.98%,14.49% 95.98%,14.49% 98.98%,4.83% 98.98%,4.83% 95.98%,1.81% 95.98%,1.81% 89.50%,11.47% 89.50%,11.47% 74.47%,21.14% 74.47%,21.14% 71.69%,29.59% 71.69%,29.59% 69.61%,35.93% 69.61%,35.93% 63.14%,22.34% 63.14%,22.34% 49.95%,28.99% 49.95%,28.99% 47.41%,25.66% 47.41%,25.66% 37.23%,34.42% 37.23%,34.42% 23.59%,38.04% 23.59%,38.04% 12.72%,37.14% 12.72%,37.14% 18.50%,21.14% 18.50%,21.14% 12.72%,11.47% 12.72%)",
  "xiang": "polygon(0.25% 0.26%,0.25% 0.53%,0.00% 0.62%,0.00% 42.20%,0.50% 42.64%,0.50% 43.08%,3.83% 43.00%,3.83% 42.82%,4.50% 42.82%,4.67% 43.17%,4.50% 44.23%,4.42% 43.96%,4.33% 86.43%,4.92% 87.31%,8.67% 87.31%,9.00% 87.67%,9.00% 93.39%,8.75% 93.66%,8.83% 99.30%,9.83% 99.91%,18.83% 99.82%,18.58% 99.82%,18.58% 99.65%,23.92% 99.82%,23.67% 99.74%,24.42% 99.65%,24.92% 99.03%,25.00% 98.50%,24.92% 94.80%,24.83% 95.07%,24.75% 94.45%,25.25% 94.10%,25.08% 93.92%,26.08% 94.01%,25.50% 94.10%,29.33% 94.10%,27.83% 94.01%,30.33% 93.92%,30.92% 93.57%,31.00% 81.32%,41.25% 81.32%,41.33% 90.04%,41.58% 90.31%,42.33% 90.31%,42.92% 90.04%,45.08% 90.04%,45.17% 83.52%,45.08% 77.53%,44.92% 77.44%,44.92% 77.00%,45.08% 77.00%,45.17% 76.56%,45.42% 76.39%,46.42% 76.48%,46.50% 76.65%,49.08% 76.39%,51.83% 76.48%,51.92% 76.65%,52.33% 76.65%,52.42% 76.48%,53.17% 76.48%,53.17% 76.65%,53.00% 76.65%,53.42% 76.65%,53.42% 76.48%,54.17% 76.48%,54.25% 76.65%,54.92% 76.65%,55.00% 76.48%,56.50% 76.48%,56.50% 76.65%,56.33% 76.65%,58.25% 76.48%,58.33% 76.65%,58.83% 76.65%,58.92% 77.18%,59.00% 77.00%,59.17% 77.36%,59.17% 79.65%,58.92% 79.74%,58.92% 80.00%,59.17% 80.09%,59.08% 82.64%,59.67% 83.44%,65.50% 83.52%,66.08% 82.91%,69.42% 82.91%,69.42% 82.47%,69.67% 82.38%,69.67% 81.67%,69.92% 81.59%,69.75% 74.01%,69.92% 73.92%,69.92% 72.95%,70.42% 72.86%,70.75% 72.51%,70.67% 72.07%,70.50% 72.07%,70.75% 66.61%,70.67% 65.29%,70.42% 65.11%,70.42% 63.35%,70.17% 63.08%,67.67% 63.08%,67.58% 62.82%,66.67% 62.82%,66.50% 63.08%,65.33% 63.08%,65.00% 62.73%,65.00% 51.63%,65.17% 51.28%,67.42% 51.28%,67.58% 50.84%,67.83% 50.75%,67.92% 43.44%,68.17% 43.26%,68.08% 42.82%,67.58% 42.29%,62.92% 42.20%,63.00% 34.71%,62.67% 34.19%,56.25% 34.01%,56.50% 30.22%,56.42% 29.07%,56.25% 28.99%,56.50% 28.90%,56.50% 28.63%,56.25% 28.55%,56.25% 27.31%,56.00% 27.05%,37.75% 27.05%,37.42% 27.40%,37.08% 28.72%,25.08% 28.63%,24.92% 28.28%,25.00% 24.58%,28.58% 24.76%,28.67% 24.49%,29.08% 24.49%,29.08% 23.26%,29.42% 23.08%,29.42% 22.47%,29.17% 22.29%,29.08% 21.59%,28.42% 21.59%,28.08% 21.23%,28.08% 19.38%,27.83% 19.12%,27.17% 19.12%,26.75% 18.68%,26.75% 9.25%,26.50% 8.99%,26.08% 8.99%,26.00% 8.72%,25.58% 8.72%,25.50% 8.46%,5.75% 8.46%,5.42% 8.72%,5.33% 0.26%,4.92% 0.26%,4.83% 0.00%,0.58% 0.00%)"
};
function selectMapRegion(id){var map=document.getElementById('regionPuzzleMap'),d=dialects.find(function(v){return v.id===id});if(!map||!d)return;map.classList.add('has-selection');map.querySelectorAll('.map-puzzle-tile').forEach(function(tile){var selected=tile.dataset.id===id;tile.classList.toggle('selected',selected);tile.setAttribute('aria-pressed',String(selected))});updateMapInfo(mapTileLayout[id].name,mapRecordsFor(d).length);document.querySelectorAll('.region-voice-link').forEach(function(button){button.classList.toggle('region-selected',button.dataset.region===id);button.setAttribute('aria-pressed',String(button.dataset.region===id))})}
function clearMapSelection(){var map=document.getElementById('regionPuzzleMap');if(map){map.classList.remove('has-selection');map.querySelectorAll('.map-puzzle-tile').forEach(function(tile){tile.classList.remove('selected');tile.setAttribute('aria-pressed','false')})}document.querySelectorAll('.region-voice-link').forEach(function(button){button.classList.remove('playing');button.classList.toggle('region-selected',button.dataset.region==='all');button.setAttribute('aria-pressed',String(button.dataset.region==='all'))});updateMapInfo()}
function updateMapInfo(name,count){var region=document.getElementById('mapInfoRegion'),total=document.getElementById('mapInfoCount');if(region)region.textContent=name||'选择一个地区';if(total)total.textContent=name?(count+' 段声音'):'查看留下的乡音'}
function buildMap(){
 var map=document.getElementById('regionPuzzleMap');
 if(!map)return;
 var world=document.createElement('div');
 world.className='map-puzzle-world';
 map.replaceChildren(world);
 Object.keys(mapTileLayout).forEach(function(id){
  var pos=mapTileLayout[id],tile=document.createElement('button'),image=document.createElement('img');
  tile.type='button';
  tile.className='map-puzzle-tile';
  tile.dataset.id=id;
  tile.dataset.soundLines='off';
  tile.style.left=pos.x/8192*100+'%';
  tile.style.top=pos.y/5752*100+'%';
  tile.style.width=pos.w/8192*100+'%';
  tile.style.height=pos.h/5752*100+'%';
  tile.style.clipPath=mapTileClips[id];
  tile.setAttribute('aria-pressed','false');
  image.src='/assets/dialect-map/'+id+'.webp?v=2';
  image.alt='';
  image.draggable=false;
  tile.append(image);
  tile.onclick=function(){if(tile.classList.contains('selected'))clearMapSelection();else selectMapRegion(id)};
  world.appendChild(tile);
 });
}
function renderMap(){
 if(!document.querySelector("#regionPuzzleMap .map-puzzle-world"))buildMap();
 document.querySelectorAll('#regionPuzzleMap .map-puzzle-tile').forEach(function(tile){
  var id=tile.dataset.id,count=mapRecordsFor({id:id}).length;
  tile.setAttribute('aria-label',mapTileLayout[id].name+'，'+count+' 段乡音');
  tile.classList.toggle('has-voices',count>0);
 });
}
function renderRegionVoices(){var list=document.getElementById('regionVoices');if(list){list.innerHTML='';list.hidden=true}}
document.getElementById('wallFilters').addEventListener('click',function(e){var b=e.target.closest('[data-filter]');if(!b)return;wallFilter=b.dataset.filter;this.querySelectorAll('.filter-button').forEach(function(x){x.classList.toggle('selected',x===b)});renderWall()});document.querySelectorAll('.mode-button').forEach(function(b){b.onclick=function(){if(b.dataset.mode==='region'){regionReturnScreen=8;setScreen(10);return}wallMode='topic';wallFilter='全部';document.getElementById('wallFilters').innerHTML='<button class="filter-button selected" data-filter="全部">全部声音</button>'+topics.map(function(t){return'<button class="filter-button" data-filter="'+t+'">'+t+'</button>'}).join('');document.querySelectorAll('.mode-button').forEach(function(x){x.classList.toggle('selected',x===b)});renderWall()}});document.getElementById('randomVoice').onclick=function(){var voices=currentVoices();if(!voices.length)return;var v=voices[Math.floor(Math.random()*voices.length)];stopPlayback();playVoiceFragment(v)};function hasKeepsake(){return !!(!wallFromHome&&recordedBlob&&recognizedTranscript.trim())}
function openKeepsake(){
 if(hasKeepsake()){setScreen(9);return}
 toast('先录一句家乡话，生成你的声音卡片');
 setScreen(1);
}document.getElementById('toKeepsake').onclick=openKeepsake;
var keepsakeImage='',keepsakeRenderVersion=0,keepsakeScene=null,keepsakeFrame=0,cardAssetsPromise=null;
function loadCardAssets(){if(window.VoiceCardAssets)return Promise.resolve();if(!cardAssetsPromise)cardAssetsPromise=new Promise(function(resolve,reject){var script=document.createElement('script'),timer=setTimeout(function(){cardAssetsPromise=null;reject(Error('导出素材加载超时，可稍后重试'))},15000);script.src='voice-card-assets.js?v=1';script.onload=function(){clearTimeout(timer);resolve()};script.onerror=function(){clearTimeout(timer);cardAssetsPromise=null;reject(Error('导出素材加载失败'))};document.head.appendChild(script)});return cardAssetsPromise}
function animateKeepsake(playing){var wave=document.querySelector('.keepsake-reused .personal-wave');if(wave)wave.classList.toggle('is-playing',playing)}
function currentCardData(){return {v:1,d:document.getElementById('dialectSelect').value,c:({'明亮':'bright','温润':'warm','轻柔':'soft'}[analysis.timbre]||'warm'),t:Math.round(recordedDuration||0),h:VoiceCard.heights(analysis.envelope||[])}}
async function prepareCardExport(){if(keepsakeScene)return keepsakeScene;var version=keepsakeRenderVersion,d=dialects.find(function(x){return x.id===document.getElementById('dialectSelect').value});await loadCardAssets();var scene=await VoiceCard.prepare(currentCardData(),wavePatterns,d.label);if(version!==keepsakeRenderVersion)throw Error('卡片已更新，请重试');keepsakeScene=scene;keepsakeImage=scene.png();return scene}
function renderKeepsake(){
 ++keepsakeRenderVersion;keepsakeImage='';keepsakeScene=null;
 var source=document.querySelector('.result-art'),card=source.cloneNode(true),old=document.getElementById('keepsakeCardImage');
 card.querySelectorAll('[id]').forEach(function(el){el.removeAttribute('id')});card.querySelectorAll('.result-card-image').forEach(function(el){el.remove()});card.querySelector('.personal-wave').classList.remove('is-playing');
 card.id='keepsakeCardImage';card.classList.add('keepsake-reused');old.replaceWith(card);
 document.getElementById('cardSaveStatus').textContent='';
 try{var base=location.protocol==='https:'?new URL('save-card.html',location.href).href:'https://616219zzq-lgtm.github.io/save-card.html',url=base+'?v=4#'+VoiceCard.encode(currentCardData()),qr=qrcode(0,'M');qr.addData(url);qr.make();document.getElementById('qrCode').innerHTML=qr.createSvgTag({cellSize:3,margin:12,scalable:true});document.getElementById('cardShareLink').href=url;}catch(error){document.getElementById('cardSaveStatus').textContent='二维码生成失败：'+error.message}
}
function escapeXml(s){return String(s).replace(/[<>&'"]/g,function(c){return{'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]})}document.getElementById('restart').onclick=function(){if(recordedUrl)URL.revokeObjectURL(recordedUrl);recordedUrl=null;recordedBlob=null;addedVoice=null;voicePrivate=false;selectedTopic=topics[0];analysis={pitch:218,timbre:'温润',speed:'从容',seed:6};document.getElementById('transcript').value='等待录音识别…';recognizedTranscript='';setScreen(0)};
document.getElementById('audioToggle').onclick=function(){audioEnabled=!audioEnabled;localStorage.setItem('xiangyin-audio-enabled',String(audioEnabled));this.setAttribute('aria-pressed',String(audioEnabled));document.getElementById('audioLabel').textContent=audioEnabled?'声音已开启':'声音已关闭';window.dispatchEvent(new CustomEvent('xiangyin:audio-changed',{detail:audioEnabled}));if(!audioEnabled)stopPlayback()};
var voicePlaybackUrl=null,playbackRequest=0;
function filteredWallVoices(){return currentVoices().filter(function(v){var d=dialectForVoice(v);return wallFilter==='全部'||(wallMode==='topic'?v.topic===wallFilter:d&&d.district===wallFilter)})}
function voiceAudioLabel(v){return v.hasAudio?'原声录音':'示范朗读'}
function renderWall(){var list=document.getElementById('soundBricks'),voices=filteredWallVoices();list.innerHTML='';voices.forEach(function(v,i){var item=document.createElement('article'),disc=document.createElement('button'),faces=document.createElement('span'),front=document.createElement('span'),back=document.createElement('span'),hole=document.createElement('span'),caption=document.createElement('div'),flip=document.createElement('button');item.className='record-item '+v.css;disc.type='button';disc.className='record-disc';disc.setAttribute('aria-label','播放'+v.label+'的声音：'+v.phrase);faces.className='record-faces';front.className='record-face record-front';back.className='record-face record-back';front.innerHTML=v.frontImage?'':'<span class="record-slot">正面图案预留</span>';back.innerHTML=v.backImage?'':'<span class="record-slot">背面图案预留</span>';if(v.frontImage)front.style.backgroundImage='url('+JSON.stringify(v.frontImage)+')';if(v.backImage)back.style.backgroundImage='url('+JSON.stringify(v.backImage)+')';hole.className='record-hole';faces.append(front,back);disc.append(faces,hole);caption.className='record-caption';var number=document.createElement('span'),title=document.createElement('strong'),meta=document.createElement('small');number.textContent=String(i+1).padStart(2,'0')+' / '+v.topic;title.textContent=v.phrase;meta.textContent=v.label+' · '+voiceAudioLabel(v);caption.append(number,title,meta);flip.type='button';flip.className='record-flip';flip.textContent='翻面 ↗';flip.setAttribute('aria-label','翻转'+v.label+'的唱片');flip.setAttribute('aria-pressed','false');flip.onclick=function(){var flipped=item.classList.toggle('flipped');flip.setAttribute('aria-pressed',String(flipped));flip.textContent=flipped?'翻回 ↙':'翻面 ↗'};disc.onclick=function(){var wasPlaying=item.classList.contains('playing');stopPlayback();if(wasPlaying)return;item.classList.add('playing');activeVoiceId=v.id;var d=dialectForVoice(v);var focus=document.getElementById(current===10?'mapFocusFull':'mapFocus');if(focus)focus.textContent=v.label+' · '+v.phrase+'（'+voiceAudioLabel(v)+'）';playVoiceFragment(v,item)};item.append(disc,caption,flip);list.appendChild(item)});document.getElementById('wallCount').textContent=new Set(publicVoices.filter(function(v){return v.hasAudio}).map(function(v){return v.district})).size;renderMap()}
function playVoiceFragment(v,item){var request=playbackRequest;function done(){if(item)item.classList.remove('playing')}if(!audioEnabled){done();toast('请点击顶部开启声音');return}if(!v.hasAudio){if(!window.speechSynthesis){done();toast('当前浏览器无法朗读这段文字');return}var u=new SpeechSynthesisUtterance(v.phrase);u.lang='zh-CN';u.rate=.88;u.onend=done;u.onerror=done;window.speechSynthesis.cancel();window.speechSynthesis.speak(u);return}loadVoiceAudio(v.recordingId||v.id).then(function(blob){if(request!==playbackRequest)return;if(!blob){done();toast('原声文件未找到，将播放示范朗读');if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(v.phrase);u.lang='zh-CN';u.onend=done;window.speechSynthesis.speak(u)}return}voicePlaybackUrl=URL.createObjectURL(blob);playback=new Audio(voicePlaybackUrl);playback.onended=done;playback.play().catch(function(){done();toast('录音播放失败')})}).catch(function(){done();toast('本机录音读取失败')})}
var oldStopPlayback=stopPlayback;stopPlayback=function(){playbackRequest++;oldStopPlayback();document.querySelectorAll('.record-item.playing').forEach(function(x){x.classList.remove('playing')});if(voicePlaybackUrl){URL.revokeObjectURL(voicePlaybackUrl);voicePlaybackUrl=null}};
document.getElementById('soundBricks').addEventListener('keydown',function(e){var item=e.target.closest('.record-item');if(!item)return;if(e.key===' '&&e.target.classList.contains('record-disc')){e.preventDefault();item.querySelector('.record-flip').click()}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var next=e.key==='ArrowRight'?item.nextElementSibling:item.previousElementSibling;if(next){next.querySelector('.record-disc').focus();next.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}}});
window.addEventListener('xiangyin:toggle-audio',function(){document.getElementById('audioToggle').click()});
window.addEventListener('xiangyin:open-map',function(){location.href='/?screen=10&from=gallery'});
var initialScreen=new URLSearchParams(location.search).get('screen'),navigationEntry=performance.getEntriesByType('navigation')[0],wasReload=navigationEntry&&navigationEntry.type==='reload';
if(initialScreen){var cleanUrl=new URL(location.href);cleanUrl.searchParams.delete('screen');cleanUrl.searchParams.delete('from');history.replaceState(null,'',cleanUrl.pathname+cleanUrl.search+cleanUrl.hash)}
if(!wasReload&&initialScreen==='10'){wallReturnScreen=8;setScreen(10)}else if(!wasReload&&initialScreen==='1')setScreen(1);else setScreen(0)
window.addEventListener('message',function(e){if(e.origin!==location.origin||e.source!==document.getElementById('discGallery').contentWindow)return;if(e.data==='gallery:map'){wallReturnScreen=8;setScreen(10)};if(e.data==='gallery:home')setScreen(0);if(e.data==='gallery:record')setScreen(1);if(e.data==='gallery:keepsake')openKeepsake()});})();
