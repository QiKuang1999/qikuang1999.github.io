/* ==========================================================
   main.js — assembles the page and shows one section at a time
   ----------------------------------------------------------
   1. Finds every placeholder in index.html that has a
      data-include="sections/....html" attribute, downloads that
      file and puts its content in place of the placeholder.
      If the placeholder also has data-page="...", the section
      keeps that name.
   2. Shows only the section whose name matches the address:
      .../#projects shows Projects, no #... shows the home page.
      Clicking a nav link changes the address, which switches
      the section; the browser's back button works too.
   ========================================================== */

/* The version number on this script's own link in index.html (main.js?v=13)
   is added to every section file too, so after an update browsers fetch
   the new sections instead of using old cached copies. */
const VERSION = new URL(document.currentScript.src).searchParams.get('v') || '';

async function loadSections() {
  const slots = document.querySelectorAll('[data-include]');

  await Promise.all([...slots].map(async (slot) => {
    const file = slot.dataset.include;
    try {
      const res = await fetch(VERSION ? file + '?v=' + VERSION : file);
      if (!res.ok) throw new Error(res.status);
      const tpl = document.createElement('template');
      tpl.innerHTML = await res.text();
      const first = tpl.content.firstElementChild;
      if (first && slot.dataset.page) first.dataset.page = slot.dataset.page;
      slot.replaceWith(tpl.content);
    } catch (err) {
      slot.innerHTML =
        '<p style="padding:2rem;color:#a33">Could not load ' + file +
        '. Open the site through a local server or GitHub Pages, not by double-clicking index.html.</p>';
      console.error('Failed to load', file, err);
    }
  }));

  showPage();
  window.addEventListener('hashchange', showPage);
  document.dispatchEvent(new Event('sections-loaded'));
}

/* Show the section named in the address, hide the others */
function showPage() {
  const pages = [...document.querySelectorAll('[data-page]')];
  const names = pages.map((el) => el.dataset.page);
  const wanted = location.hash.slice(1);
  const current = names.includes(wanted) ? wanted : 'home';

  pages.forEach((el) => {
    el.hidden = el.dataset.page !== current;
    // fade the newly shown section in
    if (!el.hidden) el.querySelectorAll('.reveal').forEach((r) => r.classList.add('on'));
  });

  // highlight the matching nav link
  document.querySelectorAll('.topnav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });

  window.scrollTo(0, 0);
}

/* Pop-up for figures: any link with data-lightbox opens its image
   full size over the page. Click anywhere or press Esc to close. */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[data-lightbox]');
  if (!link) return;
  e.preventDefault();
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = '<button aria-label="Close">&times;</button><img alt=""><p></p>';
  box.querySelector('img').src = link.href;
  box.querySelector('img').alt = link.querySelector('img')?.alt || '';
  box.querySelector('p').textContent = link.dataset.caption || '';
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (k) => { if (k.key === 'Escape') close(); };
  box.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(box);
});

loadSections();
