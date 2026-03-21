
// CURSOR (desktop only)
const isMobileDevice = window.matchMedia('(hover:none)').matches;
const cur=document.getElementById('cur'),ring=document.getElementById('cur-ring');
if(!isMobileDevice){
  let mx=0,my=0,rx=0,ry=0;
  document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;});
  (function anim(){rx+=(mx-rx)*.12;ry+=(my-ry)*.12;cur.style.left=mx+'px';cur.style.top=my+'px';ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(anim);})();
  document.querySelectorAll('a,button,.pick-barb,.pick-srv,.date-btn,.time-btn,.srv-item,.barb-card').forEach(el=>{
    el.addEventListener('mouseenter',()=>{cur.style.width='16px';cur.style.height='16px';ring.style.width='52px';ring.style.height='52px';});
    el.addEventListener('mouseleave',()=>{cur.style.width='8px';cur.style.height='8px';ring.style.width='32px';ring.style.height='32px';});
  });
}

// HAMBURGER MENU
const navHamburger=document.getElementById('navHamburger');
const mobDrawer=document.getElementById('mobDrawer');
const mobLinks=document.querySelectorAll('.mob-link');

function toggleMenu(open){
  navHamburger.classList.toggle('is-active',open);
  navHamburger.setAttribute('aria-expanded',String(open));
  mobDrawer.classList.toggle('open',open);
  document.body.style.overflow=open?'hidden':'';
  // Stagger links on open
  mobLinks.forEach((l,i)=>{
    l.style.transitionDelay=open?(0.08+i*0.06)+'s':'0s';
  });
}

navHamburger.addEventListener('click',()=>{
  const isOpen=mobDrawer.classList.contains('open');
  toggleMenu(!isOpen);
});

mobLinks.forEach(link=>{
  link.addEventListener('click',()=>toggleMenu(false));
});

// SWIPER GALERÍA
new Swiper('.trab-swiper', {
  effect: 'cards',
  grabCursor: true,
  loop: true,
  centeredSlides: true,
  autoplay: { delay: 2500, disableOnInteraction: false },
});

// LOGO SWAP
const navLogoImg = document.querySelector('.nav-logo-img');
const lightSections = ['barberos','reserva'].map(id => document.getElementById(id));
function updateLogo(){
  const isLight = lightSections.some(s => {
    if(!s) return false;
    const r = s.getBoundingClientRect();
    return r.top <= 100 && r.bottom > 100;
  });
  navLogoImg.src = isLight ? 'logoNegro.webp' : 'logoBlanco.webp';
}
updateLogo();

// ACTIVE NAV LINK
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
const sectionIds = ['servicios','barberos','trabajos','reserva','ubicacion'];
const navSections = sectionIds.map(id => document.getElementById(id));

function updateActiveNav(){
  const mid = window.innerHeight * 0.4;
  let active = null;
  navSections.forEach(s => {
    if(!s) return;
    const r = s.getBoundingClientRect();
    if(r.top <= mid && r.bottom > mid) active = s.id;
  });
  navAnchors.forEach(a => {
    a.classList.toggle('nav-active', a.getAttribute('href') === '#'+active);
  });
}
updateActiveNav();

// SCROLL REVEAL
const obs=new IntersectionObserver(entries=>{
  entries.forEach((e,i)=>{if(e.isIntersecting)setTimeout(()=>e.target.classList.add('in'),i*60);});
},{threshold:0.07});
document.querySelectorAll('.rv,.rv-l,.rv-r,.rv-scale,.rv-clip').forEach(el=>obs.observe(el));

// SCROLL PROGRESS BAR
const scrollBar=document.getElementById('scroll-progress');
const hRight=document.querySelector('.h-right');

// Single rAF-throttled scroll handler
let _scrollTicking=false;
function onScroll(){
  if(!_scrollTicking){
    requestAnimationFrame(()=>{
      // progress bar
      const max=document.documentElement.scrollHeight-window.innerHeight;
      scrollBar.style.width=(window.scrollY/max*100)+'%';
      // parallax (desktop only, skip on mobile for perf)
      if(!isMobileDevice && window.scrollY<window.innerHeight){
        hRight.style.backgroundPositionY=(50+window.scrollY*.025)+'%';
      }
      // logo swap
      updateLogo();
      // active nav
      updateActiveNav();
      _scrollTicking=false;
    });
    _scrollTicking=true;
  }
}
window.addEventListener('scroll',onScroll,{passive:true});

