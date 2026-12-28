(() => {
  const room = document.querySelector('#room');
  const exit = document.querySelector('#exit');
  const nav = [...document.querySelectorAll('.mast nav a')];
  const objects = [...room.querySelectorAll('.object')];
  let scene, opener;

  function highlight() {
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const current = bottom ? nav.at(-1) : nav.filter(link =>
      document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight * .35
    ).pop() || nav[0];
    for (const link of nav) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.body.append(script);
    });
  }

  async function loadScene() {
    const slides = room.querySelector('.slides');
    for (const project of document.querySelectorAll('.project')) {
      const slide = document.createElement('article');
      const description = document.createElement('div');
      const heading = document.createElement('h2');
      const stack = document.createElement('b');
      heading.textContent = project.querySelector('h3').textContent;
      stack.textContent = [...project.querySelectorAll('li')].map(tag => tag.textContent).join(' · ');
      description.append(heading, project.querySelector('p').cloneNode(true), stack);
      slide.hidden = !!slides.childElementCount;
      slide.append(project.querySelector('img').cloneNode(), description);
      slides.append(slide);
    }
    await Promise.all(['vendor/three.min.js','walnut.js','hardware.js'].map(loadScript));
    await loadScript('site.js');
    await loadScript('lights.js');
  }

  async function route() {
    const hash = location.hash;
    const direct = !room.open;
    if (hash !== '#explore' && !objects.some(obj => '#' + obj.id === hash)) {
      if (room.open) {
        if (document.body.classList.contains('dark')) document.querySelector('#pull').click();
        room.close();
        window.showDeskView?.(false);
        opener?.focus({preventScroll:true});
      }
      highlight();
      return;
    }
    if (direct) {
      opener = document.activeElement;
      room.showModal();
    }
    scene ||= loadScene();
    try {
      await scene;
      if (room.open && hash === location.hash) {
        window.showDeskView(!direct, direct);
        if (direct) room.dispatchEvent(new Event('deskopen'));
      }
    } catch {
      exit.textContent = 'Desk unavailable. Return to portfolio';
      exit.onclick = () => location.hash = 'desk';
    }
  }

  exit.onclick = () => location.hash = objects.some(obj => '#' + obj.id === location.hash) ? 'explore' : 'desk';
  room.addEventListener('cancel', event => {
    event.preventDefault();
    exit.click();
  });
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  window.addEventListener('hashchange', route);
  route();
})();
