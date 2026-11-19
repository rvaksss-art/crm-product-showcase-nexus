/* Independent presentation layer. Existing jump(), loaders and finale own their states. */
(()=>{
  'use strict';
  const hero=document.querySelector('.hero'),title=hero?.querySelector('h1');
  if(!hero||!title)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
  const running=new Set();
  function play(el,frames,options){
    if(reduced.matches||!el)return;
    const animation=el.animate(frames,options);running.add(animation);
    animation.finished.catch(()=>{}).finally(()=>running.delete(animation));return animation;
  }
  const titleText=title.textContent.trim();title.setAttribute('aria-label',titleText);
  title.replaceChildren();
  titleText.split(' ').forEach((word,index)=>{
    if(index){const space=document.createElement('span');space.className='motion-title-space';space.setAttribute('aria-hidden','true');title.append(space)}
    const group=document.createElement('span');group.className='motion-title-word';group.setAttribute('aria-hidden','true');
    for(const char of word){const span=document.createElement('span');span.className='motion-letter';span.textContent=char;group.append(span)}title.append(group);
  });
  const letters=[...title.querySelectorAll('.motion-letter')];
  const survey=document.createElement('div');survey.className='survey';survey.setAttribute('aria-hidden','true');
  survey.innerHTML='<div class="survey-plane"><svg viewBox="0 0 800 800"><circle class="survey-track" cx="400" cy="400" r="350"/><circle class="survey-track" cx="400" cy="400" r="280"/><circle class="survey-ticks" cx="400" cy="400" r="363"/></svg><div class="survey-orbit"><svg viewBox="0 0 800 800"><defs><linearGradient id="survey-light"><stop stop-color="#e9d5a6" stop-opacity="0"/><stop offset="1" stop-color="#e9d5a6"/></linearGradient></defs><path class="survey-beam" d="M400 50A350 350 0 0 1 750 400"/><circle class="survey-signal" cx="750" cy="400" r="3"/></svg></div><div class="survey-orbit reverse"><svg viewBox="0 0 800 800"><path class="survey-beam" d="M120 400A280 280 0 0 1 400 120"/><circle class="survey-signal" cx="400" cy="120" r="2.5"/></svg></div></div>';
  hero.prepend(survey);
  const ease='cubic-bezier(.16,1,.3,1)';
  if(scrollY<innerHeight*.25){
    letters.forEach((el,i)=>play(el,[{opacity:0,transform:'translate3d(0,85%,0) rotateX(-65deg)'},{opacity:1,transform:'none'}],{duration:1250,delay:100+i*55,easing:ease,fill:'backwards'}));
    for(const [selector,delay]of [['.eyebrow',0],['em',440],['.heroText p',640],['.heroFoot',850]])play(hero.querySelector(selector),[{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:1000,delay,easing:ease,fill:'backwards'});
    play(survey,[{opacity:0,scale:'.86'},{opacity:.64,scale:'1'}],{duration:1900,easing:ease});
  }
  let visible=true,raf=0,height=hero.offsetHeight;
  function render(){raf=0;if(reduced.matches||!visible)return;const p=Math.min(1,Math.max(0,scrollY/height));letters.forEach((el,i)=>{el.style.transform=`translate3d(${(i-(letters.length-1)/2)*p*15}px,${-p*p*100}px,0) rotate(${(i-(letters.length-1)/2)*p*1.2}deg)`});}
  function request(){if(!raf&&!reduced.matches&&visible)raf=requestAnimationFrame(render)}
  addEventListener('scroll',request,{passive:true});addEventListener('resize',()=>{height=hero.offsetHeight;request()},{passive:true});
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;hero.classList.toggle('motion-offscreen',!visible);if(visible)request()}).observe(hero);
  hero.addEventListener('pointermove',e=>{if(reduced.matches||!fine.matches)return;survey.style.setProperty('--survey-x',((e.clientX/innerWidth-.5)*22)+'px');survey.style.setProperty('--survey-y',((e.clientY/innerHeight-.5)*14)+'px')},{passive:true});
  hero.addEventListener('pointerleave',()=>{survey.style.removeProperty('--survey-x');survey.style.removeProperty('--survey-y')});
  const galleryAnimations=new Map();
  const galleryObserver=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    document.querySelectorAll('.card:not(.open) .card-face').forEach((face,i)=>{
      const a=play(face,[{opacity:0,transform:'perspective(900px) translateY(65px) rotateX(14deg)'},{opacity:1,transform:'none'}],{duration:900,delay:i*75,easing:ease,fill:'backwards'});
      if(a)galleryAnimations.set(face.closest('.card'),a);
    });galleryObserver.disconnect();
  },{threshold:0,rootMargin:'0px 0px -20% 0px'});
  galleryObserver.observe(document.querySelector('.film'));
  document.querySelectorAll('.card').forEach(card=>{
    const arrival=document.createElement('span');arrival.className='motion-arrival';arrival.setAttribute('aria-hidden','true');card.append(arrival);
    let wasEntering=false,wasOpen=card.classList.contains('open');
    card.addEventListener('pointermove',e=>{if(reduced.matches||!fine.matches||card.classList.contains('open'))return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.setProperty('--card-rx',(2-y*4)+'deg');card.style.setProperty('--card-ry',(x*5-2.5)+'deg');card.style.setProperty('--light-x',x*100+'%');card.style.setProperty('--light-y',y*100+'%')},{passive:true});
    card.addEventListener('pointerleave',()=>{card.style.removeProperty('--card-rx');card.style.removeProperty('--card-ry')});
    new MutationObserver(()=>{
      const entering=card.classList.contains('route-entering'),open=card.classList.contains('open');
      if(entering||open){galleryAnimations.get(card)?.cancel();galleryAnimations.delete(card)}
      if(open&&!entering&&(wasEntering||!wasOpen))play(arrival,[{opacity:0},{opacity:.7,offset:.2},{opacity:0}],{duration:1100,easing:'ease-out'});
      wasEntering=entering;wasOpen=open;
    }).observe(card,{attributes:true,attributeFilter:['class']});
  });
  reduced.addEventListener('change',()=>{if(reduced.matches){running.forEach(a=>a.cancel());letters.forEach(el=>el.style.removeProperty('transform'));cancelAnimationFrame(raf);raf=0}else request()});
  document.addEventListener('visibilitychange',()=>{hero.classList.toggle('motion-offscreen',document.hidden||!visible)});
})();
