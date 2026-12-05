/* Training lab: short sessions (5, 15, 30 minutes) of drills on scenarios she has not seen, per skill.
   Data in labdata.js (LAB). Six mastery levels per skill are computed from evidence:
   1 recognise, 2 understand (quiz questions), 3 apply (practice with a given mechanism), 4 create alone,
   5 improvise (a twist mid-drill), 6 advanced mastery (the combined challenge, not built yet).
   State: S.tr={n,h:[drill],cur:{len,i,list:[drill]},met:{mechId:date}}. A drill is credited from her own self-check;
   the lab never claims the text would perform. */
const LABLV=['עוד לא התחלת','זיהוי','הבנה','יישום','יצירה עצמאית','אלתור והסתגלות','שליטה מתקדמת'];
const LABT={apply:'יישום',create:'יצירה עצמאית',twist:'אלתור'};
const LABGOAL={curio:['views','reply'],views:['views'],story:['close','views','auth'],bond:['close','reply'],trust:['auth'],desire:['sell'],sell:['sell'],cta:['sell','reply'],dm:['sell','reply']};
const labOn=()=>typeof LAB!=='undefined'&&LAB.sk;
const labSt=()=>{const l=S.tr=S.tr||{};l.h=l.h||[];l.met=l.met||{};l.n=l.n||0;return l};
const labSks=()=>SKL.filter(s=>LAB.sk[s.k]);
const labPass=d=>d.c&&d.c.filter(Boolean).length>=3;
const labRnd=seed=>{let x=(seed*2654435761)>>>0;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}};
function labEv(k){const s=SKL.find(z=>z.k===k),v=gSkill(s),g=gSt(),h=labSt().h.filter(d=>d.sk===k&&d.done);
 let spot=v.ok;for(const gm of['battle','cut'])for(const it of GD[gm])if(it.sk===k&&((g.play[gm]||{})[it.id]||{}).best>0)spot++;
 const ap=Math.min(5,g.prac[k]||0)+h.filter(d=>d.type==='apply'&&labPass(d)).length,cr=h.filter(d=>d.type==='create'&&labPass(d)).length,tw=h.filter(d=>d.type==='twist'&&labPass(d)),twb=new Set(tw.map(d=>d.biz||d.mine)).size;
 return{spot,tested:v.tested,ok:v.ok,ap,cr,tw:tw.length,twb,n:h.length}}
function labLevel(k){const e=labEv(k),can=labOn()&&!!LAB.sk[k];let lv=0,next='';
 if(e.spot>=3){lv=1;if(e.tested>=6&&e.ok/e.tested>=.7){lv=2;if(e.ap>=2){lv=3;if(e.cr>=2){lv=4;if(e.tw>=2&&e.twb>=2)lv=5}}}}
 next=[`לזהות נכון שלוש פעמים, במבחן או במשחק (יש ${e.spot}).`,`לענות נכון על 70% לפחות משש שאלות בתחום (ענית על ${e.tested}, נכון על ${e.ok}).`,`שני תרגולי יישום שעברו בדיקה עצמית (יש ${e.ap}).`,can?`שני אימוני יצירה עצמאית בתרחיש חדש (יש ${e.cr}).`:'בתחום הזה האימונים במעבדה עוד לא נבנו.',can?`שני אימוני אלתור, בשני עסקים שונים (יש ${e.tw}).`:'בתחום הזה האימונים במעבדה עוד לא נבנו.','אתגר המאסטרי המשולב. הוא עוד לא נבנה, ולכן הרמה הזאת עדיין סגורה לכולן.'][lv]||'';
 return{lv,next,e,can}}
const labPips=lv=>`<span class="lb-pips" role="img" aria-label="רמה ${lv} מתוך 6">${[1,2,3,4,5,6].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</span>`;
function labLadder(k){const L=labLevel(k);return`<div class="lb-ladder"><h4>שש רמות השליטה</h4><ol>${LABLV.slice(1).map((t,i)=>`<li class="${i+1<=L.lv?'on':i===L.lv?'nx':''}"><b>${i+1}</b>${t}</li>`).join('')}</ol>${L.lv<6?`<p class="mini"><strong>כדי לעלות ל"${LABLV[L.lv+1]}":</strong> ${L.next}</p>`:''}${L.can&&labOn()?`<button type="button" class="btn sm acc" data-act="lb-one" data-sk="${k}">אימון אחד בתחום הזה</button>`:''}</div>`}

