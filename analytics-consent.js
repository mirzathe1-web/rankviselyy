/* Rank Visely | Consent-gated Google Analytics 4. No Google request before opt-in. */
(() => {
  'use strict';
  const ID = 'G-X8GMJSLS27';
  const KEY = 'rankvisely.analytics-consent.v1';
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  let loaded = false;
  let choice = 'unset';
  const disable = 'ga-disable-' + ID;
  window[disable] = true;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && ['accept', 'reject'].includes(saved.choice) &&
          typeof saved.at === 'number' && saved.at <= Date.now() &&
          Date.now() - saved.at < MAX_AGE) return saved.choice;
    } catch (_) {}
    return 'unset';
  }
  function writeChoice(value) {
    try { localStorage.setItem(KEY, JSON.stringify({choice: value, at: Date.now()})); }
    catch (_) { /* If storage is disabled, the choice applies on this page only. */ }
  }
  function clearAnalyticsCookies() {
    const domain = location.hostname.replace(/^www\./, '');
    const domains = ['', '; Domain=' + location.hostname, '; Domain=.' + domain];
    document.cookie.split(';').forEach(part => {
      const name = part.trim().split('=')[0];
      if (!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name)) return;
      for (const suffix of domains) {
        document.cookie = name + '=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/' + suffix;
      }
    });
  }
  function cleanUrl(value) {
    try {
      const u = new URL(value);
      return /^https?:$/.test(u.protocol) ? u.origin + u.pathname : '';
    } catch (_) { return ''; }
  }
  function startAnalytics() {
    if (loaded || choice !== 'accept') return;
    loaded = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    const defaultState = {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
    window.gtag('consent', 'default', defaultState);
    window.gtag('consent', 'update', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 15552000,
      cookie_update: false,
      page_location: cleanUrl(location.href),
      page_referrer: cleanUrl(document.referrer)
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    tag.id = 'rv-google-analytics';
    document.head.appendChild(tag);
  }
  const banner = document.createElement('section');
  banner.className = 'rv-cookie-banner';
  banner.id = 'rv-cookie-banner';
  banner.setAttribute('aria-label', 'Analytics cookie preferences');
  banner.setAttribute('role', 'region');
  banner.hidden = true;
  banner.innerHTML = '<div class="rv-cookie-copy"><h2>Your cookie choices</h2><p>We use optional Google Analytics cookies to understand how our website is used and improve it. You can accept or reject analytics without affecting access to the site. <a href="/#privacy">Privacy policy</a>.</p></div><div class="rv-cookie-actions"><button type="button" data-rv-reject>Reject analytics</button><button type="button" data-rv-accept>Accept analytics</button></div>';
  document.body.appendChild(banner);
  const accept = banner.querySelector('[data-rv-accept]');
  const reject = banner.querySelector('[data-rv-reject]');
  let opener = null;
  function show(focus, element) {
    opener = element || null;
    banner.hidden = false;
    if (focus) reject.focus();
  }
  function hide() {
    banner.hidden = true;
    if (opener && opener.isConnected) opener.focus();
    opener = null;
  }
  function choose(value) {
    choice = value;
    writeChoice(value);
    hide();
    if (value === 'accept') {
      startAnalytics();
    } else {
      window[disable] = true;
      clearAnalyticsCookies();
      // A reload removes the previously loaded tag completely after withdrawal.
      if (loaded) location.reload();
    }
  }
  accept.addEventListener('click', () => choose('accept'));
  reject.addEventListener('click', () => choose('reject'));
  document.addEventListener('click', event => {
    const trigger = event.target.closest && event.target.closest('[data-rv-cookie-settings]');
    if (trigger) { event.preventDefault(); show(true, trigger); }
  });
  choice = readChoice();
  if (choice === 'accept') startAnalytics();
  else {
    clearAnalyticsCookies();
    if (choice === 'unset') show(false);
  }
})();

/* Rank Visely: service navigation (independent of analytics consent) */
(function(){
  const menu=document.querySelector('.rv-service-menu');
  if(!menu)return;
  const button=menu.querySelector('.rv-service-toggle'), panel=menu.querySelector('.rv-service-panel'), header=menu.closest('.site-header'), nav=menu.closest('.nav-links');
  const desktop=matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)');
  function setOpen(open){panel.hidden=!open;button.setAttribute('aria-expanded',String(open));if(header)header.classList.toggle('rv-dropdown-open',open);}
  let hoverOpened=false;
  button.addEventListener('click',()=>{if(hoverOpened&&!panel.hidden){hoverOpened=false;return;}hoverOpened=false;setOpen(panel.hidden);});
  menu.addEventListener('pointerenter',()=>{if(desktop.matches&&panel.hidden){hoverOpened=true;setOpen(true);}});
  menu.addEventListener('pointerleave',()=>{if(desktop.matches&&!menu.contains(document.activeElement))setOpen(false);});
  document.addEventListener('click',e=>{if(!menu.contains(e.target))setOpen(false);});
  menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget))setOpen(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setOpen(false);if(desktop.matches)button.focus();}});
  panel.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false);});
  if(nav)new MutationObserver(()=>{if(!nav.classList.contains('open')&&!desktop.matches)setOpen(false);}).observe(nav,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',()=>setOpen(false));
})();
