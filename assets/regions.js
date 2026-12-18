(() => {
  const region = document.querySelector('#regions');
  // City positions and label anchors in the two 600 × 400 country viewboxes.
  const countries = [
    ['Australia', [
      ['Perth',121,256,76,207], ['Adelaide',348,289,304,307],
      ['Melbourne',411,321,389,362], ['Canberra',453,293,483,330],
      ['Sydney',474,277,505,272], ['Brisbane',492,207,500,163]
    ]],
    ['Aotearoa New Zealand', [
      ['Auckland',349,94,289,72], ['Hamilton',340,116,280,121],
      ['Tauranga',362,114,412,97], ['Palmerston North',345,181,390,166],
      ['Wellington',332,205,396,219], ['Motueka',299,200,208,172],
      ['Nelson',306,204,210,220], ['Christchurch',297,260,357,276],
      ['Dunedin',254,319,310,352]
    ]]
  ];
  const panels = region.querySelector('.city-panels');
  const introHead = region.querySelector('.city-head');
  const locationHead = region.querySelector('.location-head');
  const heading = locationHead.querySelector('h2');
  const step = document.createElement('nav');
  step.setAttribute('aria-label', 'Regions breadcrumb');
  step.className = 'regions-step';
  heading.before(step);
  const reset = document.createElement('button');
  reset.className = 'change-country';
  reset.type = 'button';
  reset.innerHTML = `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 12H4m7-7-7 7 7 7"/>
  </svg>Back`;
  locationHead.append(reset);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // One timeline per interaction. Cancel unfinished entrances on fast navigation.
  // Crossing brings each pair in from opposite sides.
  const gap = 78;
  const running = new Set();
  const ease = 'cubic-bezier(.2,.78,.22,1)';
  function stopMotion() {
    running.forEach(a => a.cancel());
    running.clear();
  }
  reduce.addEventListener('change', stopMotion);
  function play(node, frames, delay, duration, easing = ease) {
    if (!node || reduce.matches) return;
    const a = node.animate(frames,{delay,duration,easing,fill:'backwards'});
    running.add(a);
    a.onfinish = a.oncancel = () => running.delete(a);
  }
  function enter(node, delay, i=0) {
    const from = {opacity:0, transform:i%2 ? 'translateX(46px)' : 'translateX(-46px)'};
    play(node,[from,{opacity:1,transform:'none'}],delay,470);
  }
  function pairDelay(i) {
    return Math.floor(i/2)*gap;
  }
  function mapReveal(card,delay,detail) {
    const regional = mode === 'regions';
    const pins = [...card.querySelectorAll(regional ? '.area-labels g' : 'g[data-city]')];
    return pins.map((g,i)=>{
      if (detail && !g.matches('.current,.active-area')) return 0;
      const t = delay + (detail ? 0 : pairDelay(i));
      // Pins, lines and names stay fixed to the moving country. Only fills and list rows stagger.
      if (regional) play(card.querySelectorAll('polygon')[i],[{opacity:0},{opacity:1}],t,315);
      return t;
    });
  }
  function reveal(stage) {
    stopMotion();
    if (reduce.matches) return;
    if (countryIndex < 0) {
      const items = mode ? cards : choices.querySelectorAll('button');
      items.forEach((node,i)=>enter(node,105+i*125,i));
      return;
    }
    const detail = !!side.querySelector('.back-city');
    const delay = stage === 'selection' && !detail ? (countryIndex ? 630 : 365) : 0;
    const card = cards[countryIndex];
    const times = mapReveal(card,delay,detail);
    const base = detail ? 80 : delay+50;
    side.querySelectorAll(':scope > :is(h3,p,button,a)').forEach((el,i)=>{
      if (!el.matches('.area-more,.back-city')) enter(el,base+i*55);
    });
    const rows = side.querySelectorAll('.city-list button,.area-list button,li,dt');
    rows.forEach((row,i)=>{
      const t = detail ? base+145+pairDelay(i) : times[i]+240;
      enter(row,t,i);
      if (row.matches('dt')) enter(row.nextElementSibling,t+50,i);
      if (row.matches('li')) play(row.firstElementChild,[{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],t+70,340);
    });
    const more = side.querySelector('.area-more');
    if (more) enter(more,base+240+rows.length*gap);
  }
  const assetRoot = new URL('.', document.currentScript.src);
  let countryIndex = -1;
  // Schematic divisions in the country SVG viewboxes, not official boundaries.
  const committees = [
    [
      {name:'South Australia', slug:'sa', colour:'#ffad68', area:'252,191 372,191 372,345 252,345', pin:[311,238,277,340],
       president:'Jennifer Callanan', secretary:'Heather Warne', treasurer:'Di Pepicelli',
       committee:'Greg Siegele, Catherine Linnett-Young, Sally Watson', email:'hwarne@internode.on.net'},
      {name:'Queensland', slug:'qld', colour:'#75cabb', area:'342,0 540,0 540,226 480,226 469,220 451,221 442,216 432,216 432,213 372,213 372,191 342,191', pin:[419,152,465,101],
       president:'Bernadette Rutyna', secretary:'Neil Simmons', treasurer:'Jenny Macintosh', committee:'Diz Synnot, Jane Morgan, Christo Patty'},
      {name:'Victoria', slug:'vic', colour:'#c29cf6', area:'372,278 388,280 399,292 410,295 423,302 439,301 446,311 463,319 463,345 372,345', pin:[410,312,430,361],
       president:'Kate Cooke', secretary:'Phillip Corbett', treasurer:'Manuela Salz', committee:'Lee Palmer, Cecilia Fan', email:'victoria@aanzpa.org'},
      {name:'NSW/ACT', slug:'nsw-act', colour:'#ffd860', area:'372,213 432,213 432,216 442,216 451,221 469,220 480,226 540,226 540,319 463,319 446,311 439,301 423,302 410,295 399,292 388,280 372,278', pin:[435,260,490,261],
       president:'Dimitrios Papalexis', secretary:'Nikki McCoy', treasurer:'Andrew Petersen', email:'nsw-act@aanzpa.org'},
      {name:'Western Australia', slug:'wa', colour:'#83b9fa', area:'50,0 252,0 252,345 50,345', pin:[178,185,196,75],
       president:'Andrea Barrett', secretary:'Helen Phelan, Sofia', treasurer:'Kevin Franklin', committee:'Lynda Osborne', email:'wa@aanzpa.org'}
    ],
    [
      {name:'Northern', slug:'northern', colour:'#83b9fa', area:'190,0 460,0 460,151 393,151 337,133 190,133', pin:[352,110,409,72],
       president:'Sue Christie', secretary:'Jane Goessi', treasurer:'Cushla Clark', committee:'Vanesa Valentine, Vikki Baird, Ivy Hedger', email:'northern@aanzpa.org'},
      {name:'Central', slug:'central', colour:'#ffad68', area:'190,133 337,133 393,151 460,151 460,240 325,225 314,208 290,211 280,196 190,196', pin:[356,167,424,178],
       president:'Ali Watersong', secretary:'Marilyn Hunt', treasurer:'Anja van Holten', committee:'Zsofi Kigyossy, Jacqui Gough, Carol Parkinson-Jones'},
      {name:'Canterbury/Westland', slug:'canterbury', colour:'#75cabb', area:'190,196 280,196 290,211 314,208 325,225 460,240 460,300 265,300 239,266 190,266', pin:[280,254,229,225],
       president:'Walter Logeman', secretary:'Leslie Maclean', treasurer:'Mohammad Zareei', committee:'Ali Begg, Marcel van der Weerden, Janet Allan, Gillian Rose, Don Reekie, John Barton', email:'canterbury@aanzpa.org'},
      {name:'Otago/Southland', slug:'otago', colour:'#c29cf6', area:'170,266 239,266 265,300 460,300 460,400 170,400', pin:[233,316,317,341],
       president:'Rebecca Shaw', secretary:'Maria Snegirev', treasurer:'Judith McDonald', committee:'Reitu Cassidy, Megan Ellis', email:'psychodramadunedin@gmail.com'}
    ]
  ];
  const choices = region.querySelector('.finder-choices');
  let mode = '';
  function startFinder(nextMode, returning = false) {
    mode = nextMode;
    region.dataset.mode = mode;
    introHead.inert = choices.inert = !!mode;
    locationHead.inert = panels.inert = results.inert = !mode;
    if (mode) {
      prepareMaps();
      buildViews();
    } else {
      title(1);
      views = [];
      results.replaceChildren();
    }
    region.setAttribute('aria-labelledby', mode ? 'location-heading' : 'regions-heading');
    if (returning) stopMotion();
    else reveal('intro');
  }
  choices.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      startFinder(button.dataset.find);
      cards[0].querySelector('button').focus({preventScroll:true});
    };
  });
  function areaMap(entries) {
    return `<div class="area-map" aria-hidden="true">
      <svg viewBox="0 0 600 400" class="area-fills">${entries.map((r,n)=>
        `<polygon data-area="${n}" points="${r.area}" fill="${r.colour}"/>`).join('')}</svg>
      <svg viewBox="0 0 600 400" class="area-labels">${entries.map(({pin:[x,y,lx,ly],name},n)=>{
        const dir = lx < x ? -1 : 1;
        return `<g data-area="${n}" style="--n:${n}">
          <path pathLength="1" d="M${x} ${y} L${lx} ${ly}h${dir*8}"/>
          <circle cx="${x}" cy="${y}" r="5"/>
          <text x="${lx+dir*12}" y="${ly+6}" text-anchor="${dir<0?'end':'start'}">${name}</text>
          <text class="pin-index" x="${lx+dir*23}" y="${ly+9}" text-anchor="middle">${n+1}</text>
        </g>`;
      }).join('')}</svg></div>`;
  }
  function highlightArea(n) {
    const card = cards[countryIndex];
    card.querySelectorAll('[data-area]').forEach(el=>el.classList.toggle('active-area',+el.dataset.area===n));
  }
  function areaList(entries) {
    const view = createView(`<h3 tabindex="-1">${entries.length} regions</h3>
      <div class="area-list">${entries.map((r,n)=>
       `<button style="--swatch:${r.colour}"><span>${n+1}</span>${r.name}<span class="link-arrow" aria-hidden="true"></span></button>`).join('')}</div>
      <p>Map boundaries are approximate.</p>`);
    view.querySelectorAll('button').forEach((button,n)=>{
      button.onclick = () => showCommittee(n);
      for (const event of ['pointerenter','focus','pointerleave','blur']) {
        button.addEventListener(event,()=>{
          // Leaving the list for a committee must not clear its map selection.
          if (!view.inert) highlightArea(event==='pointerenter'||event==='focus'?n:-1);
        });
      }
    });
    return view;
  }
  function committeeView(r) {
    const mail = address => `<a href="mailto:${address}">${address}</a>`;
    const row = (label,value) => `<dt>${label}</dt><dd>${value}</dd>`;
    const view = createView(`<button class="back-city">← Change region</button>
      <h3 tabindex="-1" class="committee-heading" style="--swatch:${r.colour}">AANZPA ${r.name}</h3>
      <dl>
       ${row('President',r.president+(r.slug==='wa'?'<br>'+mail('barrett.andrea@gmail.com'):''))}
       ${row(r.slug==='nsw-act'?'Acting Secretary':'Secretary',r.secretary)}
       ${row('Treasurer',r.treasurer)}
       ${r.committee?row(r.slug==='wa'?'Committee member':'Committee',r.committee):''}
       ${r.email?row('Contact',mail(r.email)+(r.slug==='wa'?'<br>For members to email the committee.':'')):''}
       ${r.slug==='canterbury'?row('Mailing list','<a href="https://mailchi.mp/ccb39f956f63/aanzpa-canterbury">Subscribe to Canterbury/Westland’s mailing list</a> for professional and personal development workshop updates.'):''}
      </dl>
      <a class="area-more" href="https://aanzpa.org/about/regions/${r.slug}/">More information <span class="link-arrow" aria-hidden="true"></span></a>`);
    view.querySelector('button').onclick = () => showList(true);
    return view;
  }
  function showCommittee(n) {
    title(3, committees[countryIndex][n].name);
    highlightArea(n);
    revealSide(views[countryIndex].details[n]);
  }
  // Load the two coastlines when the finder first gets attention, keeping
  // the SVG work off the initial render path. Touch can go straight to click.
  // Empty map frames reserve the exact space used by the country picker.
  const cards = countries.map(([country], i) => {
    const card = document.createElement('div');
    card.className = 'place-card';
    card.innerHTML = `<button class="country-choice"><span>${country}</span><span class="link-arrow" aria-hidden="true"></span></button>
      <div class="place-map" aria-hidden="true"></div>`;
    panels.append(card);
    card.querySelector('button').onclick = () => chooseCountry(i);
    return card;
  });
  function prepareMaps() {
    if (!panels.querySelector('svg')) cards.forEach(drawMap);
  }
  choices.addEventListener('pointerenter', prepareMaps, {once:true});
  choices.addEventListener('focusin', prepareMaps, {once:true});
  function drawMap(card, i) {
    const markers = countries[i][1].map(([name,x,y,lx,ly], n) => {
      const dir = lx < x ? -1 : 1;
      return `<g data-city="${n}" style="--n:${n}">
        <path pathLength="1" d="M${x} ${y} L${lx} ${ly}h${dir*8}"/>
        <circle cx="${x}" cy="${y}" r="4"/>
        <text x="${lx+dir*13}" y="${ly+6}" text-anchor="${dir<0?'end':'start'}">${name}</text>
        <text class="pin-index" x="${lx+dir*26}" y="${ly+9}" text-anchor="middle">${n+1}</text>
      </g>`;
    }).join('');
    card.querySelector('.place-map').innerHTML = `<svg viewBox="0 0 600 400">${markers}</svg>${areaMap(committees[i])}`;
    card.querySelector('svg').onclick = e => {
      const pin = e.target.closest('g');
      if (pin && countryIndex === i) showMembers(+pin.dataset.city);
    };
    // Clip hit testing to the coastline too. A CSS mask only hides the paint.
    const fills = card.querySelector('.area-fills');
    if (location.protocol !== 'file:') {
      fetch(new URL(i ? 'NZL.svg' : 'AUS.svg', assetRoot))
        .then(response => response.text())
        .then(source => {
          const d = new DOMParser().parseFromString(source, 'image/svg+xml').querySelector('path')?.getAttribute('d');
          if (!d) return;
          const clip = document.createElementNS(fills.namespaceURI, 'clipPath');
          clip.id = 'coast-' + i;
          const outline = document.createElementNS(fills.namespaceURI, 'path');
          outline.setAttribute('d', d);
          clip.append(outline);
          fills.prepend(clip);
          fills.querySelectorAll('polygon').forEach(shape => shape.setAttribute('clip-path', 'url(#' + clip.id + ')'));
        })
        .catch(() => { /* The labelled controls work offline. */ });
    }
    card.querySelector('.area-map').onclick = e => {
      const shape = e.target.closest('[data-area]');
      if (shape && countryIndex === i) showCommittee(+shape.dataset.area);
    };
  }
  const results = document.createElement('div');
  results.className = 'city-panels finder-results';
  panels.after(results);
  let views = [], side = null;
  function createView(html) {
    const view = document.createElement('div');
    view.className = 'place-side';
    view.inert = true;
    view.innerHTML = html;
    results.append(view);
    return view;
  }
  function buildViews() {
    // Size the heading from all three titles so wrapping can't move the maps.
    const titles = mode === 'regions'
      ? ['Choose your location', 'Choose your region', 'Regional contacts']
      : ['Choose your location', 'Choose your city', 'Example practitioners'];
    heading.replaceChildren(...titles.map(text => {
      const label = document.createElement('span');
      label.textContent = text;
      return label;
    }));
    title(1);

    // On small screens the selected map sits above the results. Reserve its
    // height before a country is chosen, using the same label and aspect ratio.
    const space = document.createElement('div');
    space.className = 'map-space';
    space.inert = true;
    const label = cards[1].querySelector('button').cloneNode(true);
    label.className = 'map-label';
    space.append(label);
    results.replaceChildren(space);
    views = countries.map(([,cities],i) => mode === 'regions'
      ? {list:areaList(committees[i]), details:committees[i].map(committeeView)}
      : {list:cityList(cities,i), details:cities.map(([city],n)=>memberView(city,i,n))});
  }
  function title(n, detail) {
    reset.onclick = () => goBackTo(n);
    const trail = ['Regions', mode === 'regions' ? 'Regional contacts' : 'Find a practitioner'];
    if (n >= 2) trail.push(countries[countryIndex][0]);
    if (detail) trail.push(detail);
    step.replaceChildren();
    trail.forEach((name, index) => {
      if (index) {
        const separator = document.createElement('span');
        separator.setAttribute('aria-hidden', 'true');
        separator.textContent = '/';
        step.append(separator);
      }
      const crumb = document.createElement(index === n ? 'span' : 'button');
      crumb.textContent = name;
      if (index === n) crumb.setAttribute('aria-current', 'step');
      else {
        crumb.type = 'button';
        crumb.onclick = () => goBackTo(index + 1);
      }
      step.append(crumb);
    });
    const progress = document.createElement('span');
    progress.className = 'step-count';
    progress.textContent = 'Step ' + (n + 1) + ' of 4';
    step.append(progress);
    Array.from(heading.children).forEach((label,i) => label.inert = i !== n - 1);
  }
  function revealSide(view, returning = false) {
    if (side) side.inert = true;
    side = view;
    side.inert = false;
    side.querySelector('h3').focus({preventScroll:true});
    if (returning) stopMotion();
    else reveal('selection');
  }
  function chooseCountry(i) {
    const card = cards[i], other = cards[1-i];
    const start = card.getBoundingClientRect();
    const bounds = other.getBoundingClientRect();
    countryIndex = i;
    other.inert = true;
    other.classList.add('leaving');
    other.style.width = bounds.width + 'px';
    other.style.left = bounds.left - panels.getBoundingClientRect().left + 'px';
    card.classList.add('chosen');
    card.querySelector('button').disabled = true;
    showList(false);
    other.style.top = bounds.top - panels.getBoundingClientRect().top + "px";
    if (!reduce.matches) {
      const end = card.getBoundingClientRect();
      const exit = {opacity:0,transform:'translateX('+(i?-135:135)+'%) translateX(46px)'};
      play(other,[{transform:'none',opacity:1},exit],0,400,'cubic-bezier(.5,0,.8,.35)');
      play(card,[{transform:`translate(${start.left-end.left}px,${start.top-end.top}px) scale(${start.width/end.width})`},{transform:'none'}],
        i?240:0,485);
    }
  }
  function showList(returning) {
    title(2);
    if (mode === 'regions') highlightArea(-1);
    else cards[countryIndex].querySelector('.current')?.classList.remove('current');
    revealSide(views[countryIndex].list, returning);
  }
  function cityList(cities, i) {
    const view = createView(`<h3 tabindex="-1">${cities.length} cities</h3><div class="city-list">${cities.map(([name],n)=>
      `<button><span>${String(n+1).padStart(2,'0')}</span>${name}<span class="link-arrow" aria-hidden="true"></span></button>`).join('')}</div>`);
    view.querySelectorAll('button').forEach((button,n) => {
      const pin = cards[i].querySelectorAll('g')[n];
      button.onclick = () => showMembers(n);
      for (const event of ['pointerenter','focus','pointerleave','blur']) {
        button.addEventListener(event,()=>pin.classList.toggle('lit',event==='pointerenter'||event==='focus'));
      }
    });
    return view;
  }
  // Mix fictional names locally, without collecting or displaying member records.
  const first = 'Alex Ruby Theo Mira Sam Isabel Nina Elliot Maya Owen Leah Finn Kai Lucy Ari Grace Noah Eva Luca Tessa Leo Ada Jon Lily Robin Cleo Anna Eli Rose Ben'.split(' ');
  const last = 'Martin Patel Wright Walker Chen Perry Reid Moore Scott Singh Cooper Kim Mills Ford James Chen Brooks Park Ross Lee Taylor Shah Grant Bell Nguyen Davis Wood Shaw Hunt Morgan Green'.split(' ');
  function showMembers(n) {
    title(3, countries[countryIndex][1][n][0]);
    cards[countryIndex].querySelectorAll('g').forEach((pin,j) => {
      pin.classList.remove('lit');
      pin.classList.toggle('current',n===j);
    });
    revealSide(views[countryIndex].details[n]);
  }
  function memberView(city,i,n) {
    const offset = (i * 6 + n) * 6;
    const view = createView(`<button class="back-city">← Change city</button>
      <h3 tabindex="-1">${city}</h3><p>Example names and email addresses</p>
      <ul>${Array.from({length:6},(_,k)=>{
        const a = first[(offset+k)%first.length], b = last[((offset+k)*7)%last.length];
        const email = `${a}.${b[0]}@example.com`.toLowerCase();
        return `<li><span aria-hidden="true">${a[0]+b[0]}</span>
          <div>${a} ${b}<small>${email}</small></div></li>`;
      }).join('')}</ul>`);
    view.querySelector('button').onclick = () => showList(true);
    return view;
  }
  function goBackTo(target) {
    if (target === 3) return showList(true);
    const previous = countryIndex;
    if (previous !== -1) clearCountry();
    if (target === 1) {
      const previousMode = mode;
      startFinder('', true);
      choices.querySelector('[data-find="' + previousMode + '"]').focus({preventScroll:true});
    } else {
      title(1);
      cards[previous].querySelector('button').focus({preventScroll:true});
    }
  }
  function clearCountry() {
    if (mode === 'regions') highlightArea(-1);
    countryIndex = -1;
    side.inert = true;
    side = null;
    cards.forEach(card => {
      card.getAnimations().forEach(animation=>animation.cancel());
      card.classList.remove('chosen','leaving');
      card.removeAttribute('style');
      card.inert = false;
      card.querySelector('button').disabled = false;
      card.querySelectorAll('g').forEach(pin => pin.classList.remove('lit','current'));
    });
    stopMotion();
  }
  startFinder('');
})();
