// 3D simulators for the cosmology (space) section: Black hole lab and Make your own universe.
// Each is a standalone page in sims/ and opens from the home page, the experiments list and the side menu.
{const SIMS=[['sims/black-hole-lab.html','బ్లాక్ హోల్ ల్యాబ్|Black hole lab','గ్రహం, నక్షత్రం లేదా గెలాక్సీని లోపలికి పంపి ఏమవుతుందో చూడు.|Send in a planet, a star or a galaxy and see what happens.'],['sims/make-your-own-universe.html','నీ సొంత విశ్వం తయారుచెయ్యి|Make your own universe','గురుత్వం, డార్క్ ఎనర్జీ, నక్షత్రాలు, గ్రహాల సంఖ్య నువ్వే ఎంచుకో.|Choose the gravity, dark energy and how many stars and planets.']],
goSim=p=>{location.href=p},
simBox=()=>{const b=document.createElement('div');b.className='box';b.innerHTML=`<h3>${$t('3D సిమ్యులేటర్లు|3D simulators')}</h3>`;for(const[p,n,d]of SIMS){const x=btn('',null,()=>goSim(p),'go','planet');x.style.cssText='width:100%;margin-top:12px;justify-content:flex-start;text-align:start';const t=document.createElement('span');t.innerHTML=`${$t(n)}<small style="display:block;font-weight:500">${$t(d)}</small>`;x.append(t);b.append(x)}return b};
{const f0=PAGES.home;PAGES.home=e=>{f0(e);if(HP=='space'&&$('hc'))$('hc').after(simBox())}}
{const f0=PAGES.labs;PAGES.labs=e=>{f0(e);if(LB.s=='space'&&!LB.q.trim()&&$('lg'))$('lg').before(simBox())}}
{const m0=$('mb').onclick;$('mb').onclick=e=>{m0(e);const d=$('menu').querySelectorAll('details')[SUBS.indexOf('space')];d&&d.lastElementChild.append(...SIMS.map(([p,n])=>btn(_(n)+' (3D)',null,()=>{$('menu').close();goSim(p)},'m','planet')))}}}
