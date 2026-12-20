(() => {
  'use strict';
  const root = document.body.dataset.root;
  const books = {
    ben: {
      title:'The Nice Dog Named Brie', asin:'B0HWMZVNZY', start:6,
      pages:[
        'We had a nice and cute dog. She was named Brie. She was a puppy.',
        'Ben draws Brie with her family beneath a big red heart beside a yellow house.',
        'We took her home and we played with her.',
        'A ball is in the air above Brie and the children on the grass.',
        'We washed her at our house.',
        'Brie gets washed at home under a shower of blue water.'
      ]
    },
    dina: {
      title:'Silly Bear', asin:'B0HWQDPTLW', start:4,
      pages:[
        'A little reader peeks over a red book. “Tell me a story about a bear.”',
        'There once was a bear named Silly Bear. A brown bear smiles.',
        'Why was he named Silly Bear?',
        'He was very Silly. Silly Bear waves his arms and laughs. Ha ha ha!',
        'What was he like at school?',
        'But when he was learning in class… Silly Bear sits at a desk with two classmates.'
      ]
    }
  };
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
  let kid, page=0, startX=null;
  const step = () => media.matches ? 1 : 2;
  function render(){
    const {pages,start}=books[kid];
    page = Math.floor(page / step()) * step();
    const images=pages.slice(page,page+step()).map((text,i)=>{
      const node = new Image(889,1150);
      const n=String(start+page+i).padStart(2,'0');
      node.src = root + 'assets/pages/' + kid + '-' + n + '.jpg';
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
    if (dest<0 || dest>=books[kid].pages.length) return;
    page=dest;
    render();
  }
  document.querySelectorAll('[data-read]').forEach(b => b.addEventListener('click',()=>{
    kid=b.dataset.read;
    page=0;
    title.textContent=books[kid].title;
    shop.href='https://www.amazon.com/dp/'+books[kid].asin;
    render();
    dialog.showModal();
  }));
  media.addEventListener('change',()=>{ if (dialog.open) render(); });
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
  next.addEventListener('click',()=>{
    if (page+step()>=books[kid].pages.length) {page=0;render();}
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