// BOOKING STATE
const state={barber:'',service:'',price:'',dur:'',date:'',time:''};

document.querySelectorAll('.pick-barb').forEach(el=>{
  el.addEventListener('click',()=>{
    document.querySelectorAll('.pick-barb').forEach(x=>x.classList.remove('selected'));
    el.classList.add('selected');
    state.barber=el.dataset.barber;
  });
});

document.querySelectorAll('.pick-srv').forEach(el=>{
  el.addEventListener('click',()=>{
    document.querySelectorAll('.pick-srv').forEach(x=>x.classList.remove('selected'));
    el.classList.add('selected');
    state.service=el.dataset.service;
    state.price=el.dataset.price;
    state.dur=el.dataset.dur;
  });
});

const _allDates=[];
const _days=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const _months=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function buildDates(){
  const cont=document.getElementById('dateScroll');
  cont.innerHTML='';
  const oldMore=document.getElementById('dateMoreBtn');
  if(oldMore) oldMore.remove();

  const days=_days, months=_months;
  const today=new Date();

  _allDates.length=0;
  for(let i=1;i<=30;i++){
    const d=new Date(today); d.setDate(today.getDate()+i);
    const dw=d.getDay();
    if(dw===0||dw===1) continue;
    _allDates.push({d:new Date(d),dw,label:`${days[dw]} ${d.getDate()} ${months[d.getMonth()]}`});
  }

  const SHOW=5;
  _allDates.slice(0,SHOW).forEach(item=>{
    const btn=document.createElement('div');
    btn.className='date-btn';
    btn.dataset.label=item.label;
    btn.innerHTML=`<span class="date-day">${item.d.toLocaleDateString('es',{weekday:'short'}).replace('.','')}</span><span class="date-num">${item.d.getDate()}</span><span class="date-day">${months[item.d.getMonth()]}</span>`;
    btn.addEventListener('click',()=>{
      document.querySelectorAll('.date-btn').forEach(x=>x.classList.remove('selected'));
      btn.classList.add('selected');
      state.date=item.label;
    });
    cont.appendChild(btn);
  });

  if(_allDates.length>SHOW){
    const moreBtn=document.createElement('button');
    moreBtn.id='dateMoreBtn';
    moreBtn.className='date-more-btn';
    moreBtn.textContent='📅 Ver más fechas';
    moreBtn.addEventListener('click',()=>openCalModal());
    cont.parentElement.appendChild(moreBtn);
  }
}

function openCalModal(){
  let modal=document.getElementById('calModal');
  if(modal){modal.classList.remove('hidden');_renderCal(modal);return;}

  modal=document.createElement('div');
  modal.id='calModal';
  modal.className='cal-modal';
  const box=document.createElement('div');
  box.className='cal-box';
  modal.appendChild(box);
  document.body.appendChild(modal);
  modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.add('hidden');});
  _renderCal(modal);
}

function _renderCal(modal){
  const box=modal.querySelector('.cal-box');
  box._modal=modal;
  if(!box._year) box._year=new Date().getFullYear();
  if(!box._month) box._month=new Date().getMonth();
  _drawCal(box);
}

