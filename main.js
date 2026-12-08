(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  // Current page in the menu
  var file=(location.pathname.split('/').pop()||'index.html');
  $$('.nav a,.drawer a.lnk').forEach(function(a){
    var h=a.getAttribute('href')||'';
    if(h===file||(file===''&&h==='index.html')){a.setAttribute('aria-current','page')}
  });

  // Home: header turns solid after the first scroll
  var hd=$('.header');
  if(hd && document.body.classList.contains('home')){
    var sw=function(){hd.classList.toggle('solid',window.scrollY>40)};
    sw(); window.addEventListener('scroll',sw,{passive:true});
  }

  // Hero slider
  var slides=$$('.hero2 .slide'),dots=$$('.hero2 .dot-btn'),cur=0,timer=null;
  function show(n){
    cur=(n+slides.length)%slides.length;
    slides.forEach(function(s,i){s.classList.toggle('is-active',i===cur);s.setAttribute('aria-hidden',i===cur?'false':'true')});
    dots.forEach(function(d,i){d.classList.toggle('is-active',i===cur)});
  }
  if(slides.length>1){
    dots.forEach(function(d){d.addEventListener('click',function(){show(+d.getAttribute('data-go'));restart()})});
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var restart=function(){clearInterval(timer);if(!reduce){timer=setInterval(function(){show(cur+1)},6500)}};
    restart();
  }

  // Mobile menu
  var btn=$('#menuBtn'),drawer=$('#drawer'),icon=$('#menuIcon use');
  function setMenu(open){
    drawer.classList.toggle('open',open);
    btn.setAttribute('aria-expanded',open);
    btn.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');
    icon.setAttribute('href',open?'#i-close':'#i-menu');
  }
  if(btn){btn.addEventListener('click',function(){setMenu(!drawer.classList.contains('open'))});}

  // Carousel
  var car=$('#car');
  if(car){
    var step=function(dir){
      var card=car.querySelector('.rev');
      var w=card?card.getBoundingClientRect().width+16:300;
      car.scrollBy({left:dir*w,behavior:'smooth'});
    };
    $('#prev').addEventListener('click',function(){step(-1)});
    $('#next').addEventListener('click',function(){step(1)});
    car.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}
      if(e.key==='ArrowRight'){e.preventDefault();step(1)}
    });
  }

  var d=new Date(),p=function(n){return String(n).padStart(2,'0')};
  var y=$('#year'); if(y) y.textContent=d.getFullYear();

  // Appointment form
  var form=$('#rdvForm');
  if(form){
    var spec=$('#spec'),result=$('#result');
    if(!window.__pdfLoading){window.__pdfLoading=1;var s1=document.createElement('script');s1.src='jspdf.min.js';s1.onload=function(){var s2=document.createElement('script');s2.src='rdv-pdf.js';document.head.appendChild(s2)};document.head.appendChild(s1)}
    $('#date').min=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
    try{
      var want=new URLSearchParams(location.search).get('spec');
      if(want){for(var i=0;i<spec.options.length;i++){if(spec.options[i].text===want){spec.selectedIndex=i;break;}}}
    }catch(e){}
    var fr=function(iso){var x=iso.split('-');return x[2]+'/'+x[1]+'/'+x[0]};
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var nom=$('#nom').value.trim(),tel=$('#tel').value.trim(),sp=spec.value,dt=$('#date').value;
      var okNom=nom.length>1,okTel=tel.replace(/\D/g,'').length>=8,okSp=!!sp;
      $('#f-nom').classList.toggle('bad',!okNom);
      $('#f-tel').classList.toggle('bad',!okTel);
      $('#f-spec').classList.toggle('bad',!okSp);
      if(!(okNom&&okTel&&okSp)){
        var first=form.querySelector('.bad input,.bad select'); if(first) first.focus();
        result.classList.remove('show');
        return;
      }
      var lines=['Bonjour CMSJ, je souhaite un rendez-vous.','Nom : '+nom,'Téléphone : '+tel,'Spécialité : '+sp];
      if(dt) lines.push('Date souhaitée : '+fr(dt));
      var hr=$('#heure'); if(hr&&hr.value) lines.push('Heure souhaitée : '+hr.value);
      var msg=lines.join('\n');
      var D={nom:nom,tel:tel,spec:sp,date:dt?fr(dt):'À convenir',heure:(hr&&hr.value)?hr.value:'À convenir',ref:'',now:''};
      window.__rdv=D; window.__rdvBase=msg;
      $('#summary').textContent=msg;
      $('#waSend').setAttribute('href','https://wa.me/2250546433386?text='+encodeURIComponent(msg));
      var wa=$('#waSend');
      if(!wa.dataset.k){wa.dataset.k='1';wa.addEventListener('click',function(ev){
        var X=window.__rdv; if(!X||!window.cmsjRdvPdf||!window.jspdf) return;
        ev.preventDefault();
        X.ref=window.cmsjRdvRef();X.now=window.cmsjRdvNow();window.__rdvMsg='Réf. '+X.ref+'\n'+window.__rdvBase;wa.setAttribute('href','https://wa.me/2250546433386?text='+encodeURIComponent(window.__rdvMsg));
        var blob=window.cmsjRdvPdf(X),name='Demande-RDV-CMSJ-'+X.ref+'.pdf',file=null;
        try{file=new File([blob],name,{type:'application/pdf'})}catch(e){}
        if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
          navigator.share({files:[file],title:'Demande de rendez-vous CMSJ',text:window.__rdvMsg}).catch(function(){});
        }else{
          var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
          setTimeout(function(){window.open(wa.getAttribute('href'),'_blank')},700);
        }
      });}
      if(!window.__pdfLoading){window.__pdfLoading=1;var s1=document.createElement('script');s1.src='jspdf.min.js';s1.onload=function(){var s2=document.createElement('script');s2.src='rdv-pdf.js';document.head.appendChild(s2)};document.head.appendChild(s1)}
      wa.click();
    });
    ['nom','tel','spec'].forEach(function(id){
      var el=$('#'+id); el.addEventListener('input',function(){el.closest('.field').classList.remove('bad')});
    });
  }


})();
/* fx-home : effets discrets de la page d'accueil */
(function(){
  var d=document,b=d.body;
  var hd=d.querySelector('.header');
  if(hd){var onS=function(){hd.classList.toggle('is-scrolled',window.scrollY>8)};onS();window.addEventListener('scroll',onS,{passive:true})}
  if(!b.classList.contains('home'))return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  d.documentElement.classList.add('js');
  var sel=['.infostrip .card','#engagements .sec-head','#engagements article','.welcome .wrap > *','.duo-img','.duo .duo-txt','.duo .wrap > div','#poles .sec-head','#poles article','.steps .sec-head','.steps-list li','.temo .sec-head','.temo .rev','#localisation .wrap > *','.assur-logos .wrap'];
  var els=[];
  sel.forEach(function(s){d.querySelectorAll('main '+s).forEach(function(e){if(els.indexOf(e)<0&&!e.closest('.hero2'))els.push(e)})});
  els.forEach(function(e){
    var sib=e.parentElement?Array.prototype.indexOf.call(e.parentElement.children,e):0;
    e.style.setProperty('--d',(Math.min(sib,4)*90)+'ms');
    e.classList.add('rv');
  });
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(e){io.observe(e)});
})();
/* fx-all : apparition progressive de tous les blocs de la page d'accueil + barre de progression */
(function(){
  var d=document,b=d.body;
  if(!b.classList.contains('home'))return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  var bar=d.createElement('div');bar.className='scroll-bar';bar.setAttribute('aria-hidden','true');b.appendChild(bar);
  var tk=false;function up(){var h=d.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';tk=false}
  window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(up)}},{passive:true});up();
  var sel=['.areas .area','.more','.infostrip .wrap > *','.sec-head p','.steps .btn','.temo .more','footer .wrap > div','footer .wrap > *','.assur-logos .logo-marquee','.duo .btn','.duo p','.duo h2','.duo .eyebrow','#engagements .wrap > *','.cta-band .wrap','.cta .wrap'];
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.01,rootMargin:'0px 0px -3% 0px'});
  var seen=[];
  sel.forEach(function(s){d.querySelectorAll(s).forEach(function(e){
    if(seen.indexOf(e)>=0||e.classList.contains('rv')||e.closest('.rv')||e.closest('.hero2')||e.closest('.header')||e.closest('.fab'))return;
    seen.push(e);
    var i=e.parentElement?Array.prototype.indexOf.call(e.parentElement.children,e):0;
    e.style.setProperty('--d',(Math.min(i,11)*60)+'ms');
    e.classList.add('rv');io.observe(e);
  })});
})();
/* back-btn : retour à la page précédente du site, sinon lien de repli */
(function(){
  var b=document.querySelector('[data-back]');if(!b)return;
  b.addEventListener('click',function(e){
    var ref=document.referrer;
    if(ref&&ref.indexOf(location.origin)===0&&history.length>1){e.preventDefault();history.back()}
  });
})();
