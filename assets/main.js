(function(){
  // קישורי הדילוג: המיקוד עובר ליעד (התוכן הראשי או טופס הפנייה)
  document.querySelectorAll('.skip').forEach(function(a){
    var t=document.getElementById((a.getAttribute('href')||'').slice(1));
    if(t)a.addEventListener('click',function(e){e.preventDefault();t.setAttribute('tabindex','-1');t.focus();t.scrollIntoView()});
  });
  // תפריט הטלפון: נפתח ונסגר בכפתור, בלחיצה על קישור ובמקש Escape, ונסגר כשהמיקוד יוצא ממנו במקלדת
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
  if(btn&&nav){
    var setOpen=function(o){nav.classList.toggle('open',o);btn.setAttribute('aria-expanded',o?'true':'false')};
    btn.addEventListener('click',function(){setOpen(!nav.classList.contains('open'))});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);btn.focus()}});
    var left=function(e){var to=e.relatedTarget;if(to&&to!==btn&&!nav.contains(to))setOpen(false)};
    nav.addEventListener('focusout',left);btn.addEventListener('focusout',left);
  }
  // סרטונים מוטמעים מאינסטגרם: נטענים רק כשהמסגרת שלהם נכנסת למסך
  var frames=document.querySelectorAll('iframe[data-src]');
  function load(f){f.addEventListener('load',function(){f.parentElement.classList.add('loaded')});f.src=f.dataset.src}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);load(e.target.querySelector('iframe[data-src]'))}})},{threshold:.2});
    frames.forEach(function(f){io.observe(f.parentElement)});
  }else{frames.forEach(load)}
  // שורות שנגללות לצדדים (סרטונים, גלריה): עצירה במקלדת רק כשיש לאן לגלול. החצים גוללים, בכיוון הקריאה
  var rows=document.querySelectorAll('.reels[tabindex],.gal-grid[tabindex]');
  function fit(){rows.forEach(function(r){
    var name=r.dataset.name||(r.dataset.name=r.getAttribute('aria-label'));
    if(r.scrollWidth>r.clientWidth+1){r.setAttribute('tabindex','0');r.setAttribute('aria-label',name)}
    else{r.removeAttribute('tabindex');r.setAttribute('aria-label',name.split(',')[0])}
  })}
  if(rows.length){fit();window.addEventListener('resize',fit);window.addEventListener('load',fit)}
  // קישור או סרטון בתוך השורה שקיבל מיקוד נגלל כולו לתוך המסך
  rows.forEach(function(r){r.addEventListener('focusin',function(e){if(e.target!==r&&e.target.scrollIntoView)e.target.scrollIntoView({block:'nearest',inline:'nearest'})})});
  // פרק הסרטונים: לחיצה על תמונה פותחת חלון צפייה עם כותרת, מעבר לסרטון הקודם והבא, והטקסט שמופיע על המסך
  var films=[].slice.call(document.querySelectorAll('.film'));
  if(films.length&&window.HTMLDialogElement&&HTMLDialogElement.prototype.showModal){
    var box=document.createElement('dialog');box.className='film-box night';box.setAttribute('aria-labelledby','film-title');
    box.innerHTML='<div class="film-top"><h2 id="film-title" aria-live="polite"></h2><button type="button" data-do="close">סגירה</button></div><video controls playsinline preload="none"></video><div class="film-nav"><button type="button" data-do="-1">הסרטון הקודם</button><button type="button" data-do="1">הסרטון הבא</button></div><div class="film-text" role="group" aria-label="הטקסט שמופיע בסרטון"></div>';
    document.body.appendChild(box);
    var vid=box.querySelector('video'),cur=0;
    var show=function(i){
      cur=(i+films.length)%films.length;var a=films[cur],out=box.querySelector('.film-text'),name=a.querySelector('.film-name').lastChild.textContent;
      box.querySelector('h2').textContent=name;vid.setAttribute('aria-label','סרטון: '+name);out.textContent='';box.scrollTop=0;
      a.dataset.text.split(' | ').forEach(function(t){var p=document.createElement('p');p.textContent=t;out.appendChild(p)});
      vid.src=a.href;var pl=vid.play();if(pl)pl.catch(function(){}); // כשהדפדפן מבקש לחיצה נוספת, כפתור הניגון של הנגן מחכה
    };
    films.forEach(function(a,i){a.addEventListener('click',function(e){
      if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();box.showModal();document.body.classList.add('film-open');show(i)})});
    box.addEventListener('click',function(e){
      if(e.target===box){box.close();return}
      var b=e.target.closest('[data-do]');if(!b)return;
      if(b.dataset.do==='close')box.close();else show(cur+Number(b.dataset.do))});
    box.addEventListener('close',function(){vid.pause();vid.removeAttribute('src');vid.load();document.body.classList.remove('film-open');films[cur].focus()});
  }
  // טופס הפנייה פותח וואטסאפ עם ההודעה מוכנה. שום דבר לא נשמר באתר.
  // בלי שם או בלי בחירת פעילות ההודעה לא נבנית: ליד השדה מופיעה הודעה בעברית, והמיקוד עובר לשדה הראשון שחסר
  var f=document.getElementById('lead');
  if(f){
    var need={name:'כתבו את השם שלכם',what:'בחרו פעילות מהרשימה'};
    var alertBox=f.querySelector('.form-alert'),status=f.querySelector('.form-status');
    var mark=function(n,msg){var el=f.elements[n],er=document.getElementById(el.id+'-err');
      if(msg)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
      if(er){er.textContent=msg;er.hidden=!msg}};
    f.noValidate=true; // ההודעות שלנו מחליפות את הודעות הדפדפן, שתלויות בשפת המכשיר
    f.addEventListener('input',function(e){var n=e.target.name;if(need[n]&&e.target.value.trim())mark(n,'')});
    f.addEventListener('submit',function(e){e.preventDefault();f.elements.name.value=f.elements.name.value.trim();var d=new FormData(f);
      var miss=Object.keys(need).filter(function(n){var m=!d.get(n);mark(n,m?need[n]:'');return m});
      if(status)status.textContent='';
      if(miss.length){e.stopImmediatePropagation();
        if(alertBox)alertBox.textContent=miss.map(function(n){return need[n]+'.'}).join(' ');
        f.elements[miss[0]].focus();return}
      if(alertBox)alertBox.textContent='';
      var t='היי ברוך, שמי '+(d.get('name')||'')+'.\n'+'מתעניין/ת ב: '+(d.get('what')||'')+'\n'+(d.get('when')?'תאריך/מקום: '+d.get('when')+'\n':'')+(d.get('msg')||'');
      var url='https://wa.me/972528508677?text='+encodeURIComponent(t);
      window.open(url,'_blank','noopener');
      if(status){ // הודעת מצב לקורא מסך ולעין, עם קישור ישיר למקרה שהדפדפן השאיר את הלשונית סגורה
        var a=document.createElement('a'),s=document.createElement('span');
        a.href=url;a.target='_blank';a.rel='noopener';a.textContent='לפתוח את וואטסאפ מכאן';
        s.className='sr-only';s.textContent=' (נפתח בלשונית חדשה)';a.appendChild(s);
        status.textContent='וואטסאפ נפתח בלשונית חדשה, עם ההודעה מוכנה. נשאר ללחוץ שם על שליחה. אפשר גם ';
        status.appendChild(a)}
    })}
  // דף הנחיתה (body.lp): הסרגל התחתון מופיע רק כשכפתור הפתיח וכפתור הסיום מחוץ למסך, כך שרואים כפתור וואטסאפ אחד בכל רגע
  var bar=document.querySelector('.lp .mbar');
  if(bar&&'IntersectionObserver' in window){
    var seen=[];
    var bo=new IntersectionObserver(function(es){
      es.forEach(function(e){var i=seen.indexOf(e.target);if(e.isIntersecting){if(i<0)seen.push(e.target)}else if(i>=0)seen.splice(i,1)});
      document.body.classList.toggle('bar-on',!seen.length);
    });
    document.querySelectorAll('.lp main .btn-wa').forEach(function(c){bo.observe(c)});
  }
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
})();
