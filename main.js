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
    $('#date').min=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
    try{
      var want=new URLSearchParams(location.search).get('spec');
      if(want){for(var i=0;i<spec.options.length;i++){if(spec.options[i].text===want){spec.selectedIndex=i;break;}}}
    }catch(e){}
    var fr=function(iso){var x=iso.split('-');return x[2]+'/'+x[1]+'/'+x[0]};
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var nom=$('#nom').value.trim(),tel=$('#tel').value.trim(),sp=spec.value,as=$('#assur').value,dt=$('#date').value;
      var okNom=nom.length>1,okTel=tel.replace(/\D/g,'').length>=8,okSp=!!sp;
      $('#f-nom').classList.toggle('bad',!okNom);
      $('#f-tel').classList.toggle('bad',!okTel);
      $('#f-spec').classList.toggle('bad',!okSp);
      if(!(okNom&&okTel&&okSp)){
        var first=form.querySelector('.bad input,.bad select'); if(first) first.focus();
        result.classList.remove('show');
        return;
      }
      var lines=['Bonjour CMSJ, je souhaite un rendez-vous.','Nom : '+nom,'Téléphone : '+tel,'Spécialité : '+sp,'Assurance : '+(as||'Aucune / non précisée')];
      if(dt) lines.push('Date souhaitée : '+fr(dt));
      var msg=lines.join('\n');
      $('#summary').textContent=msg;
      $('#waSend').setAttribute('href','https://wa.me/2250546433386?text='+encodeURIComponent(msg));
      result.classList.add('show');
      result.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
    ['nom','tel','spec'].forEach(function(id){
      var el=$('#'+id); el.addEventListener('input',function(){el.closest('.field').classList.remove('bad')});
    });
  }


  // Effets au défilement : apparition progressive + barre de progression
  (function(){
    var root=document.documentElement;
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var bar=document.createElement('div');bar.className='scroll-bar';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
    var tick=false;
    function prog(){tick=false;var h=document.documentElement.scrollHeight-window.innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,window.scrollY/h):0)+')'}
    window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(prog)}},{passive:true});prog();
    if(reduce||!('IntersectionObserver' in window))return;
    var sel='.sec-head,.care4>div,.areas .area,.steps-list li,.svc,.cc,.rev,.ab-list li,.ab-txt,.faq details,.duo-img,.duo-txt,.wbox,.wart,.sv-content,.sv-side,.partner,.cards3>*,.mapbox,.temo-card,.temo-head,.cta-band .wrap,.infostrip .wrap,.more,.checks li,.page-head .wrap';
    var els=$$(sel).filter(function(e){return !e.closest('.hero2')&&!e.closest('.header')});
    var groups=new Map();
    els.forEach(function(e){
      var p=e.parentNode,n=groups.get(p)||0;groups.set(p,n+1);
      e.classList.add('rv');e.style.setProperty('--d',Math.min(n,6)*80+'ms');
    });
    root.classList.add('js');
    var io=new IntersectionObserver(function(en){
      en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}});
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){io.observe(e)});
  })();


  // Effets avancés : sens d'apparition, parallaxe du hero, compteur de la note
  (function(){
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce)return;
    var L='.duo-img,.wbox,.sv-content,.ab-txt',R='.duo-txt,.wart,.sv-side,.ab-list';
    $$(L).forEach(function(e){e.classList.add('from-l')});
    $$(R).forEach(function(e){e.classList.add('from-r')});
    $$('.sec-head.line').forEach(function(e){e.classList.add('rv-line')});
    // Parallaxe douce du hero (ordinateur)
    var slide=$('.hero2 .slide'),ticking=false;
    function par(){
      ticking=false;
      if(!slide||window.innerWidth<900)return;
      var y=Math.min(window.scrollY,900);
      slide.style.backgroundPosition='60% calc(25% + '+Math.round(y*0.22)+'px)';
      var t=$('.slide-title');if(t){t.style.transform='translateY('+Math.round(y*0.12)+'px)';t.style.opacity=String(Math.max(0,1-y/650))}
    }
    window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(par)}},{passive:true});
    // Compteur de la note 4,5
    var sc=$('.rating .score');
    if(sc&&'IntersectionObserver' in window){
      var small=sc.querySelector('small'),sm=small?small.outerHTML:'';
      var io2=new IntersectionObserver(function(en){
        en.forEach(function(x){
          if(!x.isIntersecting)return;io2.disconnect();
          var t0=null,dur=1200;
          function step(t){
            if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),v=(4.5*(1-Math.pow(1-p,3))).toFixed(1).replace('.',',');
            sc.innerHTML=v+sm;if(p<1)requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      },{threshold:.6});
      io2.observe(sc);
    }
  })();
})();
