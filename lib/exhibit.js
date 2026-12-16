(() => {
  const stage = document.querySelector('.exhibit');
  const controls = stage.querySelector('.ex-controls');
  const buttons = [...controls.querySelectorAll('button')];
  const preview = stage.querySelector('a');
  const image = preview.querySelector('img');
  const salonSources = image.srcset;
  const demo = document.querySelector('#live-demo');
  const labels = {
    sk: ['Rezervácia','Otvoriť ukážku','Je web pripravený na spustenie?','Prejsť kontrolný zoznam'],
    en: ['Booking','Open demo','Ready to launch your website?','Launch checklist (Slovak)'],
    ru: ['Запись','Открыть пример','Сайт готов к запуску?','Проверить по списку (SK)'],
    uk: ['Запис','Відкрити приклад','Сайт готовий до запуску?','Перевірити за списком (SK)']
  };
  stage.append(demo);
  controls.hidden = false;
  let active = 0;
  function show(index) {
    active = index;
    const lang = document.documentElement.lang;
    const key = Object.hasOwn(labels,lang) ? lang : 'sk';
    ['demo','open','qa','tool'].forEach((name,i) => {
      document.querySelector('[data-label="'+name+'"]').textContent = labels[key][i];
    });
    buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(i===index)));
    demo.hidden = index !== 2;
    preview.hidden = index === 2;
    if (index !== 2) {
      const src = index ? 'media/garage-headlamp.webp' : 'studio-bella/salon-interior.jpg';
      if (index && image.srcset) {
        image.src = src;
        image.removeAttribute('srcset');
      }
      if (!index && image.srcset !== salonSources) image.srcset = salonSources;
      if (image.getAttribute('src')!==src) image.src=src;
      preview.querySelector('em').textContent=buttons[index].textContent;
      preview.classList.toggle('motor',index===1);
      preview.setAttribute('aria-label',buttons[index].textContent+' '+labels[key][1]+' ↗');
      preview.href = (index?'garaz-4/':'studio-bella/')+'?lang='+key;
    }
  }
  buttons.forEach((b,i) => b.addEventListener('click',() => {
    if (i===active) return;
    show(i);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      (i===2 ? demo : preview).animate([{opacity:.55,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }));
  new MutationObserver(()=>show(active)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  show(0);
})();