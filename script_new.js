const $ = (selector) => document.querySelector(selector);

const dateFormatter = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
$('#today').textContent = dateFormatter.format(new Date()).toUpperCase();
const zoneBadges = [...document.querySelectorAll('#zone-abbreviations [data-timezone]')];
const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const tradingCities = [
  { code: 'LON', name: 'London', timeZone: 'Europe/London' },
  { code: 'NYC', name: 'New York', timeZone: 'America/New_York' },
  { code: 'TYO', name: 'Tokyo', timeZone: 'Asia/Tokyo' },
  { code: 'HKG', name: 'Hong Kong', timeZone: 'Asia/Hong_Kong' },
  { code: 'SIN', name: 'Singapore', timeZone: 'Asia/Singapore' },
  { code: 'SHA', name: 'Shanghai', timeZone: 'Asia/Shanghai' },
  { code: 'BOM', name: 'Mumbai', timeZone: 'Asia/Kolkata' },
  { code: 'FRA', name: 'Frankfurt', timeZone: 'Europe/Berlin' },
  { code: 'ZRH', name: 'Zurich', timeZone: 'Europe/Zurich' },
  { code: 'SYD', name: 'Sydney', timeZone: 'Australia/Sydney' },
  { code: 'TOR', name: 'Toronto', timeZone: 'America/Toronto' },
  { code: 'DXB', name: 'Dubai', timeZone: 'Asia/Dubai' }
];
const clockStates = zoneBadges.map((badge) => {
  const state = { badge, timeZone: badge.dataset.timezone === 'local' ? localTimeZone : badge.dataset.timezone };
  const dateLabel = document.createElement('time');
  dateLabel.className = 'zone-date';
  dateLabel.dataset.zoneDate = '';
  dateLabel.setAttribute('aria-label', 'Date in this region');
  badge.append(dateLabel);
  const cityPicker = badge.dataset.timezone === 'local' ? null : document.createElement('select');
  if (cityPicker) {
    cityPicker.className = 'clock-city-picker';
    cityPicker.setAttribute('aria-label', 'Choose a trading center city');
    tradingCities.forEach((city) => {
      const option = document.createElement('option');
      option.value = city.timeZone;
      option.textContent = `${city.code} · ${city.name}`;
      option.dataset.fullLabel = option.textContent;
      cityPicker.append(option);
    });
    cityPicker.value = state.timeZone;
    badge.querySelector('b').replaceWith(cityPicker);
    cityPicker.addEventListener('change', () => {
      state.timeZone = cityPicker.value;
      badge.dataset.timezone = state.timeZone;
      [...cityPicker.options].forEach((option) => { option.textContent = option.dataset.fullLabel; });
      cityPicker.selectedOptions[0].textContent = tradingCities.find((city) => city.timeZone === state.timeZone)?.code || state.timeZone;
      configureClock(state);
      updateZoneAbbreviations();
    });
  }
  state.cityPicker = cityPicker;
  configureClock(state);
  return state;
});
function configureClock(state) {
  const { timeZone } = state;
  state.zoneFormatter = new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'short' });
  state.dateFormatter = new Intl.DateTimeFormat('en-GB', { timeZone, day: '2-digit', month: 'short' });
  state.clockFormatter = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  state.partsFormatter = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
}
function updateZoneAbbreviations() {
  const now = new Date();
  clockStates.forEach(({ badge, timeZone, zoneFormatter, clockFormatter, partsFormatter, dateFormatter, cityPicker }) => {
    const zone = zoneFormatter.formatToParts(now).find((part) => part.type === 'timeZoneName')?.value || '';
    badge.querySelector('small').textContent = zone;
    if (cityPicker) {
      const city = tradingCities.find((item) => item.timeZone === timeZone);
      cityPicker.setAttribute('aria-label', `Choose a trading center city; currently ${city?.name || timeZone}`);
      cityPicker.selectedOptions[0].textContent = city?.code || timeZone;
    } else {
      badge.querySelector('b').textContent = 'LOCAL';
    }
    badge.querySelector('[data-clock]').textContent = clockFormatter.format(now);
    badge.querySelector('[data-zone-date]').textContent = dateFormatter.format(now).toUpperCase();
    const parts = Object.fromEntries(partsFormatter.formatToParts(now).map(({ type, value }) => [type, Number(value)]));
    const seconds = parts.second || 0;
    const minutes = parts.minute || 0;
    const hours = parts.hour || 0;
    badge.style.setProperty('--second-angle', `${seconds * 6}deg`);
    badge.style.setProperty('--minute-angle', `${(minutes + seconds / 60) * 6}deg`);
    badge.style.setProperty('--hour-angle', `${((hours % 12) + minutes / 60) * 30}deg`);
  });
}
updateZoneAbbreviations();
setInterval(updateZoneAbbreviations, 1000);

