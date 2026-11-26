(() => {
  const paper=document.querySelector('.manifesto-paper'),paragraphs=[...paper.querySelectorAll('p')],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const button=document.createElement('button');button.className='typing-skip';button.type='button';button.textContent='LER AGORA ↗';button.setAttribute('aria-label','Mostrar o texto completo do Manifesto');button.hidden=true;paper.querySelector('.article-tag').append(button);
  const chars=[];let timer=0,index=0,active=false,completed=false,started=false,current=null,watcher=null;
  // Keep every glyph in its final position: the animation only changes opacity, never line breaks.
  for(const paragraph of paragraphs){const walker=document.createTreeWalker(paragraph,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(const textNode of nodes){const frag=document.createDocumentFragment();for(const token of textNode.nodeValue.match(/\S+|\s+/gu)||[]){if(/^\s+$/u.test(token)){frag.append(document.createTextNode(token));continue;}const word=document.createElement('span');word.className='typing-word';for(const char of Array.from(token)){const span=document.createElement('span');span.className='typing-char';span.textContent=char;chars.push({element:span,paragraph,char});word.append(span)}frag.append(word)}textNode.replaceWith(frag)}}
  function clearCursor(){if(current)current.classList.remove('typing-caret');current=null}
  function disconnect(){watcher?.disconnect();watcher=null;clearTimeout(timer);timer=0}
  function finish(){disconnect();clearCursor();active=false;completed=true;started=true;index=chars.length;paper.classList.remove('typing-active');paper.querySelectorAll('.typing-char').forEach(c=>c.classList.remove('typed'));paper.querySelectorAll('strong').forEach(s=>s.classList.remove('typing-emphasis'));button.hidden=true;paper.dataset.typed=String(chars.length);paper.dataset.typing='complete'}
  function prepare(){disconnect();clearCursor();active=true;completed=false;started=false;index=0;paper.classList.add('typing-active');paper.querySelectorAll('.typing-char').forEach(c=>c.classList.remove('typed'));paper.querySelectorAll('strong').forEach(s=>s.classList.remove('typing-emphasis'));button.hidden=false;paper.dataset.typed='0';paper.dataset.typing='waiting'}
  function step(){if(!active)return;if(index>=chars.length){finish();return}clearCursor();let item=chars[index++];item.element.classList.add('typed','typing-caret');item.element.closest('strong')?.classList.add('typing-emphasis');current=item.element;paper.dataset.typed=String(index);let delay=25+(index%5)*3;const next=chars[index];if(/[.!?]/.test(item.char))delay+=190;else if(/[,;:]/.test(item.char))delay+=85;if(next&&next.paragraph!==item.paragraph)delay+=270;timer=setTimeout(step,delay)}
  function start(){if(!active||started)return;started=true;paper.dataset.typing='writing';timer=setTimeout(step,300)}
  function enter(){if(reduced){finish();return}prepare();if(innerWidth>760)start();else{watcher=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){watcher.disconnect();watcher=null;start()}},{threshold:.30});watcher.observe(paper)}}
  button.addEventListener('click',finish);window.addEventListener('magazine:manifestoenter',enter);window.addEventListener('magazine:manifestoleave',()=>{if(active)finish()});
  paper.dataset.typing='ready';paper.dataset.total=String(chars.length);
})();


