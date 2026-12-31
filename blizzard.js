// Hidden surprise: type "eveve" anywhere on the site, or tap the
// "Christmas Eveve" footer title 5 times in a row, to set off a blizzard.
(function () {
  var SECRET = 'eveve';
  var DURATION = 9000; // ms of snowing before it settles and fades
  var running = false;
  var typed = '';

  function blizzard() {
    if (running) return;
    running = true;

    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;' +
      'pointer-events:none;z-index:99999;transition:opacity 1.5s;';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var toast = document.createElement('div');
    toast.setAttribute('role', 'status');
    toast.textContent = "❄ Merry Christmas Eve Eve! ❄";
    toast.style.cssText = 'position:fixed;left:50%;top:18%;transform:translate(-50%,-20px);' +
      'z-index:100000;pointer-events:none;padding:10px 28px;border-radius:40px;' +
      'background:#b3000c;color:#fff;font-family:"Amatic SC",cursive;font-weight:700;' +
      'font-size:clamp(28px,6vw,48px);white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.35);' +
      'opacity:0;transition:opacity .6s,transform .6s;';
    document.body.appendChild(toast);
    requestAnimationFrame(function () {
      toast.style.opacity = '1';
      toast.style.transform = 'translate(-50%,0)';
    });

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H;
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var count = reduceMotion ? 60 : Math.round(Math.min(700, W * H / 1100));
    var flakes = [];
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * W,
        y: Math.random() * -H,
        r: 1 + Math.random() * 3.5,
        speed: reduceMotion ? 0.4 + Math.random() * 0.6 : 2 + Math.random() * 5,
        drift: Math.random() * Math.PI * 2,
        alpha: 0.6 + Math.random() * 0.4
      });
    }

    var start = performance.now();
    var stopped = false;
    function frame(now) {
      var t = now - start;
      // Wind gusts build up, then calm down toward the end.
      var gust = reduceMotion ? 0 : Math.sin(t / 900) * 3 + (t < DURATION * 0.7 ? 4 : 1);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.drift += 0.03;
        f.x += gust * (f.r / 3) + Math.sin(f.drift) * 0.6;
        f.y += f.speed * (f.r / 3 + 0.5);
        if (!stopped) {
          if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
          if (f.x > W + 5) f.x = -5;
          if (f.x < -5) f.x = W + 5;
        }
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (t > DURATION && !stopped) {
        stopped = true;
        canvas.style.opacity = '0';
        toast.style.opacity = '0';
        setTimeout(function () {
          canvas.remove(); toast.remove();
          window.removeEventListener('resize', resize);
          running = false;
        }, 1600);
      }
      if (!stopped || canvas.isConnected) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Keyboard: type the secret word anywhere (but not while filling in a form).
  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    if (!e.key || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-SECRET.length);
    if (typed === SECRET) { typed = ''; blizzard(); }
  });

  // Phones: tap the footer title 5 times, each within a second of the last.
  var taps = 0, lastTap = 0;
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.footerTitle, .footerHint')) return;
    var now = Date.now();
    taps = now - lastTap < 1000 ? taps + 1 : 1;
    lastTap = now;
    if (taps >= 5) { taps = 0; blizzard(); }
  });

  window.eveveBlizzard = blizzard;
})();