/* ---------- building a session ---------- */
function labMake(k,forceType){const l=labSt(),R=labRnd(++l.n*7919+17),pick=a=>a[Math.floor(R()*a.length)],D=LAB.sk[k],L=labLevel(k),past=l.h.filter(d=>d.sk===k&&d.done),last=past[past.length-1];
 const pc=t=>past.filter(z=>z.type===t&&labPass(z)).length;let type=forceType||(pc('create')>=2?'twist':pc('apply')>=2?'create':'apply');if(!forceType&&last&&!labPass(last))type=last.type;
 const recent=l.h.slice(-10).map(d=>d.biz),bizs=LAB.biz.filter(b=>!recent.includes(b.id)),useMine=R()<.25,goal=pick(LABGOAL[k]||['sell']);
 const seen=past.map(d=>d.mech),fresh=D.mech.filter(m=>!seen.includes(m.id)),m1=last&&!labPass(last)&&type==='apply'?D.mech.find(m=>m.id===last.mech)||pick(D.mech):pick(fresh.length?fresh:D.mech),others=D.mech.filter(m=>m.id!==m1.id),m2=pick(others.filter(m=>!seen.includes(m.id)).length?others.filter(m=>!seen.includes(m.id)):others);
 const d={id:'d'+l.n,sk:k,type,goal,mech:m1.id,d:gToday(),step:0,t:['','']};
 if(useMine)d.mine=pick(LAB.mine).id;else{d.biz=pick(bizs.length?bizs:LAB.biz).id;d.sit=pick(LAB.sit).id}
 if(type==='create'){if(R()<.5){d.mech2=m2.id}else{const og=LAB.goals.map(g=>g.k).filter(g=>g!==goal);d.goal2=pick(og)}}
 if(type==='twist')d.twist=pick(LAB.twist).id;
 if(last&&last.c){const miss=last.c.findIndex(x=>!x);if(miss>=0)d.focus=miss}
 return d}
function labStart(len,only){const l=labSt(),n=only?1:len===5?1:len===15?2:4,sks=labSks().map(s=>({k:s.k,lv:labLevel(s.k).lv,last:Math.max(-1,...l.h.map((d,i)=>d.sk===s.k?i:-1))})).sort((a,b)=>a.lv-b.lv||a.last-b.last);
 const list=[];if(only)list.push(labMake(only));else for(let i=0;i<n;i++){const s=sks[i%sks.length];list.push(labMake(s.k,len===5?'apply':i===1?'create':i===2?'twist':null))}
 l.cur={len:only?0:len,i:0,list};save()}
const labD=()=>{const c=labSt().cur;return c&&c.list[c.i]};
const labMech=id=>{for(const k in LAB.sk){const m=LAB.sk[k].mech.find(z=>z.id===id);if(m)return m}return null};
const labGoal=k=>LAB.goals.find(g=>g.k===k)||{t:k,d:''};

/* ---------- views ---------- */
function labScen(d){if(d.mine){const m=LAB.mine.find(z=>z.id===d.mine);return`<div class="lb-scen"><span class="lb-tag">מהעולם שלך · תרחיש אפשרי, לא משהו שקרה</span><p>${esc(m.t)}</p><dl><dt>המטרה</dt><dd><strong>${esc(labGoal(d.goal).t)}.</strong> ${esc(labGoal(d.goal).d)}</dd></dl></div>`}
 const b=LAB.biz.find(z=>z.id===d.biz),s=LAB.sit.find(z=>z.id===d.sit);return`<div class="lb-scen"><span class="lb-tag">עסק בדוי · תרחיש שעוד לא ראית</span><dl><dt>העסק</dt><dd>${esc(b.t)}</dd><dt>מה מקדמים</dt><dd>${esc(b.p)}</dd><dt>הקהל</dt><dd>${esc(b.a)}</dd><dt>מה עוצר אותן</dt><dd>${esc(b.h)}</dd><dt>מה קורה היום</dt><dd>${esc(s.t)}</dd><dt>המטרה</dt><dd><strong>${esc(labGoal(d.goal).t)}.</strong> ${esc(labGoal(d.goal).d)}</dd></dl></div>`}
