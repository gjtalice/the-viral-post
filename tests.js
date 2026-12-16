/* Browser-based regression checks. Open tests.html directly or over HTTP. */
(()=>{'use strict';
 const logic=window.ViralPostLogic,copy=x=>JSON.parse(JSON.stringify(x));
 let checks=0,combinations=0;const errors=[],counts={};
 function assert(ok,message){checks++;if(!ok)errors.push(message);}
 const chapters=['office','lunch','meeting'];
 for(const a of STORY.scenes.office.choices)for(const b of STORY.scenes.lunch.choices)for(const c of STORY.scenes.meeting.choices){
  const state=copy(STORY.initialState);[a,b,c].forEach(choice=>logic.applyChoice(state,choice));
  assert(state.decisions.length===3,'Three decisions recorded');
  assert(state.confidentialityRisk===(a.changes.confidentialityRisk||0),'Confidentiality state');
  assert(state.privacyRisk===(b.changes.privacyRisk||0),'Privacy state');
  assert(state.approvalStatus===c.changes.approvalStatus,'Approval state');
  assert(state.coworkerTrust===(b.changes.coworkerTrust||0),'Coworker trust state');
  for(let mask=0;mask<(1<<state.collectedClips.length);mask++)for(const caption of STORY.captions){
   const edited=copy(state);edited.publishedClips=edited.collectedClips.filter((_,i)=>mask&(1<<i)).map(x=>x.id);edited.selectedCaption=caption.text;
   const published=edited.collectedClips.filter(x=>edited.publishedClips.includes(x.id));
   const expected=!published.length?'quiet':published.some(x=>x.risk==='confidentiality')?'leak':published.some(x=>x.risk==='privacy')?'trust':published.some(x=>x.risk==='conduct')||caption.conductRisk>0?'crisis':'responsible';
   const actual=logic.endingFor(edited);assert(actual===expected,`${a.id}/${b.id}/${c.id}/${mask}/${caption.id}: ${actual} !== ${expected}`);counts[actual]=(counts[actual]||0)+1;combinations++;
   const restored=copy(edited);restored.publishedClips=restored.collectedClips.map(x=>x.id);assert(logic.publication(restored).publishedCount===restored.collectedClips.length,'Clip restore');
   assert(logic.endingFor(JSON.parse(JSON.stringify(edited)))===actual,'Save/restore round trip');
  }
 }
 Object.keys(ENDINGS).forEach(id=>assert(counts[id]>0,`Reachable ending: ${id}`));
 // Endings from a benign clip + a custom caption are explicit prototype pattern matching.
 const custom=copy(STORY.initialState);logic.applyChoice(custom,STORY.scenes.office.choices[1]);custom.selectedCaption='An official announcement: launch tomorrow.';assert(logic.endingFor(custom)==='crisis','Custom official caption');
 custom.selectedCaption='A calm cup of coffee.';assert(logic.endingFor(custom)==='responsible','Custom personal caption');
 custom.publishedClips=[];assert(logic.endingFor(custom)==='quiet','Zero clips always quiet');
 const protectedState=copy(STORY.initialState);logic.applyChoice(protectedState,STORY.scenes.office.choices[0]);logic.applyChoice(protectedState,STORY.scenes.lunch.choices[1]);protectedState.publishedClips=['lunch'];assert(logic.endingFor(protectedState)==='responsible','Removal changes leak to responsible');
 const conditional=STORY.scenes.meeting.dialogue.find(d=>d.when);assert(logic.match(conditional.when,{confidentialityRisk:2}),'Conditional dialogue true');assert(!logic.match(conditional.when,{confidentialityRisk:0}),'Conditional dialogue false');
 for(const s of Object.values(STORY.scenes)){
  if(s.nextSceneId)assert(!!STORY.scenes[s.nextSceneId],`Transition ${s.id} -> ${s.nextSceneId}`);
  (s.choices||[]).forEach(c=>{if(c.nextSceneId)assert(!!STORY.scenes[c.nextSceneId],`Choice branch ${c.id}`);assert(!!c.consequence,`Consequence ${c.id}`);});
  (s.characters||[]).forEach(c=>assert(!!CHARACTERS[c.id]?.expressions[c.expression],`Sprite expression ${c.id}/${c.expression}`));
 }
 document.querySelector('#results').innerHTML=`<h2 class="pass">${errors.length?'FAIL':'PASS'} · ${checks} checks</h2><p>${combinations} decision / clip-edit / caption combinations across all 27 chapter paths.</p><pre>${Object.entries(counts).map(([id,n])=>`${ENDINGS[id].title}: ${n} reachable combinations`).join('\n')}</pre>${errors.length?`<pre>${errors.join('\n')}</pre>`:'<p>All five endings reachable. State tracking, clip restoration, conditional dialogue, save serialization, custom captions, and scene links verified.</p>'}`;
 window.TEST_RESULTS={passed:!errors.length,checks,combinations,counts,errors};
})();
