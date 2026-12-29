// The moving example, the row of pictures and the small download button.
// Without this file the page shows the finished example and works as a normal page.
(() => {
  const $ = (selector) => document.querySelector(selector);
  const all = (selector, from = document) => [...from.querySelectorAll(selector)];
  document.documentElement.classList.add('js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // The black button at the top is there while no green one is in view.
  const green = new Set();
  const watch = new IntersectionObserver((seen) => {
    for (const s of seen) green[s.isIntersecting ? 'add' : 'delete'](s.target);
    $('#top-download').classList.toggle('on', green.size === 0);
  });
  all('.download').forEach((button) => watch.observe(button));

  // The other language opens at the same section.
  const language = $('#language');
  language.addEventListener('click', () => {
    const near = all('main > section').filter((s) => s.getBoundingClientRect().top < innerHeight / 2).pop();
    if (near && near.id !== 'top') language.hash = near.id;
  });

  // The example
  const box = $('#example');
  const meals = all('.meal', box);
  const chips = all('.chips button', box);
  const stop = $('#example-stop');
  let at = 0, timer, counting, stopped = calm.matches, visible = true;

  meals.forEach((meal) => {
    const words = all('.say span', meal);
    words.forEach((word, n) => word.style.setProperty('--n', n));
    all('.foods li', meal).forEach((food, n) => food.style.setProperty('--n', n));
    meal.wait = words.length * 160 + 320;
    meal.style.setProperty('--after', `${meal.wait}ms`);
  });

  function countUp(meal) {
    const number = meal.querySelector('.total b');
    const goal = Number(number.dataset.kcal);
    cancelAnimationFrame(counting);
    if (calm.matches) { number.textContent = goal; return; }
    const start = performance.now() + meal.wait + 320;
    number.textContent = 0;
    (function step(now) {
      const part = Math.min(1, Math.max(0, (now - start) / 600));
      number.textContent = Math.round(goal * (1 - (1 - part) ** 3));
      if (part < 1) counting = requestAnimationFrame(step);
    })(performance.now());
  }

  function show(n) {
    const last = meals[at].querySelector('.total b');
    last.textContent = last.dataset.kcal;
    at = (n + meals.length) % meals.length;
    meals.forEach((meal, k) => {
      meal.classList.remove('play');
      meal.classList.toggle('on', k === at);
    });
    void meals[at].offsetWidth; // starts the animation again
    meals[at].classList.add('play');
    chips.forEach((chip, k) => chip.setAttribute('aria-pressed', String(k === at)));
    countUp(meals[at]);
    next();
  }

  function next() {
    clearTimeout(timer);
    if (!stopped && visible) timer = setTimeout(() => show(at + 1), meals[at].wait + 4200);
  }

  function setStopped(value) {
    stopped = value;
    box.classList.toggle('stopped', stopped);
    stop.setAttribute('aria-label', stopped ? box.dataset.play : box.dataset.stop);
  }

  stop.hidden = false;
  $('.chips').hidden = false;
  stop.addEventListener('click', () => {
    setStopped(!stopped);
    if (stopped) clearTimeout(timer); else show(at + 1);
  });
  // Whoever chooses a language wants to read it, so the example stays there.
  chips.forEach((chip, n) => chip.addEventListener('click', () => { setStopped(true); show(n); }));
  new IntersectionObserver(([seen]) => { visible = seen.isIntersecting; next(); }).observe(box);
  setStopped(stopped);
  if (!stopped) show(0);

  // The row of pictures
  const row = $('#row'), back = $('#look-back'), forth = $('#look-next');
  const width = () => row.firstElementChild.getBoundingClientRect().width + 18;
  const move = (way) => row.scrollBy({
    left: way * width() * Math.max(1, Math.floor(row.clientWidth / width()) - 1),
    behavior: calm.matches ? 'auto' : 'smooth',
  });
  const ends = () => {
    back.disabled = row.scrollLeft < 9;
    forth.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 9;
  };
  $('.arrows').hidden = false;
  back.addEventListener('click', () => move(-1));
  forth.addEventListener('click', () => move(1));
  row.addEventListener('scroll', ends, { passive: true });
  addEventListener('resize', ends);
  ends();
})();