const labMechCard=(m,full)=>`<div class="lb-mech"><span class="lb-tag">מנגנון</span><strong>${esc(m.n)}</strong><p>${esc(m.how)}</p>${full?`<dl><dt>מתי זה מתאים</dt><dd>${esc(m.when)}</dd><dt>מתי זה לא עובד</dt><dd>${esc(m.not)}</dd><dt>עם מה זה מתנגש</dt><dd>${esc(m.clash)}</dd></dl>`:`<p class="mini"><strong>מתי:</strong> ${esc(m.when)}</p>`}</div>`;
const labPrev=t=>{const fr=String(t||'').split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,5),bg=['ink','pink','blue','tan','ink'];return fr.length&&typeof mlFrame==='function'?`<div class="ml-strip n${Math.max(3,fr.length)} lb-prev">${fr.map((x,i)=>`<div class="ml-sf"><b>${i+1}</b>${mlFrame({bg:bg[i],text:x},{n:fr.length,i,cls:'mini'})}</div>`).join('')}</div>`:''};
const labWrite=(d,i,label)=>`<div class="field"><label for="lb-t${i}">${label}</label><textarea id="lb-t${i}" data-lbw="${i}" rows="4" placeholder="כל שורה היא פריים">${esc(d.t[i]||'')}</textarea></div><div id="lb-prev${i}">${labPrev(d.t[i])}</div>`;
function vLabDrill(){const l=labSt(),c=l.cur,d=labD(),D=LAB.sk[d.sk],m1=labMech(d.mech),m2=d.mech2&&labMech(d.mech2),ok0=(d.t[0]||'').trim().length>=15,ok1=(d.t[1]||'').trim().length>=15;
 const bar=`<div class="ml-bar"><button type="button" class="ml-x" data-act="lb-quit" aria-label="יציאה מהאימון">${ico('<path d="M6 6l12 12M18 6L6 18"/>',20)}</button><div class="ml-dots">${c.list.map((z,i)=>`<i class="${i<c.i?'d':i===c.i?'c':''}"></i>`).join('')}</div><span>${skT(d.sk)} · ${LABT[d.type]}</span></div>`;
 const mentor=t=>typeof mlMentor==='function'?mlMentor(t):`<p>${t}</p>`;let body='',nav='';
 if(d.step===0){body=`${mentor(d.type==='apply'?'קודם את, אחר כך נבדוק. יש לך מנגנון אחד לעבוד איתו.':'בלי רמזים הפעם. את בוחרת איך.')}${labScen(d)}<h2 class="ml-q">${esc(D.task)}</h2>${d.focus!=null?`<p class="lb-focus"><strong>שימי לב הפעם:</strong> ${esc(D.crit[d.focus])}</p>`:''}${d.type==='apply'?labMechCard(m1):''}${labWrite(d,0,'מה את כותבת?')}`;
  nav=`<button type="button" class="btn ${ok0?'acc':'ghost'}" data-act="lb-next" data-need="0" ${ok0?'':'disabled'}>${d.type==='apply'?'לבדיקה':'כתבתי, הלאה'}</button>`}
 else if(d.step===1){const ask=d.type==='twist'?`<div class="lb-twist"><span class="lb-tag">משהו השתנה</span><strong>${esc(LAB.twist.find(z=>z.id===d.twist).t)}</strong></div>${mentor('אותו תרחיש, תנאים חדשים. מה את משנה?')}`:m2?`${mentor('עכשיו אותה משימה, בדרך אחרת.')}${labMechCard(m2)}`:`${mentor('עכשיו אותו תרחיש בדיוק, עם מטרה אחרת.')}<div class="lb-twist"><span class="lb-tag">המטרה החדשה</span><strong>${esc(labGoal(d.goal2).t)}</strong><p>${esc(labGoal(d.goal2).d)}</p></div>`;
  body=`${ask}<details class="ml-deep"><summary>התרחיש ומה שכתבת קודם</summary><div>${labScen(d)}<p class="lb-mine">${esc(d.t[0]).replace(/\n/g,'<br>')}</p></div></details>${labWrite(d,1,d.type==='twist'?'הגרסה החדשה שלך':'הגרסה השנייה שלך')}`;
  nav=`<button type="button" class="btn ${ok1?'acc':'ghost'}" data-act="lb-next" data-need="1" ${ok1?'':'disabled'}>לבדיקה</button>`}
 else if(d.step===2){const two=d.type==='create',fin=d.type==='twist'?1:two&&d.pick===1?1:0,cl=two&&d.goal2?(LAB.goalClash||[]).find(z=>(z.a===d.goal&&z.b===d.goal2)||(z.b===d.goal&&z.a===d.goal2)):null;
  body=`${two?`${mentor(d.goal2?'שתי מטרות, שתי גרסאות. מה השתנה ביניהן?':'שתי דרכים לאותה מטרה. איזו מתאימה יותר לתרחיש הזה?')}<div class="lb-two">${[0,1].map(i=>`<button type="button" class="lb-ver${d.pick===i?' on':''}" data-act="lb-pick" data-i="${i}"><b>${i?'ב':'א'}</b><span>${esc(d.t[i]).replace(/\n/g,'<br>')}</span></button>`).join('')}</div>${d.goal2?`<div class="field"><label for="lb-why">במשפט אחד: מה ויתרת בגרסה ב כדי להשיג את המטרה החדשה?</label><input id="lb-why" data-lbwhy value="${esc(d.why||'')}"></div>${cl?`<details class="ml-deep"><summary>${esc(labGoal(d.goal).t)} מול ${esc(labGoal(d.goal2).t)}: מתי הן מתנגשות?</summary><div><p>${esc(cl.t)}</p></div></details>`:''}<p class="mini">הבדיקה למטה היא על גרסה א, זאת שנכתבה למטרה המקורית.</p>`:`<div class="field"><label for="lb-why">הקישי על הגרסה שמתאימה יותר, ובמשפט אחד: למה?</label><input id="lb-why" data-lbwhy value="${esc(d.why||'')}"></div>`}`:mentor('עכשיו את הבודקת. לפני שמישהו אחר אומר לך משהו.')}
  <h2 class="ml-q">בדיקה עצמית${two&&!d.goal2&&d.pick!=null?' של גרסה '+(d.pick?'ב':'א'):''}</h2><div class="lb-mine">${esc(d.t[d.goal2?0:fin]).replace(/\n/g,'<br>')}</div>
  <div class="lb-crit">${D.crit.map((q,i)=>`<div class="lb-cr"><p>${esc(q)}</p><div><button type="button" class="${d.c&&d.c[i]===true?'on y':''}" data-act="lb-c" data-i="${i}" data-v="1">כן</button><button type="button" class="${d.c&&d.c[i]===false?'on n':''}" data-act="lb-c" data-i="${i}" data-v="0">עוד לא</button></div></div>`).join('')}</div>
  <p class="mini">זו ההערכה שלך לטקסט, לא תחזית. איך זה יעבוד בפועל יודעים רק מהנתונים של סטורי שעלה.</p>`;
  const all=d.c&&D.crit.every((q,i)=>d.c[i]!=null)&&(!two||d.goal2||d.pick!=null);nav=`<button type="button" class="btn ${all?'acc':'ghost'}" data-act="lb-fin" ${all?'':'disabled'}>סיימתי לבדוק</button>`}
 else{const pass=labPass(d),miss=D.crit.filter((q,i)=>!d.c[i]),L=labLevel(d.sk),ms=[m1,m2].filter(Boolean);
  body=`${mentor(pass?'עבר. ועכשיו החלק שרוב האנשים מדלגים עליו.':'לא נורא. בדיוק בשביל זה מתאמנות.')}<div class="lb-res ${pass?'ok':''}"><strong>${d.c.filter(Boolean).length} מתוך ${D.crit.length} בבדיקה שלך</strong><span>${skT(d.sk)} · ${LABT[d.type]}${d.pts?' · '+d.pts+' נקודות ניסיון':''}</span>${labPips(L.lv)}<span>רמה ${L.lv}: ${LABLV[L.lv]}</span></div>
  ${miss.length?`<div class="lb-miss"><span class="lb-tag">מה לחזק בפעם הבאה</span>${miss.map(q=>`<p>${esc(q)}</p>`).join('')}</div>`:''}
  ${ms.length&&d.type!=='twist'||d.type==='apply'?`<h2 class="ml-q">מה כדאי לדעת על ${ms.length>1?'המנגנונים האלה':'המנגנון הזה'}</h2>${ms.map(m=>labMechCard(m,true)).join('')}`:`<details class="ml-deep"><summary>מנגנון אחד שהיה יכול להתאים כאן</summary><div>${labMechCard(m1,true)}</div></details>`}
  <div class="row"><button type="button" class="btn sm ghost" data-act="lb-note">${d.noted?'נשמר במחברת':'לשמור את מה שכתבתי במחברת'}</button><button type="button" class="btn sm needs-ai" data-act="lb-fb">דעה שנייה מהמנטור</button></div><div class="ai" id="lb-fb-out" ${d.fb?'':'hidden'}>${d.fb?'<div class="ai-txt">'+md(d.fb)+'</div>':''}</div>`;
  nav=`<button type="button" class="btn acc" data-act="lb-go">${c.i<c.list.length-1?'לאימון הבא':'לסיום'}</button>`}
 return`<article class="ml lb" id="ml-top">${bar}${body}<div class="ml-nav">${d.step>0&&d.step<3?'<button type="button" class="btn ghost" data-act="lb-back">חזרה</button>':''}${nav}</div></article>`}