function _drawCal(box){
  const months=_months;
  box.innerHTML='';
  const y=box._year, m=box._month;

  // Header
  const hdr=document.createElement('div');
  hdr.className='cal-header';
  const prev=document.createElement('button'); prev.className='cal-nav'; prev.textContent='‹';
  const next=document.createElement('button'); next.className='cal-nav'; next.textContent='›';
  const lbl=document.createElement('span'); lbl.className='cal-month-lbl';
  lbl.textContent=`${months[m]} ${y}`;
  hdr.appendChild(prev); hdr.appendChild(lbl); hdr.appendChild(next);
  box.appendChild(hdr);

  // Weekday row
  const wdRow=document.createElement('div'); wdRow.className='cal-weekdays';
  ['D','L','M','M','J','V','S'].forEach(w=>{
    const wd=document.createElement('div'); wd.className='cal-wd'; wd.textContent=w;
    wdRow.appendChild(wd);
  });
  box.appendChild(wdRow);

  // Days grid
  const grid=document.createElement('div'); grid.className='cal-days-grid';
  const firstDay=new Date(y,m,1).getDay();
  const daysInMonth=new Date(y,m+1,0).getDate();
  const availMap=new Map(_allDates.map(a=>[`${a.d.getFullYear()}-${a.d.getMonth()}-${a.d.getDate()}`,a]));

  for(let i=0;i<firstDay;i++){
    const e=document.createElement('div'); e.className='cal-day empty'; grid.appendChild(e);
  }
  for(let day=1;day<=daysInMonth;day++){
    const item=availMap.get(`${y}-${m}-${day}`);
    const dayDiv=document.createElement('div');
    if(item){
      dayDiv.className='cal-day avail'+(state.date===item.label?' selected':'');
      dayDiv.textContent=day;
      dayDiv.addEventListener('click',()=>{
        state.date=item.label;
        document.querySelectorAll('.date-btn').forEach(x=>x.classList.toggle('selected',x.dataset.label===item.label));
        box._modal.classList.add('hidden');
      });
    } else {
      dayDiv.className='cal-day unavail'; dayDiv.textContent=day;
    }
    grid.appendChild(dayDiv);
  }
  box.appendChild(grid);

  // Close
  const closeBtn=document.createElement('button');
  closeBtn.className='cal-close-btn'; closeBtn.textContent='Cerrar';
  closeBtn.addEventListener('click',()=>box._modal.classList.add('hidden'));
  box.appendChild(closeBtn);

  prev.addEventListener('click',()=>{
    box._month--; if(box._month<0){box._month=11;box._year--;}
    _drawCal(box);
  });
  next.addEventListener('click',()=>{
    box._month++; if(box._month>11){box._month=0;box._year++;}
    _drawCal(box);
  });
}

function buildTimes(){
  const cont=document.getElementById('timeGrid');
  cont.innerHTML='';
  const slots=['10:30','11:00','11:30','12:00','12:30','13:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30'];
  const taken=['11:00','14:00','16:30'];
  slots.forEach(t=>{
    const btn=document.createElement('div');
    btn.className='time-btn'+(taken.includes(t)?' taken':'');
    btn.textContent=t;
    if(!taken.includes(t)){
      btn.addEventListener('click',()=>{
        document.querySelectorAll('.time-btn:not(.taken)').forEach(x=>x.classList.remove('selected'));
        btn.classList.add('selected');
        state.time=t;
      });
    }
    cont.appendChild(btn);
  });
}

function nextStep(n){
  document.querySelectorAll('.step-panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.step-tab').forEach((t,i)=>{
    t.classList.remove('active','done');
    if(i+1<n)t.classList.add('done');
    if(i+1===n)t.classList.add('active');
  });
  document.getElementById('sp'+n).classList.add('active');
  if(n===3){buildDates();buildTimes();}
  if(n===4){
    document.getElementById('cf-barber').textContent=state.barber||'No seleccionado';
    document.getElementById('cf-service').textContent=state.service||'No seleccionado';
    document.getElementById('cf-price').textContent=state.price||'';
    document.getElementById('cf-date').textContent=state.date||'No seleccionada';
    document.getElementById('cf-time').textContent=state.time||'No seleccionado';
  }
  document.getElementById('reserva').scrollIntoView({behavior:'smooth',block:'start'});
}

function confirmarWA(){
  const nombre=document.getElementById('cf-nombre').value||'—';
  const tel=document.getElementById('cf-tel').value||'—';
  const txt=`¡Hola Katana Barber! Quiero reservar un turno:\n\n👤 Barbero: ${state.barber||'—'}\n✂️ Servicio: ${state.service||'—'} (${state.price||''})\n📅 Fecha: ${state.date||'—'}\n⏰ Hora: ${state.time||'—'}\n\nMis datos:\nNombre: ${nombre}\nTeléfono: ${tel}\n\nConfirmo que leí la política de turnos (tolerancia 10 min, cancelación con 3hs de anticipación).`;
  window.open('https://wa.me/5491173666031?text='+encodeURIComponent(txt),'_blank');
}

// Cargar foto del local en el hero
const heroImg = document.querySelector('.h-photo');
if(heroImg){
  const realImg = new Image();
  realImg.onload = function(){
    heroImg.src = this.src;
    heroImg.style.opacity = '1';
  };
  heroImg.src = '/mnt/user-data/uploads/WhatsApp_Image_2023-06-02_at_16_34_04.png';
}
