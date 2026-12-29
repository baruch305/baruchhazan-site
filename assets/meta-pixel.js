/* מדידה של מטא (פיקסל) לפרסום ממומן. נטען רק בדף electro-healing.
   המספר שלמטה הוא מספר ערכת הנתונים של מטא. הוא ציבורי ומיועד להופיע בקוד של האתר.
   שלושה אירועים בלבד: PageView בכניסה לדף, Contact בלחיצה על וואטסאפ, ViewContent כשסרטון מתחיל להתנגן.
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
  var contacted=false,seen={};
  // לחיצה על כל כפתור או קישור וואטסאפ. נספרת פעם אחת בכל צפייה בדף, כמו ב-measure.js
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a||contacted)return;
    if(/^https:\/\/wa\.me\//.test(a.getAttribute('href')||'')){contacted=true;window.fbq('track','Contact')}
  },true);
  // סרטון שהתחיל להתנגן בפועל (האירוע playing של הנגן), פעם אחת לכל סרטון. לחיצה שלא הביאה לניגון לא נספרת
  document.addEventListener('playing',function(e){
    var v=e.target;if(!v||v.tagName!=='VIDEO')return;
    var m=/([^\/?#]+)\.mp4(?:[?#]|$)/.exec(v.currentSrc||v.src||'');if(!m||seen[m[1]])return;
    seen[m[1]]=1;window.fbq('track','ViewContent',{content_type:'video',content_name:m[1]});
  },true);
})();
