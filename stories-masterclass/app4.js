/* v4: flexible learning, statuses, integrative tasks, exams, bank, cases, assessment, data fixes. Loaded last. */
const _migrate3=migrate;
migrate=function(){_migrate3();
 S.dd=S.dd||{T:60,theme:'',rev:false,cur:null,hist:[]};S.itasks=S.itasks||[];S.idraft=S.idraft||{units:[],form:'seq',mode:'int',varUnit:'',ctx:'',service:''};
 S.goal=S.goal||{cur:null,custom:''};S.exams=S.exams||{};S.bank=S.bank||{day:'',sug:null};S.cases=S.cases||[];S.cdraft=S.cdraft||{title:'',text:'',ctx:'',rec:'',own:''};
 S.assess=S.assess||{A:{},B:{}};S.stage.no=S.stage.no||{};
 S.itasks.forEach(t=>{if(!t.recs)t.recs=t.rec?[t.rec]:[];if(!t.res){t.res={};if(t.applied)t.units.forEach(u=>{t.res[u]=itOk(t,u)?'applied':'returned'})}})};
/* a lesson is linked to an integrative task until that task is evaluated; then it is applied, or returned to the bank */
function itOk(t,u){const s=(t.self||{})[u];return t.fb?arr(t.fb.per).some(p=>p.unit===u&&p.shown):!!(s&&s.ok&&(s.ev||'').trim().length>=20)}
const linkedTask=id=>S.itasks.find(t=>t.units.includes(id)&&!(t.res||{})[id]);
const returnedFrom=id=>S.itasks.find(t=>(t.res||{})[id]==='returned');
const recHas=r=>!!(r&&r.out&&Object.values(r.out).some(o=>o&&Object.values(o).some(v=>v!=null)));
const itRecs=t=>arr(t.recs).map(id=>S.perf.entries.find(e=>e.id===id)).filter(Boolean);

/* ---------- lesson statuses: learning and application are separate ---------- */
const lst=id=>S.lessons[id]=S.lessons[id]||{};
function lstat(id){const s=S.lessons[id]||{};let v=s.stat;
 if(v==null)return s.taskDone?4:s.done?((s.exFb||s.exSel!=null||s.exCls||(s.exText||'').length>60)?2:1):0;
 if(s.taskDone&&v<4)v=4;if(!s.taskDone&&v>=4)v=3;if(s.done&&v<1)v=1;if(!s.done&&!s.taskDone)v=0;return v}
function setStat(id,v){const s=lst(id);s.stat=v;s.done=v>=1;s.taskDone=v>=4;save()}
const statSel=id=>`<select data-lstat="${id}" aria-label="סטטוס השיעור" style="max-width:250px">${LSTAT.map((t,i)=>`<option value="${i}" ${lstat(id)===i?'selected':''}>${t}</option>`).join('')}</select>`;
const statPill=id=>{const v=lstat(id);return`<span class="pill ${v>=4?'done':v===0?'lock':''}">${LSTAT[v]}</span>`};
const _vLesson3=vLesson;
vLesson=function(id){let h=_vLesson3(id);if(!LMAP[id])return h;const k=h.indexOf('<div class="field"><label for="tk">');if(k>0)h=h.slice(0,k)+`<div class="field"><label for="sg-${id}">מה הייתה מטרת הרצף שהעלית? לא חובה שתהיה מכירה</label><input id="sg-${id}" data-bind="lessons.${id}.seqGoal" value="${esc(lst(id).seqGoal||'')}" placeholder="למשל: לבנות אמון, להראות שיפוט, לחזק את המדור הקבוע, לייצר פניות"><p class="hint">המשוב יישפט לפי המטרה הזו. אם הרצף טוב אך אינו בודק את השערת המשימה, תקבלי שתי הערכות נפרדות.</p></div>`+h.slice(k);
 const i=h.indexOf('<section class="step">');if(i<0)return h;
 return h.slice(0,i)+`<div class="card flat" style="margin-top:14px"><div class="row"><label for="ls-${id}" style="margin:0">סטטוס השיעור</label>${statSel(id).replace('<select','<select id="ls-'+id+'"')}<a class="btn sm ghost" href="#learn">למרכז הלמידה</a></div><p class="hint">לימוד ויישום הם שני מסלולים נפרדים. אפשר להמשיך לשיעור הבא בלי לבצע את המשימה שבשלב 9: סמני "ממתין ליישום בחשבון", והיא תחכה בבנק המשימות, שם אפשר לאחד אותה עם משימות של שיעורים אחרים.</p></div>`+h.slice(i)};

/* ---------- units: lessons and mechanisms as carriers of principles ---------- */
const unit=id=>{if(id.startsWith('mech:')){const m=MECHMAP[id.slice(5)];return m?{id,name:'מנגנון: '+m.name,pr:[strip(m.one)]}:null}const l=LMAP[id];return l?{id,name:l.n+' '+l.title,pr:l.summary.slice(0,3).map(strip)}:null};
const learnedUnits=()=>LESSONS.filter(l=>lstat(l.id)>=1).map(l=>l.id).concat(MECHS.filter(m=>ms(m.id).done).map(m=>'mech:'+m.id));
const learnedN=()=>LESSONS.filter(l=>lstat(l.id)>=1).length;
async function aj(prompt,box,imgs){if(!sampleFn){if(box)box.innerHTML='<p class="hint">המנטור אינו זמין בתצוגה הזו. פתחי את הדף בתוך Claude.</p>';return null}
 if(box)box.innerHTML='<div class="ai-run"><span>המנטור עובד על זה. זה עשוי לקחת עד דקה.</span></div>';
 try{const o={cache:false};if(imgs&&imgs.length)o.images=imgs;const r=await sampleFn.json(MENTOR+'\n\n'+profileCtx()+'\n\n'+prompt+'\nבלי מקף ארוך. החזירי רק JSON.',o);if(box)box.innerHTML='';return r}
 catch(e){if(box)box.innerHTML='<p class="hint">'+esc(e&&e.code==='invalid_json'?'התשובה לא התקבלה בפורמט תקין. נסי שוב.':errCopy(e))+'</p>';return null}}
const ta=(id,path,label,mh)=>`<div class="field"><label for="${id}">${label}</label><textarea id="${id}" data-bind="${path}" style="min-height:${mh||90}px">${esc(get(path)||'')}</textarea></div>`;
const arr=x=>Array.isArray(x)?x:[];

/* ---------- Deep Dive ---------- */
function ddCompose(){const d=S.dd,T=+d.T||60,un=id=>d.rev||lstat(id)<1,left=t=>t.ids.filter(un).length;
 let th=THEMES.find(t=>t.k===d.theme);
 if(!th){const nl=nextLesson();th=(nl&&THEMES.filter(t=>t.ids.includes(nl.id)).sort((a,b)=>left(b)-left(a))[0])||THEMES.slice().sort((a,b)=>left(b)-left(a))[0]}
 const ids=[];let tot=0,extra=null;const add=list=>{for(const id of list){if(ids.includes(id)||!un(id))continue;const m=LMAP[id].mins;if(ids.length&&tot+m>T+10)continue;ids.push(id);tot+=m}};
 add(th.ids);if(T-tot>=25){extra=THEMES.find(t=>t!==th&&t.ids.some(i=>th.ids.includes(i))&&t.ids.some(i=>un(i)&&!ids.includes(i)));if(extra){const b=ids.length;add(extra.ids);if(ids.length===b)extra=null}}
 return{th,ids,tot,extra}}
