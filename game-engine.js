/* The engine contains presentation and generic state handling. Edit story-data.js,
   characters.js and endings.js to change the narrative. No fetch/modules: file:// ready. */
(() => {
'use strict';
const $=s=>document.querySelector(s), scene=$('#scene'), modal=$('#modal');
const backgroundFor=key=>STORY.backgrounds?.[key]||key;
const clone=o=>JSON.parse(JSON.stringify(o));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const match=(condition,vars)=>!condition || ({eq:(a,b)=>a===b,gt:(a,b)=>a>b,lt:(a,b)=>a<b,includes:(a,b)=>a.includes(b)}[condition.operator]?.(vars[condition.variable],condition.value)??false);
function publication(state){
 const clips=state.collectedClips.filter(c=>state.publishedClips.includes(c.id));
 // Caption semantics are intentionally explicit prototype rules, editable in STORY.
 const captionRisk=state.publishedClips.length && (STORY.captionRiskPatterns||[]).some(p=>new RegExp(p,'i').test(state.selectedCaption))?2:0;
 return {...state,publishedCount:clips.length,publishedConfidentiality:clips.filter(c=>c.risk==='confidentiality').reduce((s,c)=>s+c.level,0),publishedPrivacy:clips.filter(c=>c.risk==='privacy').reduce((s,c)=>s+c.level,0),publishedConduct:clips.filter(c=>c.risk==='conduct').reduce((s,c)=>s+c.level,captionRisk)};
}
const endingFor=s=>ENDING_RULES.find(r=>match(r.when,publication(s))).id;
function applyChoice(state,choice){
 Object.entries(choice.changes||{}).forEach(([k,v])=>{state[k]=typeof v==='number'?state[k]+v:v;});
 if(choice.clip){state.collectedClips.push(clone(choice.clip));state.publishedClips.push(choice.clip.id);}
 state.decisions.push({id:choice.id,label:choice.label,scene:currentId});
}
window.ViralPostLogic={match,publication,endingFor,applyChoice};
let state=clone(STORY.initialState),currentId='title',line=0,typing=null,fullText='',history=[],settings={sound:false,speed:26},saved=null,sceneTimers=[],selectedClip=null,completed=false;
try{saved=JSON.parse(localStorage.getItem('viral-post-save'));settings={...settings,...JSON.parse(localStorage.getItem('viral-post-settings')||'{}')};}catch(e){}
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function later(fn,ms){const t=setTimeout(fn,ms);sceneTimers.push(t);return t;}
function clearTimers(){sceneTimers.forEach(clearTimeout);sceneTimers=[];clearInterval(typing);typing=null;}
function persist(){try{localStorage.setItem('viral-post-save',JSON.stringify({version:1,state,currentId,history}));}catch(e){}}
function saveSettings(){try{localStorage.setItem('viral-post-settings',JSON.stringify(settings));}catch(e){}}
const audio={ctx:null,loop:null,mode:null,
 init(){if(!this.ctx){try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(this.ctx?.state==='suspended')this.ctx.resume();},
 tone(freq=520,len=.12,volume=.04,type='sine',end){if(!settings.sound)return;this.init();if(!this.ctx)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(end)o.frequency.exponentialRampToValueAtTime(end,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+len);},
 play(name){const path=STORY.audio?.[name];if(path&&settings.sound){const sample=new Audio(path);sample.volume=.35;sample.play().catch(()=>{});return;}if(name==='rewind'){this.tone(1400,1.5,.06,'sawtooth',90);}else if(name==='alarm'){this.tone(660,.4,.035);later(()=>this.tone(880,.4,.025),420);}else if(name==='notification'){this.tone(880,.15,.035);later(()=>this.tone(1174,.2,.025),150);}else this.tone(440,.07,.02);},
 ambient(mode){this.mode=mode;clearInterval(this.loop);this.sample?.pause();if(!settings.sound)return;const path=STORY.audio?.[mode];if(path){this.sample=new Audio(path);this.sample.loop=true;this.sample.volume=.15;this.sample.play().catch(()=>{});return;}this.init();let i=0;const play=()=>{if(document.hidden)return;const f=mode==='office'?[130.81,196,261.63,196]:[146.83,220,293.66,196];this.tone(f[i++%f.length],3,.009);if(mode==='office')this.tone(780,.05,.003,'triangle');};play();this.loop=setInterval(play,3500);}
};
function soundLabel(){$('#soundBtn').textContent=settings.sound?'Sound on':'Sound off';$('#soundBtn').setAttribute('aria-label',settings.sound?'Sound on':'Sound off');$('#soundBtn').setAttribute('aria-pressed',settings.sound);}
function setScene(id){
 clearTimers();currentId=id;line=0;scene.className=STORY.scenes[id]?.transition==='none'?'':'scene-enter';scene.innerHTML='';$('#footer').hidden=false;$('#hint').textContent='Space / Enter to continue';
 const s=STORY.scenes[id];$('#backdrop').style.backgroundImage=`url("${backgroundFor(s?.background||'office')}")`;
 $('#game').dataset.mode=s?.type||'title';$('#sceneMeta').innerHTML=s?`<span>${esc(s.timestamp)}</span><small>${esc(s.location)}</small>`:'';
 if(id==='title'){renderTitle();audio.ambient('music');return;}
 persist();audio.ambient(s.soundEffects==='office'?'office':'music');
 if(s.type==='dialogue')renderDialogue(s);else if(s.type==='phone')renderPhone(s);else if(s.type==='rewind')renderRewind(s);else if(s.type==='editor')renderEditor(s);else if(s.type==='ending')renderEnding();
 scene.focus({preventScroll:true});
}
function button(label,fn,cls='primary'){const b=document.createElement('button');b.className=cls;b.textContent=label;b.onclick=()=>{audio.play('select');fn();};return b;}
function renderTitle(){
 $('#hint').textContent='HEADPHONES OPTIONAL · YOUR CHOICES SHAPE THE STORY';
 scene.innerHTML=`<div class="title-shade"></div><section class="title-copy"><p class="eyebrow">${esc(STORY.title.eyebrow)}</p><h1>The<br>Viral <em>Post.</em></h1><p class="intro">${esc(STORY.title.subtitle).replace(/\n/g,'<br>')}</p><div class="title-actions" id="titleActions"></div><p class="duration">${esc(STORY.title.duration)}</p></section><div class="title-art" aria-hidden="true"><div class="floating-post"><div class="post-top"><span class="avatar">a</span><span>alex.at.aster<small>Just a day in my life.</small></span><span class="dots">···</span></div><div class="post-photo"><span class="play-glyph"></span><span class="video-length">00:24</span></div><div class="post-stats"><span>128.4K views</span><span>+2,106 followers</span></div><p>One ordinary day.<br>An extraordinary reach.</p></div><div class="floating-message"><span class="message-mark">J</span><span>Jules · Team lead<small>Can we talk before stand-up?</small></span><span class="message-time">now</span></div></div><p class="title-edition">BEFORE YOU POST<br><span>A story about the moments before “share.”</span></p>`;
 $('#titleActions').append(button('Start Game',()=>start()));
 if(saved?.version===1 && saved.currentId!=='ending')$('#titleActions').append(button('Continue',()=>{state=clone(saved.state);history=saved.history||[];setScene(saved.currentId);},'secondary'));
}
function start(){consequence=false;pendingNext=null;state=clone(STORY.initialState);history=[];completed=false;setScene('morning');}
function spriteMarkup(char,index){const c=CHARACTERS[char.id];return `<div class="sprite ${esc(char.position||'right')} ${index?'secondary-sprite':''} pose-${esc(char.pose||'relaxed')}" data-character="${esc(char.id)}"><img class="expression" src="${c.expressions[char.expression||'neutral']}" alt="${esc(c.name)}"></div>`;}
function changeExpression(id,expression){const layer=scene.querySelector(`[data-character="${id}"] .expression`);if(layer)layer.src=CHARACTERS[id].expressions[expression||'neutral'];}
function renderDialogue(s){
 scene.innerHTML=`<div class="chapter-label"><p class="eyebrow">${esc(s.timestamp)}</p><h2>${esc(s.chapterTitle)}</h2></div><div class="sprites">${(s.characters||[]).map(spriteMarkup).join('')}</div><div id="choices" class="choices" aria-label="Choose your response"></div><div class="dialogue" id="dialogue" role="button" tabindex="0" aria-label="Advance dialogue"><div class="speaker" id="speaker"></div><p id="dialogueText"></p><span class="continue-indicator" aria-hidden="true">◆</span><span class="dialogue-help">Click to continue</span></div>`;
 $('#dialogue').onclick=advance;
 const prior=state.decisions.find(d=>d.scene===s.id), chosen=prior&&s.choices.find(c=>c.id===prior.id);
 if(chosen){consequence=true;pendingNext=chosen.nextSceneId||null;line=s.dialogue.length-1;if(chosen.expression)(s.characters||[]).forEach(c=>changeExpression(c.id,chosen.expression));showLine({speaker:'Me',text:chosen.consequence});}else{consequence=false;showLine(s.dialogue[0]);}
}
function showLine(d){
 if(!d)return;
 const speaker=d.speaker||'Me';
 fullText=(d.when&&!match(d.when,state)?d.elseText:(d.text||d.narration))||'';
 $('#speaker').textContent=speaker==='Me'?'YOU':speaker.toUpperCase();
 scene.querySelectorAll('.sprite').forEach(el=>el.classList.toggle('speaking',CHARACTERS[el.dataset.character].name.startsWith(speaker)));
 $('#dialogueText').textContent='';$('#dialogue').setAttribute('aria-label',`${speaker}: ${fullText}. Click to continue.`);
 history.push({speaker,text:fullText,chapter:STORY.scenes[currentId].chapterTitle});persist();
 const text=$('#dialogueText');let n=0;clearInterval(typing);
 if(reduced()||settings.speed===0){text.textContent=fullText;typing=null;}else typing=setInterval(()=>{text.textContent=fullText.slice(0,++n);if(n>=fullText.length){clearInterval(typing);typing=null;}},settings.speed);
}
let consequence=false,pendingNext=null;
function advance(){
 if(modal.open||STORY.scenes[currentId]?.type!=='dialogue')return;
 if(typing){clearInterval(typing);typing=null;$('#dialogueText').textContent=fullText;return;}
 if(consequence){const next=pendingNext||STORY.scenes[currentId].nextSceneId;consequence=false;pendingNext=null;setScene(next);return;}
 const s=STORY.scenes[currentId];if(line<s.dialogue.length-1){showLine(s.dialogue[++line]);return;}
 if($('#choices').children.length)return;
 $('#dialogue').classList.add('waiting');$('#dialogue').setAttribute('aria-disabled','true');$('#hint').textContent='Choose how the moment unfolds.';
 s.choices.forEach((c,i)=>{$('#choices').append(button(c.label,()=>choose(s,c), 'choice'));});$('#choices button').focus();
}
function choose(s,c){
 applyChoice(state,c);persist();$('#choices').replaceChildren();$('#dialogue').classList.remove('waiting');$('#dialogue').removeAttribute('aria-disabled');
 if(c.expression)(s.characters||[]).forEach(ch=>changeExpression(ch.id,c.expression));
 consequence=true;showLine({speaker:'Me',text:c.consequence});$('#dialogue').focus();
 pendingNext=c.nextSceneId||null;
}
function renderPhone(s){
 const again=s.id==='morningAgain', ending=again?ENDINGS[endingFor(state)]:null,copy=STORY.screenCopy[s.id];
 const notes=STORY.notifications.map((n,i)=>({...n,sender:again&&i===1?'Your overnight activity':n.sender,text:again?(i===0?copy.alarm:ending.messages[i-1]):n.text,preview:again?(i===0?'Time to wake up.':ending.messages[i-1]):n.preview}));
 scene.innerHTML=`<section class="phone-copy"><p class="eyebrow">${esc(copy.eyebrow)}</p><h2>${esc(copy.heading).replace(/\n/g,'<br> ')}</h2><p>${esc(copy.text)}</p><span class="small-note">Open each notification to read it.</span><div id="phoneNext"></div></section><div class="phone"><div class="phone-island"></div><div class="phone-status"><span>8:00</span><span>LTE ▰</span></div><div class="phone-clock">8:00<span>Tuesday, October 13</span></div><div id="notifications" class="notifications"></div><div class="phone-home"></div></div>`;
 $('#hint').textContent='Tap a notification. Discover the story.';const read=new Set();
 notes.forEach((n,i)=>later(()=>{
  const b=button('',()=>{if(!read.has(n.id)){read.add(n.id);b.classList.add('read','expanded');b.querySelector('.notification-preview').textContent=n.text;b.setAttribute('aria-expanded','true');audio.play(n.id==='alarm'?'select':'notification');}else{b.classList.toggle('expanded');b.querySelector('.notification-preview').textContent=b.classList.contains('expanded')?n.text:n.preview;}
   if(read.size===notes.length&&!$('#phoneNext').children.length){$('#phoneNext').append(button(again?'See what changed':'Take a breath',()=>setScene(s.nextSceneId)));$('#announcer').textContent='All notifications read. Continue when ready.';}
  },'notification');b.style.setProperty('--delay',`${i*.1}s`);b.setAttribute('aria-expanded','false');
  b.innerHTML=`<span class="app-icon">${n.icon==='clock'?'◷':n.icon==='loop'?'l':'t'}</span><span class="notification-body"><span class="app-label">${esc(n.app)} <span>now</span></span><strong>${esc(n.sender)}</strong><span class="notification-preview">${esc(n.preview)}</span></span><span class="unread-dot"></span>`;
  $('#notifications')?.append(b);audio.play(i===0?'alarm':'notification');
 },reduced()?0:i*450));
}
function renderRewind(s){
 const copy=STORY.screenCopy.rewind;
 scene.innerHTML=`<div class="rewind-screen"><p class="eyebrow">${esc(copy.eyebrow)}</p><h2>${esc(copy.heading).replace(/\n/g,'<br>')}</h2><p>${esc(copy.text)}</p><div id="rewindAction"></div><div id="rewindClock" aria-live="off">TUESDAY · 08:00</div></div>`;
 $('#rewindAction').append(button('Rewind Time',()=>{const b=$('#rewindAction button');b.disabled=true;b.textContent='Rewinding…';scene.classList.add('rewinding');audio.play('rewind');const stamps=copy.frames;stamps.forEach((t,i)=>later(()=>{$('#rewindClock').textContent=t.timestamp;$('#backdrop').style.backgroundImage=`url("${backgroundFor(t.background)}")`;},i*(reduced()?50:280)));later(()=>setScene(s.nextSceneId),reduced()?350:1950);}));
 $('#hint').textContent='A chance to revisit the moments before the post.';
}
function renderEditor(s){
 const clips=state.collectedClips;selectedClip=selectedClip&&clips.some(c=>c.id===selectedClip)?selectedClip:clips[0]?.id;
 scene.innerHTML=`<section class="editor-shell"><div class="editor-heading"><div><p class="eyebrow">THE FINAL CUT</p><h2>Before you post.</h2></div><span class="draft-label">LOOP / DRAFT</span></div><div class="editor-grid"><div class="editor-left"><div class="clip-screen" id="clipScreen"></div><div class="clip-strip" id="clipStrip"></div></div><div class="editor-right"><p class="field-label">YOUR CAPTION</p><div class="caption-options" id="captionOptions"></div><label for="caption" class="sr-only">Edit your post caption</label><textarea id="caption" maxlength="240" rows="3"></textarea><p class="editor-note">Review what is visible, who appears, and what your words imply.</p><div class="editor-actions" id="editorActions"></div></div></div></section>`;
 STORY.captions.forEach(c=>$('#captionOptions').append(button(c.label,()=>{state.captionId=c.id;state.selectedCaption=c.text;$('#caption').value=c.text;syncCaptions();persist();},'caption-option')));
 $('#caption').value=state.selectedCaption;$('#caption').oninput=e=>{state.selectedCaption=e.target.value;state.captionId='custom';syncCaptions();persist();};syncCaptions();
 $('#editorActions').append(button('Preview post',previewPost),button('Publish post',()=>publish(false),'secondary'),button('Save draft & sleep',()=>publish(true),'text-button'));
 renderClips();$('#hint').textContent='Inspect each clip. Your edit can change tomorrow.';
}
function syncCaptions(){scene.querySelectorAll('.caption-option').forEach((b,i)=>{b.setAttribute('aria-pressed',state.captionId===STORY.captions[i].id);});}
function renderClips(){
 const clips=state.collectedClips;$('#clipStrip').replaceChildren();
 clips.forEach(c=>{const included=state.publishedClips.includes(c.id),b=button(c.title,()=>{selectedClip=c.id;renderClips();},'clip-thumb');b.style.backgroundImage=`linear-gradient(0deg,#13213bea,transparent),url("${backgroundFor(c.background)}")`;b.classList.toggle('selected',selectedClip===c.id);b.classList.toggle('removed',!included);b.setAttribute('aria-pressed',selectedClip===c.id);b.innerHTML=`<span>${esc(c.title)}</span><small>${included?'Included':'Removed'}</small>`;$('#clipStrip').append(b);});
 const c=clips.find(c=>c.id===selectedClip),screen=$('#clipScreen');screen.replaceChildren();
 if(!c){screen.className='clip-screen empty';screen.innerHTML='<span class="empty-symbol">Ⅱ</span><h3>A day kept offline.</h3><p>No clips were recorded. You can save the evening as a draft.</p>';return;}
 screen.className='clip-screen';screen.style.backgroundImage=`linear-gradient(0deg,rgba(13,25,47,.95),rgba(13,25,47,.12)),url("${backgroundFor(c.background)}")`;
 screen.innerHTML=`<span class="clip-time">CLIP ${clips.indexOf(c)+1} / ${clips.length}</span><div class="clip-description"><h3>${esc(c.title)}</h3><p>${esc(c.detail)}</p><div id="toggleClip"></div></div>`;
 const included=state.publishedClips.includes(c.id);$('#toggleClip').append(button(included?'Remove from post':'Restore to post',()=>{state.publishedClips=included?state.publishedClips.filter(id=>id!==c.id):[...state.publishedClips,c.id];persist();renderClips();},'secondary'));
}
function openModal(title,html){$('#modalTitle').textContent=title;$('#modalBody').innerHTML=html;if(!modal.open)modal.showModal();}
function previewPost(){
 const clips=state.collectedClips.filter(c=>state.publishedClips.includes(c.id));
 openModal('Your post preview',`<p class="eyebrow">@ALEX.AT.ASTER · LOOP</p>${clips.length?clips.map(c=>`<div class="preview-clip" style="background-image:linear-gradient(0deg,#16243cc9,transparent),url('${backgroundFor(c.background)}')"><strong>${esc(c.title)}</strong><p>${esc(c.detail)}</p></div>`).join(''):'<p>No clips included. Your draft will stay offline.</p>'}<p class="preview-caption">${esc(state.selectedCaption)}</p><div id="previewActions"></div>`);
 $('#previewActions').append(button(clips.length?'Publish this post':'Save draft & sleep',()=>{modal.close();publish(!clips.length);}),button('Back to editing',()=>modal.close(),'secondary'));
}
function publish(draft){
 if(draft)state.publishedClips=[];
 state.decisions=state.decisions.filter(d=>d.scene!=='editor');state.decisions.push({id:draft?'draft':'publish',scene:'editor',label:draft?'Saved the vlog as a private draft.':`Published ${state.publishedClips.length} clip${state.publishedClips.length===1?'':'s'} after a final review.`});
 if(!draft&&!state.publishedClips.length){openModal('Nothing to publish','<p>Your post has no video clips. Restore a clip or save the draft for another day.</p><div id="emptyActions"></div>');$('#emptyActions').append(button('Save draft & sleep',()=>{modal.close();publish(true);}));return;}
 persist();setScene(STORY.scenes[currentId].nextSceneId);
}
function renderEnding(){
 const id=endingFor(state),e=ENDINGS[id],pub=publication(state);
 $('#backdrop').style.backgroundImage=`url("${e.illustration}")`;
 scene.innerHTML=`<section class="ending-shell"><p class="eyebrow">${esc(e.kicker)}</p><h2>${esc(e.title)}</h2><p class="ending-outcome">${esc(e.outcome)}</p><div class="ending-feedback"><p>${esc(e.feedback)}</p><p id="personalFeedback"></p></div><details><summary>The choices that brought you here</summary><ul>${state.decisions.map(d=>`<li>${esc(d.label)}</li>`).join('')}<li>${state.collectedClips.length-state.publishedClips.length} recorded clip(s) left out of the public post.</li><li>Caption: ${esc(state.selectedCaption)}</li></ul></details><blockquote>${esc(STORY.screenCopy.closing).replace(/\n/g,'<br>')}</blockquote><div class="ending-actions" id="endingActions"></div></section>`;
 const removed=state.collectedClips.filter(c=>c.risk&&!state.publishedClips.includes(c.id));
 $('#personalFeedback').textContent=removed.length?`Your final review kept ${removed.map(c=>c.title).join(' and ')} offline. That edit changed what the audience could see.`:id==='quiet'?'Your decision to keep this draft offline gave you time to review it.':state.coworkerTrust<0?'Even if footage is removed later, checking in with Maya can help repair trust.':'Each clip you included helped shape this morning.';
 $('#endingActions').append(button('Finish story',finish),button('Play again',()=>{consequence=false;pendingNext=null;start();},'secondary'));
 $('#hint').textContent='The next post starts with a pause.';
}
function finish(){
 if(!completed){completed=true;const detail={type:'viral-post:complete',version:1,ending:endingFor(state),decisions:clone(state.decisions)};window.dispatchEvent(new CustomEvent('viral-post:complete',{detail}));if(typeof window.onViralPostComplete==='function'){try{window.onViralPostComplete(detail);}catch(e){console.warn('Completion callback failed',e);}}if(window.parent!==window){window.parent.postMessage(detail,STORY.integration?.targetOrigin||'*');if(STORY.integration?.riseCompletion)window.parent.postMessage({type:'complete'},STORY.integration.targetOrigin||'*');}try{localStorage.removeItem('viral-post-save');}catch(e){}}
 openModal('Story complete','<p>You have finished <em>The Viral Post</em>.</p><p>Return to your course to continue.</p><p class="small-note">Before you post, pause. Check the frame, the people, the message, and the policy.</p><div id="finishActions"></div>');$('#finishActions').append(button('Review my ending',()=>modal.close()),button('Play again',()=>{modal.close();start();},'secondary'));
}
$('#historyBtn').onclick=()=>{openModal('Dialogue history',history.length?history.map(h=>`<article class="history-line"><small>${esc(h.chapter)} · ${esc(h.speaker)}</small><p>${esc(h.text)}</p></article>`).join(''):'<p>Your story hasn’t started yet.</p>');};
$('#settingsBtn').onclick=()=>{openModal('Make yourself comfortable',`<label class="setting-label" for="textSpeed">Text speed</label><select id="textSpeed"><option value="45">Relaxed</option><option value="26">Standard</option><option value="12">Quick</option><option value="0">Instant</option></select><p class="small-note">Space or Enter advances dialogue. Click while typing to reveal the full line. Motion follows your device’s reduced-motion setting.</p><div id="restartAction"></div>`);$('#textSpeed').value=settings.speed;$('#textSpeed').onchange=e=>{settings.speed=+e.target.value;saveSettings();};$('#restartAction').append(button('Restart story',()=>{openModal('Start a new story?','<p>This will replace your current playthrough.</p><div id="restartConfirm"></div>');$('#restartConfirm').append(button('Restart game',()=>{modal.close();consequence=false;pendingNext=null;start();}),button('Keep playing',()=>modal.close(),'secondary'));},'secondary'));};
$('#soundBtn').onclick=()=>{settings.sound=!settings.sound;saveSettings();soundLabel();audio.ambient(audio.mode||'music');if(settings.sound)audio.play('select');};
const viewport=$('#viewport');
if(viewport){
 const stage=$('#game'), fullscreenButton=$('#fullscreenBtn');
 const fit=()=>{
  const scale=Math.min(viewport.clientWidth/stage.offsetWidth,viewport.clientHeight/stage.offsetHeight);
  viewport.style.setProperty('--stage-scale',scale);
 };
 const syncFullscreen=()=>{
  const active=document.fullscreenElement===viewport;
  const label=active?'Exit fullscreen preview':'Enter fullscreen preview';
  fullscreenButton.textContent=active?'⛶ Exit fullscreen':'⛶ Fullscreen';
  fullscreenButton.title=label;
  fullscreenButton.setAttribute('aria-label',label);
  fullscreenButton.setAttribute('aria-pressed',String(active));
  fit();
 };
 new ResizeObserver(fit).observe(viewport);
 document.addEventListener('fullscreenchange',syncFullscreen);
 fullscreenButton.onclick=async()=>{
  try{
   if(document.fullscreenElement===viewport)await document.exitFullscreen();
   else if(viewport.requestFullscreen)await viewport.requestFullscreen();
   else throw new Error('unsupported');
  }catch(e){
   openModal('Fullscreen unavailable','<p>Your browser or course embed does not allow fullscreen. The game remains playable in this view.</p>');
  }
 };
 syncFullscreen();
}
$('#closeModal').onclick=()=>modal.close();
$('#homeLink').onclick=e=>{e.preventDefault();$('#settingsBtn').click();};
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
window.addEventListener('keydown',e=>{if(modal.open||/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(document.activeElement.tagName))return;if(e.code==='Space'||e.code==='Enter'){e.preventDefault();advance();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.ctx?.suspend();else if(settings.sound)audio.ctx?.resume();});
document.documentElement.style.setProperty('--office-background',`url("${backgroundFor('office')}")`);
soundLabel();setScene('title');
})();
