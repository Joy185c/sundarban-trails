document.addEventListener('DOMContentLoaded',()=>{
 const nav=document.querySelector('.header nav');
 document.querySelector('.menu')?.addEventListener('click',()=>nav.classList.toggle('open'));

 const rawPath=location.pathname.replace(/\/+$/,'');
 const lastSeg=rawPath.split('/').pop()||'index.html';
 const curSlug=lastSeg.replace(/\.html$/,'')||'index';
 const navSlug=rawPath.includes('/destinations/')||curSlug.startsWith('destination-')
  ?'destinations'
  :(curSlug==='tour-cancel-department'?'tour-cancel':curSlug);
 document.querySelectorAll('.header nav a').forEach(a=>{
  const hrefSlug=(a.getAttribute('href')||'').split('?')[0].split('/').pop().replace(/\.html$/,'')||'index';
  if(hrefSlug===navSlug&&!a.classList.contains('navbook')){
   a.classList.add('active');
   a.setAttribute('aria-current','page');
  }
 });
 if(location.protocol.startsWith('http')&&location.pathname.endsWith('.html')){
  const clean=location.pathname==='/index.html'?'/':location.pathname.slice(0,-5);
  history.replaceState(null,'',clean+location.search+location.hash);
 }

 const bnDigits=s=>String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
 let lang=localStorage.getItem('wr-lang')||'bn';
 const fmtNum=n=>lang==='bn'?bnDigits(Number(n).toLocaleString('en-US')):Number(n).toLocaleString('en-US');
 const money=n=>'৳'+fmtNum(n);

 const region=document.querySelector('#region'),kind=document.querySelector('#kind'),price=document.querySelector('#price'),cards=[...document.querySelectorAll('#cards .card')];
 const apply=()=>{
  if(!region)return;
  let count=0;
  cards.forEach(c=>{
   let ok=(region.value==='all'||c.dataset.region===region.value)&&(kind.value==='all'||c.dataset.kind===kind.value)&&Number(c.dataset.price)<=Number(price.value);
   c.hidden=!ok;
   if(ok)count++;
  });
  document.querySelector('#count').textContent=lang==='bn'?bnDigits(count)+'টি গন্তব্য':count+' destinations';
  document.querySelector('#budget').textContent=money(price.value);
  document.querySelector('#empty').hidden=count!==0;
 };

 const pkg=document.querySelector('#packagePrice'),trav=document.querySelector('#travellers'),addons=[...document.querySelectorAll('.addon')];
 const estimate=()=>{
  if(!pkg||!trav)return;
  let people=Math.max(1,Number(trav.value||1)),unit=Number(pkg.value),extra=addons.filter(a=>a.checked).reduce((s,a)=>s+Number(a.dataset.cost),0)*people,discount=people>=5?Math.round(unit*people*.1):0;
  document.querySelector('#unit').textContent=money(unit);
  document.querySelector('#people').textContent=fmtNum(people);
  document.querySelector('#addons').textContent=money(extra);
  document.querySelector('#discount').textContent='−'+money(discount);
  document.querySelector('#total').textContent=money(unit*people+extra-discount);
 };

 const setLang=l=>{
  lang=l;
  document.body.classList.toggle('en',l==='en');
  document.documentElement.lang=l;
  const titleEl=document.querySelector('title[data-bn][data-en]');
  if(titleEl)document.title=titleEl.dataset[l];
  document.querySelectorAll('[data-bn][data-en]').forEach(e=>{
   if(e.tagName!=='TITLE')e.innerHTML=e.dataset[l];
  });
  document.querySelectorAll('[data-bn-ph][data-en-ph]').forEach(e=>{
   e.placeholder=e.dataset[l+'Ph'];
  });
  document.querySelectorAll('[data-bn-aria][data-en-aria]').forEach(e=>{
   e.setAttribute('aria-label',e.dataset[l+'Aria']);
  });
  localStorage.setItem('wr-lang',l);
  apply();
  estimate();
 };
 document.querySelector('.lang')?.addEventListener('click',()=>setLang(lang==='bn'?'en':'bn'));
 setLang(lang);

 const slides=[...document.querySelectorAll('.slide')],dots=[...document.querySelectorAll('.dot')];
 if(slides.length){
  let n=0;
  const show=i=>{n=(i+slides.length)%slides.length;slides.forEach((s,j)=>s.classList.toggle('active',j===n));dots.forEach((d,j)=>d.classList.toggle('active',j===n))};
  let timer=setInterval(()=>show(n+1),4500);
  dots.forEach((d,i)=>d.addEventListener('click',()=>{show(i);clearInterval(timer);timer=setInterval(()=>show(n+1),4500)}));
 }

 const topBtn=document.querySelector('.top');
 const onScroll=()=>topBtn?.classList.toggle('show',scrollY>350);
 addEventListener('scroll',onScroll,{passive:true});
 onScroll();
 topBtn?.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));

 [region,kind,price].forEach(x=>x?.addEventListener('input',apply));
 document.querySelector('#reset')?.addEventListener('click',()=>{region.value='all';kind.value='all';price.value='10000';apply()});
 if(region)apply();

 [pkg,trav,...addons].forEach(x=>x?.addEventListener('input',estimate));

 const date=document.querySelector('#travelDate');
 let now=new Date(),today=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 if(date)date.min=today;

 const validate=form=>{
  let ok=true;
  const bn=lang==='bn';
  form.querySelectorAll('[required]').forEach(f=>{
   let msg='';
   if(!f.value.trim())msg=bn?'এই তথ্যটি পূরণ করুন।':'Please fill out this field.';
   else if(f.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value))msg=bn?'সঠিক ইমেইল লিখুন।':'Please enter a valid email address.';
   else if(f.type==='date'&&f.value<today)msg=bn?'অতীতের তারিখ নির্বাচন করা যাবে না।':'Past dates cannot be selected.';
   else if(f.type==='tel'&&!/^[0-9+()\-\s]{8,18}$/.test(f.value))msg=bn?'সঠিক ফোন নম্বর লিখুন।':'Please enter a valid phone number.';
   else if(f.minLength>0&&f.value.length<f.minLength)msg=bn?`কমপক্ষে ${bnDigits(f.minLength)} অক্ষর লিখুন।`:`Please enter at least ${f.minLength} characters.`;
   let e=f.parentElement.querySelector('.error');
   if(e)e.textContent=msg;
   f.classList.toggle('invalid',!!msg);
   if(msg)ok=false;
  });
  return ok;
 };

 const saveLocal=(k,v)=>{try{const arr=JSON.parse(localStorage.getItem(k)||'[]');arr.unshift(v);localStorage.setItem(k,JSON.stringify(arr));}catch(_){}};

 const form=document.querySelector('#bookingForm');
 form?.addEventListener('submit',async e=>{
  e.preventDefault();
  let s=document.querySelector('#bookingStatus');
  if(!validate(form)){
   s.textContent=lang==='bn'?'অনুগ্রহ করে চিহ্নিত তথ্যগুলো ঠিক করুন।':'Please correct the highlighted fields.';
   return;
  }
  const destEl=document.querySelector('#destination');
  const pkgEl=document.querySelector('#packagePrice');
  const tourEl=form.querySelector('input[name="tour"]:checked');
  const noteEl=form.querySelector('textarea');
  const payload={
   id:'BK-'+Date.now(),
   createdAt:new Date().toISOString().slice(0,19).replace('T',' '),
   status:'Pending',
   fullName:document.querySelector('#fullName').value.trim(),
   email:document.querySelector('#email').value.trim(),
   phone:document.querySelector('#phone').value.trim(),
   travelDate:document.querySelector('#travelDate').value,
   travellers:Number(document.querySelector('#travellers').value||1),
   destination:destEl.value,
   destinationLabel:destEl.options[destEl.selectedIndex]?.textContent.trim()||destEl.value,
   tourType:tourEl?tourEl.value:'group',
   addons:addons.filter(a=>a.checked).map(a=>a.parentElement.textContent.trim()),
   packageName:pkgEl?pkgEl.options[pkgEl.selectedIndex]?.textContent.trim():'',
   estimatedTotal:document.querySelector('#total')?.textContent.trim()||'',
   notes:noteEl?noteEl.value.trim():''
  };
  saveLocal('st-bookings',payload);
  try{
   await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  }catch(_){}
  s.textContent=lang==='bn'?'ধন্যবাদ! আপনার বুকিং অনুরোধটি সফলভাবে জমা হয়েছে। আমাদের টিম শীঘ্রই যোগাযোগ করবে।':'Thank you! Your booking request has been submitted. Our team will contact you shortly.';
  form.reset();
 });
 form?.addEventListener('reset',()=>setTimeout(()=>{
  form.querySelectorAll('.error').forEach(x=>x.textContent='');
  form.querySelectorAll('.invalid').forEach(x=>x.classList.remove('invalid'));
  estimate();
 },0));

 const cf=document.querySelector('#contactForm');
 cf?.addEventListener('submit',async e=>{
  e.preventDefault();
  let ok=validate(cf);
  const st=document.querySelector('#contactStatus');
  if(!ok){
   st.textContent=lang==='bn'?'অনুগ্রহ করে তথ্যগুলো ঠিক করুন।':'Please check the highlighted fields.';
   return;
  }
  const fields=cf.querySelectorAll('input, textarea');
  const payload={
   id:'MSG-'+Date.now(),
   createdAt:new Date().toISOString().slice(0,19).replace('T',' '),
   status:'Unread',
   name:fields[0]?.value.trim()||'',
   email:fields[1]?.value.trim()||'',
   subject:fields[2]?.value.trim()||'',
   message:fields[3]?.value.trim()||''
  };
  saveLocal('st-messages',payload);
  try{
   await fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  }catch(_){}
  st.textContent=lang==='bn'?'ধন্যবাদ! আপনার বার্তা সফলভাবে পাঠানো হয়েছে।':'Thank you! Your message has been sent successfully.';
  cf.reset();
 });

 document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open)document.querySelectorAll('details').forEach(o=>{if(o!==d)o.open=false});
 }));

 const q=new URLSearchParams(location.search);
 if(q.get('destination')&&document.querySelector('#destination'))document.querySelector('#destination').value=q.get('destination');
 if(q.get('package')&&pkg)pkg.value=({day:'3500',wild:'8900',deep:'14500'})[q.get('package')]||'8900';
 estimate();

 const shortsGrid=document.querySelector('#shortsGrid');
 const shortsEmpty=document.querySelector('#shortsEmpty');
 if(shortsGrid){
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ytId=u=>{
   const m=String(u||'').match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
   return m?m[1]:'';
  };
  const renderShorts=list=>{
   if(!list||!list.length){shortsGrid.innerHTML='';if(shortsEmpty)shortsEmpty.hidden=false;return;}
   if(shortsEmpty)shortsEmpty.hidden=true;
   shortsGrid.innerHTML=list.map(s=>{
    const id=s.kind==='youtube'?ytId(s.url):'';
    const media=id
     ?`<iframe src="https://www.youtube.com/embed/${esc(id)}?rel=0" title="${esc(s.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`
     :`<video src="${esc(s.url)}" controls playsinline preload="metadata"></video>`;
    return `<article class="short-card"><div class="short-frame">${media}</div><div class="short-cap">${s.location?`<small>${esc(s.location)}</small>`:''}<h3>${esc(s.title)}</h3></div></article>`;
   }).join('');
  };
  fetch('/api/shorts').then(r=>r.ok?r.json():Promise.reject()).then(d=>{
   if(d&&Array.isArray(d.shorts))renderShorts(d.shorts);
  }).catch(()=>{
   try{renderShorts(JSON.parse(localStorage.getItem('st-shorts')||'[]'));}catch(_){renderShorts([]);}
  });
 }
});