const lrow=(id,why)=>{const l=LMAP[id];return`<div class="row" style="border-top:1px solid var(--line);padding:9px 0"><span style="flex:1;min-width:200px"><a href="#lesson-${id}">${l.n} ${esc(l.title)}</a> <span class="hint">כ-${l.mins} דקות</span>${why?`<br><span class="hint">${esc(why)}</span>`:''}</span>${statPill(id)}</div>`};
function vDD(){const d=S.dd,c=d.cur;
 if(c){const th=THEMES.find(t=>t.k===c.theme),done=c.ids.filter(id=>lstat(id)>=1);
  if(!c.fin)return`<div class="card key"><div class="eyebrow">סשן פעיל · ${c.T} דקות</div><h3>${th.name}</h3><p>${th.thread}</p>${c.ids.map(id=>lrow(id)).join('')}
   <p class="hint" style="margin-top:10px">למדי את השיעורים לפי הסדר, וסמני כל אחד כנלמד בסופו. אין צורך לבצע את משימות החשבון עכשיו: הן ייכנסו לבנק המשימות. ${done.length} מתוך ${c.ids.length} נלמדו.</p>
   <div class="row"><button class="btn acc" type="button" data-act="l4-dd-fin">סיום הסשן וסיכום מחבר</button><button class="btn ghost" type="button" data-act="l4-dd-abort">ביטול הסשן</button></div></div>`;
  return`<div class="card key"><div class="eyebrow">סיכום מחבר</div><h3>${th.name}</h3><h4>החוט המשותף</h4><p>${th.thread}</p><h4>איפה העקרונות מתנגשים</h4><p>${th.tension}</p>
   <h4>מה נלמד בסשן</h4>${done.length?done.map(id=>`<p><strong>${LMAP[id].n} ${esc(LMAP[id].title)}</strong></p><ul>${LMAP[id].summary.map(s=>`<li>${s}</li>`).join('')}</ul>`).join(''):'<p class="hint">אף שיעור לא סומן כנלמד בסשן הזה.</p>'}
   ${c.ids.length>done.length?`<p class="hint">לא הושלמו ויחכו לסשן הבא: ${c.ids.filter(id=>lstat(id)<1).map(id=>LMAP[id].n).join(', ')}.</p>`:''}
   ${ta('dd-syn','dd.cur.syn','במילים שלך: מה מחבר בין השיעורים, ובאיזה מצב אצלך בחשבון שני עקרונות מהסשן מושכים לכיוונים מנוגדים?',120)}
   <div class="row"><button class="btn needs-ai" type="button" data-act="l4-dd-fb">משוב המנטור על החיבור שעשיתי</button><button class="btn" type="button" data-act="l4-dd-itask" ${done.length?'':'disabled'}>משימת יישום משולבת מהסשן</button><button class="btn ghost" type="button" data-act="l4-tab" data-t="exam">למבחן אינטגרטיבי</button><button class="btn acc" type="button" data-act="l4-dd-close">שמירה וסגירת הסשן</button></div><div class="ai" id="dd-out">${c.fb?'<div class="ai-txt">'+md(c.fb)+'</div>':''}</div></div>`}
 const p=ddCompose();
 return`<div class="card"><h3>כמה זמן יש לך עכשיו?</h3><div class="chips">${[[30,'30 דקות'],[60,'שעה'],[90,'שעה וחצי'],[120,'שעתיים'],[180,'שלוש שעות']].map(([n,t])=>`<button type="button" class="chip${+d.T===n?' on':''}" data-act="l4-dd-T" data-n="${n}">${t}</button>`).join('')}</div>
  <div class="grid" style="margin-top:12px"><div><label for="dd-th">נושא הסשן</label><select id="dd-th" data-bind="dd.theme" data-rerender="0"><option value="">בחירה אוטומטית לפי המסלול שלך</option>${THEMES.map(t=>`<option value="${t.k}" ${d.theme===t.k?'selected':''}>${t.name}</option>`).join('')}</select></div>
  <div><label style="font-weight:400;margin-top:26px"><input type="checkbox" style="width:auto" data-l4c="dd.rev" ${d.rev?'checked':''}> לכלול גם שיעורים שכבר למדתי, לחזרה</label></div></div></div>
  <div class="card key"><div class="eyebrow">הסשן המוצע · כ-${p.tot} דקות</div><h3>${p.th.name}</h3><p>${p.th.thread}</p>
  ${p.ids.length?p.ids.map(id=>lrow(id)).join(''):'<p class="hint">כל שיעורי הנושא הזה כבר נלמדו. בחרי נושא אחר, או סמני שאת רוצה לכלול חזרה.</p>'}
  ${p.extra?`<p class="hint">נשאר זמן, ולכן נוספו שיעורים מהנושא הקרוב "${p.extra.name}", שחולק שיעור עם הנושא הראשי.</p>`:''}
  ${p.ids.length&&p.tot>+d.T+10?'<p class="hint">השיעור הראשון ארוך מהזמן שבחרת. שיעור אינו מקוצר כדי להיכנס לסשן: אפשר להתחיל ולהמשיך בפעם הבאה.</p>':''}
  <p class="hint">הזמן מחושב לפי הערכת אורך השיעור, כולל שאלת הפתיחה והתרגיל, ובלי משימת החשבון. העומק אינו מקוצר: בזמן קצר יש פחות שיעורים, לא שיעורים קצרים יותר.</p>
  <button class="btn acc" type="button" data-act="l4-dd-start" ${p.ids.length?'':'disabled'}>התחילי את הסשן</button></div>
  ${d.hist.length?`<div class="card"><h3>סשנים קודמים</h3>${d.hist.map(h=>`<div class="note-i"><strong>${esc(h.d)}</strong> · ${esc((THEMES.find(t=>t.k===h.theme)||{}).name||'')} · ${h.ids.map(id=>LMAP[id]?LMAP[id].n:'').join(', ')}${h.syn?`<p>${esc(h.syn)}</p>`:''}</div>`).join('')}</div>`:''}`}

/* ---------- learning by goal ---------- */
function vGoal(){const g=S.goal,c=g.cur;
 return`<div class="card"><h3>מה המטרה שלך עכשיו?</h3><div class="chips">${GTRACKS.map(t=>`<button type="button" class="chip${c&&c.k===t.k?' on':''}" data-act="l4-goal" data-k="${t.k}">${t.t}</button>`).join('')}</div>
  <div class="field" style="margin-top:12px"><label for="g-c">או מטרה במילים שלך</label><input id="g-c" data-bind="goal.custom" value="${esc(g.custom)}" placeholder="למשל: לסגור שתי לקוחות לקמפיינים עד סוף החודש"></div>
  <button class="btn" type="button" data-act="l4-goal-c">בני לי מסלול למטרה הזו</button><div class="ai" id="goal-out"></div></div>
  ${c?`<div class="card key"><div class="eyebrow">מסלול התמחות קצר${c.src==='mentor'?' · נבנה על ידי המנטור':''}</div><h3>${esc(c.t)}</h3><p class="hint">הסדר מנומק. אפשר ללמוד את המסלול בסשן מרוכז אחד או בכמה, ומשימת היישום אחת, בסוף.</p>
   ${c.ids.map(([id,why],i)=>LMAP[id]?lrow(id,(i+1)+'. '+why):'').join('')}
   ${arr(c.labs).length?`<h4 style="margin-top:14px">תרגול</h4><ul>${c.labs.map(l=>`<li><a href="${l[0]}">${esc(l[1])}</a></li>`).join('')}</ul>`:''}
   <h4>משימת יישום מסכמת</h4><p>${esc(c.cap)}</p><p class="hint">${c.ids.filter(x=>lstat(x[0])>=1).length} מתוך ${c.ids.length} שיעורי המסלול נלמדו. המשימה נבנית מהשיעורים שכבר למדת, ומתחשבת במה שממילא מתוכנן לך.</p>
   <div class="row"><button class="btn acc" type="button" data-act="l4-goal-cap" ${c.ids.some(x=>lstat(x[0])>=1)?'':'disabled'}>בניית משימת הסיכום</button><button class="btn ghost" type="button" data-act="l4-goal-clear">סיום המסלול</button></div></div>`:''}`}
function goalGuess(t){const m=[[/ליווי|מנטור|אישי/,'coach'],[/פני|סושיאל|ריטיינר|סוכנות|קמפיין|לקוחות/,'social'],[/הודע|תגוב|DM/i,'dms'],[/מעניי|משעמ|צפי|שימור/,'interest'],[/מותג|סמכות|אמון/,'brand'],[/מכירתי|לא נעים|לדחוף|בלי להרגיש/,'soft']].find(x=>x[0].test(t));return m&&GTRACKS.find(g=>g.k===m[1])}

/* ---------- integrative task generator ---------- */
function itaskRule(d){const us=d.units.map(unit).filter(Boolean),ths=THEMES.filter(t=>d.units.filter(u=>t.ids.includes(u)).length>=2),exp=d.mode==='exp',v=exp&&unit(d.varUnit||d.units[0]);
 return{title:IFORMS.find(f=>f[0]===d.form)[1]+': '+us.map(u=>u.name.split(' ')[0]==='מנגנון:'?u.name.slice(8):u.name.split(' ')[0]).join(' + '),
  shared:ths.length?ths.map(t=>t.thread.split('. ')[0]+'.').join(' '):'השיעורים שבחרת אינם שייכים לאותו אשכול נושא. חפשי בעצמך מה מחבר ביניהם לפני שאת מתחילה, וכתבי זאת בהגשה.',
  tension:ths[0]?ths[0].tension:'',brief:exp?`ניסוי מבוקר: המשתנה היחיד שמשתנה נגזר מ"${v.name}". כל השאר נשאר קבוע בין שתי הגרסאות.`:'תרגול אינטגרטיבי: משימה אחת שבה כל עיקרון מקבל מקום מוגדר. היא אינה בודקת את ההשפעה של אף אחד מהם בנפרד.',
  steps:IFSTEPS[d.form],per:us.map(u=>({unit:u.id,how:u.pr[0]})),measure:exp?'מדד אחד שנקבע מראש, באותה נקודת זמן לשתי הגרסאות.':'תעדי את הרצפים ביומן הביצועים. המדדים מתארים את התוצאה הכוללת בלבד.',
  caution:exp?'אם שינית יותר ממשתנה אחד, אי אפשר לייחס את ההפרש לאף אחד מהם. שאר העקרונות שבחרת מיושמים באופן זהה בשתי הגרסאות.':'במשימה משולבת משתנים כמה דברים יחד. אם התוצאה טובה או חלשה, אי אפשר לדעת איזה עיקרון אחראי לכך. כדי לבדוק עיקרון אחד, בני ניסוי מבוקר.',src:'rule'}}
