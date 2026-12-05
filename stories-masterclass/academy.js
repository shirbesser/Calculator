/* v6 academy: one curriculum, quizzes, module exams, games, one dashboard, projects. Loaded last. */
document.head.insertAdjacentHTML('beforeend',`<style>
.qo{display:block;width:100%;text-align:start;font:inherit;padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);cursor:pointer;margin-bottom:8px;line-height:1.5}
.qo.sel{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)} .qo.ok{border-color:var(--good);box-shadow:inset 0 0 0 1px var(--good)} .qo.no{border-color:var(--warn)}
.qo .why{display:block;font-size:14.5px;color:var(--muted);margin-top:6px} .qo .mk{font-size:13px;font-weight:700;margin-inline-end:8px} .qo.ok .mk{color:var(--good)} .qo.no .mk{color:var(--warn)}
.qf{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:6px;background:var(--surface)} .qf b{color:var(--accent);margin-inline-end:8px}
.lrow{display:flex;gap:8px 12px;align-items:center;flex-wrap:wrap;padding:11px 0;border-top:1px solid var(--line)} .lrow .tt{flex:1 1 260px;min-width:0} .lrow.wait .tt{color:var(--muted)}
.mini{font-size:14px;color:var(--muted)} .mbar{display:grid;grid-template-columns:90px 1fr 54px;gap:8px;align-items:center;font-size:14px;margin-top:6px}
</style>`);

const _migrate6=migrate;migrate=function(){_migrate6();S.quiz=S.quiz||{};S.mx=S.mx||{};S.qs=S.qs||{};S.games=S.games||{};
 if(!S.projects){S.projects=[{id:uid(),name:'ההשקה של המדריך של גלי, במסגרת הסדרה "מפטרת את עצמי"',desc:'',needs:NEEDS.map(n=>n[0]),links:[],work:{},done:{},plan:'',refl:''}];S.projCur=0}
 S.projects.forEach(p=>{p.needs=p.needs||[];p.links=p.links||[];p.work=p.work||{};p.done=p.done||{}});if(!(S.projCur>=0&&S.projCur<S.projects.length))S.projCur=0};

const PASS=70;
const isCraft=id=>CRAFT.some(t=>t.id===id),isCore=id=>id==='med'||isCraft(id);
const TOOLN={performance:'יומן הביצועים',learn:'מרכז הניסויים והמשימות',proj:'הפרויקט שלי'};
const lRoute=id=>id==='med'?'cur-med':isCraft(id)?'craft-'+id:LMAP[id]?'lesson-'+id:id;
const lTitle=id=>id==='med'?'המדיום: תשעה מאפיינים וארבע מטרות':isCraft(id)?CRAFT.find(t=>t.id===id).title:LMAP[id]?LMAP[id].title:id.startsWith('mech-')&&MECHMAP[id.slice(5)]?'מנגנון: '+MECHMAP[id.slice(5)].name:TOOLN[id]||id;
const projApplied=id=>S.projects.some(p=>p.done[id]);
const learned=id=>isCore(id)?!!cst(id).done:lstat(id)>=1;
const appliedL=id=>isCore(id)?!!cst(id).applied||projApplied(id)||S.itasks.some(t=>(t.res||{})['craft:'+id]==='applied'):lstat(id)>=4||projApplied(id);
const modOf=id=>CUR.find(m=>m.core.includes(id)||m.base.includes(id));
const FLAT=CUR.flatMap(m=>m.core.concat(m.base));
const nextUp=()=>FLAT.find(id=>!learned(id));
const lessonQs=id=>QB.filter(q=>q.l===id);
const qKey=q=>q.l||q.src;
const qBest=id=>{const z=S.quiz[id];return z&&z.hist.length?Math.max(...z.hist.map(h=>Math.round(h.s/h.n*100))):null};
const pc6=(a,b)=>b?Math.round(a/b*100):0;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const keyName=k=>k==='data'?'ניתוח נתונים':k==='perf'?'מדדים יחסיים':lTitle(k).split(':')[0];
const weakKeys=m=>{const w={};QB.filter(q=>(m===10||q.m===m)&&S.qs[q.id]&&S.qs[q.id].ok===false).forEach(q=>{w[qKey(q)]=(w[qKey(q)]||0)+1});return Object.entries(w).sort((a,b)=>b[1]-a[1])};
const modAcc=m=>{const a=QB.filter(q=>q.m===m&&S.qs[q.id]);return{n:a.length,ok:a.filter(q=>S.qs[q.id].ok).length}};
const bar=(a,b)=>`<div class="bar"><i style="width:${pc6(a,b)}%"></i></div>`;
const stPills=id=>{const b=qBest(id),has=lessonQs(id).length;return`${learned(id)?'<span class="pill done">נלמד</span>':''}${b!=null?`<span class="pill ${b>=PASS?'done':''}">מבחן ${b}%</span>`:''}${appliedL(id)?'<span class="pill done">יושם</span>':''}`};