function vLab(){if(!labOn())return'<div class="sk-page"><h1>מעבדת האימון</h1><p class="lede">תוכן האימונים עוד לא נטען.</p></div>';const l=labSt();document.body.classList.toggle('ml-on',!!l.cur);if(l.cur&&labD())return vLabDrill();
 const done=l.h.filter(d=>d.done),today=done.filter(d=>d.d===gToday()).length,met=Object.keys(l.met).length,tot=Object.values(LAB.sk).reduce((n,s)=>n+s.mech.length,0);
 return`<div class="sk-page lb-home"><div class="sk-eb">${done.length?done.length+' אימונים עד היום'+(today?' · '+today+' היום':''):'אימון ראשון'}</div><h1>מעבדת האימון</h1><p class="lede">כל אימון הוא תרחיש שעוד לא ראית: עסק, קהל, מטרה. את כותבת, בודקת את עצמך, ורק אז רואה מה עומד מאחורי זה.</p>
 <div class="lb-len">${[[5,'אימון אחד, עם מנגנון נתון'],[15,'שני אימונים, לפי הרמה שלך'],[30,'ארבעה אימונים, כולל אלתור']].map(([n,t])=>`<button type="button" class="lb-go" data-act="lb-start" data-len="${n}"><b>${n}</b><span>דקות</span><em>${t}</em></button>`).join('')}</div>
 <p class="mini">האימונים נבחרים לפי התחומים שבהם הרמה שלך הכי נמוכה, ולפי מה שפספסת בפעם הקודמת. הזמנים הם הערכה.</p>
 <h2 class="sk-h" style="margin-top:26px">הרמה שלך בכל מיומנות</h2><div class="lb-sks">${SKL.map(s=>{const L=labLevel(s.k);return`<button type="button" class="lb-sk" data-act="lb-sk" data-sk="${s.k}" aria-expanded="${MLU.lsk===s.k}"><span><strong>${s.t}</strong><em>${LABLV[L.lv]}</em></span>${labPips(L.lv)}</button>${MLU.lsk===s.k?labLadder(s.k):''}`}).join('')}</div>
 <p class="mini">רמות 1 עד 3 נבנות ממבחנים, ממשחקים ומתרגול. רמות 4 ו-5 נבנות רק כאן, בתרחישים חדשים. רמה 6 תיפתח עם אתגרי המאסטרי.</p>
 <h2 class="sk-h" style="margin-top:26px">המנגנונים שפגשת</h2><p class="mini">${met} מתוך ${tot}. מנגנון נפתח כאן אחרי שהתאמנת איתו.</p>${labSks().map(s=>{const ms=LAB.sk[s.k].mech.filter(m=>l.met[m.id]);return ms.length?`<details class="ml-deep lb-lib"><summary>${s.t} · ${ms.length} מתוך ${LAB.sk[s.k].mech.length}</summary><div>${ms.map(m=>labMechCard(m,true)).join('')}</div></details>`:''}).join('')}
 ${done.length?`<h2 class="sk-h" style="margin-top:26px">מה השתנה</h2><p class="mini">האימון הראשון והאחרון שלך בכל תחום, זה לצד זה.</p>${labSks().map(s=>{const hs=done.filter(d=>d.sk===s.k);if(hs.length<1)return'';const a=hs[0],b=hs[hs.length-1],row=d=>`<div><span class="lb-tag">${d.d} · ${LABT[d.type]} · ${d.c.filter(Boolean).length} מתוך ${d.c.length}</span><p>${esc(d.t[d.type==='twist'||d.pick===1?1:0]).replace(/\n/g,'<br>')}</p></div>`;return`<details class="ml-deep lb-lib"><summary>${s.t} · ${hs.length} אימונים</summary><div class="lb-cmp">${row(a)}${hs.length>1?row(b):''}</div></details>`}).join('')}`:''}</div>`}
