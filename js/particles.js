(function () {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let rafId = 0;
  const stars = [];
  const particles = [];
  const shootingStars = [];
  const nebulaLayers = [];
  const floatingSymbols = [];
  const satellites = [];
  const rockets = [];
  const bursts = [];
  let earthAngle = 0;
  let moonRect = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    stars.length = 0;
    particles.length = 0;
    shootingStars.length = 0;
    nebulaLayers.length = 0;
    floatingSymbols.length = 0;
    satellites.length = 0;
    rockets.length = 0;

    const starCount = Math.min(120, Math.floor(width / 12));
    for (let i = 0; i < starCount; i += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.7,
        r: Math.random() * 1.4 + 0.3,
        alpha: Math.random() * 0.7 + 0.3,
        speed: Math.random() * 0.01 + 0.005,
      });
    }

    const particleCount = Math.min(70, Math.floor(width / 16));
    for (let i = 0; i < particleCount; i += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.2 + 0.7,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        hue: Math.random() > 0.5 ? 176 : 287,
      });
    }

    if (!reducedMotion) {
      // nebula layers (large, blurred gradients)
      const nebulaColors = [ 'rgba(0,240,216,0.06)', 'rgba(177,69,255,0.05)', 'rgba(10,24,64,0.045)'];
      for (let i = 0; i < 3; i++) {
        nebulaLayers.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.6,
          r: Math.min(width, height) * (0.35 + Math.random() * 0.4),
          color: nebulaColors[i],
          vx: (Math.random() - 0.5) * 0.02,
          vy: (Math.random() - 0.5) * 0.02,
          alpha: 0.06
        });
      }

      // floating crypto symbols
      const symbols = ['₿','Ξ','◎','◆','$'];
      const symbolCount = Math.min(10, Math.floor(width / 240));
      for (let i = 0; i < symbolCount; i++) {
        floatingSymbols.push({
          char: symbols[i % symbols.length],
          x: Math.random() * width,
          y: Math.random() * height * 0.5,
          vx: (Math.random() - 0.5) * 0.02,
          vy: (Math.random() - 0.5) * 0.02,
          alpha: 0.06 + Math.random() * 0.06,
          size: 10 + Math.random() * 10
        });
      }

      // satellites placeholders (will orbit moon when available)
      for (let i = 0; i < 2; i++) satellites.push({ angle: Math.random() * Math.PI * 2, radius: 70 + Math.random() * 40, speed: 0.0006 + Math.random() * 0.0008, size: 2 + Math.random() * 2, blink: Math.random() * 3 });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    const time = Date.now() * 0.001;
    // read global theme vars (kept in CSS for smoothness)
    const cs = getComputedStyle(document.documentElement);
    const nebulaAlpha = parseFloat(cs.getPropertyValue('--nebula-alpha')) || 0.06;
    const starBrightness = parseFloat(cs.getPropertyValue('--star-brightness')) || 0.6;
    const particleEnergy = parseFloat(cs.getPropertyValue('--particle-energy')) || 0.5;
    // compute normalized scroll factor once per frame
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollNorm = (window.scrollY || document.documentElement.scrollTop) / docH;
    // nebula background layers (very soft, behind everything)
    if (!reducedMotion) {
      nebulaLayers.forEach((n, idx) => {
        // subtle movement + scroll parallax (different per layer)
        n.x += n.vx * (0.5 + idx * 0.2) + (scrollNorm - 0.5) * 12 * (idx + 1) * 0.03;
        n.y += n.vy * (0.4 + idx * 0.15);
        // wrap
        if (n.x < -n.r) n.x = width + n.r;
        if (n.x > width + n.r) n.x = -n.r;
        if (n.y < -n.r) n.y = height + n.r;
        if (n.y > height + n.r) n.y = -n.r;

        const g = ctx.createRadialGradient(n.x, n.y, n.r * 0.1, n.x, n.y, n.r);
        g.addColorStop(0, n.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.max(0, n.alpha * nebulaAlpha * 1.6);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      });
    }
    stars.forEach((star, index) => {
      const twinkle = 0.45 + Math.sin(time * star.speed + index) * 0.35;
      ctx.beginPath();
      // brightness influenced by global star brightness
      const b = Math.min(1, star.alpha * twinkle * (0.7 + starBrightness * 0.6));
      ctx.fillStyle = `rgba(255,255,255,${b})`;
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy * (0.6 + particleEnergy * 0.8);
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 90%, 70%, ${0.45 + particleEnergy * 0.4})`;
      ctx.shadowBlur = 12 * (0.6 + particleEnergy);
      ctx.shadowColor = `hsla(${p.hue}, 90%, 70%, ${0.38 + particleEnergy * 0.4})`;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // floating symbols (soft glowing glyphs)
    if (!reducedMotion) {
      ctx.save();
      ctx.font = '14px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      floatingSymbols.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;
        if (s.y < 0) s.y = height * 0.5;
        if (s.y > height * 0.5) s.y = 0;
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = 'rgba(180,230,255,0.16)';
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(0,240,216,0.12)';
        ctx.fillText(s.char, s.x, s.y);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      });
      ctx.restore();
    }

    // shooting stars (max 3 concurrently)
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      const life = (Date.now() - s.t) / s.duration;
      if (life >= 1) {
        shootingStars.splice(i, 1);
        continue;
      }
      // position along path
      const cx = s.x + s.vx * (Date.now() - s.t);
      const cy = s.y + s.vy * (Date.now() - s.t);
      const tailLen = s.len;
      // draw tail
      const grd = ctx.createLinearGradient(cx - s.vx * tailLen, cy - s.vy * tailLen, cx, cy);
      grd.addColorStop(0, `rgba(255,255,255,0)`);
      grd.addColorStop(0.6, `rgba(0,240,216,0.18)`);
      grd.addColorStop(1, `rgba(255,255,255,${0.9 * (1 - life)})`);
      ctx.strokeStyle = grd;
      ctx.lineWidth = s.size;
      ctx.beginPath();
      ctx.moveTo(cx - s.vx * tailLen, cy - s.vy * tailLen);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      // core
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${1 - life})`;
      ctx.arc(cx, cy, s.size * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // satellites orbiting moon
    if (!reducedMotion) {
      // compute moon center
      const moonEl = document.querySelector('.moon');
      if (moonEl) moonRect = moonEl.getBoundingClientRect();
      satellites.forEach((sat) => {
        sat.angle += sat.speed * 16;
        const cx = (moonRect ? (moonRect.left + moonRect.width / 2) : (width * 0.7));
        const cy = (moonRect ? (moonRect.top + moonRect.height / 2) : (height * 0.28));
        const x = cx + Math.cos(sat.angle) * sat.radius;
        const y = cy + Math.sin(sat.angle) * sat.radius;
        // blink
        const blinkOn = Math.sin(time * 2 + sat.blink) > 0.6;
        ctx.beginPath();
        ctx.fillStyle = blinkOn ? 'rgba(255,255,255,0.9)' : 'rgba(200,220,255,0.6)';
        ctx.arc(x, y, sat.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // rockets
    for (let r = rockets.length - 1; r >= 0; r--) {
      const rocket = rockets[r];
      const t = (Date.now() - rocket.t) / rocket.duration;
      if (t >= 1) {
        rockets.splice(r, 1);
        continue;
      }
      const px = rocket.x0 + (rocket.x1 - rocket.x0) * t;
      const py = rocket.y0 + (rocket.y1 - rocket.y0) * t - (Math.sin(t * Math.PI) * 60);
      // exhaust
      ctx.beginPath();
      const g2 = ctx.createLinearGradient(px, py, px, py + 40);
      g2.addColorStop(0, 'rgba(255,200,120,0.9)');
      g2.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.fillStyle = g2;
      ctx.globalAlpha = 0.6 * (1 - t);
      ctx.fillRect(px - 2, py + 6, 4, 24 * (1 - t));
      ctx.globalAlpha = 1;
      // rocket body
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // bursts (temporary star bursts for click feedback)
    for (let b = bursts.length - 1; b >= 0; b--) {
      const burst = bursts[b];
      const t = (Date.now() - burst.t) / burst.duration;
      if (t >= 1) { bursts.splice(b, 1); continue; }
      burst.particles.forEach((bp) => {
        const bx = bp.x + bp.vx * t * 60;
        const by = bp.y + bp.vy * t * 60;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${1 - t})`;
        ctx.arc(bx, by, bp.r * (1 - t), 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // distant earth in upper-right (very subtle)
    const earthR = Math.min(46, Math.max(24, Math.min(width, height) * 0.06));
    earthAngle += (1 / (480 + Math.random() * 120)) * 2 * Math.PI * 0.016; // extremely slow
    const ex = width - earthR - 28;
    const ey = 36 + earthR * 0.2;
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.translate(ex, ey);
    ctx.rotate(earthAngle * 0.0001 + (Math.sin(time * 0.03) * 0.0005));
    const gE = ctx.createRadialGradient(0, 0, earthR * 0.2, 0, 0, earthR);
    gE.addColorStop(0, 'rgba(120,180,255,0.9)');
    gE.addColorStop(0.6, 'rgba(20,50,110,0.6)');
    gE.addColorStop(1, 'rgba(5,8,20,0.0)');
    ctx.fillStyle = gE;
    ctx.beginPath();
    ctx.arc(0, 0, earthR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    rafId = requestAnimationFrame(animate);
  }
    // spawn shooting stars periodically (4-8s), max 3 concurrently
    function scheduleShootingStar() {
      if (reducedMotion) return;
      const delay = 4000 + Math.random() * 4000;
      setTimeout(() => {
        if (shootingStars.length < 3) spawnShootingStar();
        scheduleShootingStar();
      }, delay);
    }

    function spawnShootingStar() {
      const size = 1 + Math.random() * 1.6;
      const startX = Math.random() * width * 0.9; // upper half
      const startY = Math.random() * height * 0.35 + 10;
      const speed = 0.12 + Math.random() * 0.18; // pixels per ms
      const angle = Math.PI / 6; // down-right
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const len = 80 + Math.random() * 160;
      shootingStars.push({ x: startX, y: startY, vx, vy, size, len, t: Date.now(), duration: 800 + Math.random() * 600 });
    }

    // spawn rockets occasionally (25-45s)
    function scheduleRockets() {
      if (reducedMotion) return;
      const delay = 25000 + Math.random() * 20000;
      setTimeout(() => {
        spawnRocket();
        scheduleRockets();
      }, delay);
    }

    function spawnRocket() {
      const moonEl = document.querySelector('.moon');
      const mrect = moonEl ? moonEl.getBoundingClientRect() : { left: width * 0.7, top: height * 0.2, width: 40, height: 40 };
      const x0 = 20;
      const y0 = height - 40;
      const x1 = mrect.left + mrect.width / 2;
      const y1 = mrect.top + mrect.height / 2;
      rockets.push({ x0, y0, x1, y1, t: Date.now(), duration: 3000 + Math.random() * 1200 });
    }

    function spawnBurst(x, y, count = 14) {
      const parts = [];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 1 + Math.random() * 2.6;
        parts.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 1 + Math.random() * 2 });
      }
      bursts.push({ t: Date.now(), duration: 600, particles: parts });
    }

    // expose minimal API
    window.MOMBULL_PARTICLES = {
      spawnRocket: spawnRocket,
      spawnShootingStar: spawnShootingStar,
      spawnBurst: spawnBurst
    };

    window.addEventListener('resize', resize);
    resize();
    animate();
    scheduleShootingStar();
    scheduleRockets();
})();