/* ---------- quiz runner ---------- */
let RUN=null;
function startRun(o){RUN={mode:'practice',...o,i:0,ans:[],sel:[],checked:false,done:false,ord:o.qs.map(q=>q.type==='tf'?q.opts.map((_,k)=>k):shuf(q.opts.map((_,k)=>k)))};if(route()==='quiz')render();else location.hash='quiz';scrollTo(0,0)}
const qBody=q=>`${q.ctx?`<div class="ev"><p>${esc(q.ctx)}</p></div>`:''}${q.tbl?`<div class="scroll"><table>${q.tbl.map((r,i)=>'<tr>'+r.map(c=>i?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join('')+'</tr>').join('')}</table></div>`:''}${q.frames?q.frames.map((f,i)=>`<div class="qf"><b>${i+1}</b>${esc(f)}</div>`).join(''):''}<h3 style="margin-top:14px">${esc(q.q)}</h3>`;
const optsHTML=(q,ord,sel,reveal,live)=>ord.map(k=>{const o=q.opts[k],s=sel.includes(k);return`<button type="button" class="qo${reveal?(o.ok?' ok':s?' no':''):s?' sel':''}" ${live?`data-act="ac-pick" data-k="${k}"`:'disabled'}>${reveal?`<span class="mk">${o.ok?'נכונה':'פחות מתאימה'}${s?' · הבחירה שלך':''}</span>`:''}${esc(o.t)}${reveal?`<span class="why">${esc(o.why)}</span>`:''}</button>`}).join('');
const isRight=(q,sel)=>{const ok=q.opts.map((o,k)=>o.ok?k:-1).filter(k=>k>=0);return ok.length===sel.length&&ok.every(k=>sel.includes(k))};
function vRun(){if(!RUN)return`<div class="stack"><h1>אין מבחן פעיל</h1><p>מבחן שנקטע באמצע אינו נשמר. אפשר להתחיל מחדש מתוכנית הלימודים.</p><a class="btn acc" href="#cur">לתוכנית הלימודים</a></div>`;
 if(RUN.done)return vRunEnd();const q=RUN.qs[RUN.i],n=RUN.qs.length,multi=q.type==='multi',pr=RUN.mode==='practice',last=RUN.i===n-1;
 return`<div class="stack"><div><div class="eyebrow">${RUN.mode==='exam'?'מצב מבחן: ההסברים בסוף':'מצב תרגול: הסבר אחרי כל שאלה'}</div><h1>${esc(RUN.title)}</h1><div class="mbar" style="grid-template-columns:1fr 70px"><div class="bar"><i style="width:${pc6(RUN.i,n)}%"></i></div><span>${RUN.i+1} מתוך ${n}</span></div></div>
 <div class="card">${RUN.ai?'<p class="hint">שאלה שנכתבה עכשיו על ידי המנטור. היא לא נבדקה מראש, וייתכן שיש בה אי דיוק.</p>':''}${qBody(q)}${multi?'<p class="hint">יש יותר מתשובה נכונה אחת.</p>':''}
 ${optsHTML(q,RUN.ord[RUN.i],RUN.sel,RUN.checked,!RUN.checked)}
 ${RUN.checked?`<div class="ev"><p><strong>${isRight(q,RUN.sel)?'נכון.':'לא מדויק.'}</strong> ${q.note?esc(q.note):''}</p>${qKey(q)&&lRoute(qKey(q))!==qKey(q)?`<p class="mini">מתוך: <a href="#${lRoute(qKey(q))}">${esc(lTitle(qKey(q)))}</a></p>`:''}</div>`:''}
 <div class="row">${pr&&!RUN.checked?`<button class="btn acc" type="button" data-act="ac-check" ${RUN.sel.length?'':'disabled'}>בדיקה</button>`:`<button class="btn acc" type="button" data-act="ac-next" ${RUN.sel.length?'':'disabled'}>${last?'סיום':'לשאלה הבאה'}</button>`}<a class="btn ghost" href="#${RUN.back||'cur'}">יציאה בלי לשמור</a></div></div></div>`}
function finishRun(){RUN.done=true;const s=RUN.ans.filter(a=>a.ok).length,n=RUN.qs.length,d=today();RUN.score=s;
 if(!RUN.ai)RUN.qs.forEach((q,i)=>{const z=S.qs[q.id]=S.qs[q.id]||{n:0,w:0};z.n++;z.ok=RUN.ans[i].ok;if(!z.ok)z.w++});
 if(RUN.kind==='lesson'){const z=S.quiz[RUN.ref]=S.quiz[RUN.ref]||{hist:[]};z.hist.push({d,s,n})}
 else if(RUN.kind==='module'){(S.mx[RUN.ref]=S.mx[RUN.ref]||[]).push({d,mode:RUN.mode,s,n,wrong:[...new Set(RUN.qs.filter((q,i)=>!RUN.ans[i].ok).map(qKey))]})}
 else if(RUN.kind==='game'){(S.games[RUN.ref]=S.games[RUN.ref]||[]).push({d,s,n})}
 save()}
function vRunEnd(){const n=RUN.qs.length,s=RUN.score,p=pc6(s,n),by={};RUN.qs.forEach((q,i)=>{const k=qKey(q);by[k]=by[k]||[0,0];by[k][1]++;if(RUN.ans[i].ok)by[k][0]++});const ks=Object.entries(by);
 return`<div class="stack"><div><div class="eyebrow">${RUN.mode==='exam'?'תוצאת מבחן':'סיכום תרגול'}</div><h1>${esc(RUN.title)}</h1></div>
 <div class="grid"><div class="card kpi"><b>${p}%</b><span>${s} מתוך ${n} נכונות</span>${bar(s,n)}</div><div class="card"><p><strong>${p>=PASS?'עברת את הסף שקבעתי לקורס, '+PASS+'%.':'מתחת לסף של '+PASS+'%.'}</strong></p><p class="mini">הסף הוא החלטה שלי כמתכננת הקורס, לא תקן חיצוני. הציון נשמר, ואפשר לחזור על המבחן בכל עת.</p></div></div>
 ${ks.length>1?`<div class="card"><h3 style="margin-top:0">לפי נושא</h3>${ks.map(([k,v])=>`<div class="mbar"><span>${v[0]}/${v[1]}</span>${bar(v[0],v[1])}<span></span></div><p class="mini" style="margin:2px 0 8px">${lRoute(k)!==k?`<a href="#${lRoute(k)}">${esc(keyName(k))}</a>`:esc(keyName(k))}</p>`).join('')}</div>`:''}
 <div class="card"><h3 style="margin-top:0">כל השאלות, עם ההסבר לכל אפשרות</h3>${RUN.qs.map((q,i)=>`<details ${RUN.ans[i].ok?'':'open'}><summary>${i+1}. ${RUN.ans[i].ok?'נכון':'לא מדויק'}: ${esc(q.q.slice(0,70))}${q.q.length>70?'...':''}</summary><div style="margin-top:10px">${qBody(q)}${optsHTML(q,RUN.ord[i],RUN.ans[i].sel,true,false)}${q.note?`<p class="hint">${esc(q.note)}</p>`:''}</div></details>`).join('')}</div>
 <div class="row"><a class="btn acc" href="#${RUN.back||'cur'}">חזרה</a><button class="btn" type="button" data-act="ac-again">לנסות שוב</button></div></div>`}

/* selections */
const rank=q=>{const z=S.qs[q.id];return(!z?0:z.ok===false?1:2)+Math.random()*.9};
function pickExam(m){let pool=QB.filter(q=>m===10||q.m===m);if(m===10){const out=[];const per=shuf([1,2,3,4,5,6,7,8,9]).map(k=>pool.filter(q=>q.m===k).sort((a,b)=>rank(a)-rank(b)));for(let r=0;out.length<20&&r<6;r++)per.forEach(a=>{if(a[r]&&out.length<20)out.push(a[r])});return shuf(out)}
 return shuf(pool.sort((a,b)=>rank(a)-rank(b)).slice(0,Math.min(20,pool.length)))}
function pickWeak(m){const wk=weakKeys(m).map(x=>x[0]);return shuf(QB.filter(q=>(m===10||q.m===m)&&wk.includes(qKey(q))).sort((a,b)=>rank(a)-rank(b)).slice(0,8))}
const AIQ=`את כותבת שאלות מבחן בעברית לקורס מתקדם על סטורי באינסטגרם, ללומדת מומחית. החזירי JSON בלבד: מערך של 5 אובייקטים במבנה {"type":"one","ctx":"הקשר, מטרה ותנאים","q":"השאלה","opts":[{"t":"אפשרות","ok":true,"why":"משפט אחד: למה מתאימה או למה פחות"}],"note":""}. בכל שאלה בדיוק ארבע אפשרויות ואחת נכונה. השאלות בוחנות שיקול דעת ויישום ולא זיכרון. המסיחים אמינים, ובאורך דומה לתשובה הנכונה. הגדירי בהקשר את המטרה והתנאים. אל תמציאי מחקרים או נתונים, ואל תציגי העדפה מקצועית כעובדה מדעית. בלי אימוג'ים ובלי מקף ארוך. כל המצבים בדויים.`;

/* ---------- lesson pieces ---------- */
function quizCard(id){const qs=lessonQs(id),z=S.quiz[id],h=z?z.hist:[];if(!qs.length)return`<div class="card flat"><h3 style="margin-top:0">מבחן ידע</h3><p class="hint">מבחן השיעור עוד בפיתוח. החומר של השיעור נכלל במבחן המסכם של המודול.</p></div>`;
 return`<div class="card"><h3 style="margin-top:0">מבחן ידע: ${qs.length} שאלות</h3><p>שאלות של שיקול דעת, לא של זיכרון. אחרי כל שאלה מופיע הסבר לכל אחת מהאפשרויות. המבחן אינו תנאי להמשך.</p>
 ${h.length?`<p class="mini">ניסיונות: ${h.map(x=>pc6(x.s,x.n)+'%').join(' · ')}</p>`:''}<button class="btn acc" type="button" data-act="ac-quiz" data-id="${id}">${h.length?'מבחן חוזר':'למבחן'}</button></div>`}
function lessonNav(id){const i=FLAT.indexOf(id),pv=FLAT[i-1],nx=FLAT[i+1],m=modOf(id);
 return`<div class="card flat" style="margin-top:22px"><div class="row">${pv?`<a class="btn ghost" href="#${lRoute(pv)}">השיעור הקודם</a>`:''}${nx?`<a class="btn acc" href="#${lRoute(nx)}">השיעור הבא: ${esc(lTitle(nx).split(':')[0])}</a>`:''}${m?`<a class="btn ghost" href="#exam-${m.n}">המבחן המסכם של מודול ${m.n}</a>`:''}<a class="btn ghost" href="#cur">תוכנית הלימודים</a></div><p class="mini" style="margin-top:8px">אפשר להמשיך לשיעור הבא בלי מבחן ובלי יישום. שלושת הדברים נרשמים בנפרד.</p></div>`}
function deepCard(id){const d=DEEP[id]||[],p=S.projects[S.projCur],inP=p&&(p.links.includes(id)||projLessons(p).includes(id));
 return`${d.length?`<div class="card flat" style="margin-top:16px"><h4 style="margin-top:0">העמקה: התיאוריה שמאחורי השיעור</h4><p class="mini">חומר מספריית ההעמקה. אינו חלק ממסלול הליבה.</p><ul>${d.map(x=>`<li><a href="#${lRoute(x)}">${esc(lTitle(x))}</a></li>`).join('')}</ul></div>`:''}
 ${p?`<div class="card flat" style="margin-top:16px"><h4 style="margin-top:0">שילוב בפרויקט שלך</h4><p>${esc(p.name)}</p>${inP?`<p class="mini">השיעור משויך לפרויקט.</p><a class="btn sm" href="#proj">לפרויקט</a>`:`<button class="btn sm" type="button" data-act="ac-plink" data-id="${id}">שיוך השיעור לפרויקט</button>`}</div>`:''}`}
const _vcl6=vCraftLesson;vCraftLesson=function(id){let h=_vcl6(id);const t=CRAFT.find(x=>x.id===id);if(!t)return h;const m=modOf(id),k=m?m.core.indexOf(id)+1:0,st=cst(id);
 if(m)h=h.replace(/<div class="eyebrow">.*?<\/div>/,`<div class="eyebrow"><a href="#cur">מודול ${m.n}: ${m.t}</a> · שיעור ${k}</div>`);
 h=h.replace('<div class="card key"><h3 style="margin-top:0">למה דווקא סטורי</h3>',`<div class="ev"><p><strong>מטרת הלמידה.</strong> ${LGOAL[id]||''}</p><p>${stPills(id)||'<span class="mini">עוד לא נלמד</span>'}</p></div><div class="card key"><h3 style="margin-top:0">למה דווקא סטורי</h3>`);
 h=h.replace('<section class="step"><div class="n">06</div>',quizCard(id)+'<section class="step"><div class="n">06</div>');
 h=h.replace('<a class="btn sm ghost" href="#craft">לכל הטכניקות</a>',`<button class="btn sm ${st.applied?'':'ghost'}" type="button" data-act="ac-applied" data-id="${id}">${st.applied?'סומן: יישמתי בחשבון':'סימון: יישמתי בחשבון'}</button>`);
 return h.replace(/<\/article>\s*$/,deepCard(id)+lessonNav(id)+'</article>')};
function vMed(){const st=cst('med');return`<article><div class="eyebrow"><a href="#cur">מודול 1: ${CUR[0].t}</a> · שיעור 1</div><h1>המדיום: תשעה מאפיינים וארבע מטרות</h1><p class="lede">לפני הטכניקות, המפה. תשעה דברים שסטורי יכול לעשות ופורמטים אחרים אינם יכולים באותה מידה, וארבע מטרות נפרדות שכל טכניקה בקורס משרתת אחת או שתיים מהן.</p>
 <div class="ev"><p><strong>מטרת הלמידה.</strong> ${LGOAL.med}</p><p>${stPills('med')||'<span class="mini">עוד לא נלמד</span>'}</p></div>
 <section class="step"><div class="n">01</div><h3>ארבע מטרות נפרדות</h3><p>טכניקה שמשרתת אחת מהן אינה משרתת בהכרח את האחרות. רוב הטעויות בהערכת סטורי הן שיפוט של מטרה אחת לפי המדד של אחרת.</p>
 ${[1,2,3,4].map(i=>{const g=G4[i];return`<div class="card flat" style="margin-top:12px"><h4 style="margin-top:0">${i}. ${g.n}</h4><p><strong>${g.q}</strong></p><p><strong>איפה רואים את זה:</strong> ${g.sig}</p><p><strong>דרך מה זה קורה:</strong> ${g.mech}</p><div class="ev"><p><strong>מגבלה:</strong> ${g.cav}</p><div class="src">מקור: ${cite(g.src)}</div></div></div>`}).join('')}</section>
 <section class="step"><div class="n">02</div><h3>תשעה מאפיינים של המדיום</h3><p>לכל מאפיין: מה הוא מאפשר, ולמה ריל אינו עושה זאת באותה מידה. ההשוואות לריל הן תיאור של אופן פעולת המוצר והערכה מקצועית, לא ממצא מחקרי.</p>
 ${MED.map(p=>`<div class="card flat" style="margin-top:12px"><h4 style="margin-top:0">${p.n}</h4><p>${p.what}</p><p><strong>ומה בריל:</strong> ${p.reel}</p><p class="mini">שיעורים שנשענים על המאפיין: ${p.tq.filter(q=>q.id).map(q=>`<a href="#craft-${q.id}">${esc(cshort(CRAFT.find(t=>t.id===q.id)))}</a>`).join(' · ')||'עוד לא נכתבו'}</p></div>`).join('')}</section>
 <section class="step"><div class="n">03</div><h3>איך משתמשים במפה</h3><p>לפני שמעלים רצף, שתי שאלות. הראשונה: איזו מארבע המטרות הוא משרת, ואיך אדע. השנייה: האם הוא משתמש במשהו שיש רק בסטורי, או שהוא ריל שנחתך לפריימים. אם התשובה לשנייה היא שלא, ייתכן שהתוכן טוב, ושמקומו בפורמט אחר.</p></section>
 ${quizCard('med')}
 <div class="card key" style="margin-top:16px"><p><strong>מה לקחת מכאן:</strong> סטורי אינו סרטון קצר בפורמט אנכי. הוא רצף שנבנה לאורך יום, מול אותן צופות, שיכולות לענות. וכל רצף נשפט לפי המטרה שלו, לא לפי המדד שהכי קל לראות.</p><div class="row"><button class="btn sm" type="button" data-act="cr-done" data-id="med">${st.done?'סומן כנלמד':'סימון כנלמד'}</button></div></div>
 ${deepCard('med')}${lessonNav('med')}</article>`}

/* ---------- curriculum ---------- */
const mStats=m=>{const all=m.core.concat(m.base),q=m.core.filter(id=>lessonQs(id).length);return{all:all.length,lrn:all.filter(learned).length,q:q.length,qp:q.filter(id=>qBest(id)>=PASS).length,ap:all.filter(appliedL).length}};
const mxLast=n=>{const a=S.mx[n]||[];return a.length?a[a.length-1]:null};
function vCur(){const full=CUR.reduce((a,m)=>a+m.core.length,0),base=CUR.reduce((a,m)=>a+m.base.length,0),plan=CUR.reduce((a,m)=>a+m.plan.length,0);
 const row=(id,kind)=>`<div class="lrow"><div class="tt"><a href="#${lRoute(id)}">${esc(lTitle(id))}</a></div><span class="pill ${kind==='core'?'':'lock'}">${kind==='core'?'שיעור מלא':'מלא, במבנה הקודם'}</span>${stPills(id)}</div>`;
 return`<div class="stack"><div><div class="eyebrow">תוכנית הלימודים</div><h1>עשרה מודולים, מסלול אחד</h1><p class="lede">כל מה שנכתב בקורס מסודר כאן, מההתחלה ועד פרויקט הגמר. אין נעילות: אפשר ללמוד כמה שיעורים ברצף, ולדלג.</p>
 <p class="mini">${full} שיעורים מלאים במבנה החדש · ${base} שיעורי יסוד מלאים במבנה הקודם, בלי מבחן שיעור · ${plan} שיעורים מחכים לפיתוח.</p></div>
 ${CUR.map(m=>{const s=mStats(m),x=mxLast(m.n),pool=QB.filter(q=>m.n===10||q.m===m.n).length;return`<section class="card" id="mod-${m.n}"><div class="eyebrow">מודול ${m.n}</div><h2 style="margin-top:2px">${m.t}</h2><p>${m.d}</p>
  ${s.all?`<div class="mbar"><span>נלמדו</span>${bar(s.lrn,s.all)}<span>${s.lrn}/${s.all}</span></div><div class="mbar"><span>מבחני שיעור</span>${bar(s.qp,s.q)}<span>${s.qp}/${s.q}</span></div><div class="mbar"><span>יושמו</span>${bar(s.ap,s.all)}<span>${s.ap}/${s.all}</span></div>`:''}
  ${m.n===10?`<p>פרויקט הגמר מתנהל בעמוד הפרויקט: מהלך אמיתי אחד, שמשויכים אליו שיעורים מכמה מודולים.</p><a class="btn" href="#proj">לפרויקט שלי</a>`:''}
  ${m.n===4?'<div class="ev"><p>במודול הזה עוד אין שיעורים במבנה החדש. ארבעת שיעורי היסוד מלאים, והמבחן המסכם נשען עליהם.</p></div>':''}
  <div style="margin-top:12px">${m.core.map(id=>row(id,'core')).join('')}${m.base.map(id=>row(id,'base')).join('')}${m.plan.map(t=>`<div class="lrow wait"><div class="tt">${esc(t)}</div><span class="pill lock">מחכה לפיתוח</span></div>`).join('')}</div>
  <div class="row" style="margin-top:14px"><a class="btn ${m.n===10?'acc':''}" href="#exam-${m.n}">${m.n===10?'המבחן המסכם של הקורס':'מבחן מסכם למודול'} · ${Math.min(20,pool)} שאלות</a>${x?`<span class="pill ${pc6(x.s,x.n)>=PASS?'done':''}">אחרון: ${pc6(x.s,x.n)}%</span>`:''}</div>
  ${m.lib.length?`<p class="mini" style="margin-top:12px">מספריית ההעמקה: ${m.lib.map(x=>`<a href="#${x[0]}">${esc(x[1])}</a>`).join(' · ')}</p>`:''}</section>`}).join('')}</div>`}
function vMExam(n){const m=CUR.find(x=>x.n===n);if(!m)return vCur();const pool=QB.filter(q=>n===10||q.m===n),hist=S.mx[n]||[],wk=weakKeys(n),cnt=Math.min(20,pool.length),seen=pool.filter(q=>S.qs[q.id]).length;
 return`<div class="stack"><div><div class="eyebrow"><a href="#cur">מודול ${n}</a></div><h1>${n===10?'המבחן המסכם של הקורס':'מבחן מסכם: '+m.t}</h1><p class="lede">${cnt} שאלות שמשלבות את כל מה שנלמד ${n===10?'בקורס, משני מודולים לפחות בכל פעם':'במודול'}. בכל ניסיון נבחרות קודם שאלות שעוד לא ראית, ואחריהן שאלות שטעית בהן.</p></div>
 ${cnt<15?`<div class="ev"><p>בבנק של המודול יש כרגע ${pool.length} שאלות, פחות מ-15. המבחן יתארך כשייכתבו שיעורים נוספים.</p></div>`:''}
 <div class="grid"><div class="card"><h3 style="margin-top:0">מצב תרגול</h3><p>אחרי כל שאלה: מה נכון, ולמה כל אחת מהאפשרויות האחרות פחות מתאימה.</p><button class="btn acc" type="button" data-act="ac-exam" data-n="${n}" data-mode="practice">התחלה בתרגול</button></div>
 <div class="card"><h3 style="margin-top:0">מצב מבחן</h3><p>בלי משוב באמצע. בסוף: ציון, פירוט לפי נושא, והסבר לכל שאלה.</p><button class="btn acc" type="button" data-act="ac-exam" data-n="${n}" data-mode="exam">התחלה במבחן</button></div></div>
 <div class="card"><h3 style="margin-top:0">הניסיונות שלך</h3>${hist.length?`<div class="scroll"><table><tr><th>תאריך</th><th>מצב</th><th>ציון</th><th>נושאים שבהם טעית</th></tr>${hist.map(h=>`<tr><td>${h.d}</td><td>${h.mode==='exam'?'מבחן':'תרגול'}</td><td>${pc6(h.s,h.n)}% (${h.s}/${h.n})</td><td style="white-space:normal;min-width:180px">${h.wrong.map(keyName).map(esc).join(', ')||'אין'}</td></tr>`).join('')}</table></div>${hist.length>1?`<p class="mini">מהניסיון הראשון לאחרון: ${pc6(hist[0].s,hist[0].n)}% ואז ${pc6(hist[hist.length-1].s,hist[hist.length-1].n)}%.</p>`:''}`:'<p class="hint">עוד לא נבחנת במודול הזה.</p>'}<p class="mini">ראית עד עכשיו ${seen} מתוך ${pool.length} השאלות שבבנק.</p></div>
 <div class="card"><h3 style="margin-top:0">תרגול חוזר</h3>${wk.length?`<p>נושאים שבהם התשובה האחרונה שלך הייתה שגויה:</p><ul>${wk.map(([k,c])=>`<li>${lRoute(k)!==k?`<a href="#${lRoute(k)}">${esc(keyName(k))}</a>`:esc(keyName(k))}: ${c===1?'שאלה אחת':c+' שאלות'}</li>`).join('')}</ul><div class="row"><button class="btn" type="button" data-act="ac-weak" data-n="${n}">תרגול בנושאים האלה</button><button class="btn needs-ai" type="button" data-act="ac-aiq" data-n="${n}">חמש שאלות חדשות מהמנטור</button></div><div class="ai" id="aiq-out"></div><p class="mini">התרגול החוזר בוחר קודם שאלות מהבנק שעוד לא ראית באותם נושאים, ואחריהן את אלה שטעית בהן, בסדר אפשרויות אחר. שאלות חדשות לגמרי נכתבות על ידי המנטור, רק בתוך Claude, ואינן נבדקות מראש.</p>`:'<p class="hint">אחרי ניסיון ראשון יופיעו כאן הנושאים שכדאי לחזור עליהם.</p>'}</div></div>`}

/* ---------- games ---------- */
let G=null;
const ORDSRC=()=>CRAFT.flatMap(t=>t.ex.map((x,i)=>({t,x,i}))).filter(o=>o.x.frames&&o.x.frames.length>=4&&o.x.frames.length<=6&&o.x.frames.every(f=>f.text&&f.text.length>3));
const gCount=k=>(S.games[k]||[]).length;
function vPlay(){const c=(h,t,d,k)=>`<a class="card" href="#${h}" style="text-decoration:none;color:inherit"><h3 style="margin-top:0">${t}</h3><p>${d}</p><p class="mini">${gCount(k)?gCount(k)+' סיבובים':'עוד לא שיחקת'}</p></a>`,nq=t=>QB.filter(q=>q.type===t).length;
 return`<div class="stack"><div><div class="eyebrow">תרגול פעיל</div><h1>משחקים וסימולציות</h1><p class="lede">שמונה פעילויות שאינן קריאה וכתיבה. כולן פועלות בלי מנטור, והמצבים בהן בדויים.</p></div><div class="grid">
 ${c('play-order','סידור פריימים','רצף מעורבב מתוך אחד השיעורים. סדרי אותו, וראי מה כל פריים עושה.','order')}
 ${c('play-weak','הפריים החלש','רצף עם מטרה מוגדרת, ופריים אחד שפוגע בה. מצאי אותו.','weak')}
 ${c('play-cta','התאמת הנעה למטרה','מטרה, קהל ומה שקדם. איזו הנעה מתאימה? '+nq('cta')+' מצבים בבנק.','g-cta')}
 ${c('play-hook','ארבע גרסאות לאותו פריים','ארבעה ניסוחים של פתיחה, תחת מטרה ותנאים. '+nq('hook')+' מצבים בבנק.','g-hook')}
 ${c('play-match','טכניקה למצב','מצב עסקי או אישי, וארבע טכניקות. איזו מתאימה? '+nq('match')+' מצבים בבנק.','g-match')}
 ${c('play-spot','זיהוי טכניקה וטעות ברצף','רצף קצר: מה הטכניקה, או מה הטעות. '+(nq('spot')+nq('flaw'))+' מצבים בבנק.','g-spot')}
 ${c('play-data','ניתוח נתונים','טבלה קטנה, ושאלה: מה מותר להסיק, ומה כדאי לבדוק.','g-data')}
 ${c('play-day','יום סטוריז שמתפתח','יום אחד, חמש החלטות. מה שקורה אחר כך תלוי במה שבחרת.','br-day')}
 ${c('play-dm','שיחה עם לקוחה פוטנציאלית','היא שלחה מילה אחת. מה עונים, ומה קורה אחר כך.','br-dm')}</div>
 <div class="card flat"><p class="mini">סימולציות פתוחות, שבהן כותבים בחופשיות ומקבלים ניתוח מהמנטור, נמצאות ב<a href="#lib">ספריית ההעמקה</a>: סימולטור יום, מעבדת שיחות, מעבדת CTA ומעבדת מהלכי מכירה.</p></div></div>`}
function newOrder(){const src=ORDSRC(),o=src[Math.floor(Math.random()*src.length)];let arr=shuf(o.x.frames.map((_,i)=>i));if(arr.every((v,i)=>v===i))arr.reverse();G={type:'order',o,arr,checked:false}}
function vOrder(){if(!G||G.type!=='order')newOrder();const fr=G.o.x.frames,ok=G.arr.filter((v,i)=>v===i).length;
 return`<div class="stack"><div><div class="eyebrow"><a href="#play">משחקים</a></div><h1>סידור פריימים</h1><p><strong>${esc(G.o.x.t)}.</strong> ${G.o.x.ctx}</p></div>
 <div class="card">${G.checked?`<p><strong>${ok===fr.length?'הסדר נכון.':ok+' מתוך '+fr.length+' במקומם.'}</strong> זה הסדר שבשיעור, עם התפקיד של כל פריים. לפעמים גם סדר אחר עובד: אם שלך שונה, שאלי את עצמך מה הוא משנה לצופה.</p>${fr.map((f,i)=>`<div class="qf"><b>${i+1}</b>${esc(f.text)}<span class="why" style="display:block;font-size:14.5px;color:var(--muted);margin-top:4px">${f.why||''}</span></div>`).join('')}<p class="mini">מתוך: <a href="#craft-${G.o.t.id}">${esc(G.o.t.title)}</a></p><div class="row"><button class="btn acc" type="button" data-act="ac-order-new">רצף נוסף</button><a class="btn ghost" href="#play">לכל המשחקים</a></div>`
 :`<p class="hint">הזיזי את הפריימים למעלה ולמטה עד שהרצף נכון.</p>${G.arr.map((v,i)=>`<div class="qf"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="flex:1;min-width:0"><b>${i+1}</b>${esc(fr[v].text)}</div><button class="btn sm ghost" type="button" data-act="ac-mv" data-i="${i}" data-d="-1" ${i?'':'disabled'} aria-label="למעלה">מעלה</button><button class="btn sm ghost" type="button" data-act="ac-mv" data-i="${i}" data-d="1" ${i<G.arr.length-1?'':'disabled'} aria-label="למטה">מטה</button></div></div>`).join('')}<button class="btn acc" type="button" data-act="ac-order-check">בדיקה</button>`}</div></div>`}
function vWeak(){if(!G||G.type!=='weak')G={type:'weak',i:Math.floor(Math.random()*WEAKF.length),pick:null};const w=WEAKF[G.i],done=G.pick!=null;
 return`<div class="stack"><div><div class="eyebrow"><a href="#play">משחקים</a></div><h1>הפריים החלש</h1><div class="ev"><p>${esc(w.ctx)}</p></div></div>
 <div class="card"><p class="hint">${done?'':'הקישי על הפריים שהכי פוגע במטרה.'}</p>${w.frames.map((f,i)=>`<button type="button" class="qo${done?(i===w.weak?' ok':i===G.pick?' no':''):''}" ${done?'disabled':`data-act="ac-weakpick" data-i="${i}"`}>${done&&i===w.weak?'<span class="mk">הפריים החלש</span>':done&&i===G.pick?'<span class="mk">הבחירה שלך</span>':''}<b style="color:var(--accent);margin-inline-end:8px">${i+1}</b>${esc(f)}</button>`).join('')}
 ${done?`<div class="ev"><p><strong>${G.pick===w.weak?'נכון.':'לא זה.'}</strong> ${esc(w.why)}</p><p><strong>תיקון אפשרי:</strong> ${esc(w.fix)}</p><p class="mini">מתוך: <a href="#${lRoute(w.l)}">${esc(lTitle(w.l))}</a></p></div><div class="row"><button class="btn acc" type="button" data-act="ac-weaknew">רצף נוסף</button><a class="btn ghost" href="#play">לכל המשחקים</a></div>`:''}</div></div>`}
function vBr(k){const sim=BR[k];if(!G||G.type!=='br'||G.k!==k)G={type:'br',k,node:sim.start,log:[],pts:0,max:0,pend:null,end:null};const nd=sim.nodes[G.node];
 const sum=()=>`<div class="card"><h3 style="margin-top:0">סיכום</h3>${G.end?`<p>${esc(G.end)}</p>`:''}<div class="grid"><div class="card kpi"><b>${G.pts}/${G.max}</b><span>נקודות בהחלטות שקיבלת</span>${bar(G.pts,G.max)}</div></div>${G.log.map((x,i)=>`<div class="ev"><p><strong>${i+1}.</strong> ${esc(x.t)}</p><p>${esc(x.fb)}</p>${x.l?`<p class="mini">לחזרה: <a href="#${lRoute(x.l)}">${esc(lTitle(x.l))}</a></p>`:''}</div>`).join('')}<p class="mini">הניקוד משקף את העקרונות שנלמדו בקורס, תחת המטרה שהוגדרה בפתיחה. במציאות, קהל אחר או מטרה אחרת יכולים להצדיק בחירה אחרת.</p><div class="row"><button class="btn acc" type="button" data-act="ac-brnew" data-k="${k}">לשחק שוב, בדרך אחרת</button><a class="btn ghost" href="#play">לכל המשחקים</a></div></div>`;
 return`<div class="stack"><div><div class="eyebrow"><a href="#play">משחקים</a></div><h1>${sim.t}</h1>${G.log.length?'':`<div class="ev"><p>${esc(sim.intro)}</p></div>`}</div>
 ${G.done?sum():`<div class="card"><p class="mini">החלטה ${G.log.length+(G.pend?0:1)}</p><p style="font-size:18px">${esc(nd.say)}</p>${nd.ch.map((c,i)=>`<button type="button" class="qo${G.pend?(G.pend===c?' sel':''):''}" ${G.pend?'disabled':`data-act="ac-brpick" data-i="${i}"`}>${esc(c.t)}</button>`).join('')}
 ${G.pend?`<div class="ev"><p>${esc(G.pend.fb)}</p></div><button class="btn acc" type="button" data-act="ac-brgo">המשך</button>`:''}</div>`}</div>`}
const ARC={cta:['cta'],hook:['hook'],match:['match'],spot:['spot','flaw'],data:null},ARCT={cta:'התאמת הנעה למטרה',hook:'ארבע גרסאות לאותו פריים',match:'טכניקה למצב',spot:'זיהוי טכניקה וטעות ברצף',data:'ניתוח נתונים'};
function startArc(k){const pool=QB.filter(q=>k==='data'?!!q.tbl:ARC[k].includes(q.type)).sort((a,b)=>rank(a)-rank(b)).slice(0,5);if(!pool.length)return false;startRun({key:'g-'+k,title:ARCT[k],qs:shuf(pool),mode:'practice',kind:'game',ref:'g-'+k,back:'play'});return true}

/* ---------- project ---------- */
const projLessons=p=>[...new Set(NEEDS.filter(n=>p.needs.includes(n[0])).flatMap(n=>n[2]).concat(p.links))];
const PROJ_PRE=`את מורה בקורס מתקדם על סטורי באינסטגרם. הלומדת הכניסה פרויקט אמיתי שהיא עובדת עליו, כדי לתרגל דרכו את החומר. תפקידך להציע באיזה סדר ללמוד את השיעורים שמשויכים לפרויקט, ואיך כל טכניקה יכולה להשתלב בו. כתבי בעברית, בלשון נקבה, בלי אימוג'ים ובלי מקף ארוך.
כללים מחייבים:
- זה אינו ייעוץ עסקי. אל תעירי על המוצר, על המחיר, על המיצוב או על האסטרטגיה, ואל תבקשי מחקר או נתונים.
- אל תמציאי פרטים על הפרויקט. השתמשי רק במה שכתבה.
- אל תבטיחי תוצאות. טכניקה היא כלי, לא ערובה.
- הציעי רק שיעורים מהרשימה שתקבלי. אם משהו שהיא רוצה ללמוד עוד לא נכתב, אמרי זאת.
- עד 230 מילים.`;
function vProj(){const p=S.projects[S.projCur],b='projects.'+S.projCur,ls=projLessons(p),mods=new Set(ls.filter(id=>p.done[id]).map(id=>(modOf(id)||{}).n)),nd=ls.filter(id=>p.done[id]).length;
 return`<div class="stack"><div><div class="eyebrow">מודול 10 · למידה דרך פרויקט אמיתי</div><h1>הפרויקט שלי</h1><p class="lede">פרויקט הוא דרך לתרגל את החומר על משהו אמיתי. הוא אינו תחליף ללימוד השיעורים, והקורס אינו ייעוץ עסקי. שיעור שמשויך לפרויקט מקבל כאן מקום אחד, בלי משימות כפולות.</p></div>
 <div class="chips">${S.projects.map((x,i)=>`<button type="button" class="chip${i===S.projCur?' on':''}" data-act="ac-pcur" data-i="${i}">${esc(x.name.slice(0,34))||'פרויקט ללא שם'}</button>`).join('')}<button type="button" class="chip" data-act="ac-pnew">פרויקט חדש</button></div>
 <div class="card"><div class="field"><label for="pj-n">שם הפרויקט</label><input id="pj-n" type="text" data-bind="${b}.name" value="${esc(p.name)}"></div>
 <div class="field"><label for="pj-d">מה הפרויקט, באיזה שלב הוא, ומה לוח הזמנים. כמה משפטים מספיקים</label><textarea id="pj-d" data-bind="${b}.desc" style="min-height:90px">${esc(p.desc)}</textarea></div>
 <p><strong>מה את רוצה ללמוד דרך הפרויקט הזה?</strong></p><div class="chips">${NEEDS.map(n=>`<button type="button" class="chip${p.needs.includes(n[0])?' on':''}" data-act="ac-need" data-k="${n[0]}">${n[1]}</button>`).join('')}</div></div>
 <div class="card"><h3 style="margin-top:0">מפת הלמידה של הפרויקט</h3><p class="mini">לכל דבר שבחרת: השיעורים המלאים שמלמדים אותו, חומר העמקה, ומה שעוד לא נכתב.</p>
 ${NEEDS.filter(n=>p.needs.includes(n[0])).map(n=>`<div class="lrow" style="display:block"><p style="margin:0 0 4px"><strong>${n[1]}</strong></p>${n[2].length?`<p class="mini" style="margin:0">שיעורים מלאים: ${n[2].map(id=>`<a href="#${lRoute(id)}">${esc(cshort(CRAFT.find(t=>t.id===id)))}</a>${learned(id)?' (נלמד)':''}`).join(' · ')}</p>`:'<p class="mini" style="margin:0">עוד אין שיעור מלא במבנה החדש.</p>'}${n[3].length?`<p class="mini" style="margin:0">העמקה: ${n[3].map(id=>`<a href="#${lRoute(id)}">${esc(lTitle(id).split(':').slice(-1)[0].trim().slice(0,40))}</a>`).join(' · ')}</p>`:''}${n[4].length?`<p class="mini" style="margin:0">מחכה לפיתוח: ${n[4].map(esc).join(' · ')}</p>`:''}</div>`).join('')||'<p class="hint">בחרי למעלה מה את רוצה ללמוד.</p>'}
 <div class="row" style="margin-top:14px"><button class="btn needs-ai" type="button" data-act="ac-pplan">הצעת סדר למידה ושילוב, מהמנטור</button></div><div class="ai" id="pj-out">${p.plan?'<div class="ai-txt">'+md(p.plan)+'</div>':''}</div></div>
 <div class="card"><h3 style="margin-top:0">השיעורים המשויכים: מקום אחד לכל שיעור</h3><p class="mini">שיעור שמופיע תחת כמה נושאים מופיע כאן פעם אחת. סימון "יושם בפרויקט" נרשם כיישום של השיעור, ואינו מסמן אותו כנלמד.</p>
 ${ls.length?ls.map(id=>`<div class="lrow" style="display:block"><div class="row"><div class="tt" style="flex:1"><a href="#${lRoute(id)}">${esc(lTitle(id))}</a></div>${stPills(id)}</div><div class="field" style="margin-top:8px"><label for="pw-${id}">איך הטכניקה נכנסת לפרויקט: מה תעשי, ומתי</label><textarea id="pw-${id}" data-bind="${b}.work.${id}" style="min-height:56px">${esc(p.work[id]||'')}</textarea></div><div class="row"><button type="button" class="btn sm ${p.done[id]?'':'ghost'}" data-act="ac-pdone" data-id="${id}">${p.done[id]?'יושם בפרויקט':'סימון: יושם בפרויקט'}</button>${p.links.includes(id)?`<button type="button" class="btn sm ghost" data-act="ac-punlink" data-id="${id}">הסרת השיוך</button>`:''}</div></div>`).join(''):'<p class="hint">עוד אין שיעורים משויכים.</p>'}</div>
 <div class="card"><h3 style="margin-top:0">פרויקט גמר</h3><p>פרויקט נחשב לפרויקט גמר כשיושמו בו חמישה שיעורים לפחות, מארבעה מודולים שונים לפחות, ונכתב עליו סיכום. הרף הוא החלטה שלי כמתכננת הקורס.</p>
 <div class="mbar"><span>שיעורים</span>${bar(Math.min(nd,5),5)}<span>${nd}/5</span></div><div class="mbar"><span>מודולים</span>${bar(Math.min(mods.size,4),4)}<span>${mods.size}/4</span></div>
 <div class="field" style="margin-top:12px"><label for="pj-r">סיכום: מה עבד, מה לא, ומה תעשי אחרת. נכתב בסוף הפרויקט</label><textarea id="pj-r" data-bind="${b}.refl" style="min-height:90px">${esc(p.refl||'')}</textarea></div>
 <p class="mini">${nd>=5&&mods.size>=4&&(p.refl||'').trim().length>=80?'הפרויקט עומד בתנאי פרויקט הגמר.':'התנאים עוד לא התמלאו.'}</p><a class="btn" href="#exam-10">למבחן המסכם של הקורס</a></div></div>`}

/* ---------- dashboard ---------- */
function vDash(){const nx=nextUp(),m=nx&&modOf(nx),lrn=FLAT.filter(learned).length,coreQ=FLAT.filter(id=>lessonQs(id).length),qp=coreQ.filter(id=>qBest(id)>=PASS).length,ap=FLAT.filter(appliedL).length,mxN=Object.values(S.mx).reduce((a,b)=>a+b.length,0);
 const acc=CUR.slice(0,9).map(c=>({c,...modAcc(c.n)})).filter(x=>x.n>=5),strong=acc.filter(x=>pc6(x.ok,x.n)>=80),weak=acc.filter(x=>pc6(x.ok,x.n)<60),wk=weakKeys(10).slice(0,6);
 const attempts=[].concat(...Object.entries(S.quiz).map(([id,z])=>z.hist.map(h=>({d:h.d,t:'מבחן שיעור: '+lTitle(id).split(':')[0],p:pc6(h.s,h.n),r:lRoute(id)}))),...Object.entries(S.mx).map(([n,a])=>a.map(h=>({d:h.d,t:(+n===10?'מבחן מסכם לקורס':'מבחן מודול '+n)+(h.mode==='exam'?'':', תרגול'),p:pc6(h.s,h.n),r:'exam-'+n})))).sort((a,b)=>a.d<b.d?1:-1);
 const openT=S.itasks.filter(t=>!t.applied).length,p=S.projects[S.projCur],pl=p?projLessons(p):[],pOpen=pl.filter(id=>!p.done[id]).length,pend=(typeof pending==='function'?pending().length:0);
 return`<div class="stack"><div><div class="eyebrow">האקדמיה לאמנות הסטורי והמכירה</div><h1>${lrn?'ממשיכות':'ברוכה הבאה'}</h1><p class="lede">קורס אחד, עשרה מודולים. כאן רואים מה נלמד, מה הבא בתור, ומה כדאי לחזק.</p></div>
 <div class="card key"><div class="eyebrow">השיעור הבא</div>${nx?`<h2 style="margin-top:4px">${esc(lTitle(nx))}</h2><p class="mini">מודול ${m.n}: ${m.t}${isCore(nx)?'':' · שיעור יסוד, במבנה הקודם'}</p><div class="row"><a class="btn acc" href="#${lRoute(nx)}">להמשיך ללמוד</a><a class="btn ghost" href="#cur">לבחור שיעור אחר</a></div><p class="mini" style="margin-top:8px">אין מגבלה יומית ואין נעילות. בסוף כל שיעור יש כפתור לשיעור הבא.</p>`:'<h2 style="margin-top:4px">סימנת את כל השיעורים הכתובים כנלמדו</h2><a class="btn acc" href="#proj">לפרויקט הגמר</a>'}</div>
 <div class="grid"><div class="card kpi"><b>${lrn}/${FLAT.length}</b><span>שיעורים שנלמדו</span>${bar(lrn,FLAT.length)}</div><div class="card kpi"><b>${qp}/${coreQ.length}</b><span>מבחני שיעור מעל ${PASS}%</span>${bar(qp,coreQ.length)}</div><div class="card kpi"><b>${ap}/${FLAT.length}</b><span>שיעורים שיושמו בפועל</span>${bar(ap,FLAT.length)}</div><div class="card kpi"><b>${mxN}</b><span>מבחנים מסכמים שביצעת</span></div></div>
 <p class="mini">לימוד, מבחן ויישום נספרים בנפרד. אף אחד מהם אינו תנאי לאחר.</p>
 <div class="card"><h3 style="margin-top:0">ההתקדמות בכל מודול</h3><div class="scroll"><table><tr><th>מודול</th><th>נלמדו</th><th>מבחני שיעור</th><th>יושמו</th><th>מבחן מסכם</th></tr>${CUR.map(c=>{const s=mStats(c),x=mxLast(c.n);return`<tr><td style="white-space:normal;min-width:200px"><a href="#cur" data-act="ac-tomod" data-n="${c.n}">${c.n}. ${c.t}</a></td><td>${s.all?s.lrn+'/'+s.all:'אין'}</td><td>${s.q?s.qp+'/'+s.q:'אין'}</td><td>${s.all?s.ap+'/'+s.all:'אין'}</td><td>${x?`<a href="#exam-${c.n}">${pc6(x.s,x.n)}%</a>`:`<a href="#exam-${c.n}">טרם</a>`}</td></tr>`}).join('')}</table></div></div>
 <div class="grid"><div class="card"><h3 style="margin-top:0">איפה את חזקה</h3>${strong.length?`<ul>${strong.map(x=>`<li>${x.c.t.split(':')[0]}: ${pc6(x.ok,x.n)}% (${x.n} שאלות)</li>`).join('')}</ul>`:'<p class="hint">יופיע אחרי חמש שאלות לפחות במודול, עם 80% ומעלה בתשובה האחרונה לכל שאלה.</p>'}</div>
 <div class="card"><h3 style="margin-top:0">מה כדאי לתרגל שוב</h3>${wk.length?`<ul>${wk.map(([k,c])=>`<li>${lRoute(k)!==k?`<a href="#${lRoute(k)}">${esc(keyName(k))}</a>`:esc(keyName(k))}: ${c===1?'שאלה שגויה אחת':c+' שאלות שגויות'}</li>`).join('')}</ul>${weak.length?`<p class="mini">מודולים מתחת ל-60%: ${weak.map(x=>x.c.n).join(', ')}.</p>`:''}<a class="btn sm" href="#exam-${(weak[0]||{c:{n:10}}).c.n}">לתרגול חוזר</a>`:'<p class="hint">נושאים שבהם טעית יופיעו כאן, עם קישור לתרגול חוזר.</p>'}</div></div>
 <div class="card"><h3 style="margin-top:0">המבחנים שלך</h3>${attempts.length?`<div class="scroll"><table><tr><th>תאריך</th><th>מבחן</th><th>ציון</th></tr>${attempts.slice(0,8).map(a=>`<tr><td>${a.d}</td><td style="white-space:normal;min-width:200px"><a href="#${a.r}">${esc(a.t)}</a></td><td>${a.p}%</td></tr>`).join('')}</table></div>${attempts.length>8?`<p class="mini">מוצגים שמונת האחרונים מתוך ${attempts.length}.</p>`:''}`:'<p class="hint">עוד לא נבחנת. בכל שיעור מלא יש מבחן, ובכל מודול מבחן מסכם.</p>'}</div>
 <div class="card"><h3 style="margin-top:0">יישום שמחכה לך</h3><ul><li>${p?`בפרויקט "${esc(p.name.slice(0,40))}": ${pOpen} שיעורים משויכים שעוד לא יושמו. <a href="#proj">לפרויקט</a>`:'אין פרויקט פעיל. <a href="#proj">לפתיחת פרויקט</a>'}</li><li>${openT} משימות משולבות פתוחות${pend?', ו-'+pend+' משימות של שיעורי היסוד':''}. <a href="#learn">למרכז המשימות</a></li></ul><p class="mini">יישום אינו תנאי להתקדמות. הוא נרשם בנפרד.</p></div>
 <div class="row"><a class="btn" href="#play">משחקים וסימולציות</a><a class="btn ghost" href="#lib">ספריית ההעמקה</a></div></div>`}
function vDeepLib(){const c=(h,t,d)=>`<a class="card" href="#${h}" style="text-decoration:none;color:inherit"><h3 style="margin-top:0">${t}</h3><p>${d}</p></a>`;
 return`<div class="stack"><div><div class="eyebrow">מחוץ למסלול הליבה</div><h1>ספריית ההעמקה</h1><p class="lede">כל מה שנכתב בגרסאות הקודמות ואינו חלק ממסלול הליבה. שום דבר לא נמחק, וכל הנתונים שהזנת נשמרו. מכל שיעור יש קישור לחומר הרלוונטי כאן.</p></div>
 <h3>תיאוריה ומודלים</h3><div class="grid">${c('medmap','מפת המדיום, עם סינון לפי מטרה','תשעת המאפיינים וכל הטכניקות, כולל אלה שעוד לא נכתבו, ובניית משימה משולבת מטכניקות שנלמדו.')}${c('mechs','תשעת מנגנוני המכירה','הזדהות, שאיפה, שינוי אמונה, הדגמה, הוכחה, אבחון, ניגוד, הצעה ישירה, חשיפת תהליך.')}${c('map','שיעורי היסוד, לפי הסדר הקודם','28 השיעורים של הגרסאות הקודמות. הם משובצים גם במודולים של תוכנית הלימודים.')}${c('model','מודל ההתקדמות','מחשיפה ועד רכישה: השלבים והמדדים של כל אחד.')}${c('library','תבניות ומקורות','כל המקורות של הקורס, עם סיווג וקישור ישיר.')}</div>
 <h3>מעבדות וסימולציות עם מנטור</h3><div class="grid">${c('day','סימולטור יום סטוריז','תכנון יום שלם, עם אירועים לא צפויים.')}${c('dm','מעבדת שיחות','שיחה חופשית עם לקוחה מדומה.')}${c('cta','מעבדת CTA','ספרייה של 100 הנעות מסווגות, ותרגילי התאמה.')}${c('moves','מעבדת מהלכי מכירה','בניית מהלך של יום עד חודש.')}${c('labs','כל המעבדות','כולל Story Lab ומודיעין תוכן.')}</div>
 <h3>כלי עבודה ומעקב</h3><div class="grid">${c('learn','מרכז הניסויים והמשימות','למידה מרוכזת, משימות משולבות, מבחני שילוב, מקרי בוחן והערכת מיומנות.')}${c('performance','יומן הביצועים','רישום רצפים ונתונים, ומדדים ביחס לחשיפה.')}${c('plan','תוכנית 30 יום','תוכנית היישום מהגרסאות הקודמות.')}${c('diagnostic','אבחון אישי','שאלון הפתיחה והפרופיל שנבנה ממנו.')}</div></div>`}

/* ---------- navigation and routing ---------- */
NAV.splice(0,NAV.length,['home','דשבורד'],['cur','תוכנית הלימודים'],['play','משחקים וסימולציות'],['proj','הפרויקט שלי'],['lib','ספריית העמקה'],['notebook','מחברת ויומן'],['data','נתונים וגיבוי']);
const _vCraftOld=vCraft;vCraft=vCur;
const navOf=r=>r==='home'?'home':r==='cur'||r==='craft'||r.startsWith('cur-')||r.startsWith('craft-')||r.startsWith('lesson-')||r==='quiz'&&(!RUN||RUN.back!=='play')||r.startsWith('exam-')?'cur':r.startsWith('play')||r==='quiz'?'play':r==='proj'?'proj':r==='notebook'||r==='data'?r:'lib';
const _render6=render;
render=function(){_render6();const r=route();if(searchQ)return;const on=navOf(r);$$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+on));
 let h=null;if(r==='home')h=vDash();else if(r==='cur')h=vCur();else if(r==='cur-med')h=vMed();else if(r==='quiz')h=vRun();else if(r.startsWith('exam-'))h=vMExam(+r.slice(5));else if(r==='play')h=vPlay();else if(r==='play-order')h=vOrder();else if(r==='play-weak')h=vWeak();else if(r==='play-day')h=vBr('day');else if(r==='play-dm')h=vBr('dm');else if(r==='proj')h=vProj();else if(r==='lib')h=vDeepLib();else if(r==='medmap')h=_vCraftOld();
 else if(r.startsWith('play-')){const k=r.slice(5);if(ARC[k]!==undefined&&startArc(k))return;h=vPlay()}
 if(h!=null){$('#view').innerHTML=h;if(r!=='home'&&r!=='quiz'&&S.last!==r){S.last=r;save()}}
 if(r.startsWith('lesson-')&&LMAP[r.slice(7)]){const id=r.slice(7),m=modOf(id),v=$('#view');if(m&&!v.querySelector('.ac-ban')){v.insertAdjacentHTML('afterbegin',`<div class="ev ac-ban"><p><a href="#cur">מודול ${m.n}: ${m.t}</a> · שיעור יסוד, במבנה הקודם</p><p class="mini">השיעור מלא, אבל עוד לא עבר למבנה החדש: אין בו "למה דווקא סטורי" ואין מבחן שיעור. החומר שלו נכלל במבחן המסכם של המודול. ${stPills(id)}</p></div>`);v.insertAdjacentHTML('beforeend',lessonNav(id))}}};

