/* EDITABLE PROTOTYPE COPY. All people, apps, company and events are fictional.
   Scene schema: id, type, chapterTitle, timestamp, location, background,
   characters:[{id,position,expression}], dialogue:[{speaker,text,when?,elseText?}],
   choices:[{id,label,consequence,changes,clip,nextSceneId?}], nextSceneId,
   soundEffects, transition. Conditions use {variable, operator, value}. */
window.STORY = {
 backgrounds:{office:'assets/backgrounds/office.svg',bedroom:'assets/backgrounds/bedroom.svg',cafeteria:'assets/backgrounds/cafeteria.svg',meeting:'assets/backgrounds/meeting.svg',home:'assets/backgrounds/home.svg'},
 integration:{riseCompletion:true,targetOrigin:'*'},
 audio:{music:null,office:null,alarm:null,notification:null,select:null,rewind:null},
 screenCopy:{
  morning:{eyebrow:'SOMETHING HAPPENED WHILE YOU SLEPT.',heading:'Good\nmorning.',text:'My phone won’t stop lighting up. Last night’s vlog was only meant to be a glimpse of my day.'},
  morningAgain:{eyebrow:'THE SAME TIME. A DIFFERENT STORY.',heading:'Morning,\nagain.',text:'I reach for my phone. This time, what will I find?',alarm:'8:00 AM. Same room. Same alarm. A different morning.'},
  rewind:{eyebrow:'EVERY POST HAS A BEFORE.',heading:'What if you could\ngo back 24 hours?',text:'Same day. Different decisions.',frames:[{timestamp:'TUESDAY · 08:00',background:'bedroom'},{timestamp:'TUESDAY · 02:16',background:'home'},{timestamp:'MONDAY · 21:00',background:'home'},{timestamp:'MONDAY · 15:00',background:'meeting'},{timestamp:'MONDAY · 12:30',background:'cafeteria'},{timestamp:'MONDAY · 09:00',background:'office'}]},
  closing: "You can't always rewind time.\nBut you can always pause before you post."
 },
 captionRiskPatterns:['#official','you heard it here first','big news at aster','official.{0,20}(launch|announcement)','(launch|announce).{0,20}(tomorrow|monday|tuesday|next week)'],
 initialState:{confidentialityRisk:0,privacyRisk:0,professionalConductRisk:0,approvalStatus:'not-requested',coworkerTrust:0,collectedClips:[],publishedClips:[],selectedCaption:'A little life between the deadlines.',captionId:'personal',decisions:[]},
 title:{eyebrow:'ONE POST. A DIFFERENT TOMORROW.',subtitle:'Yesterday, it was just a workplace vlog.\nThis morning, everyone has seen it.',duration:'An interactive story · about 5 minutes'},
 notifications:[
  {id:'alarm',app:'CLOCK',sender:'Morning alarm',icon:'clock',text:'8:00 AM. A new day. Or so I thought.',preview:'Time to wake up.'},
  {id:'viral',app:'LOOP',sender:'Your vlog is taking off',icon:'loop',text:'128,400 views. 2,106 new followers. People are sharing your day at Aster Labs.',preview:'128.4K views overnight.'},
  {id:'manager',app:'THREAD',sender:'Jules · Team lead',icon:'message',text:'Can we talk before stand-up? There’s something in your video we need to discuss.',preview:'Can we talk before stand-up?'},
  {id:'coworker',app:'THREAD',sender:'Maya · Design',icon:'message',text:'I didn’t realize that moment would be online. Please call me.',preview:'I didn’t realize…'},
  {id:'follower',app:'LOOP',sender:'@pixelobserver',icon:'loop',text:'Wait. Is that an unreleased product on the screen behind you?',preview:'Wait. Is that an unreleased…'}
 ],
 captions:[{id:'personal',label:'Keep it personal',text:'A little life between the deadlines.',conductRisk:0},{id:'official',label:'Make a big announcement',text:'Big news at Aster Labs. You heard it here first. #Official',conductRisk:2},{id:'reflective',label:'Keep it reflective',text:'A day of small moments. Shared with care.',conductRisk:0}],
 scenes:{
 morning:{id:'morning',type:'phone',chapterTitle:'The morning after',timestamp:'TUESDAY · 8:00 AM',location:'Bedroom',background:'bedroom',nextSceneId:'rewind',transition:'fade',soundEffects:'alarm'},
 rewind:{id:'rewind',type:'rewind',chapterTitle:'A second chance',timestamp:'24 HOURS EARLIER',location:'',background:'bedroom',nextSceneId:'office',transition:'rewind',soundEffects:'rewind'},
 office:{id:'office',type:'dialogue',chapterTitle:'The morning routine',timestamp:'MONDAY · 9:00 AM',location:'Aster Labs · Office',background:'office',characters:[{id:'maya',position:'right',expression:'warm'}],
 dialogue:[{speaker:'Me',text:'Coffee, badge, camera. A few clips of my day should make a good vlog.'},{speaker:'Maya',text:'Morning! We’re setting up the prototype demo. There are some unreleased screens around.'},{speaker:'Me',text:'The light by my desk is perfect. What do I put in the frame?'}],
 choices:[
 {id:'desk',label:'Film my desk with the demo in the background.',changes:{confidentialityRisk:2},clip:{id:'office',title:'Desk-side morning',detail:'A prototype dashboard and internal roadmap are readable behind your coffee.',risk:'confidentiality',level:2,background:'office'},consequence:'The shot looks effortless. Behind me, a dashboard flickers into focus.'},
 {id:'coffee',label:'Turn away from the screens. Film my coffee.',changes:{confidentialityRisk:0},clip:{id:'office',title:'Coffee, close up',detail:'A close-up of your coffee. No screens, documents, badges or people are visible.',risk:null,level:0,background:'office'},consequence:'I tighten the frame. Just coffee, window light, and the start of a day.'},
 {id:'no-office',label:'Put the camera away for the morning.',changes:{confidentialityRisk:0},consequence:'Some moments can stay off-camera. I get to work.'}],nextSceneId:'lunch',soundEffects:'office',transition:'fade'},
 lunch:{id:'lunch',type:'dialogue',chapterTitle:'The lunch break',timestamp:'MONDAY · 12:30 PM',location:'Office cafeteria',background:'cafeteria',characters:[{id:'maya',position:'right',expression:'neutral'}],
 dialogue:[{speaker:'Me',text:'At lunch, Maya tells a story that makes the whole table laugh.'},{speaker:'Maya',text:'It’s been a long week. This is exactly the break I needed.'},{speaker:'Me',text:'This would be a great moment for the vlog. I lift my phone.'}],
 choices:[
 {id:'candid',label:'Capture the moment without interrupting.',changes:{privacyRisk:2,coworkerTrust:-2},expression:'concerned',clip:{id:'lunch',title:'The lunch-table story',detail:'Maya is clearly identifiable, sharing a personal story. You did not ask permission.',risk:'privacy',level:2,background:'cafeteria'},consequence:'Maya notices the camera. “Was that recording?” Her smile fades.'},
 {id:'consent',label:'Ask Maya if she wants to be in the vlog.',changes:{privacyRisk:0,coworkerTrust:2},expression:'warm',clip:{id:'lunch',title:'A wave from Maya',detail:'Maya agreed to this short wave for your public vlog. Her personal story is not included.',risk:null,level:0,background:'cafeteria'},consequence:'“A quick wave is fine,” Maya says. “Just leave the story out.” I record only the wave.'},
 {id:'no-lunch',label:'Leave my phone down and enjoy lunch.',changes:{privacyRisk:0,coworkerTrust:1},expression:'warm',consequence:'The conversation carries on. I’m glad to be part of it.'}],nextSceneId:'meeting',soundEffects:'office',transition:'fade'},
 meeting:{id:'meeting',type:'dialogue',chapterTitle:'The big news',timestamp:'MONDAY · 3:00 PM',location:'Meeting room',background:'meeting',characters:[{id:'jules',position:'right',expression:'neutral'},{id:'maya',position:'left',expression:'neutral'}],
 dialogue:[{speaker:'Jules',text:'The launch is moving ahead. The details stay internal until our announcement is approved.'},{speaker:'Maya',text:'And please check the background if you filmed this morning.',when:{variable:'confidentialityRisk',operator:'gt',value:0},elseText:'Thanks for being thoughtful with the camera today.'},{speaker:'Me',text:'A launch-day teaser could be my best clip. There’s still time to ask.'}],
 choices:[
 {id:'teaser',label:'Record a launch teaser. Keep the details vague.',changes:{professionalConductRisk:2,approvalStatus:'not-requested'},expression:'concerned',clip:{id:'meeting',title:'An inside look',detail:'Your teaser implies an official launch announcement. A launch date is visible on the meeting screen. It has not been approved.',risk:'conduct',level:2,background:'meeting'},consequence:'“Let’s keep that internal,” Jules says. The teaser is already in my camera roll.'},
 {id:'approval',label:'Ask what I’m allowed to share publicly.',changes:{professionalConductRisk:0,approvalStatus:'approved'},expression:'warm',clip:{id:'meeting',title:'The approved exterior',detail:'Jules approved this exterior-only shot. It contains no launch details, meeting audio or internal screens.',risk:null,level:0,background:'office'},consequence:'Jules checks the approved guidance. “The exterior shot is cleared. No launch hints or internal footage.”'},
 {id:'no-meeting',label:'Keep the news offline. Focus on the meeting.',changes:{professionalConductRisk:0,approvalStatus:'not-needed'},consequence:'The camera stays away. I jot down the launch tasks instead.'}],nextSceneId:'editor',soundEffects:'office',transition:'fade'},
 editor:{id:'editor',type:'editor',chapterTitle:'Before you post',timestamp:'MONDAY · 9:00 PM',location:'Home',background:'home',nextSceneId:'morningAgain',transition:'fade',soundEffects:'music'},
 morningAgain:{id:'morningAgain',type:'phone',chapterTitle:'The morning after, again',timestamp:'TUESDAY · 8:00 AM',location:'Bedroom',background:'bedroom',nextSceneId:'ending',transition:'fade',soundEffects:'alarm'},
 ending:{id:'ending',type:'ending',chapterTitle:'A different tomorrow',timestamp:'TUESDAY · 8:05 AM',location:'',background:'bedroom',transition:'fade'}
 }
};