function labRe(top){const y=scrollY;$('#view').innerHTML=vLab();scrollTo(0,top?0:y)}
function labHomeCard(){if(!labOn())return'';const l=labSt(),n=l.h.filter(d=>d.done&&d.d===gToday()).length;return`<section class="sk-card lb-card"><span class="sk-eb">מעבדת האימון${n?' · '+n+' אימונים היום':''}</span><h2>${l.cur?'יש לך אימון פתוח':'כמה זמן יש לך היום?'}</h2>${l.cur?'<a class="btn sk-go" href="#train">להמשיך את האימון</a>':`<div class="lb-len sm">${[5,15,30].map(n=>`<button type="button" class="lb-go" data-act="lb-start" data-len="${n}"><b>${n}</b><span>דקות</span></button>`).join('')}</div>`}<a class="sk-link" href="#train">לרמות השליטה שלי</a></section>`}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-act^="lb-"]');if(!b||b.disabled||!labOn())return;const a=b.dataset.act,l=labSt(),d=labD();let top=true;
 switch(a){
 case'lb-start':labStart(+b.dataset.len);if(route()!=='train'){location.hash='train';return}break;
 case'lb-one':labStart(0,b.dataset.sk);if(route()!=='train'){location.hash='train';return}break;
 case'lb-sk':MLU.lsk=MLU.lsk===b.dataset.sk?null:b.dataset.sk;top=false;break;
 case'lb-quit':l.cur=null;break;
 case'lb-back':d.step=Math.max(0,d.step-1);break;
 case'lb-next':d.step=d.type==='apply'?2:d.step+1;break;
 case'lb-pick':d.pick=+b.dataset.i;top=false;break;
 case'lb-c':d.c=d.c||[];d.c[+b.dataset.i]=b.dataset.v==='1';top=false;break;
 case'lb-fin':{d.step=3;d.done=1;[d.mech,d.mech2].filter(Boolean).forEach(id=>{if(!l.met[id])l.met[id]=gToday()});const paid=l.h.filter(z=>z.done&&z.d===d.d&&z.pts>3).length,base=labPass(d)?(d.type==='apply'?8:15):3;d.pts=paid>=6?0:gAward('lab:'+d.id,base,labPass(d)?d.sk:null);if(!l.h.includes(d))l.h.push(d);break}
 case'lb-go':if(l.cur.i<l.cur.list.length-1)l.cur.i++;else l.cur=null;break;
 case'lb-note':if(!d.noted){S.notes=S.notes||[];S.notes.unshift({id:'lb'+Date.now(),t:d.t.filter(Boolean).join('\n\n'),src:'מעבדת האימון: '+skT(d.sk),d:gToday()});d.noted=1}top=false;break;
 case'lb-fb':{const box=$('#lb-fb-out');box.hidden=false;if(!sampleFn){box.innerHTML='<p class="hint">המנטור אינו זמין בתצוגה הזו.</p>';return}box.innerHTML='<div class="ai-run"><span>המנטור קורא...</span></div><div class="ai-txt"></div>';const txt=box.lastChild,D=LAB.sk[d.sk];
  try{const r=await sampleFn(`את מאמנת סטוריז. הלומדת היא אשת שיווק מנוסה שמתאמנת על "${skT(d.sk)}" בתרחיש בדוי. היא כבר בדקה את עצמה, ואת נותנת דעה שנייה קצרה.\nהתרחיש: ${$('.lb-scen')?$('.lb-scen').textContent:''}\nהמשימה: ${D.task}\nמה שכתבה: ${d.t.filter(Boolean).join(' /// ')}\nהבדיקה העצמית שלה: ${D.crit.map((q,i)=>q+' '+(d.c[i]?'כן':'עוד לא')).join(' | ')}\n\nעני בעברית מדוברת, בלשון נקבה, עד 70 מילים: איפה את מסכימה עם הבדיקה שלה ואיפה לא, והחלטה אחת שהיית מקבלת אחרת ולמה. התייחסי להחלטות שלה, לא רק לניסוח. בלי ציונים, בלי כותרות, בלי עצות עסקיות, בלי הבטחות על תוצאות או על האלגוריתם, בלי אימוג'ים ובלי מקף ארוך. זו הערכה מקצועית של טקסט ולא תחזית ביצועים.`,{cache:false,onText:({text})=>{txt.textContent=text}});d.fb=r.text.replace(/\s*[–—]\s*/g,', ');save();box.innerHTML='<div class="ai-txt">'+md(d.fb)+'</div>'}catch(err){box.innerHTML='<p class="hint">'+esc(typeof errCopy==='function'?errCopy(err):'המנטור לא הצליח לענות עכשיו.')+'</p>'}return}
 default:return}
 save();if(route()==='train')labRe(top);else render();if(typeof gSync==='function')gSync(a!=='lb-fin')});
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset)return;const d=labOn()&&labD();if(!d)return;
 if(t.dataset.lbw!=null){const i=+t.dataset.lbw;d.t[i]=t.value;save();const p=$('#lb-prev'+i);if(p)p.innerHTML=labPrev(t.value);const nx=$('.ml-nav [data-need="'+i+'"]');if(nx){const ok=t.value.trim().length>=15;nx.disabled=!ok;nx.classList.toggle('acc',ok);nx.classList.toggle('ghost',!ok)}}
 else if(t.dataset.lbwhy!=null){d.why=t.value;save()}});