const themeButton = $('#theme-toggle');
const setTheme = (light) => {
  document.body.classList.toggle('light', light);
  themeButton.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  themeButton.title = light ? 'Switch to dark mode' : 'Switch to light mode';
  themeButton.querySelector('.theme-icon').textContent = light ? '☾' : '☼';
  themeButton.querySelector('span:last-child').textContent = light ? 'DARK MODE' : 'LIGHT MODE';
  try { localStorage.setItem('root-theme', light ? 'light' : 'dark'); } catch { /* Keep the current page usable when storage is unavailable. */ }
};
setTheme(localStorage.getItem('root-theme') === 'light');
themeButton.addEventListener('click', () => setTheme(!document.body.classList.contains('light')));

const searchInput = $('#q');
document.querySelectorAll('[data-query]').forEach((button) => button.addEventListener('click', () => {
  searchInput.value = button.dataset.query;
  searchInput.focus();
  $('.search').scrollIntoView({ behavior: 'smooth', block: 'center' });
}));

// Load a fresh online quote when each new tab opens, while tracking quote IDs locally to avoid repeats.
const quoteFallbacks = [
  { quote: 'Every program is a hypothesis about how the world should behave.', author: 'Root Page', id: 'root-code-1' },
  { quote: 'Light brings the universe into view; physics helps us read its story.', author: 'Root Page', id: 'root-light-1' },
  { quote: 'A robot begins as a question we choose to make physical.', author: 'Root Page', id: 'root-robot-1' },
  { quote: 'Time is the dimension that gives change a direction.', author: 'Root Page', id: 'root-time-1' },
  { quote: 'Curiosity is the first instrument in every laboratory.', author: 'Root Page', id: 'root-science-1' },
  { quote: 'An algorithm is a thought that learned to move precisely.', author: 'Root Page', id: 'root-algorithm-1' },
  { quote: 'The night sky is a record of light travelling through time.', author: 'Root Page', id: 'root-space-1' }
];
const topicPattern = /computer|software|program|code|robot|algorithm|physics|universe|space|time|light|science|scient|knowledge|discovery|invention|machine|technology|logic|idea|future|atom|energy|learn|imagination|experiment|world|question|curiosity|truth|data/i;
const quoteText = $('#quote-text');
const quoteAuthor = $('#quote-author');
const quoteSource = $('#quote-source');
let quoteBusy = false;
async function loadQuote() {
  if (quoteBusy) return;
  quoteBusy = true;
  quoteText.textContent = 'Tuning in to a new signal…';
  quoteAuthor.textContent = 'CONNECTING TO THE NETWORK';
  try {
    const response = await fetch('https://dummyjson.com/quotes?limit=0&select=id,quote,author', { cache: 'no-store' });
    if (!response.ok) throw new Error('Quote service unavailable');
    const data = await response.json();
    const history = JSON.parse(localStorage.getItem('root-quote-history') || '[]');
    const onlineQuotes = (data.quotes || []).map((item) => ({ quote: item.quote, author: item.author, id: `online-${item.id}` }));
    let choices = onlineQuotes.filter((item) => topicPattern.test(item.quote));
    if (!choices.length) choices = quoteFallbacks;
    let fresh = choices.filter((item) => !history.includes(item.id));
    let nextHistory = history;
    if (!fresh.length) { nextHistory = []; fresh = choices; }
    const selected = fresh[Math.floor(Math.random() * fresh.length)];
    quoteText.textContent = `“${selected.quote}”`;
    quoteAuthor.textContent = selected.author.toUpperCase();
    const isOnline = selected.id.startsWith('online-');
    quoteSource.href = isOnline ? 'https://dummyjson.com/docs/quotes' : '#quote-label';
    if (isOnline) quoteSource.target = '_blank'; else quoteSource.removeAttribute('target');
    quoteSource.textContent = isOnline ? 'ONLINE QUOTES · DUMMYJSON ↗' : 'ROOT PAGE ORIGINAL';
    localStorage.setItem('root-quote-history', JSON.stringify([...nextHistory, selected.id]));
  } catch {
    try {
      const history = JSON.parse(localStorage.getItem('root-quote-history') || '[]');
      const fresh = quoteFallbacks.filter((item) => !history.includes(item.id));
      const pool = fresh.length ? fresh : quoteFallbacks;
      const selected = pool[Math.floor(Math.random() * pool.length)];
      quoteText.textContent = `“${selected.quote}”`;
      quoteAuthor.textContent = selected.author.toUpperCase();
      quoteSource.href = '#quote-label';
      quoteSource.removeAttribute('target');
      quoteSource.textContent = 'OFFLINE · ROOT PAGE ORIGINAL';
      localStorage.setItem('root-quote-history', JSON.stringify([...(fresh.length ? history : []), selected.id]));
    } catch {
      quoteText.textContent = '“Curiosity is the first instrument in every laboratory.”';
      quoteAuthor.textContent = 'ROOT PAGE';
      quoteSource.href = '#quote-label';
      quoteSource.removeAttribute('target');
      quoteSource.textContent = 'OFFLINE';
    }
  } finally { quoteBusy = false; }
}
loadQuote();
$('#quote-refresh').addEventListener('click', loadQuote);