document.addEventListener('click',async e=>{const b=e.target.closest('[data-act^="ac-"]');if(!b||b.disabled)return;const a=b.dataset.act,D=b.dataset;
 switch(a){
 case'ac-pick':{const k=+D.k,q=RUN.qs[RUN.i];if(q.type==='multi'){const i=RUN.sel.indexOf(k);if(i>=0)RUN.sel.splice(i,1);else RUN.sel.push(k)}else RUN.sel=[k];keepY();break}
 case'ac-check':RUN.checked=true;keepY();break;
 case'ac-next':{const q=RUN.qs[RUN.i];RUN.ans[RUN.i]={sel:RUN.sel.slice(),ok:isRight(q,RUN.sel)};if(RUN.i===RUN.qs.length-1)finishRun();else{RUN.i++;RUN.sel=[];RUN.checked=false}render();scrollTo(0,0);break}
 case'ac-again':{const o=RUN;startRun({key:o.key,title:o.title,qs:o.kind==='module'?pickExam(o.ref):shuf(o.qs),mode:o.mode,kind:o.kind,ref:o.ref,back:o.back,ai:o.ai});break}
 case'ac-quiz':{const id=D.id;startRun({key:'l-'+id,title:'מבחן שיעור: '+lTitle(id).split(':')[0],qs:shuf(lessonQs(id)),mode:'practice',kind:'lesson',ref:id,back:lRoute(id)});break}
 case'ac-exam':{const n=+D.n;startRun({key:'m-'+n,title:n===10?'המבחן המסכם של הקורס':'מבחן מסכם: מודול '+n,qs:pickExam(n),mode:D.mode,kind:'module',ref:n,back:'exam-'+n});break}
 case'ac-weak':{const n=+D.n,qs=pickWeak(n);if(qs.length)startRun({key:'w-'+n,title:'תרגול חוזר: מודול '+n,qs,mode:'practice',kind:'weak',ref:n,back:'exam-'+n});break}
 case'ac-aiq':{const n=+D.n,wk=weakKeys(n).slice(0,3).map(x=>x[0]),box=$('#aiq-out');const mat=wk.map(k=>{const t=CRAFT.find(x=>x.id===k),l=LMAP[k];return'- '+lTitle(k)+': '+(t?t.drill.skill+' '+t.take+' מגבלות: '+t.med.limits:l?l.summary.map(strip).join(' '):'')}).join('\n');
  const r=await aj(AIQ+'\n\nהנושאים שעליהם לכתוב, עם עיקרי החומר:\n'+mat,box);const arr=Array.isArray(r)?r:r&&r.questions;if(!Array.isArray(arr)){if(box&&!box.innerHTML)box.innerHTML='<p class="hint">לא התקבלו שאלות תקינות. אפשר לנסות שוב.</p>';break}
  const qs=arr.filter(q=>q&&q.q&&Array.isArray(q.opts)&&q.opts.length===4&&q.opts.filter(o=>o.ok===true).length===1&&q.opts.every(o=>o.t&&o.why)).map((q,i)=>({id:'ai-'+i,m:n,l:null,src:null,type:'one',ctx:clean(q.ctx||''),q:clean(q.q),opts:q.opts.map(o=>({t:clean(o.t),ok:o.ok===true,why:clean(o.why)})),note:clean(q.note||'')}));
  if(!qs.length){box.innerHTML='<p class="hint">השאלות שהתקבלו לא עמדו במבנה הנדרש. אפשר לנסות שוב.</p>';break}startRun({key:'ai-'+n,title:'שאלות חדשות מהמנטור',qs,mode:'practice',kind:'ai',ref:n,back:'exam-'+n,ai:true});break}
 case'ac-applied':{const st=cst(D.id);st.applied=!st.applied;save();keepY();break}
 case'ac-plink':{const p=S.projects[S.projCur];if(!p.links.includes(D.id))p.links.push(D.id);save();keepY();break}
 case'ac-punlink':{const p=S.projects[S.projCur];p.links=p.links.filter(x=>x!==D.id);save();keepY();break}
 case'ac-pdone':{const p=S.projects[S.projCur];p.done[D.id]=!p.done[D.id];save();keepY();break}
 case'ac-need':{const p=S.projects[S.projCur],i=p.needs.indexOf(D.k);if(i>=0)p.needs.splice(i,1);else p.needs.push(D.k);save();keepY();break}
 case'ac-pcur':S.projCur=+D.i;save();render();break;
 case'ac-pnew':S.projects.push({id:uid(),name:'פרויקט חדש',desc:'',needs:[],links:[],work:{},done:{},plan:'',refl:''});S.projCur=S.projects.length-1;save();render();break;
 case'ac-pplan':{const p=S.projects[S.projCur],ls=projLessons(p);const r=await craftAsk(`הפרויקט: ${p.name}\nמה שכתבה עליו: ${p.desc||'לא נכתב תיאור'}\nמה היא רוצה ללמוד דרכו: ${NEEDS.filter(n=>p.needs.includes(n[0])).map(n=>n[1]).join(', ')}\n\nהשיעורים המלאים שמשויכים לפרויקט:\n${ls.map(id=>{const t=CRAFT.find(x=>x.id===id);return'- "'+lTitle(id)+'"'+(learned(id)?' (כבר נלמד)':'')+(t?': '+t.drill.skill:'')}).join('\n')}\n\nנושאים שעוד אין להם שיעור מלא: ${NEEDS.filter(n=>p.needs.includes(n[0])&&n[4].length).map(n=>n[4].join(', ')).join(', ')||'אין'}\n\nמבנה התשובה: (א) סדר למידה מוצע של השיעורים, עם משפט אחד לכל שיעור על מקומו בפרויקט. (ב) שני שילובים טבעיים בין טכניקות. (ג) מה עדיין חסר בקורס לפרויקט הזה, אם יש.`,$('#pj-out'),PROJ_PRE,'קוראת את הפרויקט...');if(r){p.plan=r;save()}break}
 case'ac-tomod':{e.preventDefault();location.hash='cur';setTimeout(()=>{const el=$('#mod-'+D.n);if(el)el.scrollIntoView()},60);break}
 case'ac-mv':{const i=+D.i,j=i+ +D.d;[G.arr[i],G.arr[j]]=[G.arr[j],G.arr[i]];keepY();break}
 case'ac-order-check':{G.checked=true;(S.games.order=S.games.order||[]).push({d:today(),s:G.arr.filter((v,i)=>v===i).length,n:G.arr.length});save();keepY();break}
 case'ac-order-new':newOrder();render();scrollTo(0,0);break;
 case'ac-weakpick':{G.pick=+D.i;(S.games.weak=S.games.weak||[]).push({d:today(),s:G.pick===WEAKF[G.i].weak?1:0,n:1});save();keepY();break}
 case'ac-weaknew':{let i;do{i=Math.floor(Math.random()*WEAKF.length)}while(WEAKF.length>1&&i===G.i);G={type:'weak',i,pick:null};render();scrollTo(0,0);break}
 case'ac-brpick':{const c=BR[G.k].nodes[G.node].ch[+D.i];G.pend=c;keepY();break}
 case'ac-brgo':{const c=G.pend;G.log.push({t:c.t,fb:c.fb,l:c.l});G.pts+=c.p;G.max+=2;G.pend=null;const nx=c.to&&BR[G.k].nodes[c.to];if(!nx||nx.end){G.end=nx?nx.end:null;G.done=true;(S.games['br-'+G.k]=S.games['br-'+G.k]||[]).push({d:today(),s:G.pts,n:G.max});save()}else G.node=c.to;render();scrollTo(0,0);break}
 case'ac-brnew':G=null;render();scrollTo(0,0);break;
 }});

render();initCloud();initAI();
