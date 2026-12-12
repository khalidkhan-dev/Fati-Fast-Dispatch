// Fati Fast Truck Dispatching — site interactions
(function(){
"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
// mobile menu
const burger=$(".burger"),menu=$(".menu");
if(burger&&menu){burger.addEventListener("click",()=>{const open=menu.classList.toggle("open");burger.setAttribute("aria-expanded",open);});}
// reveal on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:.12});
$$(".reveal").forEach(el=>io.observe(el));
// counters
$$("[data-count]").forEach(el=>{const end=+el.dataset.count;const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){let n=0;const t=setInterval(()=>{n+=Math.ceil(end/40);if(n>=end){n=end;clearInterval(t);}el.textContent=n;},30);o.disconnect();}});o.observe(el);});
// FAQ accordion
$$(".faq-q").forEach(q=>q.addEventListener("click",()=>{const item=q.parentElement;const was=item.classList.contains("open");$$(".faq-item").forEach(i=>i.classList.remove("open"));if(!was)item.classList.add("open");}));
// generic filters (gallery / faq categories)
$$("[data-filter-group]").forEach(group=>{
  const target=group.dataset.filterGroup;
  $$("button",group).forEach(btn=>btn.addEventListener("click",()=>{
    $$("button",group).forEach(b=>b.classList.remove("active"));btn.classList.add("active");
    const f=btn.dataset.filter;
    $$(`[data-filter-item="${target}"]`).forEach(card=>{card.style.display=(f==="all"||card.dataset.cat.split(" ").includes(f))?"":"none";});
  }));
});
// gallery modal
const modal=$("#gallery-modal");
if(modal){
  $$("[data-modal]").forEach(card=>card.addEventListener("click",e=>{
    if(e.target.closest("a"))return;
    $("#modal-img").src=card.dataset.img;$("#modal-img").alt=card.dataset.title;
    $("#modal-title").textContent=card.dataset.title;$("#modal-cat").textContent=card.dataset.catLabel;
    $("#modal-desc").textContent=card.dataset.desc;
    $("#modal-cta").href="carrier-setup.html?equipment="+encodeURIComponent(card.dataset.slug);
    modal.classList.add("open");
  }));
  const close=()=>modal.classList.remove("open");
  $(".modal-close",modal).addEventListener("click",close);
  modal.addEventListener("click",e=>{if(e.target===modal)close();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
}
// preselect from query string (equipment / fleet)
const params=new URLSearchParams(location.search);
const eq=params.get("equipment"),fleet=params.get("fleet");
if(eq){$$('input[name="equipment_type[]"],input[name="equipment_type"]').forEach(i=>{if(i.value===eq){i.checked=true;if(i.tagName==="SELECT")i.value=eq;}});const sel=$('select[name="equipment_type"]');if(sel)sel.value=eq;}
if(fleet){const f=$('select[name="fleet_size"]');if(f)f.value=fleet;}
// quick inquiry / contact AJAX via FormSubmit with graceful fallback
$$("form[data-ajax]").forEach(form=>{
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    const btn=$('button[type="submit"]',form),msg=$(".form-msg",form);
    btn.disabled=true;btn.textContent="Sending…";
    try{
      const res=await fetch(form.action.replace("formsubmit.co/","formsubmit.co/ajax/"),{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      if(!res.ok)throw new Error("send failed");
      form.reset();if(msg){msg.style.display="block";msg.style.color="var(--green)";msg.textContent="Thanks — your message is on its way. We will get back to you shortly. For anything urgent, call or text (909) 265-4696.";}
      btn.textContent="Message sent ✓";
    }catch(err){
      if(msg){msg.style.display="block";msg.style.color="var(--red)";msg.textContent="That did not send. Please call or text (909) 265-4696, or email fatifastbusiness.companyllc@gmail.com.";}
      btn.disabled=false;btn.textContent="Try again";
    }
  });
});
// multi-step carrier setup
const setup=$("#setup-form");
if(setup){
  const panes=$$(".step-pane",setup),bars=$$(".progress span",setup);let step=0;
  const show=n=>{step=Math.max(0,Math.min(n,panes.length-1));panes.forEach((p,i)=>p.classList.toggle("active",i===step));bars.forEach((b,i)=>b.classList.toggle("on",i<=step));$("#step-label").textContent=`Step ${step+1} of ${panes.length}`;setup.scrollIntoView({behavior:"smooth",block:"start"});};
  const validPane=()=>{
    let ok=true;const err=$(".error",panes[step]);
    $$("[required]",panes[step]).forEach(f=>{
      if(f.type==="checkbox"){if(!f.checked)ok=false;}
      else if(f.type==="file"){if(!f.files.length)ok=false;}
      else if(!f.value.trim())ok=false;
    });
    if(step===1&&!$$('input[name="equipment_type[]"]:checked',setup).length)ok=false;
    if(err)err.style.display=ok?"none":"block";
    return ok;
  };
  $$("[data-next]",setup).forEach(b=>b.addEventListener("click",()=>{if(validPane())show(step+1);}));
  $$("[data-back]",setup).forEach(b=>b.addEventListener("click",()=>show(step-1)));
  setup.addEventListener("submit",e=>{
    if(!validPane()){e.preventDefault();return;}
    const files=$$('input[type="file"]',setup);let total=0;
    files.forEach(f=>{if(f.files[0])total+=f.files[0].size;});
    if(total>10*1024*1024){e.preventDefault();alert("Your four documents add up to more than 10 MB combined. Please compress or resize them and try again, or email them to fatifastbusiness.companyllc@gmail.com.");return;}
    const btn=$('button[type="submit"]',setup);btn.disabled=true;btn.textContent="Uploading documents…";
  });
  show(0);
}
// CPM calculator (full page + homepage mini)
function money(n){return "$"+n.toLocaleString(undefined,{maximumFractionDigits:0});}
const calc=$("#cpm-form");
if(calc){
  const get=id=>parseFloat($("#"+id).value)||0;
  const run=()=>{
    const miles=Math.max(get("miles"),1);
    const fixed=get("truck")+get("insurance")+get("permits")+get("eld")+get("parking")+get("accounting");
    const fuelCpm=get("mpg")>0?get("fuel")/get("mpg"):0;
    const variable=fuelCpm+get("maintenance")+get("tires")+get("driverpay");
    const breakEven=fixed/miles+variable;
    const margin=get("margin")/100;
    const target=breakEven*(1+margin);
    const profit=(target-breakEven)*miles;
    $("#out-fixed").textContent=money(fixed)+"/mo";
    $("#out-breakeven").textContent="$"+breakEven.toFixed(2);
    $("#out-target").textContent="$"+target.toFixed(2);
    $("#out-profit").textContent=money(profit)+"/mo";
    $("#out-annual").textContent=money(profit*12)+"/yr";
    // load checker
    const rate=get("load-rate"),loaded=get("load-miles"),dead=get("deadhead");
    const gross=rate*loaded,cost=breakEven*(loaded+dead),net=gross-cost;
    $("#load-gross").textContent=money(gross);
    $("#load-cost").textContent=money(cost);
    $("#load-net").textContent=(net>=0?"+":"−")+money(Math.abs(net));
    const v=$("#load-verdict");
    if(rate>0&&loaded>0){
      const eff=gross/Math.max(loaded+dead,1);
      if(net>=0){v.className="verdict good";v.textContent=`✓ Worth taking at your numbers — effective $${eff.toFixed(2)}/mi over all miles, above your $${breakEven.toFixed(2)} break-even.`;}
      else{v.className="verdict bad";v.textContent=`✕ Below break-even — effective $${eff.toFixed(2)}/mi over all miles vs your $${breakEven.toFixed(2)} cost. Negotiate higher or pass.`;}
    }else{v.className="verdict";v.textContent="";}
  };
  $$("input,select",calc).forEach(i=>i.addEventListener("input",run));
  $$("[data-preset]").forEach(b=>b.addEventListener("click",()=>{
    const p=JSON.parse(b.dataset.preset);
    Object.entries(p).forEach(([k,v])=>{const el=$("#"+k);if(el)el.value=v;});
    $$("[data-preset]").forEach(x=>x.classList.remove("active"));b.classList.add("active");run();
  }));
  run();
}
const mini=$("#mini-cpm");
if(mini){
  const run=()=>{
    const miles=+$("#mini-miles").value,over=+$("#mini-over").value;
    $("#mini-miles-val").textContent=miles.toLocaleString()+" mi";
    $("#mini-over-val").textContent=money(over)+"/mo";
    const variable=0.55+0.18+0.06; // fuel + maintenance + tires estimate
    const be=over/miles+variable,target=be*1.2;
    $("#mini-be").textContent="$"+be.toFixed(2);
    $("#mini-target").textContent="$"+target.toFixed(2);
    $("#mini-profit").textContent=money((target-be)*miles);
  };
  $$("input",mini).forEach(i=>i.addEventListener("input",run));run();
}
// year
$$(".year").forEach(el=>el.textContent=new Date().getFullYear());
})();

