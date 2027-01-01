'use strict';
(() => {
  const yearRound = Date.now() >= Date.UTC(2027, 0, 1, 12);
  if (yearRound) {
    document.title = document.body.dataset.title;
    document.querySelectorAll('[data-regular]').forEach(node => {
      if (node.tagName === 'A') node.href = node.dataset.regular;
      else node.textContent = node.dataset.regular;
    });
  }
  // Keep the game on the page and localize the App Store buttons for paid traffic.
  const source = new URLSearchParams(location.search);
  const campaign = source.get('utm_campaign');
  const market = new Map([['nye27_us', 'us'], ['nye27_za', 'za'], ['nye27_ca', 'ca']]).get(campaign);
  if (market && source.get('utm_source') === 'meta' && source.get('utm_medium') === 'paid_social') {
    // Keep the original campaign and storefront when visitors switch languages.
    document.querySelectorAll('#lang nav a').forEach(link => {
      const page = new URL(link.href);
      if (page.origin !== location.origin) return;
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
        if (source.has(key)) page.searchParams.set(key, source.get(key));
      }
      link.href = page.href;
    });
    document.querySelectorAll('a.get').forEach(button => {
      const store = new URL(button.href);
      if (store.origin !== 'https://apps.apple.com' || !store.pathname.endsWith('/id6849874812')) return;
      store.pathname = '/' + market + '/app/blitzello-party-games/id6849874812';
      store.searchParams.set('pt', '130036344');
      store.searchParams.set('ct', 'meta-' + market + '-ny27-pink');
      store.searchParams.set('mt', '8');
      button.href = store.href;
    });
  }
  const channel=source.get('utm_source');
  if (['instagram','facebook'].includes(channel) && source.get('utm_medium')==='organic_social' &&
      ['birthday','party','campus','travel','date','valentine'].includes(campaign)) {
    const tag=(channel==='instagram'?'ig':'fb')+'-'+campaign+'-27';
    document.querySelectorAll('a.get').forEach(button=>{
      const url=new URL(button.href);
      if (url.origin!=='https://apps.apple.com'||!url.pathname.endsWith('/id6849874812')) return;
      url.searchParams.set('pt','130036344');
      url.searchParams.set('ct',tag);
      url.searchParams.set('mt','8');
      button.href=url.href;
    });
    document.querySelectorAll('#lang nav a').forEach(link=>{
      const url=new URL(link.href);
      if (url.origin!==location.origin) return;
      url.searchParams.set('utm_source',channel);
      url.searchParams.set('utm_medium','organic_social');
      url.searchParams.set('utm_campaign',campaign);
      link.href=url.href;
    });
  }
  const byId = id => document.getElementById(id);
  const control = byId('controls'), question = byId('question'), more = byId('more');
  const next = byId('next'), timer = byId('timer'), seconds = byId('seconds');
  const counter = byId('counter'), response = byId('response');
  const format = new Intl.NumberFormat(document.documentElement.lang);
  const cards = [question.textContent, ...Array.from(more.children, card => card.textContent)];
  const ready = timer.textContent;
  const modes = byId('modes'), rules = byId('rules');
  const pairStatic = byId('pair-static'), duo = byId('pair-list');
  if (!duo) return;
  const decks = [cards, Array.from(duo.children, card => card.textContent)];
  const instructions = [rules.textContent, byId('pair-intro').textContent];
  const buttons = [byId('group'), byId('pair')];
  const positions = [0, 0];
  let mode = 0;
  function showCard() {
    question.textContent = decks[mode][positions[mode]];
    counter.textContent = format.format(positions[mode] + 1) + ' / ' + format.format(decks[mode].length);
  }
  buttons.forEach((button, choice) => button.addEventListener('click', () => {
    if (choice === mode) return;
    reset();
    mode = choice;
    buttons.forEach((node, slot) => node.setAttribute('aria-pressed', String(slot === mode)));
    rules.textContent = instructions[mode];
    showCard();
  }));
  let end = 0, ticking;
  function reset() {
    window.clearInterval(ticking);
    ticking = undefined;
    seconds.hidden = true;
    timer.textContent = ready;
    response.textContent = '';
  }
  function tick() {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (left === 0) {
      reset();
      response.textContent = timer.dataset.done;
      seconds.textContent = format.format(0);
    } else {
      seconds.textContent = format.format(left);
    }
    seconds.hidden = false;
  }
  timer.addEventListener('click', () => {
    if (ticking !== undefined) { reset(); return; }
    response.textContent = '';
    end = Date.now() + 10000;
    timer.textContent = timer.dataset.stop;
    ticking = window.setInterval(tick, 150);
    tick();
  });
  next.addEventListener('click', () => {
    reset();
    positions[mode] = (positions[mode] + 1) % decks[mode].length;
    showCard();
  });
  window.addEventListener('pagehide', reset);
  showCard();
  pairStatic.hidden = true;
  modes.hidden = false;
  more.hidden = true;
  counter.hidden = false;
  control.hidden = false;
  const share = byId('share');
  const url = document.querySelector('link[rel="canonical"]').href;
  share.hidden = false;
  share.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({title: 'BLITZELLO', text: yearRound ? document.title : share.dataset.message, url});
        return;
      } catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      response.textContent = share.dataset.copied;
    } catch { response.textContent = url; }
  });
  const lang = byId('lang');
  document.addEventListener('click', e => { if (!lang.contains(e.target)) lang.open = false; });
  document.addEventListener('keydown', e => {
    if (lang.open && e.key === 'Escape') { lang.open = false; lang.querySelector('summary').focus(); }
  });
})();
