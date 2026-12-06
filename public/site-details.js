(() => {
  'use strict';
  const main=document.querySelector('main');if(!main||document.body.matches('.signin-page,.account-page,.portal-page'))return;
  const sections=[...main.children].filter(el=>el.tagName==='SECTION');if(!sections.length)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const normalize=text=>text.replace(/\s+/g,' ').trim();
  // Native borders remain present until an observing replacement is ready.
  if(motion.matches||!('IntersectionObserver'in window))return;
  const enhanced=new WeakSet(),rules=[],textFragments=new Set();let scanning=false,stopped=false;
  const skip='input,textarea,select,button,fieldset,svg,svg *,template,script,style,.rb-highlight,.statement-index,.statement-index *,.statement-mobile-label,.statement-mobile-label *,.drawn-rule,.drawn-rule *,[hidden]';
  function revealAll(){stopped=true;for(const rule of rules){rule.anchor.classList.add('drawn-rule-visible');for(const fragment of rule.text){fragment.classList.add('drawn-text-visible');fragment.style.setProperty('--draw-text-delay','0s');}}ruleObserver.disconnect();}
  const ruleObserver=new IntersectionObserver(entries=>{
    try{for(const entry of entries){if(!entry.isIntersecting)continue;const rule=entry.target._drawnRule;if(!rule)continue;entry.target.classList.add('drawn-rule-visible');rule.seen=true;for(const fragment of rule.text){if(fragment.classList.contains('drawn-text-visible'))continue;fragment.style.setProperty('--draw-text-delay',(rule.delay+.2)+'s');fragment.classList.add('drawn-text-visible');}ruleObserver.unobserve(entry.target);}}
    catch{revealAll();}
  },{threshold:.15});
  const probe=document.createElement('span');probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none';document.body.append(probe);
  const variableColors={};for(const variable of ['--line','--fg','--muted']){probe.style.color='var('+variable+')';variableColors[getComputedStyle(probe).color]='var('+variable+')';}probe.remove();
  function textUnder(owner,edge){
    let candidate=edge==='bottom'?owner.nextElementSibling:owner;
    if(!candidate)return[];
    if(candidate.matches('details'))candidate=candidate.querySelector('summary');
    else if(candidate.matches('.offering-list,.directory-list'))candidate=candidate.firstElementChild;
    if(candidate?.matches('details'))candidate=candidate.querySelector('summary');
    if(!candidate)return[];
    const nodes=[];const walker=document.createTreeWalker(candidate,NodeFilter.SHOW_TEXT,{acceptNode(node){const parent=node.parentElement;return node.textContent.trim()&&parent&&!parent.closest('script,style,template,svg,input,textarea,select,option,.drawn-rule,.statement-mobile-label,.statement-original-label')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
    let node;while((node=walker.nextNode()))nodes.push(node);
    return nodes.map(node=>{let span=node.parentElement;if(!span.classList.contains('drawn-text')){span=document.createElement('drawn-text');span.className='drawn-text';node.replaceWith(span);span.append(node);textFragments.add(span);}return span;});
  }
  function delayFor(owner,edge){
    const list=owner.closest('.offering-list,.directory-list,.calculator-results,ul,ol');if(!list)return 0;
    if(owner===list)return 0;
    const siblings=[...list.children].filter(el=>!el.classList.contains('drawn-rule'));let item=owner;while(item.parentElement&&item.parentElement!==list)item=item.parentElement;
    const position=Math.max(0,siblings.indexOf(item));return(position+(edge==='bottom'?1:0))*.14;
  }
  function addRule(owner,edge,width,color,background=false){
    const anchor=document.createElement('drawn-rule');anchor.className='drawn-rule drawn-rule-'+edge;anchor.setAttribute('aria-hidden','true');
    anchor.style.height=width+'px';anchor.style.setProperty('--draw-rule-color',variableColors[color]||color);
    if(!background)anchor.style[edge]=-width+'px';
    const line=document.createElement('drawn-stroke');line.className='drawn-stroke';anchor.append(line);
    const delay=delayFor(owner,edge);anchor.style.setProperty('--draw-rule-delay',delay+'s');
    if(getComputedStyle(owner).position==='static')owner.style.position='relative';
    const record={owner,anchor,delay,text:[],seen:false};anchor._drawnRule=record;
    const summary=owner.matches('details')?owner.querySelector('summary'):null;
    if(summary){if(getComputedStyle(summary).position==='static')summary.style.position='relative';summary.append(anchor);record.position=()=>{anchor.style.bottom='auto';anchor.style.top=(owner.getBoundingClientRect().bottom-summary.getBoundingClientRect().top-width)+'px';};record.position();if('ResizeObserver'in window)new ResizeObserver(record.position).observe(owner);}
    else owner.append(anchor);rules.push(record);
    record.text=textUnder(owner,edge);
    const offscreen=anchor.getBoundingClientRect().top>=innerHeight;
    if(offscreen)for(const text of record.text){if(!text.classList.contains('drawn-text-visible')&&text.getBoundingClientRect().top>=innerHeight)text.classList.add('drawn-text-pending');}
    ruleObserver.observe(anchor);
    if(background)owner.style.backgroundColor='transparent';else owner.style[edge==='top'?'borderTopColor':'borderBottomColor']='transparent';
  }
  function scan(){
    scanning=false;if(stopped)return;
    try{for(const owner of document.querySelectorAll('main *,footer *')){
      if(enhanced.has(owner)||owner.matches(skip)||owner.closest('svg,template,.statement-index,.drawn-rule'))continue;
      const closingBand=owner.closest('section.contact');
      if(closingBand&&normalize(closingBand.querySelector('h2')?.innerText||'')==='Find the next sale in your customer records.'){enhanced.add(owner);continue;}
      const style=getComputedStyle(owner),rect=owner.getBoundingClientRect();if(!rect.width||style.display==='none')continue;
      if((parseFloat(style.borderLeftWidth)>0||parseFloat(style.borderRightWidth)>0)&&owner.tagName!=='HR'){enhanced.add(owner);continue;}
      const edges=[];for(const edge of ['top','bottom']){const suffix=edge==='top'?'Top':'Bottom';const width=parseFloat(style['border'+suffix+'Width']);if(width>0&&width<=2&&style['border'+suffix+'Style']!=='none'&&style['border'+suffix+'Style']!=='hidden'&&style['border'+suffix+'Color']!=='transparent'&&style['border'+suffix+'Color']!=='rgba(0, 0, 0, 0)')edges.push({edge,width,color:style['border'+suffix+'Color']});}
      const background=owner.matches('.link-line')&&rect.height>0&&rect.height<=2;
      enhanced.add(owner);for(const edge of edges)addRule(owner,edge.edge,edge.width,edge.color);
      if(background)addRule(owner,'top',rect.height,style.backgroundColor,true);
    }}catch{revealAll();}
  }
  scan();
  const changes=new MutationObserver(records=>{if(stopped||scanning)return;if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&!node.matches('.drawn-rule,.drawn-rule *, .drawn-text,.statement-mobile-label,.statement-mobile-label *')))){scanning=true;requestAnimationFrame(scan);}});
  changes.observe(main,{childList:true,subtree:true});
  document.addEventListener('focusin',event=>{for(const text of event.target.querySelectorAll?.('.drawn-text-pending')||[]){text.style.setProperty('--draw-text-delay','0s');text.classList.add('drawn-text-visible');}});
  motion.addEventListener('change',()=>{if(motion.matches)revealAll();});
  window.addEventListener('error',revealAll,{once:true});
})();
