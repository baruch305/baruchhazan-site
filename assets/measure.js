/* מדידת גולשים באתר, דרך PostHog, בלי עוגיות ובלי אחסון בדפדפן של הגולשים.
   הספרייה מאוחסנת באתר עצמו (assets/vendor/posthog.js) ונטענת רק אחרי שהדף עלה.
   המזהה שלמטה הוא מזהה ציבורי של הפרויקט. הוא מיועד להופיע בקוד של האתר, ואפשר רק לשלוח איתו אירועים.
   לא נשלח שום מידע מזהה: לא שם, לא טלפון ולא תוכן של הטופס.
   רשימת האירועים: DESIGN.md, פרק "מדידה". */
(function(){
  var TOKEN='phc_kDoqLio2a5RfZYH2tUwLCsxoyBeV2syVzZ4jZYRL3hUb',HOST='https://eu.i.posthog.com';
  var host=location.hostname;
  if(host!=='baruchhazan.com'&&host!=='www.baruchhazan.com')return; // מודדים רק באתר החי
  // כדי שהביקורים של בעל האתר לא ייספרו: נכנסים פעם אחת לכתובת האתר עם ?measure=off בסופה. ביטול: ?measure=on.
  try{var q=location.search,K='bh_no_measure';
    if(/[?&]measure=off(&|$)/.test(q))localStorage.setItem(K,'1');
    if(/[?&]measure=on(&|$)/.test(q))localStorage.removeItem(K);
    if(localStorage.getItem(K)==='1')return;}catch(e){}
  var me=document.currentScript,src=me&&me.src?me.src.replace(/measure\.js.*$/,'vendor/posthog.js'):'assets/vendor/posthog.js';
  var ph=null,queue=[],once={};
  function page(){var p=location.pathname.replace(/^\/+/,'').replace(/\.html$/,'');return p||'index'}
  function send(name,props){props=props||{};props.page=page();if(ph)ph.capture(name,props);else queue.push([name,props])}
  function sendOnce(name,props){if(once[name])return;once[name]=1;send(name,props)} // פנייה נספרת פעם אחת בכל צפייה בדף
  function where(el){
    var c=el.closest('[data-cta]');if(c)return c.getAttribute('data-cta');
    if(el.closest('.mbar,.fab'))return 'sticky';
    if(el.closest('header'))return 'nav';
    if(el.closest('footer'))return 'footer';
    var s=el.closest('section[id]');return s?s.id:'page';
  }
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;
    var h=a.getAttribute('href')||'';
    if(/^https:\/\/wa\.me\//.test(h))sendOnce('whatsapp_clicked',{location:where(a)});
    else if(/^tel:/.test(h))sendOnce('phone_clicked',{location:where(a)});
    else if(/^https?:\/\//.test(h)&&a.hostname&&a.hostname!==host)send('outbound_link_clicked',{target:a.hostname.replace(/^www\./,''),location:where(a)});
    else if(a.classList.contains('film'))send('film_opened',{location:where(a),film:a.getAttribute('data-film')});
    else if(a.classList.contains('btn'))send('cta_clicked',{location:where(a),button_text:(a.textContent||'').replace(/\s+/g,' ').trim().slice(0,60)});
  },true);
  var ended={}; // סרטון שנוגן עד הסוף, פעם אחת לכל סרטון
  document.addEventListener('ended',function(e){
    var v=e.target;if(!v||v.tagName!=='VIDEO')return;
    var m=/([^\/?#]+)\.mp4(?:[?#]|$)/.exec(v.currentSrc||v.src||'');if(!m||ended[m[1]])return;
    ended[m[1]]=1;send('video_completed',{film:m[1]});
  },true);
  var form=document.getElementById('lead');
  if(form){form.classList.add('ph-no-capture');form.addEventListener('submit',function(){sendOnce('whatsapp_clicked',{location:'form'})})}
  var marks=[50,90],ticking=false;
  function depth(){ticking=false;var d=document.documentElement,max=d.scrollHeight-window.innerHeight;if(max<=0)return;
    var pct=(window.scrollY||d.scrollTop)/max*100;
    while(marks.length&&pct>=marks[0])send('scroll_depth',{percent:marks.shift()});
    if(!marks.length)window.removeEventListener('scroll',onScroll)}
  function onScroll(){if(!ticking){ticking=true;window.requestAnimationFrame(depth)}}
  window.addEventListener('scroll',onScroll,{passive:true});
  function start(){
    var s=document.createElement('script');s.src=src;s.async=true;
    s.onload=function(){
      var p=window.posthog;if(!p||typeof p.init!=='function')return;
      p.init(TOKEN,{api_host:HOST,ui_host:'https://eu.posthog.com',defaults:'2026-08-30',
        cookieless_mode:'always',person_profiles:'never',
        disable_session_recording:true,disable_surveys:true,advanced_disable_flags:true,
        disable_external_dependency_loading:true,
        loaded:function(inst){ph=inst;for(var i=0;i<queue.length;i++)inst.capture(queue[i][0],queue[i][1]);queue=[]}});
    };
    document.head.appendChild(s);
  }
  function idle(){if('requestIdleCallback' in window)window.requestIdleCallback(start,{timeout:3000});else setTimeout(start,1)}
  if(document.readyState==='complete')idle();else window.addEventListener('load',idle);
})();
