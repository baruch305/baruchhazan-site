(function(){
  // "דילוג לתוכן": המיקוד עובר לתוכן הראשי
  var skip=document.querySelector('.skip'),main=document.getElementById('main');
  if(skip&&main){skip.addEventListener('click',function(e){e.preventDefault();main.setAttribute('tabindex','-1');main.focus();main.scrollIntoView()})}
  // תפריט הטלפון: נפתח ונסגר בכפתור, בלחיצה על קישור ובמקש Escape
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
  if(btn&&nav){
    var setOpen=function(o){nav.classList.toggle('open',o);btn.setAttribute('aria-expanded',o?'true':'false')};
    btn.addEventListener('click',function(){setOpen(!nav.classList.contains('open'))});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);btn.focus()}});
  }
  // סרטונים מוטמעים (אינסטגרם, פייסבוק): נטענים רק כשהמסגרת שלהם נכנסת למסך
  var frames=document.querySelectorAll('iframe[data-src]');
  function load(f){f.addEventListener('load',function(){f.parentElement.classList.add('loaded')});f.src=f.dataset.src}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);load(e.target.querySelector('iframe[data-src]'))}})},{threshold:.2});
    frames.forEach(function(f){io.observe(f.parentElement)});
  }else{frames.forEach(load)}
  // טופס הפנייה פותח וואטסאפ עם ההודעה מוכנה. שום דבר לא נשמר באתר
  var f=document.getElementById('lead');
  if(f){f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f);
    var t='היי ברוך, שמי '+(d.get('name')||'')+'.\n'+'מתעניין/ת ב: '+(d.get('what')||'')+'\n'+(d.get('when')?'תאריך/מקום: '+d.get('when')+'\n':'')+(d.get('msg')||'');
    window.open('https://wa.me/972528508677?text='+encodeURIComponent(t),'_blank','noopener')})}
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
})();