// Editable shortcuts live in extension local storage for this browser profile.
const defaultLinks = [
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'Arduino', url: 'https://www.arduino.cc' },
  { name: 'NASA', url: 'https://www.nasa.gov' },
  { name: 'Stack Overflow', url: 'https://stackoverflow.com' }
];
const shortcutGrid = $('#shortcut-grid');
const linkDialog = $('#link-dialog');
const linkForm = $('#link-form');
const linkDialogTitle = $('#link-dialog-title');
const saveLinkButton = $('#save-link-button');
let links;
try { links = JSON.parse(localStorage.getItem('root-shortcuts-preview') || 'null') || defaultLinks; } catch { links = defaultLinks; }
let editingIndex = null;
function saveLinks() { try { localStorage.setItem('root-shortcuts-preview', JSON.stringify(links)); } catch { /* Shortcut controls still work until this tab closes. */ } }
function renderLinks() {
  shortcutGrid.replaceChildren();
  links.forEach((link, index) => {
    const cell = document.createElement('div');
    cell.className = 'shortcut-cell';
    const anchor = document.createElement('a');
    anchor.className = 'site-shortcut';
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.title = `${link.name} · ${link.url}`;
    const image = document.createElement('img');
    image.alt = '';
    image.loading = 'lazy';
    image.src = link.icon || `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(link.url)}&sz=64`;
    image.addEventListener('error', () => image.remove(), { once: true });
    const fallback = document.createElement('span');
    fallback.className = 'site-fallback';
    fallback.textContent = link.name.trim().charAt(0).toUpperCase() || '↗';
    image.addEventListener('load', () => fallback.remove(), { once: true });
    const name = document.createElement('span');
    name.textContent = link.name;
    anchor.append(image, fallback, name);
    const actions = document.createElement('div');
    actions.className = 'shortcut-actions';
    const makeAction = (label, glyph, className, action, disabled = false) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `shortcut-action ${className}`;
      button.setAttribute('aria-label', label);
      button.title = label;
      button.textContent = glyph;
      button.disabled = disabled;
      button.addEventListener('click', action);
      return button;
    };
    actions.append(
      makeAction(`Edit ${link.name}`, '✎', 'edit-shortcut', () => openEditShortcut(index)),
      makeAction(`Move ${link.name} up`, '↑', 'move-shortcut', () => moveShortcut(index, -1), index === 0),
      makeAction(`Move ${link.name} down`, '↓', 'move-shortcut', () => moveShortcut(index, 1), index === links.length - 1),
      makeAction(`Remove ${link.name}`, '×', 'remove-shortcut', () => { links.splice(index, 1); saveLinks(); renderLinks(); })
    );
    cell.append(anchor, actions);
    shortcutGrid.append(cell);
  });
}
function openAddShortcut() {
  editingIndex = null;
  linkForm.reset();
  linkDialogTitle.textContent = 'Add a destination';
  saveLinkButton.innerHTML = 'SAVE SHORTCUT <span>↗</span>';
  linkDialog.showModal();
  $('#link-name').focus();
}
function openEditShortcut(index) {
  editingIndex = index;
  const link = links[index];
  linkForm.reset();
  $('#link-name').value = link.name;
  $('#link-url').value = link.url;
  $('#link-icon').value = link.icon || '';
  linkDialogTitle.textContent = 'Edit a destination';
  saveLinkButton.textContent = 'SAVE CHANGES';
  linkDialog.showModal();
  $('#link-name').focus();
}
function moveShortcut(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= links.length) return;
  [links[index], links[target]] = [links[target], links[index]];
  saveLinks();
  renderLinks();
}
renderLinks();
$('#add-shortcut').addEventListener('click', openAddShortcut);
$('#dialog-close').addEventListener('click', () => linkDialog.close());
$('#cancel-link').addEventListener('click', () => linkDialog.close());
linkDialog.addEventListener('click', (event) => { if (event.target === linkDialog) linkDialog.close(); });
linkForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = $('#link-name').value.trim();
  const iconField = $('#link-icon');
  let url;
  try { url = new URL($('#link-url').value.trim()); } catch { $('#link-url').setCustomValidity('Enter a valid website URL.'); $('#link-url').reportValidity(); return; }
  $('#link-url').setCustomValidity('');
  if (!['http:', 'https:'].includes(url.protocol)) { $('#link-url').setCustomValidity('Use an http or https website address.'); $('#link-url').reportValidity(); return; }
  const iconValue = iconField.value.trim();
  let icon = '';
  if (iconValue) {
    try { icon = new URL(iconValue).href; } catch { iconField.setCustomValidity('Enter a valid icon image URL or leave it blank.'); iconField.reportValidity(); return; }
    if (!['http:', 'https:'].includes(new URL(icon).protocol)) { iconField.setCustomValidity('Use an http or https image address.'); iconField.reportValidity(); return; }
  }
  iconField.setCustomValidity('');
  const updatedLink = { name: name || url.hostname.replace(/^www\./, ''), url: url.href, icon };
  if (editingIndex === null) links.push(updatedLink);
  else links[editingIndex] = updatedLink;
  saveLinks(); renderLinks(); linkDialog.close();
});
$('#link-url').addEventListener('input', (event) => event.currentTarget.setCustomValidity(''));
$('#link-icon').addEventListener('input', (event) => event.currentTarget.setCustomValidity(''));