document.head.insertAdjacentHTML('beforeend',`<style>
body[data-r="train"] .top{display:none}
.lb-len{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 8px}.lb-go{font:inherit;color:var(--ink);background:#fff;border:2.500px solid var(--ink);border-radius:20px;padding:14px 8px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:4px 4px 0 var(--ink)}.lb-go b{font:900 40px/1 var(--display)}.lb-go span{font-weight:700;font-size:14px}.lb-go em{font-style:normal;font-size:12.500px;color:var(--muted);text-align:center;line-height:1.3;margin-top:4px}.lb-go:nth-child(1){background:var(--lime)}.lb-go:nth-child(2){background:var(--sun)}.lb-go:nth-child(3){background:#FF9CCB}.lb-go:active{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink)}.lb-len.sm .lb-go{padding:8px;border-radius:16px}.lb-len.sm .lb-go b{font-size:28px}
.lb-card{background:#fff}.lb-card h2{margin:4px 0 0;font-size:24px}
.lb-sks{display:flex;flex-direction:column;gap:8px}.lb-sk{font:inherit;color:var(--ink);text-align:start;background:#fff;border:2px solid var(--ink);border-radius:16px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;min-height:56px}.lb-sk span:first-child{display:flex;flex-direction:column}.lb-sk em{font-style:normal;font-size:13px;color:var(--muted)}
.lb-pips{display:inline-flex;gap:4px;direction:ltr}.lb-pips i{width:14px;height:14px;border-radius:50%;border:2px solid var(--ink);background:#fff;box-sizing:border-box}.lb-pips i.on{background:var(--pink)}
.lb-ladder{background:var(--accent-soft);border:2px solid var(--ink);border-radius:16px;padding:12px 14px}.lb-ladder h4{margin:0 0 8px}.lb-ladder ol{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:5px}.lb-ladder li{display:flex;align-items:center;gap:8px;font-size:15px;color:var(--muted)}.lb-ladder li b{flex:0 0 26px;height:26px;border-radius:50%;border:2px solid currentColor;display:flex;align-items:center;justify-content:center;font-size:13px}.lb-ladder li.on{color:var(--ink);font-weight:700}.lb-ladder li.on b{background:var(--lime);border-color:var(--ink)}.lb-ladder li.nx{color:var(--ink)}.lb-ladder li.nx b{background:var(--sun);border-color:var(--ink)}
.lb-tag{display:block;font-size:12px;font-weight:700;color:var(--accent);margin-bottom:4px}
.lb-scen{background:#fff;border:2.500px solid var(--ink);border-radius:20px;padding:14px;box-shadow:5px 5px 0 var(--ink)}.lb-scen p{margin:0 0 8px;font-size:16.500px}.lb-scen dl,.lb-mech dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:5px 10px;font-size:15.500px}.lb-scen dt,.lb-mech dt{font-weight:700;font-size:13px;color:var(--muted);padding-top:2px;white-space:nowrap}.lb-scen dd,.lb-mech dd{margin:0}
.lb-mech{background:var(--sun);border:2.500px solid var(--ink);border-radius:18px;padding:12px 14px}.lb-mech strong{font:900 22px/1.1 var(--display);display:block}.lb-mech p{margin:4px 0 6px;font-size:16px}.lb-mech+.lb-mech{margin-top:10px}.lb-mech dl{grid-template-columns:1fr}.lb-mech dt{padding-top:6px}
.lb-twist{background:var(--ink);color:#fff;border-radius:20px;padding:16px;box-shadow:5px 5px 0 var(--pink);animation:skpop .45s cubic-bezier(.2,1.3,.4,1)}.lb-twist .lb-tag{color:var(--lime)}.lb-twist strong{font:900 24px/1.15 var(--display);display:block}.lb-twist p{margin:6px 0 0}
.lb-focus{margin:0;background:#FFE3F0;border:2px dashed var(--ink);border-radius:14px;padding:8px 12px;font-size:15px}
.lb-prev{margin-top:8px}.lb-prev .ml-sf{cursor:default;padding-bottom:0}
.lb-mine{background:#fff;border:2px solid var(--ink);border-radius:14px;padding:10px 14px;font-size:16px;line-height:1.5;margin:0}
.lb-two{display:grid;gap:8px}.lb-ver{font:inherit;color:var(--ink);text-align:start;background:#fff;border:2px solid var(--ink);border-radius:14px;padding:10px 14px;display:flex;gap:10px;cursor:pointer}.lb-ver b{flex:0 0 30px;height:30px;border-radius:50%;background:var(--accent-soft);border:2px solid var(--ink);display:flex;align-items:center;justify-content:center}.lb-ver.on{background:var(--sun);box-shadow:3px 3px 0 var(--ink)}.lb-ver span{font-size:15.500px;line-height:1.45}
.lb-crit{display:grid;gap:8px}.lb-cr{background:#fff;border:2px solid var(--ink);border-radius:14px;padding:10px 12px}.lb-cr p{margin:0 0 8px;font-size:16px}.lb-cr div{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lb-cr button{font:inherit;font-weight:700;color:var(--ink);background:#fff;border:2px solid var(--ink);border-radius:10px;min-height:42px;cursor:pointer}.lb-cr button.on.y{background:var(--lime)}.lb-cr button.on.n{background:#FFD3E8}
.lb-res{background:#fff;border:2.500px solid var(--ink);border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:4px;align-items:flex-start;box-shadow:5px 5px 0 var(--ink)}.lb-res.ok{background:var(--lime)}.lb-res strong{font:900 26px/1.1 var(--display)}.lb-res span{font-size:14px}
.lb-miss{background:#FFE3F0;border:2px solid var(--ink);border-radius:16px;padding:10px 14px}.lb-miss p{margin:0 0 4px;font-size:15.500px}
.lb-lib{margin-top:8px}.lb-cmp{display:grid;gap:10px}.lb-cmp p{margin:0;font-size:15.500px}
</style>`);