function itaskCard(t,i){const base='itasks.'+i,us=t.units.map(unit).filter(Boolean),self=t.self||{},fb=t.fb,recs=itRecs(t),res=t.res||{};
 const ok=u=>itOk(t,u);
 return`<div class="card${t.applied?'':' key'}"><div class="row"><h3 style="flex:1">${esc(t.task.title)}</h3><span class="pill">${t.mode==='exp'?'ניסוי מבוקר':'תרגול אינטגרטיבי'}</span><span class="pill ${t.applied?'done':''}">${t.applied?'הוגש והוערך':'פתוח'}</span></div>
 <div class="chips">${us.map(u=>`<span class="pill ${res[u.id]==='applied'?'done':res[u.id]==='returned'?'lock':''}">${esc(u.name.split(' ')[0]==='מנגנון:'?u.name:u.name.split(' ')[0])}: ${res[u.id]==='applied'?'יושם':res[u.id]==='returned'?'לא יושם, חזר לבנק':'משויך, ממתין להגשה'}</span>`).join('')}</div>
 <p class="hint">${esc(t.d)} · ${t.task.src==='mentor'?'נבנתה על ידי המנטור':'נבנתה אוטומטית מהשיעורים, בלי התאמה אישית של המנטור'}</p>
 <p><strong>מה משותף:</strong> ${esc(t.task.shared)}</p>${t.task.complement?`<p><strong>מה משלים:</strong> ${esc(t.task.complement)}</p>`:''}${t.task.tension?`<p><strong>איפה זה עלול להתנגש:</strong> ${esc(t.task.tension)}</p>`:''}
 <p>${esc(t.task.brief)}</p><ol>${arr(t.task.steps).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
 <h4>איפה כל עיקרון אמור להופיע</h4>${arr(t.task.per).map(p=>{const u=unit(p.unit);return u?`<p><strong>${esc(u.name)}:</strong> ${esc(p.how)}</p>`:''}).join('')}
 <p><strong>מדידה:</strong> ${esc(t.task.measure)}</p><div class="ev"><p>${esc(t.task.caution)}</p></div>
 <details ${t.applied?'':'open'}><summary>הגשה ומשוב</summary><div style="margin-top:10px">
 <div class="field"><label for="it-goal-${i}">מה הייתה מטרת הרצף או הסדרה? לא חובה שתהיה מכירה</label><input id="it-goal-${i}" data-bind="${base}.goal" value="${esc(t.goal||'')}" placeholder="למשל: אמון, סמכות, סקרנות, הרגל צפייה, פניות"></div>${ta('it-sub-'+i,base+'.sub','מה העלית בפועל? הדביקי את טקסט הפריימים או השיחה, ומה ראית.',130)}
 <div class="field"><label>רשומות ביומן הביצועים</label>${S.perf.entries.length?`<div class="chips">${S.perf.entries.map(e=>`<button type="button" class="chip${arr(t.recs).includes(e.id)?' on':''}" data-act="l4-it-rec" data-i="${i}" data-r="${e.id}">${esc(e.date)} · ${esc(e.topic||e.type)}</button>`).join('')}</div>`:'<p class="hint">אין עדיין רשומות ביומן.</p>'}<p class="hint">אפשר לקשר כמה רשומות, למשל רשומה לכל יום בסדרה. כל רשומה מוזנת פעם אחת ביומן, והמשוב נשען על כולן.</p>
 ${recs.length?`<div class="scroll"><table><tr><th>תאריך</th><th>נושא</th><th>חשיפת פריים ראשון</th><th>תגובות</th><th>הודעות, 24 שעות</th><th>פניות, 24 שעות</th></tr>${recs.map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(r.topic||r.type)}</td><td>${nv(r1(r))}</td><td>${nv(repStrict(r))}</td><td>${nv(atCp(r,'dms','h24'))}</td><td>${nv(atCp(r,'inq','h24'))}</td></tr>`).join('')}</table></div>`:''}</div>
 <button class="btn needs-ai" type="button" data-act="l4-it-fb" data-i="${i}">משוב לכל עיקרון, ומשוב כולל</button><div class="ai" id="it-out-${i}"></div>
 ${fb?`<h4>משוב לפי עיקרון</h4>${arr(fb.per).map(p=>{const u=unit(p.unit);return u?`<div class="ev"><p><strong>${esc(u.name)}</strong> <span class="pill ${p.shown?'done':'lock'}">${p.shown?'בא לידי ביטוי':'לא בא לידי ביטוי'}</span></p><p>${esc(p.fb)}</p></div>`:''}).join('')}<h4>משוב כולל</h4><div class="ai-txt">${md(fb.overall||'')}</div>`
  :`<h4>בדיקה עצמית לפי עיקרון</h4><p class="hint">בלי המנטור, שיעור נחשב כמיושם רק אם את מצביעה על המקום שבו העיקרון הופיע.</p>${us.map(u=>`<div class="card flat" style="margin-bottom:8px"><label style="font-weight:500;margin:0"><input type="checkbox" style="width:auto" data-itself="${i}|${u.id}" ${self[u.id]&&self[u.id].ok?'checked':''}> ${esc(u.name)}: בא לידי ביטוי</label><input data-bind="${base}.self.${u.id}.ev" value="${esc(self[u.id]&&self[u.id].ev||'')}" placeholder="באיזה פריים או הודעה, ואיך" aria-label="ראיה ליישום ${esc(u.name)}"></div>`).join('')}`}
 <p class="hint" id="it-err-${i}" style="color:var(--accent)"></p><div class="row" style="margin-top:10px"><button class="btn acc" type="button" data-act="l4-it-apply" data-i="${i}">${t.applied?'עדכון מחדש של הסטטוסים':'סיום ההגשה ועדכון הסטטוסים'}</button><span class="hint">${us.filter(u=>ok(u.id)).length} מתוך ${us.length} עקרונות עומדים בתנאי. שיעור שהעיקרון שלו לא יושם יחזור לבנק המשימות כמשימה עצמאית.</span></div>
 ${t.applied?`${ta('it-ins-'+i,base+'.ins','אחרי שהנתונים הגיעו: מה למדת, ומה תעשי אחרת? '+(recs.length?'':'קשרי רשומה מהיומן כדי שהתובנות יישענו על נתונים.'),90)}<button class="btn sm" type="button" data-act="l4-it-ins" data-i="${i}">סימון: נותח והופקו תובנות</button>`:''}
 </div></details><button class="btn sm ghost" type="button" data-act="l4-it-del" data-i="${i}" style="margin-top:10px">מחיקת המשימה</button></div>`}
function vItask(){const d=S.idraft,lu=learnedUnits();d.units=d.units.filter(u=>lu.includes(u)&&!linkedTask(u));const exp=d.mode==='exp';
 return`<div class="card"><h3>בניית משימת יישום משולבת</h3><p>בחרי שיעורים שכבר למדת. המשימה תאפשר לתרגל אותם יחד, בתוך מה שממילא מתוכנן לך, ותיחשב כיישום של כל שיעור שהעיקרון שלו באמת הופיע בה.</p>
 ${lu.length?`<div class="chips">${lu.map(u=>`<button type="button" class="chip${d.units.includes(u)?' on':''}" data-act="l4-iu" data-u="${u}" ${linkedTask(u)?'disabled title="כבר משויך למשימה משולבת פתוחה" style="opacity:.45"':''}>${esc(unit(u).name)}</button>`).join('')}</div>`:'<p class="hint">עוד לא סומנו שיעורים כנלמדו.</p>'}
 <p class="hint">שיעור שכבר משויך למשימה משולבת פתוחה מופיע באפור, כדי שלא ייווצרו שתי משימות לאותו שיעור.</p>
 <div class="grid" style="margin-top:12px"><div><label for="id-form">צורת המשימה</label><select id="id-form" data-bind="idraft.form">${IFORMS.map(f=>`<option value="${f[0]}" ${d.form===f[0]?'selected':''}>${f[1]}</option>`).join('')}</select></div>
 <div><label for="id-mode">מטרת המשימה</label><select id="id-mode" data-bind="idraft.mode" data-rerender="0"><option value="int" ${exp?'':'selected'}>תרגול אינטגרטיבי: ליישם כמה עקרונות יחד</option><option value="exp" ${exp?'selected':''}>ניסוי מבוקר: לבדוק השפעה של משתנה אחד</option></select></div>
 <div><label for="id-svc">שירות, אם רלוונטי</label><select id="id-svc" data-bind="idraft.service"><option value="">בלי שירות מסוים</option>${SERVICES.slice(1).map(s=>`<option ${d.service===s?'selected':''}>${s}</option>`).join('')}</select></div></div>
 ${exp?`<div class="ev"><p><strong>בניסוי מבוקר משתנה דבר אחד בלבד.</strong> בחרי מאיזה שיעור נגזר המשתנה. שאר העקרונות ייושמו באופן זהה בשתי הגרסאות, והניסוי לא יאמר דבר על ההשפעה שלהם.</p><label for="id-var">המשתנה נגזר מ:</label><select id="id-var" data-bind="idraft.varUnit" style="max-width:420px">${d.units.map(u=>`<option value="${u}" ${d.varUnit===u?'selected':''}>${esc(unit(u).name)}</option>`).join('')}</select></div>`:''}
 ${ta('id-ctx','idraft.ctx','מה ממילא מתוכנן לך בימים הקרובים? לקוחות, פגישות, תוכן שתכננת להעלות, אירועים אישיים.',80)}
 <p class="hint" id="id-err" style="color:var(--accent)"></p><button class="btn acc" type="button" data-act="l4-it-build">בני לי משימת יישום משולבת</button><div class="ai" id="id-out"></div></div>
 ${S.itasks.map(itaskCard).join('')}`}

/* ---------- task bank ---------- */
function pending(){const g=S.goal.cur?S.goal.cur.ids.map(x=>x[0]):[],pl=pathList();
 return LESSONS.filter(l=>{const v=lstat(l.id);return v>=1&&v<=3&&!lst(l.id).skip&&!linkedTask(l.id)}).map(l=>({l,ret:returnedFrom(l.id),pr:g.includes(l.id)?g.indexOf(l.id):100+Math.max(0,pl.indexOf(l.id)),goal:g.includes(l.id)})).sort((a,b)=>a.pr-b.pr)}
function vBank(){const p=pending(),b=S.bank,ids=p.map(x=>x.l.id),groups=THEMES.map(t=>({t,ids:t.ids.filter(i=>ids.includes(i))})).filter(x=>x.ids.length>=2),open=S.itasks.filter(t=>!t.applied),wait=LESSONS.filter(l=>lstat(l.id)===5),linked=LESSONS.map(l=>[l,linkedTask(l.id)]).filter(x=>x[1]&&lstat(x[0].id)<4),sk=LESSONS.filter(l=>lst(l.id).skip&&lstat(l.id)>=1&&lstat(l.id)<=3),s=b.sug;
 return`<div class="card key"><h3>מה מתוכנן לך היום?</h3><p>כתבי מה קורה היום, בעסק ומחוצה לו. ההצעה תהיה אילו עקרונות שכבר למדת אפשר לתרגל בתוך היום הזה, בלי להמציא תוכן בשביל הקורס.</p>
 ${ta('bk-day','bank.day','היום שלי',80)}<button class="btn acc" type="button" data-act="l4-bk-day">מה אפשר לתרגל היום באופן טבעי</button><div class="ai" id="bk-out"></div>
 ${s?`<h4>הצעה ל-${esc(s.d)}</h4>${arr(s.items).length?s.items.map(x=>`<div class="ev"><p><strong>${esc(x.moment)}</strong></p><p>${esc(x.how)}</p>${LMAP[x.unit]?`<p class="hint">מתוך <a href="#lesson-${x.unit}">${LMAP[x.unit].n} ${esc(LMAP[x.unit].title)}</a></p>`:''}</div>`).join(''):'<p class="hint">לא נמצא ביום הזה רגע שמתאים לעיקרון שכבר למדת. זה בסדר: לא כל יום הוא יום תרגול.</p>'}${s.skip?`<p><strong>מה לא להפוך לתוכן:</strong> ${esc(s.skip)}</p>`:''}<p class="hint">${s.src==='mentor'?'הוצע על ידי המנטור.':'הוצע לפי מילות מפתח בטקסט שלך, בלי המנטור. ההתאמה גסה.'}</p>`:''}</div>
 <div class="card"><h3>משימות יישום פתוחות: ${p.length}</h3><p class="hint">שיעורים שנלמדו ועוד לא יושמו בחשבון. הסדר: קודם מה שמשרת את המטרה שבחרת בלשונית "לפי יעד", ואחר כך לפי המסלול שלך. ${S.goal.cur?'המטרה הנוכחית: '+esc(S.goal.cur.t)+'.':'לא נבחרה מטרה, ולכן הסדר הוא לפי המסלול בלבד.'}</p>
 ${p.length>5?`<div class="ev"><p><strong>${p.length} משימות פתוחות הן עומס, לא תוכנית.</strong> אין צורך לבצע כל אחת בנפרד. אחדי משימות חופפות, השאירי שלוש שמשרתות את המטרה שלך, ולשאר סמני "לא עכשיו". שיעור שנלמד בלי משימה נפרדת אינו שיעור שהתבזבז.</p></div>`:''}
 ${groups.map(g=>`<div class="card flat" style="margin-bottom:10px"><p><strong>חופפות:</strong> ${g.ids.map(i=>LMAP[i].n).join(', ')} עוסקות כולן ב"${g.t.name}". משימה משולבת אחת יכולה לכסות אותן.</p><button class="btn sm" type="button" data-act="l4-bk-merge" data-ids="${g.ids.join(',')}">איחוד למשימה אחת</button></div>`).join('')}
 ${p.length?p.map(({l,goal,ret})=>`<div class="row" style="border-top:1px solid var(--line);padding:10px 0"><span style="flex:1;min-width:220px"><a href="#lesson-${l.id}">${l.n} ${esc(l.title)}</a>${goal?' <span class="pill done">משרת את המטרה</span>':''}${ret?' <span class="pill lock">חזר ממשימה משולבת: העיקרון לא יושם בה</span>':''}<br><span class="hint">${strip(l.task.goal)}</span></span>${statSel(l.id)}<button class="btn sm ghost" type="button" data-act="l4-bk-skip" data-id="${l.id}">לא עכשיו</button></div>`).join(''):'<p class="hint">אין משימות פתוחות.</p>'}</div>
 ${linked.length?`<div class="card"><h3>משויכות למשימה משולבת: ${linked.length}</h3><p class="hint">המשימות האלה אינן נספרות כמשימות עצמאיות ואינן מסומנות כבוצעו. אחרי ההגשה, כל שיעור יסומן כמיושם או יחזור לכאן, לפי מה שיושם בפועל.</p>${linked.map(([l,t])=>`<p>${l.n} ${esc(l.title)} <span class="hint">משויך ל: ${esc(t.task.title)}</span></p>`).join('')}<button class="btn sm" type="button" data-act="l4-tab" data-t="itask">למשימות המשולבות</button></div>`:''}
 ${open.length?`<div class="card"><h3>משימות משולבות שנבנו ועוד לא הוגשו: ${open.length}</h3>${open.map(t=>`<p>${esc(t.task.title)} <span class="hint">${esc(t.d)}</span></p>`).join('')}<button class="btn sm" type="button" data-act="l4-tab" data-t="itask">למשימות המשולבות</button></div>`:''}
 ${wait.length?`<div class="card"><h3>ממתינים לנתונים: ${wait.length}</h3>${wait.map(l=>`<div class="row" style="padding:6px 0"><span style="flex:1"><a href="#lesson-${l.id}">${l.n} ${esc(l.title)}</a></span>${statSel(l.id)}</div>`).join('')}<a class="btn sm ghost" href="#performance">ליומן הביצועים</a></div>`:''}
 ${sk.length?`<details class="card"><summary>הוסרו מהבנק: ${sk.length}</summary>${sk.map(l=>`<div class="row" style="padding:6px 0"><span style="flex:1">${l.n} ${esc(l.title)}</span><button class="btn sm ghost" type="button" data-act="l4-bk-unskip" data-id="${l.id}">החזרה לבנק</button></div>`).join('')}</details>`:''}`}

/* ---------- integrative exams ---------- */
let EXCUR=null;
const exDef=id=>id==='xg'?S.exams.gen:EXAMS.find(x=>x.id===id);
function vExam(){const ln=learnedN(),since=ln-(S.exams.at||0);
 if(EXCUR&&exDef(EXCUR)){const x=exDef(EXCUR),st=S.exams[EXCUR]=S.exams[EXCUR]||{pr:{}},base='exams.'+EXCUR,rev=st.rev,why=(st.cwhy||'').trim().length>=60;
  return`<button class="btn sm ghost" type="button" data-act="l4-ex-open" data-id="">חזרה לרשימת המבחנים</button><div class="card key" style="margin-top:12px"><div class="eyebrow">מבחן אינטגרטיבי</div><h3>${esc(x.t)}</h3><p>${esc(x.scen)}</p>
  <h4>1. אילו עקרונות רלוונטיים להחלטה כאן?</h4><p class="hint">לא כל מה שלמדת שייך לכל מקרה. סמני רק את מה שהיית משתמשת בו.</p><div class="chips">${x.pr.map((p,i)=>`<button type="button" class="chip${st.pr[i]?' on':''}" data-act="l4-ex-pr" data-i="${i}" ${rev?'disabled':''}>${esc(p[0])}</button>`).join('')}</div>
  ${rev?x.pr.map((p,i)=>`<p class="hint"><strong>${esc(p[0])}:</strong> ${p[1]?'רלוונטי':'לא מרכזי כאן'}. ${esc(p[2])} ${!!st.pr[i]===!!p[1]?'':'<strong>כאן הבחירה שלך שונה מהניתוח שלנו.</strong>'}</p>`).join(''):''}
  ${ta('ex-prob',base+'.prob','2. מה הבעיה המרכזית, ועל מה את מבססת זאת?',90)}${ta('ex-chg',base+'.chg','3. מה היית משנה, ולמה דווקא את זה ולא משהו אחר?',90)}
  <h4>4. הכרעה בין עקרונות</h4><p><strong>${esc(x.cq)}</strong></p>${ta('ex-cw',base+'.cwhy','כתבי את ההכרעה שלך. האפשרויות ייפתחו אחרי 60 תווים.',80).replace('data-bind','data-rerender="60" data-bind')}
  ${why?x.co.map((o,i)=>`<button type="button" class="opt${st.csel===i?' sel':''}" data-act="l4-ex-co" data-i="${i}">${esc(o[0])}</button>${rev?`<div class="ev"><p>${esc(o[1])}</p></div>`:''}`).join(''):''}
  ${rev?`<h4>הניתוח שלנו</h4><p>${esc(x.ex)}</p><p class="hint">הניתוח אינו התשובה היחידה. אם את חולקת עליו, כתבי למה ובקשי מהמנטור לבחון את הטיעון.</p><button class="btn needs-ai" type="button" data-act="l4-ex-fb">משוב על בחירת הכלים וההכרעה שלי</button><div class="ai" id="ex4-out">${st.fb?'<div class="ai-txt">'+md(st.fb)+'</div>':''}</div>`
   :`<p class="hint" id="ex4-err" style="color:var(--accent)"></p><button class="btn acc" type="button" data-act="l4-ex-sub">הגשה וחשיפת הניתוח</button>`}</div>`}
 return`<div class="card"><h3>מבחנים שבודקים בחירה, לא זיכרון</h3><p>כל מבחן מציג מצב עסקי או רצף, ומבקש לזהות אילו עקרונות רלוונטיים, מה הבעיה, מה לשנות ולמה, ואיך להכריע כששני עקרונות מתנגשים. חלק מהעקרונות ברשימה אינם שייכים למקרה, בכוונה.</p>
 <p><strong>${ln} שיעורים נלמדו. ${since>=3?`למדת ${since} שיעורים מאז המבחן האחרון: זה הזמן למבחן.`:`מבחן מומלץ אחרי כל שלושה עד חמישה שיעורים. חסרים ${3-since}.`}</strong></p>
 ${EXAMS.map(x=>{const st=S.exams[x.id]||{},k=x.ids.filter(i=>lstat(i)>=1).length;return`<div class="row" style="border-top:1px solid var(--line);padding:10px 0"><span style="flex:1;min-width:220px"><strong>${esc(x.t)}</strong><br><span class="hint">נשען על ${x.ids.map(i=>LMAP[i].n).join(', ')}. למדת ${k} מתוך ${x.ids.length}.${k<3?' מומלץ ללמוד קודם שלושה לפחות.':''}</span></span><span class="pill ${st.rev?'done':k>=3?'':'lock'}">${st.rev?'הוגש':k>=3?'מתאים עכשיו':'מוקדם'}</span><button class="btn sm" type="button" data-act="l4-ex-open" data-id="${x.id}">${st.rev?'לצפייה':'למבחן'}</button></div>`}).join('')}
 <div class="needs-ai" style="margin-top:14px"><button class="btn" type="button" data-act="l4-ex-gen">מבחן חדש מהמנטור, מהשיעורים האחרונים שלמדתי</button>${S.exams.gen?` <button class="btn ghost" type="button" data-act="l4-ex-open" data-id="xg">למבחן האחרון שנבנה: ${esc(S.exams.gen.t)}</button>`:''}<div class="ai" id="exg-out"></div></div></div>`}

/* ---------- my real cases ---------- */
const CPROT=['מה התפקיד של כל פריים ברצף, ואיזה פריים אפשר להסיר בלי שיקרה דבר?','איזה מנגנון מכירה מופעל כאן, אם בכלל, והאם התכוונת אליו?','מה הצופה צריכה לשלם כדי לעשות את מה שביקשת, ומה נבנה לפני הבקשה?','איזה מאגר אמון הרצף ממלא: אישי או מקצועי?','מה בנתונים הוא ראיה, ומה הנחה שלך? מה חסר ולא הוזן?','מה היית משנה בדבר אחד בלבד, ואיך תדעי אם זה עבד?'];
function vCases(){const d=S.cdraft;
 return`<div class="card"><h3>מקרה בוחן מהחשבון שלך</h3><p>העלי רצף אמיתי שלך. קודם את מנתחת, ורק אחר כך המנטור. ההשוואה בין שני הניתוחים היא הלמידה.</p>
 <div class="ev"><p>${tag('pra')} המנטור רואה רק את מה שתעלי: טקסט וצילומי מסך. הוא אינו רואה את הסטורי עצמו, אינו שומע קול, קצב או אינטונציה, ואינו יודע דבר על התוצאות מעבר למה שתזיני. ניתוח של רצף מצולם בלי תיאור של ההגשה הוא ניתוח של התסריט בלבד.</p></div>
 <div class="field"><label for="cd-t">שם המקרה</label><input id="cd-t" data-bind="cdraft.title" value="${esc(d.title)}"></div>
 ${ta('cd-ctx','cdraft.ctx','הקשר: מה הייתה המטרה, לאיזה קהל ולאיזה שירות, ומה עלה לפני הרצף הזה באותו יום?',70)}
 ${ta('cd-text','cdraft.text','הרצף, פריים אחר פריים. לפריים מצולם, כתבי מה אמרת ואיך: קצב, שתיקות, מבט.',150)}
 <div class="needs-ai field"><label for="cd-img">צילומי מסך של הפריימים, לפי הסדר</label><input id="cd-img" type="file" accept="image/*" multiple data-up="case"><p class="hint" id="up-case">${imgLimit?'עד '+imgLimit+' צילומים.':'העלאת תמונות אינה זמינה בתצוגה הזו.'}</p></div>
 <div class="field"><label for="cd-rec">רשומה ביומן הביצועים</label><select id="cd-rec" data-bind="cdraft.rec" style="max-width:420px"><option value="">לא מקושרת: הניתוח יהיה בלי נתונים</option>${S.perf.entries.map(e=>`<option value="${e.id}" ${d.rec===e.id?'selected':''}>${esc(e.date)} · ${esc(e.topic||e.type)}</option>`).join('')}</select></div>
 <details><summary>שאלות מנחות לניתוח</summary><ol>${CPROT.map(q=>`<li>${q}</li>`).join('')}</ol></details>
 ${ta('cd-own','cdraft.own','הניתוח שלך, לפני המנטור. לפחות 100 תווים.',140)}
 <p class="hint" id="cd-err" style="color:var(--accent)"></p><div class="row"><button class="btn acc needs-ai" type="button" data-act="l4-case-run">ניתוח המנטור והשוואה לניתוח שלי</button><button class="btn" type="button" data-act="l4-case-save">שמירת המקרה עם הניתוח שלי בלבד</button></div><div class="ai" id="cd-out"></div></div>
 ${S.cases.map((c,i)=>`<details class="card"><summary><strong>${esc(c.title||'מקרה')}</strong> · ${esc(c.d)} · ${c.fb?'כולל ניתוח מנטור':'ניתוח עצמי'}</summary><div style="margin-top:10px"><p class="hint">${esc(c.ctx)}</p><h4>הרצף</h4><p style="white-space:pre-wrap">${esc(c.text)}</p><h4>הניתוח שלך</h4><p style="white-space:pre-wrap">${esc(c.own)}</p>${c.fb?`<h4>ניתוח המנטור</h4><div class="ai-txt">${md(c.fb)}</div>`:''}${ta('cs-ins-'+i,'cases.'+i+'.ins','מה את לוקחת מהמקרה הזה לרצף הבא?',70)}<button class="btn sm ghost" type="button" data-act="l4-case-del" data-i="${i}">מחיקה</button></div></details>`).join('')}`}

/* ---------- skill assessment ---------- */
function vAssess(){const sc=f=>arr(S.assess[f].scores),both=sc('A').length===6&&sc('B').length===6;
 const form=f=>{const a=ASSESS[f],st=S.assess[f],base='assess.'+f,done=st.sub;
  return`<div class="card${done?'':' key'}"><div class="row"><h3 style="flex:1">${a.name}</h3><span class="pill ${done?'done':''}">${done?'הוגש '+esc(st.d||''):'פתוח'}</span></div>
  <h4>ניתוח</h4><div class="ev"><p>${a.an}</p></div>${ta('as-an-'+f,base+'.an',a.anq,120)}
  <h4>תכנון</h4><div class="ev"><p>${a.pl}</p></div>${ta('as-pl-'+f,base+'.pl',a.plq,140)}
  <h4>קבלת החלטות</h4>${a.dec.map((q,i)=>ta('as-d'+i+'-'+f,base+'.d'+i,q[0],80)).join('')}
  <p class="hint" id="as-err-${f}" style="color:var(--accent)"></p><button class="btn acc" type="button" data-act="l4-as-sub" data-f="${f}">${done?'הערכה מחדש':'הגשה והערכה'}</button><div class="ai" id="as-out-${f}"></div>
  ${done?`<h4 style="margin-top:14px">הערכה לפי שש מיומנויות</h4><p class="hint">${st.src==='mentor'?'הוערך על ידי המנטור.':'הערכה עצמית. קראי את התשובות שלך כאילו כתבה אותן מישהי אחרת, ובחרי רמה לכל מיומנות.'}</p>
   ${ADIMS.map((dm,i)=>`<div class="row" style="border-top:1px solid var(--line);padding:8px 0"><span style="flex:1;min-width:200px"><strong>${dm}</strong>${st.notes&&st.notes[i]?`<br><span class="hint">${esc(st.notes[i])}</span>`:''}</span><select data-asc="${f}|${i}" aria-label="${dm}" style="max-width:330px"><option value="">לא הוערך</option>${ALEV.map((l,k)=>`<option value="${k}" ${sc(f)[i]===k?'selected':''}>${k}: ${l}</option>`).join('')}</select></div>`).join('')}
   ${st.overall?`<div class="ai-txt">${md(st.overall)}</div>`:''}`:''}</div>`};
 return`<div class="card"><h3>הערכת מיומנות: בתחילת הלמידה ובסופה</h3><p>שני מבחנים מקבילים, עם אותו מבנה ומצבים שונים: ניתוח רצף, תכנון מהלך ושתי החלטות. ההערכה היא לפי שש מיומנויות, בסולם 0 עד 3.</p>
 <div class="ev"><p>${tag('pra')} זה כלי למידה ולא מבחן מתוקף. המצבים בשני המבחנים שונים, ההערכה נעשית על ידי מעריך אחד, והפרש של נקודה אחת במיומנות יכול לנבוע מהמצב ולא ממך. מכיוון שכבר התחלת ללמוד, נקודת הפתיחה משקפת את היום ולא את מה שידעת לפני הקורס.</p></div></div>
 ${form('A')}${form('B')}
 ${both?`<div class="card"><h3>השוואה</h3><div class="scroll"><table><tr><th>מיומנות</th><th>פתיחה</th><th>סיום</th><th>שינוי</th></tr>${ADIMS.map((dm,i)=>`<tr><td style="white-space:normal">${dm}</td><td>${sc('A')[i]??NA}</td><td>${sc('B')[i]??NA}</td><td>${sc('A')[i]!=null&&sc('B')[i]!=null?(sc('B')[i]-sc('A')[i]>0?'+':'')+(sc('B')[i]-sc('A')[i]):NA}</td></tr>`).join('')}</table></div><p class="hint">מיומנות שלא הוערכה מוצגת כ"${NA}" ולא כאפס. המבחן האמיתי הוא מה שקורה בחשבון: השוו את זה ליומן הביצועים.</p></div>`:'<p class="hint">ההשוואה תוצג אחרי ששני המבחנים יוערכו. מומלץ להגיש את מבחן הסיום בסוף תוכנית 30 הימים.</p>'}`}

/* ---------- learning centre ---------- */
let LT='dd';
const LTABS=[['dd','למידה מרוכזת'],['goal','לפי יעד'],['bank','בנק משימות'],['itask','משימה משולבת'],['exam','מבחנים'],['cases','מקרי בוחן שלי'],['assess','הערכת מיומנות']];
function vLearn(){const cnt=LSTAT.map((_,i)=>LESSONS.filter(l=>lstat(l.id)===i).length);
 return`<div class="stack"><div><div class="eyebrow">ללמוד בקצב שלך, ליישם בתוך החיים שלך</div><h1>מרכז הלמידה</h1><p class="lede">לימוד ויישום מופרדים. אפשר ללמוד כמה שיעורים ברצף, ולהפוך אותם אחר כך למשימה אחת שמשתלבת במה שממילא קורה אצלך.</p></div>
 <div class="card flat"><div class="chips">${LSTAT.map((t,i)=>`<span class="pill ${i>=4?'done':i===0?'lock':''}">${t}: ${cnt[i]}</span>`).join('')}</div></div>
 <div class="tabs">${LTABS.map(([k,t])=>`<button type="button" class="chip${LT===k?' on':''}" data-act="l4-tab" data-t="${k}">${t}</button>`).join('')}</div>
 ${LT==='dd'?vDD():LT==='goal'?vGoal():LT==='bank'?vBank():LT==='itask'?vItask():LT==='exam'?vExam():LT==='cases'?vCases():vAssess()}</div>`}
NAV.splice(NAV.findIndex(n=>n[0]==='plan'),0,['learn','מרכז הלמידה']);
const _render3=render;
render=function(){_render3();if(!searchQ&&route()==='learn'){$('#view').innerHTML=vLearn();if(S.last!=='learn'){S.last='learn';save()}}};
const _vHome3=vHome;
vHome=function(){const h=_vHome3(),i=h.lastIndexOf('</div>'),p=pending().length;return h.slice(0,i)+`<div class="card"><div class="eyebrow">מרכז הלמידה</div><h3>${p?p+' משימות יישום מחכות בבנק':'ללמוד כמה שיעורים ברצף'}</h3><p class="hint">סשן מרוכז לפי הזמן שיש לך, מסלול לפי מטרה, ומשימה אחת שמכסה כמה שיעורים.</p><a class="btn" href="#learn">למרכז הלמידה</a></div>`+h.slice(i)};

/* ---------- data: missing is not zero, and conversion relative to reach ---------- */
const fstrict=(e,k)=>{const v=e.frames.map(f=>f[k]);return v.length&&v.every(x=>x!=null)?v.reduce((a,b)=>a+b,0):null};
const repStrict=e=>fstrict(e,'replies')??(e.frames.every(f=>f.replies==null)?(e.legacyReplies??null):null);
function ratio(list,num,den,per){let a=0,b=0,n=0,z=0;list.forEach(e=>{const x=num(e),y=den(e);if(x==null||!(y>0))return;a+=x;b+=y;n++;if(x===0)z++});return{n,z,v:n?a/b*per:null}}
const RELM=[['תגובות, מתוך חשיפת הפריים הראשון',repStrict,r1,1],['תשובות למדבקה, מתוך החשיפה',e=>fstrict(e,'sticker'),r1,1],['הקלקות על לינק, מתוך החשיפה',e=>fstrict(e,'link'),r1,1],['ביקורים בפרופיל, מתוך החשיפה',e=>atCp(e,'profile'),r1,1],['הודעות פרטיות, מתוך החשיפה',e=>atCp(e,'dms'),r1,1],['פניות עסקיות לכל 1,000 חשיפות',e=>atCp(e,'inq'),r1,1000],['לידים איכותיים לכל 1,000 חשיפות',e=>atCp(e,'leads'),r1,1000],['שיחות התאמה לכל 1,000 חשיפות',e=>atCp(e,'calls'),r1,1000],['פניות, מתוך ההודעות הפרטיות',e=>atCp(e,'inq'),e=>atCp(e,'dms'),1],['שיחות התאמה, מתוך הפניות',e=>atCp(e,'calls'),e=>atCp(e,'inq'),1]];
const relFmt=(r,per)=>r.v==null?NA:per===1?(r.v*100).toFixed(1)+'%':nv(r.v);
const relCell=(r,per)=>r.v==null?`${NA} <span class="hint">(n=0)</span>`:`${relFmt(r,per)} <span class="hint">(n=${r.n}${r.z?', מתוכן '+r.z+' עם אפס שהוזן':''})</span>`;
function relHTML(list){const B=list.filter(e=>e.period==='base'),L=list.filter(e=>e.period==='learn'),cpN=CPS.find(c=>c[0]===CP)[1];
 const cov=[['חשיפת פריים ראשון',r1],['תגובות, בכל הפריימים',repStrict],['הודעות פרטיות, '+cpN,e=>atCp(e,'dms')],['פניות עסקיות, '+cpN,e=>atCp(e,'inq')],['שיחות התאמה, '+cpN,e=>atCp(e,'calls')]];
 const g={};list.forEach(e=>{const k=e.cta||NA;(g[k]=g[k]||[]).push(e)});const ks=Object.keys(g).filter(k=>g[k].length>=3);
 return`<div class="card"><h3>המרה יחסית לחשיפה</h3><p class="hint">מספרים מוחלטים מושפעים מכמה צופות ראו את הרצף. כאן כל מדד מחושב ביחס לחשיפת הפריים הראשון, כסכום המונה חלקי סכום המכנה, ורק על רצפים שבהם שני הנתונים הוזנו. רצף שבו הוזן אפס נכלל בחישוב. רצף שבו הנתון ריק אינו נכלל. תוצאות לפי ${cpN}.</p>
 <div class="scroll"><table><tr><th>מדד</th><th>בסיס</th><th>למידה</th></tr>${RELM.map(m=>`<tr><td style="white-space:normal">${m[0]}</td><td>${relCell(ratio(B,m[1],m[2],m[3]),m[3])}</td><td>${relCell(ratio(L,m[1],m[2],m[3]),m[3])}</td></tr>`).join('')}</table></div>
 <p class="hint">תגובות, מדבקות ולינק נכללים רק כשהנתון הוזן בכל הפריימים של הרצף. רצף עם נתון חלקי אינו נספר, כדי שפריים חסר לא ייחשב כאפס. כשהמכנה קטן, אחוז אחד יכול להיות צופה אחת.</p>
 ${ks.length?`<h4>לפי סוג CTA</h4><div class="scroll"><table><tr><th>CTA</th><th>רצפים</th><th>תגובות מהחשיפה</th><th>הודעות מהחשיפה</th><th>פניות לכל 1,000</th></tr>${ks.map(k=>`<tr><td>${esc(k)}</td><td>${g[k].length}</td>${[0,4,5].map(i=>`<td>${relCell(ratio(g[k],RELM[i][1],RELM[i][2],RELM[i][3]),RELM[i][3])}</td>`).join('')}</tr>`).join('')}</table></div>`:''}
 <h4>כיסוי הנתונים: מה הוזן, מה אפס, ומה חסר</h4><div class="scroll"><table><tr><th>נתון</th><th>הוזן, גדול מאפס</th><th>הוזן אפס</th><th>חסר</th></tr>${cov.map(([t,f])=>{const v=list.map(f);return`<tr><td style="white-space:normal">${t}</td><td>${v.filter(x=>x>0).length}</td><td>${v.filter(x=>x===0).length}</td><td>${v.filter(x=>x==null).length}</td></tr>`}).join('')}</table></div>
 <p class="hint">אפס הוא מדידה: בדקת, ולא היה. חסר הוא היעדר מדידה. כדי שאפס ייחשב, יש להזין 0 בשדה ולא להשאיר אותו ריק.</p></div>`}
const _cmp3=cmpHTML;cmpHTML=function(list){return _cmp3(list)+relHTML(list)};
const _profileCtx3=profileCtx;
profileCtx=function(){let s=_profileCtx3();const E=S.perf.entries;
 if(E.length){const ln=(n,l)=>n+': '+RELM.slice(0,8).map(m=>{const r=ratio(l,m[1],m[2],m[3]);return m[0]+' '+(r.v==null?'אין נתון':relFmt(r,m[3])+' (n='+r.n+')')}).join('; ');s+='\nהמרה יחסית לחשיפה, ב-24 שעות. ערך חסר אינו אפס:\n'+ln('בסיס',E.filter(e=>e.period==='base'))+'\n'+ln('למידה',E.filter(e=>e.period==='learn'))}
 s+='\nמצב הלמידה: '+LSTAT.map((t,i)=>t+' '+LESSONS.filter(l=>lstat(l.id)===i).length).join(', ')+'.'+(S.goal.cur?' המטרה הנוכחית שלה: '+S.goal.cur.t+'.':'')+' היא לומדת בסשנים מרוכזים ומיישמת במשימות משולבות. אל תדרשי משימה נפרדת לכל שיעור.';
 return s};

/* stage diagnostic: seen / checked and not seen / not checked */
function stgPer(){const ck=S.stage.checks,no=S.stage.no||{};return LAYERS.map((_,L)=>{let t=0,h=0,c=0;STAGES.forEach((s,i)=>{if(s.L===L)s.s.forEach((_,j)=>{t++;const k=i+'-'+j;if(ck[k]){h++;c++}else if(no[k])c++})});return{t,h,c}})}
function stgRow(i,j,x){const k=i+'-'+j,v=S.stage.checks[k]?'y':(S.stage.no||{})[k]?'n':'';return`<div class="row" style="margin:4px 0"><select data-stg3="${k}" aria-label="${esc(x)}" style="max-width:180px">${[['','לא בדקתי'],['y','ראיתי'],['n','בדקתי ולא ראיתי']].map(o=>`<option value="${o[0]}" ${v===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select><span style="flex:1;min-width:180px">${x}</span></div>`}

/* weekly adjustments replace tasks instead of adding load */
function assignRep(adj,w){const used=new Set();adj.tasks.forEach(a=>{const c=weekTasks(w).filter((t,i)=>t.k!=='wk'&&!(t.k==='exp'&&t.min===3)&&!taskState(t,w,i).done&&!used.has(taskKey(t,w)));
 let pick=a.replace&&c.find(t=>{const ti=taskState(t,w).title;return ti.includes(a.replace)||String(a.replace).includes(ti)});
 if(!pick)pick=c.slice().sort((x,y)=>y.min-x.min||(y.cat==='לימוד')-(x.cat==='לימוד'))[0];delete a.replace;if(pick){a.rep=taskKey(pick,w);used.add(a.rep)}})}
function repSel(w,i,a){return`<div class="row" style="margin:0 0 10px"><label for="rep-${w}-${i}" class="hint" style="margin:0">במקום:</label><select id="rep-${w}-${i}" data-rep="${w}|${i}" style="max-width:380px"><option value="">תוספת לשבוע, בלי להחליף משימה</option>${weekTasks(w).filter(t=>t.k!=='wk').map(t=>`<option value="${taskKey(t,w)}" ${a.rep===taskKey(t,w)?'selected':''}>${esc(taskState(t,w).title)}</option>`).join('')}</select></div>`}

/* ---------- events ---------- */
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.lstat){setStat(d.lstat,+t.value);keepY();return}
 if(d.l4c){set(d.l4c,t.checked);save();keepY();return}
 if(d.stg3){const k=d.stg3;S.stage.checks[k]=t.value==='y';S.stage.no[k]=t.value==='n';save();keepY();return}
 if(d.rep){const[w,i]=d.rep.split('|');S.prog.adj[w].tasks[+i].rep=t.value||null;save();keepY();return}
 if(d.itself){const[i,u]=d.itself.split('|'),x=S.itasks[+i];x.self=x.self||{};x.self[u]=x.self[u]||{};x.self[u].ok=t.checked;save();keepY();return}
 if(d.asc){const[f,i]=d.asc.split('|'),st=S.assess[f];st.scores=arr(st.scores).slice();while(st.scores.length<6)st.scores.push(null);st.scores[+i]=t.value===''?null:+t.value;save();keepY();return}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act^="l4-"]');if(!b||b.disabled)return;const a=b.dataset.act.slice(3),D=b.dataset,i=+D.i;
 const toItask=(ids,form,ctx)=>{S.idraft.units=ids.filter(x=>learnedUnits().includes(x)&&!linkedTask(x));if(form)S.idraft.form=form;if(ctx)S.idraft.ctx=ctx;S.idraft.mode='int';LT='itask';save();render();scrollTo(0,0)};
 switch(a){
 case'tab':LT=D.t;EXCUR=null;render();break;
 case'dd-T':S.dd.T=+D.n;save();keepY();break;
 case'dd-start':{const p=ddCompose();S.dd.cur={T:S.dd.T,theme:p.th.k,ids:p.ids,d:today(),syn:''};save();render();break}
 case'dd-fin':S.dd.cur.fin=true;save();render();scrollTo(0,0);break;
 case'dd-abort':S.dd.cur=null;save();render();break;
 case'dd-close':{const c=S.dd.cur;S.dd.hist.unshift({d:c.d,T:c.T,theme:c.theme,ids:c.ids.filter(id=>lstat(id)>=1),syn:(c.syn||'').slice(0,900)});S.dd.hist=S.dd.hist.slice(0,30);S.dd.cur=null;save();render();break}
 case'dd-itask':toItask(S.dd.cur.ids);break;
 case'dd-fb':{const c=S.dd.cur,th=THEMES.find(t=>t.k===c.theme);if(!(c.syn||'').trim()){$('#dd-out').innerHTML='<p class="hint">כתבי קודם את החיבור שלך.</p>';return}
  const t=await ask(`סשן למידה מרוכז בנושא "${th.name}". השיעורים: ${c.ids.map(id=>LMAP[id].n+' '+LMAP[id].title+' :: '+LMAP[id].summary.map(strip).join(' | ')).join('\n')}\nהחוט המשותף לפי הקורס: ${th.thread}\nהמתח לפי הקורס: ${th.tension}\nהחיבור שהיא כתבה:\n${c.syn}\n\nתני משוב קצר: האם היא חיברה בין המודלים או רק סיכמה כל אחד. האם המצב שתיארה הוא באמת התנגשות בין עקרונות. הציעי חיבור אחד שלא ראתה, ושאלה אחת שתבדוק אותו בחשבון שלה. אל תחזרי על סיכומי השיעורים.`,$('#dd-out'));if(t){c.fb=t;logJournal('סשן מרוכז: '+th.name,c.syn,t);save()}break}
 case'goal':{const g=GTRACKS.find(x=>x.k===D.k);S.goal.cur={...g,src:'preset'};save();keepY();break}
 case'goal-clear':S.goal.cur=null;save();keepY();break;
 case'goal-cap':{const c=S.goal.cur;toItask(c.ids.map(x=>x[0]),c.form,c.cap);break}
 case'goal-c':{const tx=(S.goal.custom||'').trim(),out=$('#goal-out');if(tx.length<8){out.innerHTML='<p class="hint">כתבי את המטרה במשפט אחד לפחות.</p>';return}
  const r=await aj(`היא הגדירה מטרה: "${tx}".\nבני מסלול התמחות קצר של שלושה עד חמישה שיעורים מתוך הקיימים בלבד, בסדר לימוד מנומק. מזהי השיעורים: ${LESSONS.map(l=>l.id+'='+l.n+' '+l.title+' ['+LSTAT[lstat(l.id)]+']').join('; ')}.\nהעדיפי שיעורים שעוד לא למדה, אלא אם שיעור שנלמד הוא תנאי. JSON: {"t":"ניסוח המטרה","ids":[["מזהה","למה דווקא עכשיו ובמקום הזה בסדר"]],"cap":"משימת יישום מסכמת אחת, שמשתלבת בעסק שלה","form":"seq או day או move או dm או exp"}`,sampleFn?out:null);
  if(r&&Array.isArray(r.ids)){const ids=r.ids.filter(x=>Array.isArray(x)&&LMAP[x[0]]).map(x=>[x[0],clean(x[1])]).slice(0,5);if(ids.length>=2){S.goal.cur={k:'custom',t:clean(r.t||tx),ids,labs:[],cap:clean(r.cap),form:IFORMS.some(f=>f[0]===r.form)?r.form:'seq',src:'mentor'};save();keepY();return}}
  if(!sampleFn){const g=goalGuess(tx);if(g){S.goal.cur={...g,src:'preset'};save();keepY();$('#goal-out').innerHTML='<p class="hint">המנטור אינו זמין, ולכן נבחר המסלול המוכן הקרוב ביותר למטרה שכתבת.</p>'}else out.innerHTML='<p class="hint">המנטור אינו זמין בתצוגה הזו, ולא נמצא מסלול מוכן שמתאים לניסוח. בחרי אחת מהמטרות המוכנות.</p>'}break}
 case'iu':{const u=D.u,x=S.idraft.units,k=x.indexOf(u);if(k>=0)x.splice(k,1);else x.push(u);save();keepY();break}
 case'it-build':{const d=S.idraft,err=$('#id-err');if(d.units.length<2&&d.mode!=='exp'){err.textContent='בחרי שני שיעורים לפחות למשימה משולבת.';return}if(!d.units.length){err.textContent='בחרי שיעור אחד לפחות.';return}
  if(d.mode==='exp'&&!d.units.includes(d.varUnit))d.varUnit=d.units[0];let task=itaskRule(d);const us=d.units.map(unit);
  if(sampleFn){const r=await aj(`בני משימת יישום משולבת אחת. צורה: ${IFORMS.find(f=>f[0]===d.form)[1]}. שירות: ${d.service||'לא צוין'}.\nמה ממילא מתוכנן לה: ${d.ctx||'לא כתבה. אל תמציאי אירועים, ובקשי ממנה לבחור רגע אמיתי.'}\nהיחידות שלמדה והעקרונות שלהן:\n${us.map(u=>u.id+' = '+u.name+' :: '+u.pr.join(' | ')).join('\n')}\n${d.mode==='exp'?`זהו ניסוי מבוקר. המשתנה היחיד נגזר מ-${d.varUnit}. כל שאר העקרונות מיושמים באופן זהה בשתי הגרסאות. אסור לטעון שאפשר לזהות את ההשפעה של יותר ממשתנה אחד.`:'זהו תרגול אינטגרטיבי ולא ניסוי. כתבי במפורש שאי אפשר לייחס את התוצאה לעיקרון מסוים.'}\nהמשימה צריכה להשתלב בתוכן שהיא ממילא מעלה, ולא ליצור תוכן מלאכותי בשביל הקורס. אם עיקרון אינו מתאים באופן טבעי, אמרי זאת והשאירי אותו בחוץ.\nJSON: {"title":"","shared":"מה משותף לעקרונות","complement":"מה משלים","tension":"איפה הם עלולים להתנגש במשימה הזו ואיך להכריע","brief":"תיאור המשימה","steps":["עד חמישה צעדים"],"per":[{"unit":"מזהה היחידה","how":"איפה ואיך העיקרון מופיע"}],"measure":"","caution":""}`,$('#id-out'));
   if(r&&r.title&&Array.isArray(r.per)){const c=x=>clean(x);task={title:c(r.title),shared:c(r.shared),complement:c(r.complement),tension:c(r.tension),brief:c(r.brief),steps:arr(r.steps).map(c).slice(0,6),per:r.per.filter(p=>p&&d.units.includes(p.unit)).map(p=>({unit:p.unit,how:c(p.how)})),measure:c(r.measure),caution:c(r.caution)||task.caution,src:'mentor'}}}
  S.itasks.unshift({id:uid(),d:today(),units:d.units.slice(),form:d.form,mode:d.mode,varUnit:d.mode==='exp'?d.varUnit:'',ctx:d.ctx,service:d.service,task,sub:'',recs:[],res:{},self:{},fb:null,applied:false});
  d.units.forEach(u=>{if(LMAP[u]&&lstat(u)<3)setStat(u,3)});S.idraft.units=[];S.idraft.ctx='';save();render();break}
 case'it-fb':{const t=S.itasks[i],out=$('#it-out-'+i);if((t.sub||'').trim().length<40){out.innerHTML='<p class="hint">הדביקי קודם את מה שהעלית.</p>';return}const recs=itRecs(t),us=t.units.map(unit).filter(Boolean);
  const r=await aj(`משוב על משימת יישום משולבת (${t.mode==='exp'?'ניסוי מבוקר':'תרגול אינטגרטיבי'}): ${t.task.title}\nהמשימה: ${t.task.brief}\nהעקרונות שהיו אמורים להופיע:\n${us.map(u=>u.id+' = '+u.name+' :: '+u.pr.join(' | ')).join('\n')}\nמטרת הרצף כפי שהיא הגדירה: ${t.goal||'לא הוגדרה. הסיקי בזהירות וצייני שזו הנחה.'}\nמה שהגישה:\n${t.sub.slice(0,5000)}\n${recs.length?'נתונים מהיומן, '+recs.length+' רשומות מקושרות. "לא הוזן" הוא נתון חסר ולא אפס:\n'+recs.map(x=>x.date+' '+(x.topic||x.type)+': חשיפת פריים ראשון '+nv(r1(x))+', פריים אחרון '+nv(rN(x))+', תגובות '+nv(repStrict(x))+', הודעות ב-24 שעות '+nv(atCp(x,'dms','h24'))+', פניות '+nv(atCp(x,'inq','h24'))).join('\n')+(recs.length>1?'\nזו סדרה על פני כמה ימים. התייחסי גם לחיבור בין הימים, ואל תשווי ימים זה לזה כאילו היו ניסוי.':''):'אין רשומת נתונים מקושרת. אל תניחי דבר על התוצאות.'}\nלכל עיקרון: האם הוא באמת בא לידי ביטוי במה שהוגש (shown), ציטוט קצר של המקום, ומה חסר. היי מחמירה: אזכור או כוונה אינם יישום. אחר כך משוב כולל על התוצאה כמכלול, לפי מתודולוגיית המשוב: פתחי בשלוש המטרות, שפטי לפי מטרת הרצף, התייחסי לערך המצטבר, ואם אין הנעה לפעולה בדקי אם היעדרה משרת את המטרה. \"לא בא לידי ביטוי\" אינו פסילה של הרצף: אם הרצף טוב אך עיקרון מסוים לא התאים לו, אמרי זאת, ואל תציעי לדחוס אותו פנימה.${t.mode==='exp'?' בדקי אם שונה רק משתנה אחד. אם לא, אמרי שהניסוי אינו מאפשר מסקנה.':' אל תייחסי את התוצאה לעיקרון מסוים.'}\nJSON: {"per":[{"unit":"מזהה","shown":true,"fb":""}],"overall":""}`,out);
  if(r&&Array.isArray(r.per)){t.fb={per:r.per.filter(p=>p&&t.units.includes(p.unit)).map(p=>({unit:p.unit,shown:!!p.shown,fb:clean(p.fb)})),overall:clean(r.overall)};logJournal('משימה משולבת: '+t.task.title,t.sub,t.fb.overall);save();keepY()}break}
 case'it-apply':{const t=S.itasks[i],err=$('#it-err-'+i),recs=itRecs(t),full=recs.length>0&&recs.every(recHas);if((t.sub||'').trim().length<40){err.textContent='הדביקי קודם את מה שהעלית. בלי הגשה אין מה להעריך, והשיעורים נשארים משויכים למשימה.';return}
  t.res=t.res||{};t.units.forEach(u=>{const ok=itOk(t,u),was=t.res[u];t.res[u]=ok?'applied':'returned';if(!LMAP[u])return;
   if(ok){if(lstat(u)<6)setStat(u,full?4:5);lst(u).skip=false}else if(was==='applied'&&lstat(u)>=4&&lstat(u)<6)setStat(u,3);else if(lstat(u)<3)setStat(u,3)});
  t.applied=true;save();render();break}
 case'it-ins':{const t=S.itasks[i];if((t.ins||'').trim().length<40)return;t.units.forEach(u=>{if(LMAP[u]&&(t.res||{})[u]==='applied'&&lstat(u)>=4)setStat(u,6)});save();keepY();break}
 case'it-rec':{const t=S.itasks[i],k=t.recs.indexOf(D.r);if(k>=0)t.recs.splice(k,1);else t.recs.push(D.r);save();keepY();break}
 case'it-del':S.itasks.splice(i,1);save();keepY();break;
 case'bk-skip':lst(D.id).skip=true;save();keepY();break;
 case'bk-unskip':lst(D.id).skip=false;save();keepY();break;
 case'bk-merge':toItask(D.ids.split(','));break;
 case'bk-day':{const tx=(S.bank.day||'').trim(),out=$('#bk-out');if(tx.length<15){out.innerHTML='<p class="hint">כתבי כמה מילים על היום.</p>';return}const lu=LESSONS.filter(l=>lstat(l.id)>=1);
  let sug={d:today(),src:'rule',skip:'',items:DAYKW.filter(k=>k[0].test(tx)&&lstat(k[1])>=1).map(k=>({moment:(tx.match(k[0])||[''])[0]?'זוהה ביום שלך: "'+tx.match(k[0])[0]+'"':'',unit:k[1],how:k[2]})).slice(0,3)};
  if(sampleFn){const r=await aj(`היא תיארה את היום שלה: "${tx.slice(0,1500)}"\nהשיעורים שכבר למדה ועקרונותיהם:\n${lu.map(l=>l.id+' = '+l.n+' '+l.title+' ['+LSTAT[lstat(l.id)]+'] :: '+strip(l.summary[0])).join('\n').slice(0,5000)}\nהמטרה העסקית הנוכחית: ${S.goal.cur?S.goal.cur.t:'לא הוגדרה'}.\nהציעי עד שלושה רגעים ביום הזה שבהם אפשר לתרגל עיקרון שכבר למדה באופן טבעי, בלי להמציא תוכן מלאכותי. העדיפי שיעורים שעוד לא יושמו. אם אין רגע מתאים, החזירי רשימה ריקה. ציני גם מה מהיום הזה לא כדאי להפוך לתוכן, אם יש.\nJSON: {"items":[{"moment":"הרגע ביום","unit":"מזהה שיעור","how":"מה לעשות בו, בשניים עד שלושה משפטים"}],"skip":""}`,out);
   if(r&&Array.isArray(r.items))sug={d:today(),src:'mentor',skip:clean(r.skip),items:r.items.filter(x=>x&&LMAP[x.unit]).map(x=>({moment:clean(x.moment),unit:x.unit,how:clean(x.how)})).slice(0,3)}}
  S.bank.sug=sug;save();keepY();break}
 case'ex-open':EXCUR=D.id||null;render();scrollTo(0,0);break;
 case'ex-pr':{const st=S.exams[EXCUR];st.pr[i]=!st.pr[i];save();keepY();break}
 case'ex-co':S.exams[EXCUR].csel=i;save();keepY();break;
 case'ex-sub':{const st=S.exams[EXCUR],err=$('#ex4-err');if(!Object.values(st.pr).some(Boolean)||(st.prob||'').trim().length<40||(st.chg||'').trim().length<40||st.csel==null){err.textContent='ענו על כל ארבעת החלקים: עקרונות, בעיה, שינוי והכרעה.';return}st.rev=true;st.d=today();S.exams.at=learnedN();save();keepY();break}
 case'ex-fb':{const x=exDef(EXCUR),st=S.exams[EXCUR];const t=await ask(`מבחן אינטגרטיבי: ${x.t}\nהמצב: ${x.scen}\nהעקרונות שהוצגו (1 רלוונטי, 0 מסיח): ${x.pr.map(p=>p[0]+'='+p[1]).join('; ')}\nהיא בחרה: ${x.pr.filter((_,k)=>st.pr[k]).map(p=>p[0]).join('; ')}\nהבעיה לדעתה: ${st.prob}\nמה הייתה משנה: ${st.chg}\nשאלת ההכרעה: ${x.cq}\nההכרעה שכתבה: ${st.cwhy}\nהאפשרות שבחרה: ${x.co[st.csel][0]}\nהניתוח שלנו: ${x.ex}\n\nאל תבחני זיכרון. העריכי: האם בחרה את הכלי המתאים למצב, האם הוסיפה כלים שאינם שייכים, האם האבחנה שלה נשענת על מה שנתון או על הנחה, והאם ההכרעה בין העקרונות מנומקת. אם הטיעון שלה טוב מהניתוח שלנו, אמרי זאת. סיימי בשאלה אחת שתחדד את ההכרעה.`,$('#ex4-out'));if(t){st.fb=t;logJournal('מבחן: '+x.t,st.prob+'\n'+st.chg,t);save()}break}
 case'ex-gen':{const lu=LESSONS.filter(l=>lstat(l.id)>=1).slice(-6);if(lu.length<3){$('#exg-out').innerHTML='<p class="hint">נדרשים שלושה שיעורים שנלמדו לפחות.</p>';return}
  const r=await aj(`בני מבחן אינטגרטיבי אחד שמחייב לשלב בין השיעורים האלה: ${lu.map(l=>l.n+' '+l.title+' :: '+l.summary.map(strip).join(' | ')).join('\n')}\nהמבחן בודק בחירה של הכלי הנכון בזמן הנכון ולא זיכרון. התרחיש בדוי, קרוב לעסק שלה, ואינו מתאר יוצרת אמיתית. כללי חמישה עקרונות, שניים מהם מסיחים שאינם מרכזיים למקרה, ושאלת הכרעה שבה שני עקרונות מתנגשים, עם שלוש אפשרויות.\nJSON: {"t":"שם","scen":"התרחיש, עם נתונים","pr":[["עיקרון",1,"למה"]],"cq":"שאלת ההכרעה","co":[["אפשרות","ניתוח"]],"ex":"הניתוח המלא"}`,$('#exg-out'));
  if(r&&r.scen&&Array.isArray(r.pr)&&Array.isArray(r.co)&&r.co.length>=2){const c=clean;S.exams.gen={id:'xg',t:c(r.t),scen:c(r.scen),ids:lu.map(l=>l.id),pr:r.pr.filter(Array.isArray).map(p=>[c(p[0]),p[1]?1:0,c(p[2])]),cq:c(r.cq),co:r.co.filter(Array.isArray).map(o=>[c(o[0]),c(o[1])]),ex:c(r.ex)};S.exams.xg={pr:{}};EXCUR='xg';save();render();scrollTo(0,0)}break}
 case'case-save':case'case-run':{const d=S.cdraft,err=$('#cd-err');if((d.text||'').trim().length<40){err.textContent='הדביקי את הרצף.';return}if((d.own||'').trim().length<100){err.textContent='כתבי קודם ניתוח משלך, 100 תווים לפחות.';return}let fb='';
  if(a==='case-run'){const rec=d.rec&&S.perf.entries.find(x=>x.id===d.rec);fb=await ask(`מקרה בוחן אמיתי מהחשבון שלה.\nהקשר: ${d.ctx||'לא נכתב'}\nהרצף כפי שתיארה:\n${d.text.slice(0,6000)}\n${rec?'נתונים מהיומן: חשיפה לפי פריים '+rec.frames.map(f=>nv(f.reach)).join(', ')+'; תגובות '+nv(repStrict(rec))+'; הודעות ב-24 שעות '+nv(atCp(rec,'dms','h24'))+'; פניות '+nv(atCp(rec,'inq','h24'))+'. "לא הוזן" הוא נתון חסר, לא אפס.':'אין נתונים מקושרים. אל תסיקי דבר על הצלחת הרצף.'}\nהניתוח שלה, שנכתב לפני שלך:\n${d.own.slice(0,3000)}\n\nאם צורפו תמונות, הן צילומי מסך של הפריימים. את רואה תמונות סטילס בלבד: אינך שומעת קול, קצב או אינטונציה, ואל תעריכי אותם אלא לפי מה שהיא תיארה.\nכתבי: (1) תפקיד כל פריים. (2) אילו מנגנונים פועלים, ומה ראיה ומה הנחה. (3) איפה הניתוח שלה מדויק, ואיפה היא מפספסת או מניחה בלי ראיה. (4) שינוי אחד בלבד שהיית בודקת, ואיך לבדוק אותו. שפטי לפי המטרה שהיא הגדירה בהקשר, ולא לפי מכירה, אלא אם זו הייתה המטרה. (5) מה אי אפשר לדעת מהחומר הזה.`,$('#cd-out'),{images:uploads.case})||'';if(!fb)return}
  S.cases.unshift({id:uid(),d:today(),title:d.title,ctx:d.ctx,text:d.text,rec:d.rec,own:d.own,fb,ins:''});if(fb)logJournal('מקרה בוחן: '+(d.title||''),d.own,fb);S.cdraft={title:'',text:'',ctx:'',rec:'',own:''};uploads.case=[];save();render();break}
 case'case-del':S.cases.splice(i,1);save();keepY();break;
 case'as-sub':{const f=D.f,st=S.assess[f],A=ASSESS[f],err=$('#as-err-'+f);if([st.an,st.pl,st.d0,st.d1].some(x=>(x||'').trim().length<60)){err.textContent='ענו על כל ארבעת החלקים, 60 תווים לפחות בכל אחד.';return}st.sub=true;st.d=today();st.src=st.src||'self';save();
  if(sampleFn){const r=await aj(`הערכת מיומנות (${A.name}). העריכי את התשובות לפי שש מיומנויות, בסולם 0 עד 3: ${ALEV.map((l,k)=>k+'='+l).join('; ')}.\nהמיומנויות לפי הסדר: ${ADIMS.join('; ')}.\nמטלת ניתוח: ${A.an}\nתשובתה: ${st.an}\nמטלת תכנון: ${A.pl}\nתשובתה: ${st.pl}\nהחלטה 1: ${A.dec[0][0]}\nתשובתה: ${st.d0}\nהחלטה 2: ${A.dec[1][0]}\nתשובתה: ${st.d1}\nהיי מחמירה ועקבית. ציון 3 רק כשיש נימוק מלא וגם התייחסות למה שעלול להפריך אותו. אל תחמיאי.\nJSON: {"scores":[שישה מספרים],"notes":[שישה משפטים, אחד לכל מיומנות, עם ציטוט קצר מהתשובה],"overall":"שלושה משפטים: החוזקה הבולטת, הפער הבולט, ומה לתרגל"}`,$('#as-out-'+f));
   if(r&&Array.isArray(r.scores)&&r.scores.length===6){st.scores=r.scores.map(x=>Math.max(0,Math.min(3,Math.round(+x)||0)));st.notes=arr(r.notes).map(clean);st.overall=clean(r.overall);st.src='mentor';save()}}
  keepY();break}
 }});

render();initCloud();initAI();