// Premium motion: scroll progress, 3D tilt, hero parallax, staggered reveals
(function(){
"use strict";
const bar=document.createElement("div");bar.id="scroll-progress";document.body.appendChild(bar);
const onScroll=()=>{const h=document.documentElement;const max=h.scrollHeight-h.clientHeight;bar.style.width=(max>0?(h.scrollTop/max)*100:0)+"%";};
addEventListener("scroll",onScroll,{passive:true});onScroll();
const fine=matchMedia("(pointer:fine)").matches;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
if(fine&&!reduced){
  document.querySelectorAll("[data-tilt],.eq-card,.price-card").forEach(el=>{
    el.addEventListener("mousemove",e=>{
      const r=el.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      el.style.transform=`perspective(950px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-6px)`;
    });
    el.addEventListener("mouseleave",()=>{el.style.transform="";});
  });
  const hero=document.querySelector(".hero");
  if(hero){
    const bg=hero.querySelector(".hero-bg"),board=hero.querySelector(".board");
    hero.addEventListener("mousemove",e=>{
      const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
      if(bg)bg.style.translate=`${x*-16}px ${y*-10}px`;
      if(board&&!board.matches(":hover"))board.style.transform=`perspective(1100px) rotateY(${x*7}deg) rotateX(${-y*7}deg)`;
    });
    hero.addEventListener("mouseleave",()=>{if(bg)bg.style.translate="";if(board)board.style.transform="";});
  }
}
document.querySelectorAll(".grid").forEach(grid=>{
  [...grid.children].forEach((child,i)=>{if(child.classList.contains("reveal"))child.style.transitionDelay=(i%3)*0.12+"s";});
});
})();

// Mobile: Services submenu collapsed by default, tap to toggle
document.querySelectorAll(".has-drop > a").forEach(a=>{
  a.addEventListener("click",e=>{
    if(innerWidth<=1020){e.preventDefault();a.parentElement.classList.toggle("open-drop");}
  });
});
