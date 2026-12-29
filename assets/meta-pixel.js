/* מדידה של מטא (פיקסל) לפרסום ממומן. נטען רק בדף electro-healing.
   המספר שלמטה הוא מספר ערכת הנתונים של מטא. הוא ציבורי ומיועד להופיע בקוד של האתר.
   האירועים: PageView בכניסה לדף, Contact בלחיצה על וואטסאפ (עם מיקום הכפתור), ViewContent כשסרטון מתחיל להתנגן,
   VideoComplete כשסרטון נוגן עד הסוף, ScrollToVideos ו-ScrollToEnd בגלילה, PhoneClick בלחיצה על קישור החיוג.
   לא נשלח שום מידע מזהה (שם, טלפון, מייל), בלי "התאמה מתקדמת", ובלי האיסוף האוטומטי של מטא על כפתורים ועל תוכן הדף.
   בשונה מ-PostHog, הקוד של מטא נטען מהשרת של מטא ושומר עוגייה בדפדפן של הגולש.
   פירוט: DESIGN.md, פרק "מדידה". */
(function(){
  var ID='420227058139760';
  var host=location.hostname;
  if(host!=='baruchhazan.com'&&host!=='www.baruchhazan.com')return; // מודדים רק באתר החי
  try{if(localStorage.getItem('bh_no_measure')==='1')return}catch(e){} // אותו כיבוי של measure.js (?measure=off)
  if(!window.fbq){ // התור הרגיל של מטא: הקריאות נשמרות עד שהקוד של מטא נטען
    var n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!window._fbq)window._fbq=n;
    n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
    var s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
  }
  window.fbq('set','autoConfig',false,ID); // בלי איסוף אוטומטי של לחיצות, טקסט כפתורים ונתוני הדף
  window.fbq('init',ID);                   // בלי פרטי גולש, כלומר בלי התאמה מתקדמת
  window.fbq('track','PageView');
  var contacted=false,phoned=false,seen={},done={};
  function film(v){var m=/([^\/?#]+)\.mp4(?:[?#]|$)/.exec(v.currentSrc||v.src||'');return m?m[1]:''}
  // לחיצה על כפתור או קישור וואטסאפ, עם מיקום הכפתור בדף (data-cta: nav, hero, final, sticky, fab). פעם אחת בכל צפייה בדף, כמו ב-measure.js
  // לחיצה על קישור החיוג: PhoneClick, גם היא פעם אחת
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;
    var h=a.getAttribute('href')||'';
    if(!contacted&&/^https:\/\/wa\.me\//.test(h)){contacted=true;window.fbq('track','Contact',{button_location:a.getAttribute('data-cta')||'page'})}
    else if(!phoned&&/^tel:/.test(h)){phoned=true;window.fbq('trackCustom','PhoneClick')}
  },true);
  // סרטון שהתחיל להתנגן בפועל (האירוע playing של הנגן), פעם אחת לכל סרטון. לחיצה שלא הביאה לניגון לא נספרת
  document.addEventListener('playing',function(e){
    var v=e.target;if(!v||v.tagName!=='VIDEO')return;
    var f=film(v);if(!f||seen[f])return;
    seen[f]=1;window.fbq('track','ViewContent',{content_type:'video',content_name:f});
  },true);
  // סרטון שנוגן עד הסוף (האירוע ended של הנגן), פעם אחת לכל סרטון
  document.addEventListener('ended',function(e){
    var v=e.target;if(!v||v.tagName!=='VIDEO')return;
    var f=film(v);if(!f||done[f])return;
    done[f]=1;window.fbq('trackCustom','VideoComplete',{content_name:f});
  },true);
  // גלילה: פרק הסרטונים נכנס למסך, ותחתית הדף נכנסת למסך. פעם אחת כל אחד
  if('IntersectionObserver' in window){
    var marks=[['#films','ScrollToVideos'],['footer','ScrollToEnd']];
    var io=new IntersectionObserver(function(list){list.forEach(function(en){
      if(!en.isIntersecting)return;io.unobserve(en.target);
      for(var i=0;i<marks.length;i++)if(marks[i][2]===en.target)window.fbq('trackCustom',marks[i][1]);
    })});
    marks.forEach(function(m){m[2]=document.querySelector(m[0]);if(m[2])io.observe(m[2])});
  }
})();