// The browser asks for location only after the user chooses a city or clicks Use my location.
const weatherPlace = $('#weather-place');
const weatherSummary = $('#weather-summary');
const locationForm = $('#location-form');
const locationError = $('#location-error');
const locationButton = $('#location-button');
function weatherCodeLabel(code) {
  if (code === 0) return 'Clear skies';
  if ([1,2].includes(code)) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if ([45,48].includes(code)) return 'Foggy';
  if ([51,53,55,56,57].includes(code)) return 'Light drizzle';
  if ([61,63,65,66,67,80,81,82].includes(code)) return 'Rain showers';
  if ([71,73,75,77,85,86].includes(code)) return 'Snowfall';
  if ([95,96,99].includes(code)) return 'Thunderstorms';
  return 'Current conditions';
}
async function updateWeather(location) {
  weatherPlace.textContent = location.name.toUpperCase();
  weatherSummary.textContent = 'Updating local conditions…';
  $('#weather-updated').textContent = 'FETCHING MODEL DATA';
  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({ latitude: location.latitude, longitude: location.longitude, current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code', hourly: 'precipitation_probability', forecast_hours: '2', timezone: 'auto' }).toString();
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('Forecast unavailable');
    const data = await response.json();
    const current = data.current;
    const hourIndex = Math.max(0, data.hourly.time.indexOf(current.time));
    $('#weather-temp').textContent = `${Math.round(current.temperature_2m)}°`;
    $('#weather-humidity').textContent = `${Math.round(current.relative_humidity_2m)}%`;
    $('#weather-rain').textContent = `${Math.round(data.hourly.precipitation_probability[hourIndex] ?? 0)}%`;
    $('#weather-wind').innerHTML = `${Math.round(current.wind_speed_10m)} <small>km/h</small>`;
    weatherSummary.textContent = weatherCodeLabel(current.weather_code);
    $('#weather-updated').textContent = `UPDATED ${new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit'}).format(new Date())}`;
    localStorage.setItem('root-weather-location', JSON.stringify(location));
    locationError.textContent = '';
    return true;
  } catch {
    weatherSummary.textContent = 'Could not reach forecast data';
    $('#weather-updated').textContent = 'CHECK YOUR CONNECTION';
    return false;
  }
}
try {
  const savedLocation = JSON.parse(localStorage.getItem('root-weather-location') || 'null');
  if (savedLocation) updateWeather(savedLocation);
} catch { /* The user can set a fresh location below. */ }
locationButton.addEventListener('click', () => { locationForm.hidden = !locationForm.hidden; if (!locationForm.hidden) $('#city-input').focus(); });
locationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = $('#city-input').value.trim();
  if (!city) return;
  locationError.textContent = 'SEARCHING…';
  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.search = new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json' }).toString();
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('City lookup failed');
    const result = (await response.json()).results?.[0];
    if (!result) throw new Error('No matching city');
    const location = { name: [result.name, result.admin1].filter(Boolean).join(', '), latitude: result.latitude, longitude: result.longitude };
    const loaded = await updateWeather(location);
    if (loaded) locationForm.hidden = true;
    else locationError.textContent = 'Weather data did not load. Try again shortly.';
  } catch { locationError.textContent = 'City not found. Try a nearby city name.'; }
});
$('#geo-button').addEventListener('click', () => {
  locationError.textContent = '';
  if (!navigator.geolocation) { locationError.textContent = 'Location is unavailable in this browser.'; return; }
  locationError.textContent = 'REQUESTING LOCATION PERMISSION…';
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    const loaded = await updateWeather({ name: 'YOUR LOCATION', latitude: coords.latitude, longitude: coords.longitude });
    if (loaded) locationForm.hidden = true;
    else locationError.textContent = 'Weather data did not load. Try again shortly.';
  }, () => { locationError.textContent = 'Location permission was not granted.'; }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
});

