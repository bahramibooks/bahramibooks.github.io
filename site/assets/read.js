(() => {
  'use strict';
  const root = document.body.dataset.root;
  const books = window.bookSamples;
  // Keep the local files directly openable, and the hosted URLs short.
  if (location.protocol.startsWith('http')){
    document.querySelectorAll('a[href$="index.html"]').forEach(a => a.href=a.href.slice(0,-10));
  }
  const dialog = document.querySelector('dialog');
  const media = matchMedia('(max-width:620px)');
  const title = dialog.querySelector('h2');
  const status = dialog.querySelector('[role=status]');
  const spread = dialog.querySelector('.spread');
  const next = dialog.querySelector('.next');
  const back = dialog.querySelector('.back');
  const shop = dialog.querySelector('.amazon');
  let bookId, page=0, startX=null;
  const step = () => media.matches ? 1 : 2;
  function render(){
    const {pages}=books[bookId];
    page = Math.floor(page / step()) * step();
    const images=pages.slice(page,page+step()).map(([file,text])=>{
      const node = new Image(889,1150);
      node.src = root + file;
      node.alt = text;
      return node;
    });
    spread.style.setProperty('--ratio','889/1150');
    spread.replaceChildren(...images);
    back.disabled = page===0;
    status.textContent = media.matches ? 'Page '+(page+1)+' of '+pages.length : 'Spread '+(page/2+1)+' of '+pages.length/2;
    next.textContent = page+step() >= pages.length ? 'Read again' : 'Next';
  }
  function turn(dir){
    const dest=page+dir*step();
    if (dest<0 || dest>=books[bookId].pages.length) return;
    page=dest;
    render();
  }
  document.querySelectorAll('[data-read]').forEach(b => b.addEventListener('click',()=>{
    bookId=b.dataset.read;
    page=Number(b.dataset.index || 0);
    title.textContent=books[bookId].title;
    shop.href='https://www.amazon.com/dp/'+books[bookId].asin;
    shop.setAttribute('aria-label','View '+books[bookId].title+' on Amazon (opens in a new tab)');
    render();
    dialog.showModal();
  }));
  media.addEventListener('change',()=>{ if (dialog.open) render(); });
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
  next.addEventListener('click',()=>{
    if (page+step()>=books[bookId].pages.length) {page=0;render();}
    else turn(1);
  });
  back.addEventListener('click',()=>turn(-1));
  document.addEventListener('keydown',e=>{
    if (!dialog.open || e.altKey || e.metaKey || e.ctrlKey) return;
    if(e.key==='ArrowLeft') turn(-1);
    if(e.key==='ArrowRight') turn(1);
  });
  spread.addEventListener('touchstart',e=>{startX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
  spread.addEventListener('touchend',e=>{
    if(startX===null) return;
    const dx=e.changedTouches[0].clientX-startX;
    if(Math.abs(dx)>50) turn(dx>0?-1:1);
    startX=null;
  },{passive:true});
})();

// The larger drawing shares the original image with the author introduction.
const portraitButton = document.querySelector('[data-portrait]');
if (portraitButton) {
  const portrait = document.createElement('dialog');
  portrait.className = 'portrait-view';
  portrait.setAttribute('aria-labelledby','portrait-name');
  const panel = document.createElement('div');
  const heading=document.createElement('div');
  heading.className='reader-head';
  const label=document.createElement('h2');
  label.id='portrait-name';
  label.textContent=document.querySelector('.bio figcaption').textContent;
  const closeButton=document.querySelector('.reader-head .close').cloneNode(true);
  closeButton.setAttribute('aria-label','Close portrait');
  closeButton.addEventListener('click',()=>portrait.close());
  heading.append(label,closeButton);
  panel.append(heading,portraitButton.querySelector('img').cloneNode(true));
  portrait.append(panel);
  document.body.append(portrait);
  portraitButton.addEventListener('click',()=>portrait.showModal());
  portrait.addEventListener('click',e=>{ if(e.target===portrait) portrait.close() });
}
