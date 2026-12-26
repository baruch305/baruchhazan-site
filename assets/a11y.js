/* כפתור הנגישות הצף ותפריט הנגישות של האתר. הכול כאן, בלי קוד חיצוני.
   הקובץ נטען בראש הדף עם async, כדי שהדף יופיע באותה מהירות (טעינה חוסמת עיכבה את התמונה הראשית בחצי שנייה).
   ההעדפות השמורות הופכות למחלקות על html ברגע שהקובץ רץ. מי ששמר העדפה כבר טען את הקובץ, ולכן הוא מגיע מהמטמון ורץ מיד.
   ההעדפות נשמרות רק בדפדפן של הגולש (localStorage, המפתח bh_a11y). שום דבר לא נשלח לשום מקום, ואין כאן אירועי מדידה.
   העיצוב ב-assets/style.css, והתיאור ב-DESIGN.md, פרק 14. */
(function(){
  var KEY='bh_a11y',root=document.documentElement;
  // t: גודל הטקסט (0 רגיל, 1 גדול, 2 גדול מאוד). c: ניגודיות גבוהה. l: הדגשת קישורים. s: ריווח קריאה. m: עצירת תנועה
  var st={t:0,c:0,l:0,s:0,m:0};
  try{var saved=JSON.parse(localStorage.getItem(KEY)||'{}');
    if(saved&&typeof saved==='object'){
      if(saved.t===1||saved.t===2)st.t=saved.t;
      ['c','l','s','m'].forEach(function(k){if(saved[k]===1)st[k]=1});
    }}catch(e){}
  function apply(){
    root.classList.toggle('a11y-t1',st.t===1);root.classList.toggle('a11y-t2',st.t===2);
    root.classList.toggle('a11y-contrast',!!st.c);root.classList.toggle('a11y-links',!!st.l);
    root.classList.toggle('a11y-space',!!st.s);root.classList.toggle('a11y-still',!!st.m);
  }
  function save(){try{
    if(st.t||st.c||st.l||st.s||st.m)localStorage.setItem(KEY,JSON.stringify(st));else localStorage.removeItem(KEY);
  }catch(e){}}
  apply();

  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
  function icon(){
    var NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');
    var set=function(n,a){for(var k in a)n.setAttribute(k,a[k]);return n};
    set(s,{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'});
    s.appendChild(set(document.createElementNS(NS,'circle'),{cx:'12',cy:'12',r:'10'}));
    s.appendChild(set(document.createElementNS(NS,'circle'),{cx:'12',cy:'7',r:'1.3',fill:'currentColor',stroke:'none'}));
    s.appendChild(set(document.createElementNS(NS,'path'),{d:'M7.2 10l4.8 1 4.8-1M12 11v4l-2.5 4M12 15l2.5 4'}));
    return s;
  }

  function build(){
    var host=document.querySelector('header.site-head')||document.body;
    var box=el('div','a11y'),btn=el('button','a11y-btn'),panel=el('div','a11y-panel'),live=el('p','sr-only');
    btn.type='button';btn.setAttribute('aria-label','תפריט נגישות');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','a11y-panel');
    btn.appendChild(icon());
    panel.id='a11y-panel';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-labelledby','a11y-h');
    live.setAttribute('role','status');
    var h=el('p','a11y-h','נגישות');h.id='a11y-h';panel.appendChild(h);

    var say=function(t){live.textContent=t};
    var sizeNames=['רגיל','גדול','גדול מאוד'],sizeBtns=[];
    var sub=el('p','a11y-sub','טקסט גדול יותר');sub.id='a11y-size';panel.appendChild(sub);
    var sizes=el('div','a11y-sizes');sizes.setAttribute('role','group');sizes.setAttribute('aria-labelledby','a11y-size');
    sizeNames.forEach(function(name,i){
      var b=el('button','a11y-opt',name);b.type='button';
      b.addEventListener('click',function(){st.t=i;update();say('גודל הטקסט: '+name)});
      sizeBtns.push(b);sizes.appendChild(b);
    });
    panel.appendChild(sizes);

    // כל אפשרות: המפתח, התווית, ומה מוכרז כשהיא נדלקת וכשהיא נכבית
    var toggles=[
      ['c','ניגודיות גבוהה','ניגודיות גבוהה פועלת','הניגודיות חזרה למצב הרגיל'],
      ['l','הדגשת קישורים','הדגשת הקישורים פועלת','הקישורים חזרו למצב הרגיל'],
      ['s','ריווח קריאה','ריווח הקריאה פועל','הריווח חזר למצב הרגיל'],
      ['m','עצירת תנועה','התנועה באתר נעצרה','התנועה באתר חזרה למצב הרגיל']
    ],togBtns={};
    toggles.forEach(function(t){
      var b=el('button','a11y-opt',t[1]);b.type='button';
      b.addEventListener('click',function(){st[t[0]]=st[t[0]]?0:1;update();say(st[t[0]]?t[2]:t[3])});
      togBtns[t[0]]=b;panel.appendChild(b);
    });

    var reset=el('button','a11y-opt plain','איפוס ההגדרות');reset.type='button';
    reset.addEventListener('click',function(){st={t:0,c:0,l:0,s:0,m:0};update();say('ההגדרות חזרו למצב הרגיל')});
    panel.appendChild(reset);
    var link=el('a','a11y-link','להצהרת הנגישות');link.href='accessibility.html';panel.appendChild(link);
    var close=el('button','a11y-opt plain','סגירת התפריט');close.type='button';
    close.addEventListener('click',function(){open(false);btn.focus()});
    panel.appendChild(close);

    function update(){
      apply();save();
      sizeBtns.forEach(function(b,i){b.setAttribute('aria-pressed',st.t===i?'true':'false')});
      for(var k in togBtns)togBtns[k].setAttribute('aria-pressed',st[k]?'true':'false');
    }
    function open(o){panel.hidden=!o;btn.setAttribute('aria-expanded',o?'true':'false')}
    btn.addEventListener('click',function(){open(panel.hidden)});
    // Escape סוגר ומחזיר את המיקוד לכפתור. יציאה במקלדת או לחיצה מחוץ לתפריט סוגרות אותו
    box.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();open(false);btn.focus()}});
    box.addEventListener('focusout',function(e){var to=e.relatedTarget;if(to&&!box.contains(to))open(false)});
    document.addEventListener('click',function(e){if(!panel.hidden&&!box.contains(e.target))open(false)});

    box.appendChild(btn);box.appendChild(panel);box.appendChild(live);
    host.insertBefore(box,host.firstChild);
    update();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
