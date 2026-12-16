'use strict';
(() => {
  const menu=document.getElementById('menu'), toggle=document.querySelector('.nav-toggle');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const progress=document.querySelector('.progress span');
  if(menu&&toggle){
    document.querySelector('.top')?.classList.add('menu-ready');
    const close=()=>{menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');};
    toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(menu.classList.toggle('open'))));
    menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){close();toggle.focus();}});
    document.addEventListener('pointerdown',e=>{if(menu.classList.contains('open')&&!menu.contains(e.target)&&!toggle.contains(e.target)) close();});
  }

  const pairs = sel => [...document.querySelectorAll(sel)].map(a=>{
    const url=new URL(a.href,location.href);
    return [url.pathname===location.pathname&&url.hash ? document.getElementById(url.hash.slice(1)):null,a];
  }).filter(([el])=>el);
  const groups=[pairs('.method-nav:not([data-carousel-tabs]) a'),pairs('.page-index a')].filter(x=>x.length);
  const hero=document.querySelector('.hero-graphic');
  const nativeProgress=window.CSS?.supports('animation-timeline: scroll(root block)');
  let frame=0;
  function draw(){
    frame=0;
    if(progress&&!nativeProgress){
      const span=document.documentElement.scrollHeight-innerHeight;
      progress.style.transform='scaleX('+Math.max(0,Math.min(1,span>0?scrollY/span:0))+')';
    }
    if(hero){
      if(!reduced.matches&&innerWidth>=1100&&scrollY<innerHeight)hero.style.setProperty('--drift',Math.min(11,scrollY*.028)+'px');
      else hero.style.removeProperty('--drift');
    }
    for(const group of groups){
      const line=innerHeight*.42;
      let active=group[0][1];
      for(const [el,a] of group){if(el.getBoundingClientRect().top<=line)active=a;}
      for(const [,a] of group){if(a.closest('[data-carousel-tabs]'))continue;if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
    }
  }
  const queue=()=>{if(!frame)frame=requestAnimationFrame(draw);};
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('pageshow',queue);queue();
  if('IntersectionObserver' in window&&!reduced.matches){
    const obs=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{
      if(isIntersecting){target.classList.add('in-view');obs.unobserve(target);}
    }),{threshold:.13});
    document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
  }

  const form=document.getElementById('triagem');
  if(form){
    const fields=Object.fromEntries(['nome','empresa','tema','desafio'].map(id=>[id,document.getElementById(id)]));
    const topic=new URLSearchParams(location.search).get('assunto');
    if([...fields.tema.options].some(o=>o.value===topic))fields.tema.value=topic;
    for(const el of [fields.nome,fields.desafio])el.addEventListener('input',()=>el.setCustomValidity(''));
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const read=key=>fields[key].value.trim();
      for(const name of ['nome','desafio'])if(!read(name))fields[name].setCustomValidity('Preencha este campo para continuar.');
      if(!form.reportValidity())return;
      const msg=['Olá, INNESTIA. Gostaria de apresentar um desafio.','Nome: '+read('nome'),read('empresa')?'Empresa: '+read('empresa'):'','Assunto: '+read('tema'),'Desafio: '+read('desafio')].filter(Boolean).join('\n');
      const url=new URL(form.action);url.searchParams.set('text',msg);location.assign(url.href);
    });
  }
})();
