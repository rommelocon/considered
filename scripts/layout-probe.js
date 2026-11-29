// layout-probe.js — evaluate in a rendered page to check it holds at the current width.
//
// Paste the whole file into any browser tool's "evaluate JavaScript" call (Claude in
// Chrome, the built-in browser, Playwright MCP, DevTools console), or let
// render-check.mjs run it. It is one expression and returns a plain JSON-safe object:
//
//   viewport            the CSS px width/height actually rendered (check it's the one you asked for)
//   pageOverflow        true when the page scrolls horizontally (scrollWidth > clientWidth)
//   overflowBy          how many px wider than the viewport the page is
//   pageClipsX          html/body set overflow-x:hidden — no scrollbar, but offenders are cut off
//   offenders           outermost elements sticking out past the viewport edge, not inside a
//                       deliberate scroll/clip container
//   clipped             text cut off by overflow:hidden / ellipsis; hasNumber flags clipped figures
//   smallTargets        interactive elements under 24 × 24 px (WCAG 2.5.8 — check the spacing exemption)
//   under44             count of interactive elements under 44 × 44 px (the touch goal)
//   smallInputs         inputs under 16 px font — iOS zooms the page when they're focused
//
// Reads only; changes nothing on the page.
(() => {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const LIMIT = 15;

  const visible = (el, r) => {
    if (r.width === 0 && r.height === 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) !== 0;
  };

  const selector = (el) => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (node.id) {
        parts.unshift(`${part}#${CSS.escape(node.id)}`);
        break;
      }
      const cls = [...node.classList].filter((c) => !/^(css|sc|jsx|svelte)-/.test(c)).slice(0, 2);
      if (cls.length) part += '.' + cls.map((c) => CSS.escape(c)).join('.');
      const parent = node.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.tagName === node.tagName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`;
      }
      parts.unshift(part);
      node = parent;
    }
    return parts.join(' > ');
  };

  const text = (el) => (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60);

  // Elements inside a container that scrolls or clips horizontally on purpose are fine:
  // "horizontal scroll inside the table only".
  const contained = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return true;
    }
    return false;
  };

  const all = [...document.body.querySelectorAll('*')].filter(
    (el) => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'BR'].includes(el.tagName),
  );

  // ---- page overflow + offenders
  const scrollWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const offendingSet = new Set();
  const offenders = [];
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (!visible(el, r)) continue;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' && r.left >= vw) continue; // off-canvas drawers
    if (r.right > vw + 1 || r.left < -1) {
      if (contained(el)) continue;
      offendingSet.add(el);
      // outermost only: skip if an ancestor is already an offender
      let p = el.parentElement, nested = false;
      for (; p; p = p.parentElement) if (offendingSet.has(p)) { nested = true; break; }
      if (!nested && offenders.length < LIMIT) {
        offenders.push({
          selector: selector(el),
          width: Math.round(r.width),
          left: Math.round(r.left),
          right: Math.round(r.right),
          past: Math.round(Math.max(r.right - vw, -r.left)),
          text: text(el),
        });
      }
    }
  }

  // ---- clipped text
  const clipped = [];
  for (const el of all) {
    if (clipped.length >= LIMIT) break;
    const cs = getComputedStyle(el);
    const clips = cs.overflowX === 'hidden' || cs.overflowX === 'clip' || cs.textOverflow === 'ellipsis';
    if (!clips) continue;
    const hasOwnText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!hasOwnText) continue;
    if (el.scrollWidth > el.clientWidth + 1) {
      const r = el.getBoundingClientRect();
      if (!visible(el, r)) continue;
      const t = el.textContent.trim().replace(/\s+/g, ' ');
      clipped.push({
        selector: selector(el),
        text: t.slice(0, 60),
        hasNumber: /\d/.test(t),
        visibleWidth: el.clientWidth,
        neededWidth: el.scrollWidth,
        fullValueAvailable: Boolean(el.getAttribute('title') || el.getAttribute('aria-label')),
      });
    }
  }

  // ---- targets
  const interactive = document.querySelectorAll(
    'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=switch], [role=tab], [role=menuitem], [tabindex]:not([tabindex="-1"]), [onclick]',
  );
  const smallTargets = [];
  let under44 = 0;
  for (const el of interactive) {
    const r = el.getBoundingClientRect();
    if (!visible(el, r)) continue;
    const cs = getComputedStyle(el);
    if (el.tagName === 'A' && cs.display === 'inline') continue; // inline links in text are exempt
    if (r.width < 44 || r.height < 44) under44++;
    if ((r.width < 24 || r.height < 24) && smallTargets.length < LIMIT) {
      smallTargets.push({ selector: selector(el), width: Math.round(r.width), height: Math.round(r.height), text: text(el) });
    }
  }

  // ---- input font size (iOS zoom)
  const smallInputs = [];
  for (const el of document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea')) {
    const r = el.getBoundingClientRect();
    if (!visible(el, r)) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < 16 && smallInputs.length < LIMIT) smallInputs.push({ selector: selector(el), fontSize: size });
  }

  return {
    url: location.href,
    viewport: { width: vw, height: vh, devicePixelRatio: window.devicePixelRatio },
    pageOverflow: scrollWidth > vw + 1,
    overflowBy: Math.max(0, scrollWidth - vw),
    // overflow-x:hidden on html/body hides page scroll but still cuts content off — offenders still count
    pageClipsX: ['hidden', 'clip'].some(
      (v) => getComputedStyle(document.documentElement).overflowX === v || getComputedStyle(document.body).overflowX === v,
    ),
    offenders,
    clipped,
    smallTargets,
    under44,
    smallInputs,
  };
})();
