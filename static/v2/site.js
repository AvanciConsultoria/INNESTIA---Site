'use strict';
const topMenu=document.getElementById('menu'),toggle=document.querySelector('.nav-toggle');
function closeMenu(){topMenu.classList.remove('open');toggle.setAttribute('aria-expanded','false');}
toggle.addEventListener('click',()=>{let open=topMenu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
topMenu.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&topMenu.classList.contains('open')){closeMenu();toggle.focus();}});
const progress=document.querySelector('.progress span'),heroGraphic=document.querySelector('.hero-graphic'),rm=matchMedia('(prefers-reduced-motion: reduce)');
let scheduled=false;
function draw(){scheduled=false;let y=window.scrollY,size=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+Math.max(0,Math.min(1,size>0?y/size:0))+')';if(!rm.matches&&innerWidth>=1100&&y<innerHeight)heroGraphic.style.setProperty('--drift',Math.min(11,y*.03)+'px');else heroGraphic.style.removeProperty('--drift');}
function enqueue(){if(!scheduled){scheduled=true;requestAnimationFrame(draw);}}
addEventListener('scroll',enqueue,{passive:true});addEventListener('resize',enqueue);enqueue();
if('IntersectionObserver' in window){
 const wire=(links,margin)=>{let map=new Map(links.map(x=>[x.hash.slice(1),x]));let io=new IntersectionObserver(es=>{for(const entry of es){if(entry.isIntersecting){map.forEach(a=>a.removeAttribute('aria-current'));map.get(entry.target.id)?.setAttribute('aria-current','location');}}},{rootMargin:margin});for(const id of map.keys()){let el=document.getElementById(id);if(el)io.observe(el);}};
 wire([...topMenu.querySelectorAll('a[href^="#"]')],'-15% 0px -57% 0px');
 wire([...document.querySelectorAll('.method-nav a')],'-22% 0px -42% 0px');
 if(!rm.matches){let io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target);}}},{threshold:.3});document.querySelectorAll('.reveal').forEach(e=>io.observe(e));}
}
document.getElementById('triagem').addEventListener('submit',e=>{
 e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;
 const trim=id=>document.getElementById(id).value.trim();
 if(!trim('nome')||!trim('desafio')){document.getElementById(!trim('nome')?'nome':'desafio').focus();return;}
 const texto=['Olá, INNESTIA. Gostaria de apresentar um desafio.','Nome: '+trim('nome'),trim('empresa')?'Empresa: '+trim('empresa'):'','Assunto: '+trim('tema'),'Desafio: '+trim('desafio')].filter(Boolean).join('\n');
 const url=new URL('https://wa.me/5511917612255');url.searchParams.set('text',texto);window.location.assign(url.href);
});
