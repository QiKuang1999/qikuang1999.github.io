/* ==========================================================
   main.js — assembles the page and runs the scroll animation
   ----------------------------------------------------------
   1. Finds every placeholder in index.html that has a
      data-include="sections/....html" attribute.
   2. Downloads that file and puts its content in place of the
      placeholder.
   3. Once everything is in, starts the fade-in-on-scroll effect
      and, if the address ends in #about, #contact etc., jumps
      to that section.
   ========================================================== */

async function loadSections() {
  const slots = document.querySelectorAll('[data-include]');

  await Promise.all([...slots].map(async (slot) => {
    const file = slot.dataset.include;
    try {
      const res = await fetch(file);
      if (!res.ok) throw new Error(res.status);
      slot.outerHTML = await res.text();
    } catch (err) {
      slot.innerHTML =
        '<p style="padding:2rem;color:#a33">Could not load ' + file +
        '. Open the site through Live Server or GitHub Pages, not by double-clicking index.html.</p>';
      console.error('Failed to load', file, err);
    }
  }));

  startReveal();

  // Sections did not exist when the browser first tried to jump to #hash,
  // so jump again now that they do.
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) target.scrollIntoView();
  }
}

/* Fade sections in as they scroll into view */
function startReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('on');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));
}

loadSections();