// Scroll position tilts the panels in 3D; pointer movement adds a small interactive parallax.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.quote-panel, .weather-panel, .system-panel').forEach((panel) => panel.classList.add('scroll-3d', 'reveal-on-scroll'));
const depthScenes = [...document.querySelectorAll('.scroll-3d')];
const revealScenes = [...document.querySelectorAll('.reveal-on-scroll')];
if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  revealScenes.forEach((element) => revealObserver.observe(element));
} else {
  revealScenes.forEach((element) => element.classList.add('is-visible'));
}

let sceneFrame = 0;
function updateSceneDepth() {
  const viewport = window.innerHeight;
  depthScenes.forEach((element) => {
    const rect = element.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const progress = Math.max(-1, Math.min(1, (viewport / 2 - center) / (viewport / 2 + rect.height / 2)));
    element.style.setProperty('--scroll-tilt', `${(progress * 4.2).toFixed(2)}deg`);
    element.style.setProperty('--scroll-shift', `${(progress * -9).toFixed(1)}px`);
  });
  sceneFrame = 0;
}
function requestSceneFrame() {
  if (!reduceMotion && !sceneFrame) sceneFrame = requestAnimationFrame(updateSceneDepth);
}
window.addEventListener('scroll', requestSceneFrame, { passive: true });
window.addEventListener('resize', requestSceneFrame);
requestSceneFrame();

document.querySelectorAll('.topic-card').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (reduceMotion || event.pointerType === 'touch') return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--pointer-x', `${((x - 0.5) * 9).toFixed(2)}deg`);
    card.style.setProperty('--pointer-y', `${((0.5 - y) * 8).toFixed(2)}deg`);
    card.style.setProperty('--spot-x', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--spot-y', `${(y * 100).toFixed(1)}%`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--pointer-x', '0deg');
    card.style.setProperty('--pointer-y', '0deg');
  });
});

