import {text,translateControls} from './language.js';
// The printable page owns the embedded media. The interactive reader uses the same bytes.
export function readCard(doc){
 const card=JSON.parse(doc.getElementById('card-data').textContent);
 for(const gift of card.gifts)for(const m of gift.media){
  if(m.element){m.data=doc.getElementById(m.element).getAttribute('src');delete m.element}
 }
 return card;
}

export function writeCard(doc,card){
 translateControls(doc,card.locale);
 const edition=doc.getElementById('paper-edition');
 const make=(tag,text)=>{const el=doc.createElement(tag);el.textContent=text||'';return el};
 edition.querySelector('h1').textContent=text(card.locale,'title',card.recipient);
 edition.querySelector('.paper-to').textContent=text(card.locale,'dear',card.recipient);
 edition.querySelector('.paper-body').textContent=card.body;
 edition.querySelector('.paper-from').textContent=text(card.locale,'signed',card.sender);
 edition.querySelector('h2').textContent=text(card.locale,'gifts');
 const gifts=edition.querySelector('.paper-gifts');gifts.replaceChildren();
 const manifest={...card,gifts:card.gifts.map((gift,i)=>{
  const section=make('section');section.append(make('h3',gift.title),make('p',gift.note));gifts.append(section);
  const media=gift.media.map(({data,...meta},j)=>{
   const element='paper-media-'+i+'-'+j,isVideo=meta.type.startsWith('video/');
   const node=make(isVideo?'video':'img');node.id=element;
   if(isVideo){node.controls=true;node.setAttribute('playsinline','');node.preload='none';node.setAttribute('aria-label',meta.name)}
   else{node.alt=meta.name;node.loading='lazy';node.decoding='async'}
   node.setAttribute('src',data);section.append(node);return {...meta,element};
  });
  return {...gift,media};
 })};
 doc.getElementById('card-data').textContent=JSON.stringify(manifest).replace(/</g,'\\u003c');
 doc.title=text(card.locale,'title',card.recipient)+' · Xmas Letters';
}

