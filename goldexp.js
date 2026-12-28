// The SVG stays anchored to the title baseline. All other positions are relative to it.
(() => {
  const page = document.querySelector('.research-page');
  const bug = page?.querySelector('.goldexp-bug');
  if (!bug?.animate || !window.ResizeObserver) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const context = document.createElement('canvas').getContext('2d');
  const range = document.createRange();
  const legs = [...bug.querySelectorAll('.bug-legs')];
  const footer = document.querySelector('#footer-container');
  let animations = [];

  // Measure only rendered letters. Keep the original text selectable, including spaces.
  function letters(selector, origin) {
    const points = [];
    for (const label of page.querySelectorAll(selector)) {
      const style = getComputedStyle(label);
      context.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
      const text = label.firstChild;
      for (let i = 0; i < text.length; i++) {
        if (text.data[i] === ' ') continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const rect = range.getBoundingClientRect();
        const metrics = context.measureText(text.data[i]);
        const baseline = label.closest('h1') ? origin.top :
          rect.bottom - (metrics.fontBoundingBoxDescent ?? rect.height * .2);
        points.push({
          x: rect.left + rect.width / 2 - origin.left,
          y: baseline - origin.top - metrics.actualBoundingBoxAscent - 1
        });
      }
    }
    return points;
  }

  function buildRoute() {
    animations.forEach(animation => animation.cancel());
    animations = [];
    if (!motion.matches || !context) return;

    const origin = bug.parentElement.getBoundingClientRect();
    const half = bug.getBoundingClientRect().width / 2;
    const left = Math.max(-origin.left + half + 2, -half - 2);
    const right = document.documentElement.clientWidth - origin.left - half - 2;
    const title = letters('.program-title strong, .program-label', origin);
    const start = title[0];
    const frames = [];
    const strides = [[], []];
    let time = 0, facing = 1, pos = start, foot = 1;

    function pose(ms, point, { tilt = 0, height = 1, opacity = 1, step = 0, swing = 0, width = 1 } = {}) {
      time += ms;
      pos = point;
      const transform = 'translate(' + (pos.x - half) + 'px,' + pos.y + 'px) ' +
        'scaleX(' + (facing * width) + ') rotate(' + tilt + 'deg) scaleY(' + height + ')';
      frames.push({ time, transform, opacity });
      // The two sets of feet alternate. Tuck the raised feet under the shell.
      strides.forEach((track, i) => {
        const phase = i ? -step : step;
        const lift = Math.max(0, i ? -swing : swing);
        track.push({ time, transform: 'skewX(' + phase * 29 + 'deg) scaleY(' + (1 - lift * .36) + ')' });
      });
    }

    // Dip the head briefly before turning on a landing.
    function face(x) {
      const direction = Math.sign(x - pos.x);
      if (!direction || facing === direction) return;
      pose(100, pos, { tilt: 5, width: .91 });
      pose(75, pos, { tilt: 8, width: .76, height: .95 });
      facing = direction;
      pose(1, pos, { tilt: 8, width: .76, height: .95 });
      pose(145, pos);
    }

    // Each tripod plants while the other swings forward. Pace follows distance,
    // independent of glyph width. Ease into and out of each stretch.
    function crawl(distance, sample) {
      if (distance < .1) return;
      const count = Math.max(1, Math.round(distance / (half * .54)));
      const length = distance / count;
      for (let i = 0; i < count; i++) {
        const pace = 1 + .45 * Math.exp(-i) + .62 * Math.exp(i - count + 1) + .06 * Math.sin(i * .8);
        const duration = length * 17 * pace;
        for (let j = 1; j <= 4; j++) {
          const t = j / 4;
          const { x, y, tilt } = sample((i + t) * length);
          const lift = Math.sin(Math.PI * t);
          const step = (i === 0 && t < .5) || (i === count - 1 && t > .5)
            ? 0 : foot * Math.cos(Math.PI * t);
          pose(duration / 4, { x, y }, { tilt, step, swing: foot * lift, height: 1 + .025 * lift });
        }
        foot = -foot;
      }
    }

    function walk(points) {
      const first = points[0], last = points[points.length - 1];
      face(last.x);
      const length = Math.abs(last.x - first.x);
      // Read the surface beneath both pairs of feet. Bridge the spaces between
      // letters, and lean gently before a capital instead of bobbing on every glyph.
      function surface(d) {
        if (d <= 0) return first.y;
        if (d >= length) return last.y;
        const x = first.x + facing * d;
        const i = points.findIndex(p => (p.x - x) * facing >= 0);
        const a = points[i - 1], b = points[i];
        return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x);
      }
      crawl(length, d => {
        const span = half * .5;
        const back = surface(d - span), front = surface(d + span);
        const y = .4 * surface(d) + .3 * (back + front) - .18 * Math.abs(front - back);
        const tilt = Math.max(-9, Math.min(9, (front - back) * 32 / half));
        return { x: first.x + facing * d, y, tilt };
      });
    }

    function alongRule(end) {
      face(end);
      const { x, y } = pos;
      crawl(Math.abs(end - x), d => ({ x: x + facing * d, y, tilt: 0 }));
    }

    function hop(to) {
      face(to.x);
      const from = pos;
      const dx = to.x - from.x, dy = to.y - from.y;
      const duration = 290 + Math.sqrt(Math.hypot(dx, dy)) * 24;
      pose(100, from, { tilt: 6, height: .92 });
      for (let i = 1; i <= 16; i++) {
        const t = i / 16;
        pose(duration / 16, {
          x: from.x + dx * t * (1.7 - .7 * t),
          y: from.y + dy * t * t - 18 * t * (1 - t)
        }, { tilt: (20 * t - 6) * Math.sin(Math.PI * t), height: 1 + .035 * Math.sin(Math.PI * t) });
      }
      pose(70, to, { height: .9 });
      pose(125, to);
    }

    // Step off the last letter, then turn back along the rule.
    function returnOnRule(y) {
      hop({ x: Math.min(right, pos.x + half + 10), y });
      alongRule(half + 3);
    }

    // Curl around the top-left corner and keep the feet against the edge.
    // On stacked layouts, slow down at each seam instead of doubling back.
    function downSide(to, selector) {
      face(left);
      const corner = pos;
      for (let i = 1; i <= 8; i++) {
        const a = i * Math.PI / 16;
        pose(42, { x: corner.x * (1 - Math.sin(a)), y: corner.y + half * (1 - Math.cos(a)) },
          { tilt: i * 90 / 8, step: Math.sin(4 * a) });
      }
      const seams = selector ? [...page.querySelectorAll(selector)].map(item =>
        item.getBoundingClientRect().top - origin.top) : [];
      for (const y of [...seams, to.y - half]) {
        const top = pos.y;
        if (y <= top || y > to.y - half) continue;
        crawl(y - top, d => ({
          x: -1.2 * Math.sin(Math.PI * d / (y - top)),
          y: top + d,
          tilt: 90 + 3 * Math.sin(2 * Math.PI * d / (y - top))
        }));
      }

      // Pivot about the centre of the shell while the head is pointing down.
      // The two orientations share the same silhouette at this instant.
      facing = 1;
      const shellDepth = half * 1.12;
      for (let i = 0; i <= 8; i++) {
        const a = i * Math.PI / 16;
        pose(i ? 42 : 1, {
          x: to.x - (to.x + shellDepth) * Math.cos(a),
          y: to.y - half * (1 - Math.sin(a))
        }, { tilt: 90 - i * 90 / 8, step: Math.sin(4 * a) });
      }
    }

    pose(0, start);
    pose(240, start);
    walk(title);
    const divider = page.querySelector('.research-intro').getBoundingClientRect().bottom - origin.top - 1;
    returnOnRule(divider);

    const areas = letters('#projects-heading', origin);
    downSide(areas[0]);
    walk(areas);
    returnOnRule(page.querySelector('.research-project').getBoundingClientRect().top - origin.top);
    const roadmap = letters('#roadmap-heading', origin);
    downSide(roadmap[0], '.research-project');
    walk(roadmap);
    const devices = letters('.framework-summary span:first-child', origin).reverse();
    hop(devices[0]);
    walk(devices);

    const demos = letters('#demo-heading', origin);
    downSide(demos[0], '.architecture-layer');
    walk(demos);
    returnOnRule(page.querySelector('.research-demos article').getBoundingClientRect().top - origin.top);
    const rule = footer.getBoundingClientRect();
    downSide({ x: half + 3, y: rule.top - origin.top }, '.research-demos article');
    // Leave room for the rotated shell during the last turn.
    downSide({ x: half + 3, y: rule.bottom - origin.top - half });
    pose(180, pos);
    pose(140, pos, { height: .5, opacity: 0 });
    facing = 1;
    const sky = -origin.top - window.scrollY - 8;
    pose(1, { x: left, y: sky }, { opacity: 0 });
    pose(150, pos);
    for (let i = 1; i <= 30; i++) {
      const t = i / 30;
      pose(40, { x: left + (start.x - left) * t ** 5, y: sky + (start.y - sky) * t ** 1.5 },
        { tilt: -10 * Math.sin(2 * Math.PI * t), opacity: Math.min(1, 4 * t) });
    }
    pose(65, start, { height: .74 });
    pose(95, { x: start.x, y: start.y - 5 });
    pose(105, start);

    function play(element, track) {
      const keyframes = track.map(({ time: at, ...frame }) => ({ ...frame, offset: at / time }));
      return element.animate(keyframes, { duration: time, iterations: Infinity });
    }
    animations = [play(bug, frames), ...legs.map((leg, i) => play(leg, strides[i]))];
  }

  const observer = new ResizeObserver(buildRoute);
  observer.observe(page);
  observer.observe(page.querySelector('.program-title'));
  motion.addEventListener('change', buildRoute);
})();