// Pin the 3D lab object to the chapter currently moving through the scroll focus band.
const sequenceVisual = $('#sequence-visual');
const sequenceSteps = [...document.querySelectorAll('.sequence-step')];
const sequenceIndex = $('#sequence-index');
const sequenceSignal = $('#sequence-signal-text');
const phaseLabels = { software: ['01', 'CODE / ARCHITECTURE'], robotics: ['02', 'ROBOT / FEEDBACK LOOP'], physics: ['03', 'PHYSICS / ORBITAL MODEL'] };
function setSequencePhase(phase) {
  if (!sequenceVisual || !phaseLabels[phase]) return;
  sequenceVisual.dataset.phase = phase;
  sequenceSteps.forEach((step) => step.classList.toggle('is-active', step.dataset.phase === phase));
  document.querySelectorAll('.progress-step').forEach((step) => step.classList.toggle('active', step.dataset.step === phase));
  sequenceIndex.textContent = phaseLabels[phase][0];
  sequenceSignal.textContent = phaseLabels[phase][1];
}
sequenceSteps.forEach((step) => step.addEventListener('click', () => {
  setSequencePhase(step.dataset.phase);
  step.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
}));
let sequenceFrame = 0;
function updateSequenceFromScroll() {
  sequenceFrame = 0;
  if (!sequenceSteps.length) return;
  const focus = window.innerHeight * 0.48;
  const current = sequenceSteps.reduce((closest, step) => {
    const rect = step.getBoundingClientRect();
    const distance = Math.abs(rect.top + rect.height / 2 - focus);
    return !closest || distance < closest.distance ? { step, distance } : closest;
  }, null);
  if (current) setSequencePhase(current.step.dataset.phase);
}
function requestSequenceUpdate() {
  if (!sequenceFrame) sequenceFrame = requestAnimationFrame(updateSequenceFromScroll);
}
window.addEventListener('scroll', requestSequenceUpdate, { passive: true });
window.addEventListener('resize', requestSequenceUpdate);
requestSequenceUpdate();

