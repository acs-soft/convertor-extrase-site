/* Convertor Extrase Bancare: small page helpers, no dependencies, no tracking.
 *
 *  - Download guide: opened when a download button is clicked. The click is
 *    NOT prevented, so the installer download starts as before; the guide
 *    explains the browser and Windows SmartScreen prompts that may follow.
 *  - Phone/tablet notice: on small touch screens the .exe cannot be used, so
 *    the download is held back and the visitor can send the link to a PC.
 *  - Screenshot lightbox: links with data-lightbox open the image full size.
 *
 * The overlays are built here so index.html and termeni.html share one copy.
 */
(function () {
  'use strict';

  var INSTALLER_URL = 'https://github.com/acs-soft/convertor-extrase-site/releases/latest/download/ConvertorExtrase-Setup.exe';
  var CANONICAL_URL = 'https://acs-soft.github.io/convertor-extrase-site/';

  function build(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    var node = t.content.firstElementChild;
    document.body.appendChild(node);
    return node;
  }

  // Shared modal behaviour: focus moves into the dialog and stays there,
  // Escape and the backdrop close it, the page behind does not scroll, and
  // focus returns to the control that opened it.
  function createOverlay(root, hooks) {
    var panel = root.querySelector('[role="dialog"]');
    var lastFocus = null;
    hooks = hooks || {};

    function focusable() {
      return Array.prototype.filter.call(
        panel.querySelectorAll('a[href], button:not([disabled])'),
        function (el) { return el.offsetParent !== null; });
    }

    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (hooks.onKey && hooks.onKey(e)) return;
      if (e.key !== 'Tab') return;
      var items = focusable();
      if (!items.length) { e.preventDefault(); return; }
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }

    function open() {
      if (!root.hidden) return false;
      lastFocus = document.activeElement;
      if (hooks.onOpen) hooks.onOpen();
      root.hidden = false;
      document.body.style.overflow = 'hidden';
      // preventScroll: a plain focus() scrolls the panel flush to the top
      // edge and hides the overlay's top padding.
      try { panel.focus({ preventScroll: true }); } catch (err) { panel.focus(); }
      root.scrollTop = 0;
      document.addEventListener('keydown', onKey, true);
      return true;
    }

    function close() {
      if (root.hidden) return false;
      root.hidden = true;
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey, true);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      return true;
    }

    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-ovl-close]')) close();
    });

    return { open: open, close: close, root: root };
  }

  // ---- Download guide -------------------------------------------------------
  function buildGuide() {
    var root = build(
      '<div class="ovl" id="dl-guide" hidden>' +
      '<div class="ovl__backdrop" data-ovl-close></div>' +
      '<div class="ovl__panel" role="dialog" aria-modal="true" aria-labelledby="dl-title" tabindex="-1">' +
        '<button class="ovl__close" type="button" data-ovl-close aria-label="Închide">&times;</button>' +
        '<span class="ovl__label">Descărcarea a început</span>' +
        '<h2 class="ovl__title" id="dl-title">Windows poate afișa un avertisment. Este normal.</h2>' +
        '<p class="ovl__lede">Kitul de instalare este semnat digital de ACS SOFT CONSULT SRL, dar aplicația este nouă, ' +
          'așa că browserul sau Windows o pot opri la prima rulare. Mai jos aveți pașii prin care o deschideți în siguranță.</p>' +
        '<p class="ovl__lede">Dacă descărcarea nu a pornit, <a href="' + INSTALLER_URL + '" data-fallback-download>apăsați aici</a>.</p>' +

        '<ol class="dl-steps">' +
          '<li class="dl-step"><div class="dl-step-n" aria-hidden="true">1</div><div>' +
            '<h3>Dacă browserul oprește fișierul</h3>' +
            '<p>Chrome și Edge blochează uneori fișierele descărcate rar. În lista de descărcări apăsați <b>Păstrare</b> (Keep). ' +
              'În Edge, opțiunea este în meniul <b>&hellip;</b> din dreptul fișierului.</p>' +
            '<div class="mock" aria-hidden="true">' +
              '<div class="mock-file">ConvertorExtrase-Setup.exe</div>' +
              '<div class="mock-text">Fișierul nu este descărcat frecvent și poate fi periculos.</div>' +
              '<div class="mock-actions"><span class="mock-btn">Renunțare</span><span class="mock-btn is-target">Păstrare</span></div>' +
            '</div>' +
          '</div></li>' +

          '<li class="dl-step"><div class="dl-step-n" aria-hidden="true">2</div><div>' +
            '<h3>Apăsați &bdquo;Mai multe informații&rdquo;</h3>' +
            '<p>Deschideți fișierul descărcat. Dacă apare fereastra albastră <b>Windows v-a protejat computerul</b>, ' +
              'apăsați pe textul <b>Mai multe informații</b> (More info). Nu apăsați &bdquo;Nu se execută&rdquo;.</p>' +
            '<div class="mock mock--ss" aria-hidden="true">' +
              '<div class="mock-title">Windows v-a protejat computerul</div>' +
              '<div class="mock-text">Microsoft Defender SmartScreen a împiedicat pornirea unei aplicații nerecunoscute.</div>' +
              '<span class="mock-link is-target">Mai multe informații</span>' +
              '<div class="mock-actions"><span class="mock-btn">Nu se execută</span></div>' +
            '</div>' +
          '</div></li>' +

          '<li class="dl-step"><div class="dl-step-n" aria-hidden="true">3</div><div>' +
            '<h3>Verificați editorul, apoi &bdquo;Executați oricum&rdquo;</h3>' +
            '<p>În aceeași fereastră apar aplicația și editorul. Verificați că la <b>Editor</b> scrie <b>ACS SOFT CONSULT SRL</b>, ' +
              'apoi apăsați <b>Executați oricum</b> (Run anyway). Dacă la Editor apare alt nume, nu rulați fișierul.</p>' +
            '<div class="mock mock--ss" aria-hidden="true">' +
              '<div class="mock-title">Windows v-a protejat computerul</div>' +
              '<div class="mock-text">Aplicație: <span class="mock-file">ConvertorExtrase-Setup.exe</span><br>' +
                'Editor: <span class="mock-publisher is-target">ACS SOFT CONSULT SRL</span></div>' +
              '<div class="mock-actions"><span class="mock-btn is-target">Executați oricum</span><span class="mock-btn">Nu se execută</span></div>' +
            '</div>' +
          '</div></li>' +
        '</ol>' +

        '<div class="dl-block"><h3>De ce apare avertismentul</h3><ul class="dl-list">' +
          '<li><b>Nu este un virus.</b> Installerul este semnat digital (Authenticode) de ACS SOFT CONSULT SRL, numele pe care îl vedeți la &bdquo;Editor&rdquo;. ' +
            'Windows avertizează la orice aplicație nouă până când aceasta este descărcată de suficient de multe ori; avertismentul nu înseamnă că s-a găsit ceva în fișier.</li>' +
          '<li><b>Datele rămân la dumneavoastră.</b> Aplicația lucrează fără internet: extrasele se procesează pe calculatorul dumneavoastră și nu se încarcă nicăieri.</li>' +
        '</ul></div>' +

        '<div class="dl-block"><h3>Ce urmează</h3><ul class="dl-list">' +
          '<li>Rulați installerul și urmați pașii; instalarea durează câteva secunde.</li>' +
          '<li>Deschideți Convertor Extrase și trageți în fereastră primele extrase PDF.</li>' +
          '<li>Începe perioada de probă: <b>30 de zile sau 100 de documente</b>, cu funcționalitate completă, <b>fără card bancar</b>.</li>' +
        '</ul></div>' +

        '<div class="ovl__actions"><button class="btn-primary" type="button" data-ovl-close>Am înțeles</button></div>' +
      '</div></div>');
    return createOverlay(root);
  }

  // ---- Phone / tablet notice -----------------------------------------------
  function pageUrl() {
    // The site's own address (index, even from termeni.html); a local copy
    // opened from disk shares the public address instead of a file path.
    if (/^https?:$/.test(location.protocol)) return new URL('./', location.href).href;
    return CANONICAL_URL;
  }

  function buildDeviceNotice() {
    var root = build(
      '<div class="ovl" id="device-notice" hidden>' +
      '<div class="ovl__backdrop" data-ovl-close></div>' +
      '<div class="ovl__panel ovl__panel--narrow" role="dialog" aria-modal="true" aria-labelledby="dn-title" tabindex="-1">' +
        '<button class="ovl__close" type="button" data-ovl-close aria-label="Închide">&times;</button>' +
        '<span class="ovl__label">Descărcare</span>' +
        '<h2 class="ovl__title" id="dn-title">Aplicația se instalează pe un calculator cu Windows</h2>' +
        '<p class="ovl__lede">Convertor Extrase Bancare este un program pentru Windows 10/11 și nu se poate instala pe telefon sau tabletă. ' +
          'Trimiteți-vă linkul acum, ca să îl deschideți pe calculatorul de la birou.</p>' +
        '<div class="ovl__actions ovl__actions--stack">' +
          '<a class="btn-primary" id="dn-whatsapp" href="https://wa.me/" target="_blank" rel="noopener">Trimite pe WhatsApp</a>' +
          '<button class="ovl__ghost" type="button" id="dn-copy">Copiază linkul</button>' +
          '<a class="ovl__ghost" href="' + INSTALLER_URL + '" data-fallback-download>Descarcă totuși</a>' +
        '</div>' +
        '<p class="ovl__status" id="dn-status" role="status" aria-live="polite"></p>' +
      '</div></div>');

    var wa = root.querySelector('#dn-whatsapp');
    var copyBtn = root.querySelector('#dn-copy');
    var status = root.querySelector('#dn-status');
    var copyLabel = copyBtn.textContent;

    function showManual(url) {
      status.textContent = 'Copiați linkul de aici: ' + url;
    }

    copyBtn.addEventListener('click', function () {
      var url = pageUrl();
      if (!navigator.clipboard || !window.isSecureContext) { showManual(url); return; }
      navigator.clipboard.writeText(url).then(function () {
        copyBtn.textContent = 'Link copiat';
        status.textContent = 'Linkul a fost copiat: ' + url;
      }, function () { showManual(url); });
    });

    return createOverlay(root, {
      onOpen: function () {
        copyBtn.textContent = copyLabel;
        status.textContent = '';
        wa.href = 'https://wa.me/?text=' + encodeURIComponent(
          'Convertor Extrase Bancare (extrase PDF în SAGA), de instalat pe calculatorul cu Windows: ' + pageUrl());
      }
    });
  }

  // Small touch screens only: a coarse pointer on a narrow viewport. Touch
  // laptops report a fine primary pointer or a wide viewport, so they get the
  // normal download.
  function isSmallTouch() {
    return !!(window.matchMedia && window.matchMedia('(pointer: coarse) and (max-width: 1024px)').matches);
  }

  // ---- Screenshot lightbox --------------------------------------------------
  function buildLightbox(items) {
    var root = build(
      '<div class="ovl lb" id="lightbox" hidden>' +
      '<div class="ovl__backdrop" data-ovl-close></div>' +
      '<figure class="lb__figure" role="dialog" aria-modal="true" aria-label="Captură de ecran mărită" tabindex="-1">' +
        '<img class="lb__img" alt="">' +
        '<figcaption class="lb__caption"></figcaption>' +
      '</figure>' +
      '<button class="lb__btn lb__prev" type="button" aria-label="Imaginea anterioară">&lsaquo;</button>' +
      '<button class="lb__btn lb__next" type="button" aria-label="Imaginea următoare">&rsaquo;</button>' +
      '<button class="lb__btn lb__close" type="button" data-ovl-close aria-label="Închide">&times;</button>' +
      '</div>');

    var img = root.querySelector('.lb__img');
    var caption = root.querySelector('.lb__caption');
    var figure = root.querySelector('.lb__figure');
    var index = 0;

    // Buttons sit outside the figure (fixed to the viewport corners); move
    // them inside the dialog element for the focus trap and screen readers.
    Array.prototype.forEach.call(root.querySelectorAll('.lb__btn'), function (b) { figure.appendChild(b); });

    function show(i) {
      index = (i + items.length) % items.length;
      var item = items[index];
      img.src = item.href;
      img.alt = item.alt;
      caption.textContent = item.caption + '  ·  ' + (index + 1) + ' / ' + items.length;
    }

    root.querySelector('.lb__prev').addEventListener('click', function () { show(index - 1); });
    root.querySelector('.lb__next').addEventListener('click', function () { show(index + 1); });

    var overlay = createOverlay(root, {
      onKey: function (e) {
        if (e.key === 'ArrowLeft') { show(index - 1); return true; }
        if (e.key === 'ArrowRight') { show(index + 1); return true; }
        return false;
      }
    });

    return {
      open: function (i) { show(i); overlay.open(); },
      root: root
    };
  }

  function init() {
    var guide = buildGuide();
    var device = buildDeviceNotice();

    // Every link to the installer, wherever it is on the page. Links inside
    // the overlays carry data-fallback-download and download directly.
    document.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      var link = e.target.closest('a[href$="ConvertorExtrase-Setup.exe"]');
      if (!link || link.hasAttribute('data-fallback-download')) return;
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (isSmallTouch()) {
        e.preventDefault();
        device.open();
      } else {
        guide.open();          // the download itself is not prevented
      }
    });

    var shotLinks = document.querySelectorAll('.screenshot-grid a[data-lightbox]');
    if (shotLinks.length) {
      var items = Array.prototype.map.call(shotLinks, function (a) {
        var im = a.querySelector('img');
        return { href: a.getAttribute('href'), alt: im ? im.alt : '', caption: a.getAttribute('data-caption') || '' };
      });
      var lightbox = buildLightbox(items);
      document.addEventListener('click', function (e) {
        if (!e.target.closest) return;
        var a = e.target.closest('a[data-lightbox]');
        if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        lightbox.open(parseInt(a.getAttribute('data-lightbox'), 10) || 0);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