// Browse live chart symbols by asset class, while keeping matching MSN destinations one click away.
const marketChartFrame = $('#market-chart-frame');
const financeOpen = $('#finance-open');
const financeOpenFooter = $('#finance-open-footer');
const marketSymbolSelect = $('#market-symbol');
const marketOptions = {
  stocks: [
    ['NASDAQ:AAPL', 'Apple · AAPL'], ['NASDAQ:MSFT', 'Microsoft · MSFT'], ['NASDAQ:NVDA', 'NVIDIA · NVDA'],
    ['NASDAQ:GOOGL', 'Alphabet · GOOGL'], ['NASDAQ:AMZN', 'Amazon · AMZN'], ['NASDAQ:TSLA', 'Tesla · TSLA'],
    ['NSE:RELIANCE', 'Reliance Industries · NSE'], ['NSE:TCS', 'Tata Consultancy Services · NSE'], ['NSE:NIFTY', 'NIFTY 50 · NSE']
  ],
  crypto: [
    ['BINANCE:BTCUSDT', 'Bitcoin · BTC/USDT'], ['BINANCE:ETHUSDT', 'Ethereum · ETH/USDT'],
    ['BINANCE:SOLUSDT', 'Solana · SOL/USDT'], ['BINANCE:BNBUSDT', 'BNB · BNB/USDT'],
    ['BINANCE:XRPUSDT', 'XRP · XRP/USDT'], ['CRYPTOCAP:TOTAL', 'Total crypto market cap']
  ],
  forex: [
    ['FX:EURUSD', 'EUR / USD'], ['FX:GBPUSD', 'GBP / USD'], ['FX:USDJPY', 'USD / JPY'],
    ['FX:USDINR', 'USD / INR'], ['FX:AUDUSD', 'AUD / USD'], ['FX:USDCAD', 'USD / CAD'], ['FX:USDCHF', 'USD / CHF']
  ],
  commodities: [
    ['TVC:GOLD', 'Gold'], ['TVC:SILVER', 'Silver'], ['TVC:USOIL', 'US Crude Oil'],
    ['TVC:UKOIL', 'Brent Crude Oil'], ['COMEX:HG1!', 'Copper'], ['CBOT:ZC1!', 'Corn'], ['NYMEX:NG1!', 'Natural Gas']
  ]
};
const msnUrls = {
  stocks: 'https://www.msn.com/en-in/money/markets?ocid=msedgntp&id=ahkucw',
  crypto: 'https://www.msn.com/en-in/money/cryptocurrencies?ocid=msedgntp',
  forex: 'https://www.msn.com/en-in/money/markets?ocid=msedgntp&id=ahkucw',
  commodities: 'https://www.msn.com/en-in/money/markets?ocid=msedgntp&id=ahkucw'
};
function marketChartUrl(symbol) {
  const params = new URLSearchParams({
    frameElementId: 'root-market-chart', symbol, interval: 'D', hidesidetoolbar: '1', hidetoptoolbar: '0',
    symboledit: '1', saveimage: '0', toolbarbg: '10151e', studies: '[]', hideideas: '1',
    theme: document.body.classList.contains('light') ? 'light' : 'dark', style: '1', timezone: localTimeZone,
    withdateranges: '1', hidevolume: '1', studies_overrides: '{}', overrides: '{}', enabled_features: '[]',
    disabled_features: '[]', locale: 'en'
  });
  return `https://s.tradingview.com/widgetembed/?${params.toString()}`;
}
function renderMarketOptions(kind) {
  marketSymbolSelect.replaceChildren(...marketOptions[kind].map(([symbol, label]) => {
    const option = document.createElement('option');
    option.value = symbol;
    option.textContent = label;
    return option;
  }));
}
function updateMarketChart(symbol, openChart = false) {
  if (!symbol) return;
  marketChartFrame.title = `Interactive market chart for ${symbol}`;
  marketChartFrame.src = marketChartUrl(symbol);
  if (openChart) marketChartFrame.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
}
function selectFinanceTab(tab, openChart = false) {
  document.querySelectorAll('.finance-tab').forEach((item) => {
    const selected = item === tab;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-selected', String(selected));
  });
  const kind = tab.dataset.marketKind;
  renderMarketOptions(kind);
  financeOpen.href = msnUrls[kind];
  financeOpenFooter.href = msnUrls[kind];
  financeOpen.childNodes[0].textContent = `OPEN MSN ${kind.toUpperCase()} `;
  financeOpenFooter.textContent = `OPEN MSN ${kind.toUpperCase()} ↗`;
  updateMarketChart(marketSymbolSelect.value, openChart);
}
document.querySelectorAll('.finance-tab').forEach((tab) => tab.addEventListener('click', () => {
  selectFinanceTab(tab, true);
}));
marketSymbolSelect.addEventListener('change', () => updateMarketChart(marketSymbolSelect.value, true));
$('#market-symbol-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const field = $('#custom-market-symbol');
  const symbol = field.value.trim().toUpperCase();
  if (!/^[A-Z0-9._-]+:[A-Z0-9._!/-]+$/.test(symbol)) {
    field.setCustomValidity('Enter a TradingView symbol such as NASDAQ:MSFT or BINANCE:BTCUSDT.');
    field.reportValidity();
    return;
  }
  field.setCustomValidity('');
  updateMarketChart(symbol, true);
});
$('#custom-market-symbol').addEventListener('input', (event) => event.currentTarget.setCustomValidity(''));
$('#google-converter').addEventListener('submit', (event) => {
  event.preventDefault();
  const amount = Number($('#convert-amount').value);
  const from = $('#convert-from').value;
  const to = $('#convert-to').value;
  const result = $('#conversion-result');
  const googleLink = $('#google-conversion-link');
  const googleQuery = `${amount || 1} ${from} to ${to}`;
  googleLink.href = `https://www.google.com/search?q=${encodeURIComponent(googleQuery)}`;
  if (!Number.isFinite(amount) || amount <= 0) {
    result.textContent = 'Enter an amount greater than zero.';
    return;
  }
  if (from === to) {
    result.textContent = `${new Intl.NumberFormat(undefined, { style: 'currency', currency: from }).format(amount)} = ${new Intl.NumberFormat(undefined, { style: 'currency', currency: to }).format(amount)}`;
    return;
  }
  const button = $('#convert-button');
  button.disabled = true;
  button.textContent = 'GETTING RATE…';
  result.textContent = 'Fetching the latest published reference rate…';
  fetch(`https://api.frankfurter.dev/v2/rate/${from.toLowerCase()}/${to.toLowerCase()}`)
    .then((response) => {
      if (!response.ok) throw new Error('Rate unavailable');
      return response.json();
    })
    .then(({ rate, date }) => {
      if (!Number.isFinite(rate)) throw new Error('Rate unavailable');
      const converted = amount * rate;
      const inputText = new Intl.NumberFormat(undefined, { style: 'currency', currency: from }).format(amount);
      const outputText = new Intl.NumberFormat(undefined, { style: 'currency', currency: to, maximumFractionDigits: 4 }).format(converted);
      result.textContent = `${inputText} = ${outputText} · rate date ${date}`;
    })
    .catch(() => { result.textContent = 'Could not load this rate. Try again or open Google’s converter.'; })
    .finally(() => { button.disabled = false; button.textContent = 'CONVERT HERE'; });
});
const initialFinanceTab = document.querySelector('.finance-tab.active');
if (initialFinanceTab) selectFinanceTab(initialFinanceTab);
