/* ============================================================================
 * Osito Drone Studio (2141 Mission St, Suite 201) — WebGL Micro-Drone Raceway
 * Sunlit White-Oak Hardwood Loft Floor + Anodized Aluminum Gates + 2 CUB-75s
 * Asymmetric camera framing for clean left-anchored editorial typography.
 * ============================================================================ */
(function() {
  'use strict';

  var canvas = document.getElementById('osito-webgl-stage');
  if (!canvas || typeof window.THREE === 'undefined') {
    if (document.body) document.body.setAttribute('data-webgl', 'fallback');
    return;
  }

  var THREE = window.THREE;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    if (document.body) document.body.setAttribute('data-webgl', 'fallback');
    return;
  }

  if (!renderer || !renderer.getContext()) {
    if (document.body) document.body.setAttribute('data-webgl', 'fallback');
    return;
  }

  document.body.setAttribute('data-webgl', 'active');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9b3a8);
  scene.fog = new THREE.FogExp2(0xc4beb3, 0.009);

  var camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 120);
  camera.position.set(-4.2, 1.85, 11.2);

  var maxAniso = 4;
  try {
    maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  } catch (e) {}

  // --------------------------------------------------------------------------
  // 1. Procedural Satin White-Oak Hardwood Loft Floor (Diffuse + Bump)
  // --------------------------------------------------------------------------
  function buildHardwoodTextures() {
    var size = 1024;
    var diffCanvas = document.createElement('canvas');
    diffCanvas.width = size;
    diffCanvas.height = size;
    var ctx = diffCanvas.getContext('2d');

    var bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    var bctx = bumpCanvas.getContext('2d');

    ctx.fillStyle = '#b5804f';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, size, size);

    var rows = 8;
    var plankH = size / rows;
    var seed = 2141;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    var palette = [
      [199, 149, 99],
      [181, 128, 79],
      [210, 165, 116],
      [159, 109, 63],
      [188, 138, 88]
    ];

    for (var r = 0; r < rows; r++) {
      var y = r * plankH;
      var x = -Math.floor(rand() * 240);
      while (x < size) {
        var w = 260 + Math.floor(rand() * 260);
        var col = palette[Math.floor(rand() * palette.length)];
        var toneShift = Math.floor((rand() - 0.5) * 16);
        var rr = Math.min(255, Math.max(0, col[0] + toneShift));
        var gg = Math.min(255, Math.max(0, col[1] + Math.floor(toneShift * 0.78)));
        var bb = Math.min(255, Math.max(0, col[2] + Math.floor(toneShift * 0.55)));

        ctx.fillStyle = 'rgb(' + rr + ',' + gg + ',' + bb + ')';
        ctx.fillRect(x, y, w, plankH);

        var bVal = 132 + Math.floor((rand() - 0.5) * 24);
        bctx.fillStyle = 'rgb(' + bVal + ',' + bVal + ',' + bVal + ')';
        bctx.fillRect(x, y, w, plankH);

        // Subtle organic wood grain
        for (var g = 0; g < 44; g++) {
          var gy = y + 3 + rand() * (plankH - 6);
          var gh = 0.8 + rand() * 1.8;
          var dark = rand() > 0.35;
          ctx.fillStyle = dark ? 'rgba(72, 42, 18, 0.12)' : 'rgba(244, 212, 168, 0.10)';
          ctx.beginPath();
          ctx.moveTo(x + 2, gy);
          var midX = x + w * 0.5;
          var bend = (rand() - 0.5) * 4;
          ctx.quadraticCurveTo(midX, gy + bend, x + w - 2, gy);
          ctx.lineTo(x + w - 2, gy + gh);
          ctx.quadraticCurveTo(midX, gy + bend + gh, x + 2, gy + gh);
          ctx.closePath();
          ctx.fill();

          bctx.fillStyle = dark ? 'rgba(100,100,100,0.22)' : 'rgba(166,166,166,0.16)';
          bctx.fillRect(x + 2, gy, w - 4, 1);
        }

        // Crisp bevel seams
        ctx.fillStyle = 'rgba(42, 24, 10, 0.55)';
        ctx.fillRect(x, y, w, 1.8);
        ctx.fillRect(x, y, 1.8, plankH);

        bctx.fillStyle = '#262626';
        bctx.fillRect(x, y, w, 2);
        bctx.fillRect(x, y, 2, plankH);

        x += w;
      }
    }

    var diffTex = new THREE.CanvasTexture(diffCanvas);
    diffTex.wrapS = THREE.RepeatWrapping;
    diffTex.wrapT = THREE.RepeatWrapping;
    diffTex.repeat.set(14, 14);
    diffTex.anisotropy = maxAniso;
    diffTex.encoding = THREE.sRGBEncoding;

    var bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(14, 14);
    bumpTex.anisotropy = maxAniso;

    return { map: diffTex, bumpMap: bumpTex };
  }

  var woodTex = buildHardwoodTextures();
  var floorMat = new THREE.MeshStandardMaterial({
    map: woodTex.map,
    bumpMap: woodTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.28,
    metalness: 0.06
  });
  var floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  scene.add(floorMesh);

  // --------------------------------------------------------------------------
  // 2. Mission District Loft Architecture (Steel Beams, Daylight Windows, Net)
  // --------------------------------------------------------------------------
  var loftGroup = new THREE.Group();
  var beamMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, roughness: 0.65, metalness: 0.35 });
  for (var bz = -16; bz <= 16; bz += 8) {
    var beam = new THREE.Mesh(new THREE.BoxGeometry(34, 0.26, 0.30), beamMat);
    beam.position.set(0, 5.9, bz);
    loftGroup.add(beam);
  }

  // Studio shell: warm plaster walls + ceiling so the room reads bright and daylit
  var wallMat = new THREE.MeshStandardMaterial({ color: 0xc9c2b6, roughness: 0.95, metalness: 0.0 });
  var ceilMat = new THREE.MeshStandardMaterial({ color: 0xd9d4cb, roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide });
  var WALL_H = 6.4;

  var westWall = new THREE.Mesh(new THREE.PlaneGeometry(29.8, WALL_H), wallMat);
  westWall.position.set(-15.05, WALL_H / 2, 0);
  westWall.rotation.y = Math.PI / 2;
  loftGroup.add(westWall);

  var eastWall = new THREE.Mesh(new THREE.PlaneGeometry(29.8, WALL_H), wallMat);
  eastWall.position.set(15.05, WALL_H / 2, 0);
  eastWall.rotation.y = -Math.PI / 2;
  loftGroup.add(eastWall);

  var southWall = new THREE.Mesh(new THREE.PlaneGeometry(30.2, WALL_H), wallMat);
  southWall.position.set(0, WALL_H / 2, 14.5);
  southWall.rotation.y = Math.PI;
  loftGroup.add(southWall);

  var ceiling = new THREE.Mesh(new THREE.PlaneGeometry(30.2, 29.8), ceilMat);
  ceiling.position.set(0, WALL_H, 0);
  ceiling.rotation.x = Math.PI / 2;
  loftGroup.add(ceiling);

  // North (Mission St) wall with three big daylight windows
  var WIN_W = 4.4, WIN_H = 3.6, WIN_Y0 = 1.0;
  var WIN_X = [-8, 0, 8];
  var northShape = new THREE.Shape();
  northShape.moveTo(-15.1, 0);
  northShape.lineTo(15.1, 0);
  northShape.lineTo(15.1, WALL_H);
  northShape.lineTo(-15.1, WALL_H);
  northShape.lineTo(-15.1, 0);
  WIN_X.forEach(function(cx) {
    var hole = new THREE.Path();
    hole.moveTo(cx - WIN_W / 2, WIN_Y0);
    hole.lineTo(cx - WIN_W / 2, WIN_Y0 + WIN_H);
    hole.lineTo(cx + WIN_W / 2, WIN_Y0 + WIN_H);
    hole.lineTo(cx + WIN_W / 2, WIN_Y0);
    hole.lineTo(cx - WIN_W / 2, WIN_Y0);
    northShape.holes.push(hole);
  });
  var northWall = new THREE.Mesh(new THREE.ShapeGeometry(northShape), wallMat);
  northWall.position.set(0, 0, -14.9);
  loftGroup.add(northWall);

  // Street view outside: a big leafy street tree and colorful buildings across Mission St
  function streetViewTexture() {
    var SW = 2048, SH = 560;
    var c = document.createElement('canvas');
    c.width = SW;
    c.height = SH;
    var g = c.getContext('2d');
    var seed = 2141;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var sky = g.createLinearGradient(0, 0, 0, SH);
    sky.addColorStop(0, '#9fd3f5');
    sky.addColorStop(0.6, '#dcefff');
    sky.addColorStop(1, '#f4f7fb');
    g.fillStyle = sky;
    g.fillRect(0, 0, SW, SH);
    g.fillStyle = 'rgba(255,255,255,0.8)';
    [[260, 70], [900, 50], [1500, 90], [1850, 60]].forEach(function(cl) {
      for (var k = 0; k < 4; k++) { g.beginPath(); g.ellipse(cl[0] + k * 46, cl[1] + (k % 2) * 8, 60, 22, 0, 0, Math.PI * 2); g.fill(); }
    });
    // Buildings across the street
    var palette = ['#e9c46a', '#f4a261', '#e76f51', '#a8dadc', '#cdb4db', '#ffcad4', '#b7e4c7', '#ddbea9', '#f1faee'];
    var x = -20;
    while (x < SW) {
      var bw = 170 + Math.floor(rnd() * 140);
      var bh = 260 + Math.floor(rnd() * 200);
      var top = SH - 90 - bh;
      g.fillStyle = palette[Math.floor(rnd() * palette.length)];
      g.fillRect(x, top, bw, bh);
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.fillRect(x, top, bw, 14);
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.fillRect(x - 4, top - 6, bw + 8, 8);
      for (var wy = top + 34; wy < SH - 170; wy += 70) {
        for (var wx2 = x + 18; wx2 < x + bw - 40; wx2 += 52) {
          g.fillStyle = '#4a6b8a';
          g.fillRect(wx2, wy, 30, 44);
          g.fillStyle = 'rgba(255,255,255,0.45)';
          g.fillRect(wx2 + 3, wy + 3, 10, 38);
          g.fillStyle = '#ffffff';
          g.fillRect(wx2 - 3, wy + 44, 36, 4);
        }
      }
      g.fillStyle = '#3d405b';
      g.fillRect(x + 12, SH - 160, bw - 24, 70);
      g.fillStyle = ['#ef476f', '#118ab2', '#06d6a0', '#ffd166'][Math.floor(rnd() * 4)];
      g.fillRect(x + 8, SH - 178, bw - 16, 20);
      x += bw + 6;
    }
    // Sidewalk, street, parked cars
    g.fillStyle = '#b8b2a7';
    g.fillRect(0, SH - 90, SW, 30);
    g.fillStyle = '#6c6f75';
    g.fillRect(0, SH - 60, SW, 60);
    g.fillStyle = '#f2e8cf';
    for (var dsh = 0; dsh < SW; dsh += 120) g.fillRect(dsh, SH - 32, 60, 5);
    [[300, '#c1121f'], [1180, '#264653'], [1720, '#e9c46a']].forEach(function(car) {
      g.fillStyle = car[1];
      g.fillRect(car[0], SH - 78, 170, 34);
      g.fillRect(car[0] + 30, SH - 102, 100, 26);
      g.fillStyle = '#222';
      g.beginPath(); g.arc(car[0] + 36, SH - 42, 14, 0, Math.PI * 2); g.arc(car[0] + 134, SH - 42, 14, 0, Math.PI * 2); g.fill();
    });
    // Big street tree right outside (centered behind the left/middle windows) + a smaller one
    function treeAt(tx, scale) {
      g.fillStyle = '#6b5a45';
      g.beginPath();
      g.moveTo(tx - 22 * scale, SH);
      g.lineTo(tx - 14 * scale, SH - 260 * scale);
      g.lineTo(tx + 14 * scale, SH - 260 * scale);
      g.lineTo(tx + 22 * scale, SH);
      g.fill();
      g.strokeStyle = '#6b5a45';
      g.lineWidth = 14 * scale;
      g.beginPath();
      g.moveTo(tx, SH - 240 * scale); g.lineTo(tx - 140 * scale, SH - 380 * scale);
      g.moveTo(tx, SH - 250 * scale); g.lineTo(tx + 150 * scale, SH - 400 * scale);
      g.stroke();
      var greens = ['#2d6a4f', '#40916c', '#52b788', '#74c69d', '#1b4332'];
      for (var lf = 0; lf < 260; lf++) {
        var ang = rnd() * Math.PI * 2;
        var rad = Math.sqrt(rnd()) * 330 * scale;
        var lx = tx + Math.cos(ang) * rad * 1.25;
        var ly = SH - 420 * scale + Math.sin(ang) * rad * 0.62;
        g.fillStyle = greens[Math.floor(rnd() * greens.length)];
        g.globalAlpha = 0.85;
        g.beginPath();
        g.arc(lx, ly, (26 + rnd() * 34) * scale, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    treeAt(720, 1.15);
    treeAt(1700, 0.6);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = maxAniso;
    return tex;
  }
  var streetTex = streetViewTexture();
  var mullionMat = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.5, metalness: 0.4 });
  var sillMat = new THREE.MeshStandardMaterial({ color: 0xece7de, roughness: 0.8 });
  var shaftTex = (function() {
    var sc = document.createElement('canvas');
    sc.width = 16;
    sc.height = 256;
    var sg = sc.getContext('2d');
    var gr = sg.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    sg.fillStyle = gr;
    sg.fillRect(0, 0, 16, 256);
    return new THREE.CanvasTexture(sc);
  })();

  WIN_X.forEach(function(cx, wi) {
    // One continuous street panorama across the three windows
    var viewTex = streetTex.clone();
    viewTex.needsUpdate = true;
    viewTex.repeat.set(1 / 3, 1);
    viewTex.offset.set(wi / 3, 0);
    var view = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, WIN_H), new THREE.MeshBasicMaterial({ map: viewTex, toneMapped: false, fog: false }));
    view.position.set(cx, WIN_Y0 + WIN_H / 2, -15.3);
    loftGroup.add(view);

    // Black steel window grid
    var fy = WIN_Y0 + WIN_H / 2;
    [[-WIN_W / 2, WIN_H + 0.12, 0.1], [WIN_W / 2, WIN_H + 0.12, 0.1], [0, WIN_H, 0.05], [-WIN_W / 4, WIN_H, 0.04], [WIN_W / 4, WIN_H, 0.04]].forEach(function(m) {
      var mv = new THREE.Mesh(new THREE.BoxGeometry(m[2], m[1], 0.08), mullionMat);
      mv.position.set(cx + m[0], fy, -14.95);
      loftGroup.add(mv);
    });
    [WIN_Y0, WIN_Y0 + WIN_H, WIN_Y0 + WIN_H * 0.5, WIN_Y0 + WIN_H * 0.78].forEach(function(hy, hi) {
      var mh = new THREE.Mesh(new THREE.BoxGeometry(WIN_W + 0.1, hi < 2 ? 0.1 : 0.04, 0.08), mullionMat);
      mh.position.set(cx, hy, -14.95);
      loftGroup.add(mh);
    });
    var sill = new THREE.Mesh(new THREE.BoxGeometry(WIN_W + 0.4, 0.06, 0.32), sillMat);
    sill.position.set(cx, WIN_Y0 - 0.03, -14.78);
    loftGroup.add(sill);

    // Soft daylight shaft and a bright patch of sun on the floor
    var shaft = new THREE.Mesh(
      new THREE.PlaneGeometry(WIN_W * 0.95, 7.5),
      new THREE.MeshBasicMaterial({ map: shaftTex, color: 0xfff4dc, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })
    );
    shaft.position.set(cx, 2.4, -11.9);
    shaft.rotation.x = -1.05;
    loftGroup.add(shaft);
    var patch = new THREE.Mesh(
      new THREE.PlaneGeometry(WIN_W * 1.05, 4.6),
      new THREE.MeshBasicMaterial({ map: shaftTex, color: 0xfff1d0, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    );
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(cx, 0.007, -12.5);
    loftGroup.add(patch);
  });

  // Restrained architectural netting grid
  var netGridMat = new THREE.LineBasicMaterial({ color: 0x8e93da, transparent: true, opacity: 0.10 });
  function addNetWall(w, h, x, y, z, rotY) {
    var cols = Math.floor(w / 1.4);
    var rows = Math.floor(h / 1.1);
    var pts = [];
    for (var c = 0; c <= cols; c++) {
      var lx = -w / 2 + (c / cols) * w;
      pts.push(lx, -h / 2, 0, lx, h / 2, 0);
    }
    for (var r = 0; r <= rows; r++) {
      var ly = -h / 2 + (r / rows) * h;
      pts.push(-w / 2, ly, 0, w / 2, ly, 0);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    var lines = new THREE.LineSegments(geo, netGridMat);
    lines.position.set(x, y, z);
    lines.rotation.y = rotY;
    loftGroup.add(lines);
  }
  addNetWall(30, 5.2, 0, 2.6, -14.4, 0);
  addNetWall(30, 5.2, 0, 2.6, 14.4, 0);
  addNetWall(29, 5.2, -15, 2.6, 0, Math.PI / 2);
  addNetWall(29, 5.2, 15, 2.6, 0, Math.PI / 2);
  scene.add(loftGroup);

  // --------------------------------------------------------------------------
  // 3. Sunlit Studio Lighting (Warm Daylight Key + Cool Sky Fill)
  // --------------------------------------------------------------------------
  var hemiLight = new THREE.HemisphereLight(0xf2f4fb, 0x8a6a48, 1.45);
  scene.add(hemiLight);

  var dirLight = new THREE.DirectionalLight(0xfff2dc, 1.55);
  dirLight.position.set(7, 12, 9);
  scene.add(dirLight);

  // Daylight pouring in from the three Mission St windows
  var windowLight = new THREE.DirectionalLight(0xfff6e6, 0.9);
  windowLight.position.set(0, 7, -24);
  scene.add(windowLight);

  var fillLight = new THREE.DirectionalLight(0x9ea5e8, 0.55);
  fillLight.position.set(-10, 7, -8);
  scene.add(fillLight);

  // --------------------------------------------------------------------------
  // 3b. San Francisco Wall Art (12 original flat-poster paintings, picture-lit)
  // --------------------------------------------------------------------------
  var ART_W = 1024, ART_H = 768;

  function drawSfArt(g, kind) {
    var W = ART_W, H = ART_H;
    function sky(stops) {
      var gr = g.createLinearGradient(0, 0, 0, H);
      for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    }
    function rect(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    function poly(pts, col) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(pts[0], pts[1]);
      for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.closePath();
      g.fill();
    }
    function circle(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    function fogBank(y, alpha) {
      g.fillStyle = 'rgba(244,239,230,' + alpha + ')';
      for (var f = 0; f < 10; f++) { g.beginPath(); g.ellipse(f * 115, y + (f % 2) * 14, 125, 36, 0, 0, Math.PI * 2); g.fill(); }
    }
    var seed = kind.length * 977;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    if (kind === 'bridge') {
      sky([[0, '#2b1f4f'], [0.45, '#e2674a'], [0.7, '#f5b256'], [1, '#f5b256']]);
      circle(760, 400, 70, '#f9d58b');
      rect(0, 470, W, H - 470, '#3d5a80');
      poly([0, 470, 0, 360, 120, 345, 230, 470], '#4a3a5c');
      var red = '#c0362c';
      [300, 720].forEach(function(x) {
        rect(x - 16, 150, 12, 360, red); rect(x + 4, 150, 12, 360, red);
        rect(x - 18, 190, 36, 10, red); rect(x - 18, 270, 36, 10, red); rect(x - 18, 350, 36, 10, red);
      });
      rect(0, 455, W, 16, red);
      g.strokeStyle = red; g.lineWidth = 6;
      g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(150, 440, 300, 155); g.quadraticCurveTo(510, 470, 720, 155); g.quadraticCurveTo(870, 440, W, 300); g.stroke();
      fogBank(500, 0.75);
    } else if (kind === 'ladies') {
      sky([[0, '#8ecae6'], [1, '#e8f4fa']]);
      [[560, 300, 60], [630, 250, 50], [690, 320, 70], [770, 270, 40], [820, 330, 80]].forEach(function(b) { rect(b[0], b[1], b[2], 500 - b[1], '#9aa7b8'); });
      poly([905, 500, 935, 200, 965, 500], '#9aa7b8');
      g.fillStyle = '#6a994e'; g.beginPath(); g.moveTo(0, 520); g.quadraticCurveTo(512, 440, W, 520); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      var colors = ['#f2a7b3', '#a8dadc', '#f6d186', '#b8a1d9', '#9fd8a8', '#f4a261'];
      for (var i2 = 0; i2 < 6; i2++) {
        var x0 = 40 + i2 * 160, y0 = 470 + i2 * 18;
        rect(x0, y0 - 180, 150, 230, colors[i2]);
        poly([x0 - 6, y0 - 180, x0 + 75, y0 - 260, x0 + 156, y0 - 180], colors[i2]);
        rect(x0 + 18, y0 - 150, 34, 50, '#2b2d42'); rect(x0 + 98, y0 - 150, 34, 50, '#2b2d42');
        rect(x0 + 18, y0 - 80, 34, 50, '#2b2d42'); rect(x0 + 60, y0 - 30, 30, 80, '#5c3d2e');
        rect(x0, y0 - 186, 150, 8, '#ffffff');
      }
    } else if (kind === 'skyline') {
      sky([[0, '#0b1026'], [0.7, '#232a68'], [1, '#303885']]);
      g.fillStyle = '#ffffff';
      for (var st = 0; st < 90; st++) { g.globalAlpha = 0.3 + rnd() * 0.6; g.fillRect(rnd() * W, rnd() * 300, 2, 2); }
      g.globalAlpha = 1;
      [[40, 380, 90], [140, 330, 70], [220, 400, 110], [560, 360, 80], [650, 300, 90], [760, 390, 100], [880, 340, 70]].forEach(function(b) {
        rect(b[0], b[1], b[2], 600 - b[1], '#161a36');
        g.fillStyle = 'rgba(245,178,86,0.8)';
        for (var wy = b[1] + 14; wy < 590; wy += 22) for (var wx = b[0] + 10; wx < b[0] + b[2] - 10; wx += 18) if (rnd() > 0.45) g.fillRect(wx, wy, 8, 10);
      });
      poly([330, 600, 390, 120, 450, 600], '#1d2244');
      g.fillStyle = '#1d2244'; g.beginPath(); g.moveTo(460, 600); g.quadraticCurveTo(460, 150, 500, 110); g.quadraticCurveTo(540, 150, 540, 600); g.closePath(); g.fill();
      rect(0, 600, W, H - 600, '#0b1026');
      for (var bl = 0; bl < W; bl += 14) {
        g.strokeStyle = 'rgba(244,239,230,' + (0.25 + 0.5 * Math.abs(Math.sin(bl * 0.05))) + ')'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(bl, 640 - bl * 0.03); g.lineTo(bl + 40, 560); g.stroke();
      }
    } else if (kind === 'cablecar') {
      sky([[0, '#f6c28b'], [1, '#fbe3c4']]);
      rect(0, 300, W, 90, '#5fa8d3');
      poly([0, H, 0, 520, W, 300, W, H], '#b5838d');
      poly([0, H, 0, 600, W, 380, W, H], '#6d6875');
      g.strokeStyle = '#3a3a3a'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, 640); g.lineTo(W, 420); g.moveTo(0, 690); g.lineTo(W, 470); g.stroke();
      g.save(); g.translate(470, 540); g.rotate(-0.21);
      rect(-170, -140, 340, 150, '#a4161a'); rect(-176, -160, 352, 26, '#e5c07b');
      for (var wi = 0; wi < 5; wi++) rect(-150 + wi * 62, -120, 46, 56, '#f8edeb');
      rect(-170, -40, 340, 14, '#e5c07b');
      circle(-110, 14, 18, '#222'); circle(110, 14, 18, '#222');
      g.fillStyle = '#e5c07b'; g.font = 'bold 26px Georgia'; g.fillText('POWELL & HYDE', -100, -142);
      g.restore();
    } else if (kind === 'palace') {
      // Palace of Fine Arts rotunda reflected in the lagoon
      sky([[0, '#ffd6a5'], [0.55, '#fdffb6'], [1, '#caffbf']]);
      rect(0, 470, W, H - 470, '#7fb7be');
      [[120, 300], [880, 300]].forEach(function(p) { rect(p[0] - 50, p[1], 100, 170, '#c9a27e'); });
      for (var col = 0; col < 8; col++) rect(330 + col * 48, 300, 18, 170, '#d9b48f');
      rect(320, 280, 390, 26, '#c9a27e');
      g.fillStyle = '#b5835a'; g.beginPath(); g.arc(515, 280, 150, Math.PI, 0); g.fill();
      rect(495, 110, 40, 30, '#b5835a');
      g.globalAlpha = 0.35; g.save(); g.translate(0, 940); g.scale(1, -1);
      g.fillStyle = '#b5835a'; g.beginPath(); g.arc(515, 280, 150, Math.PI, 0); g.fill();
      for (var col2 = 0; col2 < 8; col2++) rect(330 + col2 * 48, 300, 18, 170, '#d9b48f');
      g.restore(); g.globalAlpha = 1;
      circle(200, 560, 26, '#ffffff'); circle(230, 548, 12, '#ffffff');
      rect(0, 450, 260, 30, '#52796f'); rect(780, 450, 244, 30, '#52796f');
    } else if (kind === 'coit') {
      // Coit Tower on Telegraph Hill with the wild parrots
      sky([[0, '#90e0ef'], [1, '#caf0f8']]);
      g.fillStyle = '#2d6a4f'; g.beginPath(); g.moveTo(0, H); g.quadraticCurveTo(480, 280, W, H); g.fill();
      g.fillStyle = '#40916c'; g.beginPath(); g.moveTo(0, H); g.quadraticCurveTo(300, 520, 700, H); g.fill();
      rect(470, 170, 90, 260, '#f1e3d3');
      for (var fl = 0; fl < 6; fl++) rect(478 + fl * 14, 180, 6, 240, '#e0cbb3');
      rect(460, 150, 110, 24, '#e0cbb3'); rect(462, 420, 106, 22, '#d4bfa5');
      [[250, 180, 0.4], [700, 240, -0.3], [820, 150, 0.2], [180, 300, -0.2]].forEach(function(p) {
        g.save(); g.translate(p[0], p[1]); g.rotate(p[2]);
        g.fillStyle = '#38b000'; g.beginPath(); g.ellipse(0, 0, 34, 14, 0, 0, Math.PI * 2); g.fill();
        poly([-30, 0, -70, -18, -66, 6], '#38b000');
        circle(30, -4, 10, '#d00000'); poly([0, -6, -14, -36, -24, -4], '#70e000');
        g.restore();
      });
    } else if (kind === 'lombard') {
      // Lombard Street switchbacks lined with hydrangeas
      sky([[0, '#bde0fe'], [1, '#e7f1ff']]);
      poly([0, 260, W, 120, W, H, 0, H], '#95d5b2');
      g.strokeStyle = '#b56576'; g.lineWidth = 46; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(560, 150);
      for (var zz = 0; zz < 6; zz++) g.lineTo(zz % 2 === 0 ? 300 : 720, 210 + zz * 95);
      g.lineTo(480, H); g.stroke();
      for (var fp = 0; fp < 70; fp++) {
        var fx = 220 + rnd() * 580, fy = 180 + rnd() * 560;
        circle(fx, fy, 10 + rnd() * 8, ['#ff70a6', '#ff9770', '#c77dff', '#ffd670'][fp % 4]);
      }
      [[60, 300], [860, 200]].forEach(function(h) { rect(h[0], h[1], 120, 160, '#ffe5ec'); poly([h[0] - 8, h[1], h[0] + 60, h[1] - 50, h[0] + 128, h[1]], '#9d4edd'); });
    } else if (kind === 'alcatraz') {
      // Alcatraz Island at dusk with the lighthouse beam
      sky([[0, '#1b263b'], [0.6, '#778da9'], [1, '#e0b1cb']]);
      rect(0, 470, W, H - 470, '#415a77');
      poly([200, 470, 290, 380, 720, 360, 830, 470], '#2b2d42');
      rect(380, 300, 260, 70, '#8d99ae');
      for (var cw = 0; cw < 9; cw++) rect(392 + cw * 28, 316, 12, 20, '#2b2d42');
      rect(660, 230, 22, 140, '#edf2f4');
      circle(671, 228, 14, '#ffe066');
      g.fillStyle = 'rgba(255,224,102,0.22)'; g.beginPath(); g.moveTo(671, 228); g.lineTo(W, 150); g.lineTo(W, 300); g.closePath(); g.fill();
      for (var rp = 0; rp < 30; rp++) rect(rnd() * W, 500 + rnd() * 250, 40, 2, 'rgba(224,177,203,0.45)');
    } else if (kind === 'ferry') {
      // Ferry Building clock tower on the Embarcadero
      sky([[0, '#ffafcc'], [1, '#ffc8dd']]);
      rect(0, 520, W, H - 520, '#5390d9');
      rect(120, 400, 780, 130, '#f1dca7');
      for (var ar = 0; ar < 12; ar++) { g.fillStyle = '#cfb77d'; g.beginPath(); g.arc(160 + ar * 62, 470, 22, Math.PI, 0); g.fill(); rect(138 + ar * 62, 470, 44, 50, '#cfb77d'); }
      rect(450, 150, 120, 260, '#f1dca7');
      poly([440, 150, 510, 70, 580, 150], '#cfb77d');
      circle(510, 220, 34, '#ffffff'); g.strokeStyle = '#333'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(510, 220); g.lineTo(510, 196); g.moveTo(510, 220); g.lineTo(528, 226); g.stroke();
      rect(470, 280, 80, 10, '#cfb77d'); rect(470, 330, 80, 10, '#cfb77d');
      g.fillStyle = '#ffffff'; poly([700, 600, 900, 600, 870, 640, 730, 640], '#ffffff'); rect(760, 570, 80, 30, '#ffffff');
    } else if (kind === 'twinpeaks') {
      // Fog pouring over Twin Peaks at golden hour
      sky([[0, '#ffb703'], [0.5, '#fb8500'], [1, '#8338ec']]);
      g.fillStyle = '#3a0ca3'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, 520); g.quadraticCurveTo(300, 260, 430, 420); g.quadraticCurveTo(560, 250, 760, 430); g.quadraticCurveTo(900, 520, W, 480); g.lineTo(W, H); g.fill();
      g.fillStyle = '#240046'; poly([0, H, 0, 640, W, 600, W, H], '#240046');
      fogBank(470, 0.55); fogBank(540, 0.4);
      g.fillStyle = 'rgba(255,214,10,0.9)';
      for (var cl = 0; cl < 120; cl++) g.fillRect(rnd() * W, 640 + rnd() * 120, 3, 3);
    } else if (kind === 'sealions') {
      // Sea lions lounging on the Pier 39 docks
      sky([[0, '#a9def9'], [1, '#e4c1f9']]);
      rect(0, 330, W, H - 330, '#4ea8de');
      [[60, 470, 380], [520, 520, 440]].forEach(function(d) { rect(d[0], d[1], d[2], 36, '#9c6644'); rect(d[0], d[1] + 36, d[2], 10, '#7f5539'); });
      [[120, 455], [210, 448], [310, 458], [590, 505], [700, 498], [820, 508]].forEach(function(s, i) {
        g.fillStyle = i % 2 ? '#6c584c' : '#a98467';
        g.beginPath(); g.ellipse(s[0], s[1], 52, 20, -0.15, 0, Math.PI * 2); g.fill();
        circle(s[0] + 44, s[1] - 18, 15, g.fillStyle);
        circle(s[0] + 50, s[1] - 22, 2.5, '#111');
      });
      for (var gl = 0; gl < 5; gl++) { g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); var gx2 = 150 + gl * 170, gy2 = 120 + (gl % 2) * 50; g.moveTo(gx2 - 20, gy2); g.quadraticCurveTo(gx2 - 10, gy2 - 12, gx2, gy2); g.quadraticCurveTo(gx2 + 10, gy2 - 12, gx2 + 20, gy2); g.stroke(); }
    } else {
      // 'mural': Mission District street-mural style sun, hills, and flowers
      sky([[0, '#ffbe0b'], [1, '#fb5607']]);
      circle(512, 330, 170, '#ff006e');
      for (var ray = 0; ray < 16; ray++) {
        var a = ray * Math.PI / 8;
        poly([512 + Math.cos(a) * 190, 330 + Math.sin(a) * 190, 512 + Math.cos(a + 0.12) * 300, 330 + Math.sin(a + 0.12) * 300, 512 + Math.cos(a - 0.12) * 300, 330 + Math.sin(a - 0.12) * 300], ray % 2 ? '#8338ec' : '#3a86ff');
      }
      g.fillStyle = '#06d6a0'; g.beginPath(); g.moveTo(0, H); g.quadraticCurveTo(260, 470, 520, H); g.fill();
      g.fillStyle = '#118ab2'; g.beginPath(); g.moveTo(400, H); g.quadraticCurveTo(760, 440, W, H); g.fill();
      for (var fl2 = 0; fl2 < 7; fl2++) {
        var cx = 90 + fl2 * 140, cy = 650 - (fl2 % 2) * 40;
        for (var pt = 0; pt < 6; pt++) circle(cx + Math.cos(pt) * 22, cy + Math.sin(pt) * 22, 16, '#ffffff');
        circle(cx, cy, 14, '#ffbe0b');
      }
    }

    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 14;
    g.strokeRect(7, 7, W - 14, H - 14);
  }

  // One texture per artwork (rendered at 768x576 to keep GPU memory modest), cached for reuse
  var artTexCache = {};
  function sfArtTexture(kind) {
    if (artTexCache[kind]) return artTexCache[kind];
    var c = document.createElement('canvas');
    c.width = 768;
    c.height = 576;
    var g = c.getContext('2d');
    g.scale(768 / ART_W, 576 / ART_H);
    drawSfArt(g, kind);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = maxAniso;
    artTexCache[kind] = tex;
    return tex;
  }

  // Portrait crop of a landscape artwork for the narrow spaces between windows
  function portraitTexture(kind, aspect) {
    var key = kind + '_p';
    if (artTexCache[key]) return artTexCache[key];
    var base = sfArtTexture(kind);
    var tex = base.clone();
    tex.needsUpdate = true;
    var frac = Math.min(1, aspect / (ART_W / ART_H));
    tex.repeat.set(frac, 1);
    tex.offset.set((1 - frac) / 2, 0);
    artTexCache[key] = tex;
    return tex;
  }

  var artFrameMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5, metalness: 0.3 });
  var fixtureMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.7 });
  var fixtureGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false });

  // Wash gradient: brightest at the top edge under the picture light
  var glowTexArt = (function() {
    var wc = document.createElement('canvas');
    wc.width = 64;
    wc.height = 128;
    var wg = wc.getContext('2d');
    var gr2 = wg.createRadialGradient(32, 0, 0, 32, 0, 128);
    gr2.addColorStop(0, 'rgba(255,255,255,1)');
    gr2.addColorStop(0.5, 'rgba(255,255,255,0.25)');
    gr2.addColorStop(1, 'rgba(255,255,255,0)');
    wg.fillStyle = gr2;
    wg.fillRect(0, 0, 64, 128);
    return new THREE.CanvasTexture(wc);
  })();
  var washMat = new THREE.MeshBasicMaterial({ map: glowTexArt, color: 0xffe3b3, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });

  // Lighting budget: only a handful of real spotlights; every piece gets a glowing picture-light bar + warm wash
  var artSpotBudget = 6;

  function addWallArt(kind, x, z, rotY, aw, ah, portrait) {
    var art = new THREE.Group();
    var tex = portrait ? portraitTexture(kind, aw / ah) : sfArtTexture(kind);
    var frame = new THREE.Mesh(new THREE.BoxGeometry(aw + 0.14, ah + 0.14, 0.06), artFrameMat);
    art.add(frame);
    var canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(aw, ah),
      new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.38, roughness: 0.85, fog: false, toneMapped: false })
    );
    canvasMesh.position.z = 0.032;
    art.add(canvasMesh);

    var barLen = Math.min(1.4, aw * 0.6);
    var arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.3), fixtureMat);
    arm.position.set(0, ah / 2 + 0.18, 0.15);
    art.add(arm);
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, barLen, 10), fixtureMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, ah / 2 + 0.18, 0.32);
    art.add(bar);
    var barGlow = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.1, 0.012, 0.03), fixtureGlowMat);
    barGlow.position.set(0, ah / 2 + 0.14, 0.34);
    art.add(barGlow);
    var wash = new THREE.Mesh(new THREE.PlaneGeometry(aw * 1.2, ah * 0.85), washMat);
    wash.position.set(0, ah * 0.2, 0.04);
    art.add(wash);

    if (artSpotBudget > 0) {
      artSpotBudget -= 1;
      var spot = new THREE.SpotLight(0xfff1d6, 2.2, 5.5, 0.62, 0.55, 1.4);
      spot.position.set(0, ah / 2 + 0.25, 0.75);
      var target = new THREE.Object3D();
      target.position.set(0, -0.1, 0);
      art.add(target);
      spot.target = target;
      art.add(spot);
    }

    art.position.set(x, 2.7, z);
    art.rotation.y = rotY;
    scene.add(art);
  }

  // Fill every wall. Most-visible pieces are listed first so they get the real spotlights.
  var LAND_W = 3.3, LAND_H = 2.45;
  // East wall (faces west) — seen in the Birthdays shot
  [['skyline', 5.5], ['cablecar', 10.5], ['ferry', 0.5], ['alcatraz', -4.5], ['sealions', -9.5], ['palace', -13.0]].forEach(function(a) {
    addWallArt(a[0], 14.85, a[1], -Math.PI / 2, LAND_W, LAND_H, false);
  });
  // West wall (faces east) — seen in the Stations and Sessions shots
  [['bridge', -9.0], ['ladies', -3.5], ['coit', 1.5], ['lombard', 6.5], ['twinpeaks', -13.0], ['mural', 11.0]].forEach(function(a) {
    addWallArt(a[0], -14.85, a[1], Math.PI / 2, LAND_W, LAND_H, false);
  });
  // South wall (faces north)
  [['mural', -11.0], ['palace', -5.5], ['bridge', 0.0], ['coit', 5.5], ['lombard', 11.0]].forEach(function(a) {
    addWallArt(a[0], a[1], 14.25, Math.PI, LAND_W, LAND_H, false);
  });
  // North wall — between and beside the three windows
  [['cablecar', -4.0, 2.8, 2.1], ['alcatraz', 4.0, 2.8, 2.1], ['ferry', -12.6, 3.3, 2.45], ['skyline', 12.6, 3.3, 2.45]].forEach(function(a) {
    addWallArt(a[0], a[1], -14.75, 0, a[2], a[3], false);
  });

  // --------------------------------------------------------------------------
  // 4. Micro-Drone Race Track Spline + Painted Floor Line + Anodized Gates
  // --------------------------------------------------------------------------
  var trackWaypoints = [
    new THREE.Vector3(0.8, 1.15, 7.2),
    new THREE.Vector3(6.2, 1.55, 5.8),
    new THREE.Vector3(9.2, 2.20, 1.0),
    new THREE.Vector3(7.5, 1.35, -4.8),
    new THREE.Vector3(2.2, 2.45, -8.2),
    new THREE.Vector3(-4.6, 1.60, -7.0),
    new THREE.Vector3(-8.6, 1.25, -1.6),
    new THREE.Vector3(-5.8, 2.05, 4.8)
  ];
  var trackCurve = new THREE.CatmullRomCurve3(trackWaypoints, true, 'catmullrom', 0.5);

  // Crisp studio tape/paint line flush on the oak hardwood floor
  var floorSamples = [];
  var sampleCount = 180;
  for (var si = 0; si <= sampleCount; si++) {
    var pt = trackCurve.getPointAt(si / sampleCount);
    floorSamples.push(new THREE.Vector3(pt.x, 0.015, pt.z));
  }
  var floorTrackCurve = new THREE.CatmullRomCurve3(floorSamples, true);
  var floorLineGeo = new THREE.TubeGeometry(floorTrackCurve, 180, 0.032, 6, true);
  var floorLineMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.4, metalness: 0.05 });
  scene.add(new THREE.Mesh(floorLineGeo, floorLineMat));

  // Painted Checkered Start/Finish Line on Hardwood Floor under Gate 0
  function createCheckeredStrip() {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    var g = c.getContext('2d');
    var sq = 32;
    for (var row = 0; row < 4; row++) {
      for (var col = 0; col < 16; col++) {
        g.fillStyle = (row + col) % 2 === 0 ? '#f4efe6' : '#161616';
        g.fillRect(col * sq, row * sq, sq, sq);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    var p0 = trackCurve.getPointAt(0);
    var t0 = trackCurve.getTangentAt(0);
    var flatT0 = new THREE.Vector3(t0.x, 0, t0.z).normalize();
    var yaw0 = Math.atan2(flatT0.x, flatT0.z);

    var stripGroup = new THREE.Group();
    stripGroup.position.set(p0.x, 0.008, p0.z);
    stripGroup.rotation.set(0, yaw0, 0);

    var strip = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 0.72),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -1 })
    );
    strip.rotation.x = -Math.PI / 2;
    stripGroup.add(strip);
    scene.add(stripGroup);
  }
  createCheckeredStrip();

  // Soft radial glow texture shared by gate floor pools and drone halos (fake bloom, no post-processing)
  function makeGlowTexture() {
    var gc = document.createElement('canvas');
    gc.width = 128;
    gc.height = 128;
    var gx = gc.getContext('2d');
    var grad = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0.0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0)');
    gx.fillStyle = grad;
    gx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(gc);
  }
  var glowTex = makeGlowTexture();
  var pulseGlows = [];

  function glowMaterial(colorHex, opacity) {
    return new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
  }

  // Anodized Charcoal Aluminum Gates — strictly plumb vertical (0 deg pitch/roll) and flush on oak floor (y = 0)
  var gateAccentColors = [0xf6f4ee, 0x7077cf, 0x10b981, 0x22d3ee, 0xf6f4ee, 0x7077cf, 0x10b981, 0x22d3ee];
  var metalMat = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.42, metalness: 0.65 });
  var shadowMat = new THREE.MeshBasicMaterial({ color: 0x0a0b0f, transparent: true, opacity: 0.34, depthWrite: false });

  for (var gi = 0; gi < 8; gi++) {
    var u = gi / 8;
    var pos = trackCurve.getPointAt(u);
    var tan = trackCurve.getTangentAt(u);
    var flatTan = new THREE.Vector3(tan.x, 0, tan.z).normalize();
    var yaw = Math.atan2(flatTan.x, flatTan.z);
    var colorHex = gateAccentColors[gi];

    var gateGroup = new THREE.Group();
    gateGroup.position.set(pos.x, 0, pos.z);
    gateGroup.rotation.set(0, yaw, 0);

    var ledMat = new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false });

    if (gi === 0) {
      // Architectural Start/Finish Arch anchored cleanly onto the oak planks (y = 0)
      var archW = 2.6;
      var archH = pos.y + 1.05;

      var leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, archH, 0.11), metalMat);
      leftPillar.position.set(-archW / 2, archH / 2, 0);
      gateGroup.add(leftPillar);

      var rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, archH, 0.11), metalMat);
      rightPillar.position.set(archW / 2, archH / 2, 0);
      gateGroup.add(rightPillar);

      var topBeam = new THREE.Mesh(new THREE.BoxGeometry(archW + 0.18, 0.12, 0.14), metalMat);
      topBeam.position.set(0, archH, 0);
      gateGroup.add(topBeam);

      // Clean recessed LED trim strip inside the arch
      var stripL = new THREE.Mesh(new THREE.BoxGeometry(0.028, archH - 0.18, 0.03), ledMat);
      stripL.position.set(-archW / 2 + 0.06, archH / 2, 0);
      gateGroup.add(stripL);

      var stripR = new THREE.Mesh(new THREE.BoxGeometry(0.028, archH - 0.18, 0.03), ledMat);
      stripR.position.set(archW / 2 - 0.06, archH / 2, 0);
      gateGroup.add(stripR);

      var stripTop = new THREE.Mesh(new THREE.BoxGeometry(archW - 0.12, 0.032, 0.03), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
      stripTop.position.set(0, archH - 0.065, 0);
      gateGroup.add(stripTop);

      var baseL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.38), metalMat);
      baseL.position.set(-archW / 2, 0.025, 0);
      gateGroup.add(baseL);

      var baseR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.38), metalMat);
      baseR.position.set(archW / 2, 0.025, 0);
      gateGroup.add(baseR);

      var shadowL = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), shadowMat);
      shadowL.rotation.x = -Math.PI / 2;
      shadowL.position.set(-archW / 2, 0.004, 0);
      gateGroup.add(shadowL);

      var shadowR = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), shadowMat);
      shadowR.rotation.x = -Math.PI / 2;
      shadowR.position.set(archW / 2, 0.004, 0);
      gateGroup.add(shadowR);
    } else if (gi % 2 === 1) {
      // Matte Black Ring Frame + Crisp Inner Light Ring + Plumb Square Column built upward from y = 0
      var ringR = 1.10;
      var ringCenterY = Math.max(pos.y, ringR + 0.16);

      var outerRing = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.052, 12, 40), metalMat);
      outerRing.position.set(0, ringCenterY, 0);
      gateGroup.add(outerRing);

      var innerLed = new THREE.Mesh(new THREE.TorusGeometry(ringR - 0.042, 0.016, 8, 40), ledMat);
      innerLed.position.set(0, ringCenterY, 0);
      gateGroup.add(innerLed);

      var standH = ringCenterY - ringR - 0.035;
      var stand = new THREE.Mesh(new THREE.BoxGeometry(0.085, standH, 0.085), metalMat);
      stand.position.set(0, 0.045 + standH / 2, 0);
      gateGroup.add(stand);

      var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.045, 20), metalMat);
      foot.position.set(0, 0.0225, 0);
      gateGroup.add(foot);

      var footShadow = new THREE.Mesh(new THREE.CircleGeometry(0.44, 24), shadowMat);
      footShadow.rotation.x = -Math.PI / 2;
      footShadow.position.set(0, 0.004, 0);
      gateGroup.add(footShadow);
    } else {
      // Anodized Flat-Top Hexagonal Gate + Inner LED Trim + Plumb Square Column built upward from y = 0
      var hexR = 1.18;
      var hexCenterY = Math.max(pos.y, hexR * 0.866 + 0.16);

      var hexOuter = new THREE.Mesh(new THREE.TorusGeometry(hexR, 0.054, 8, 6), metalMat);
      hexOuter.position.set(0, hexCenterY, 0);
      gateGroup.add(hexOuter);

      var hexLed = new THREE.Mesh(new THREE.TorusGeometry(hexR - 0.044, 0.016, 6, 6), ledMat);
      hexLed.position.set(0, hexCenterY, 0);
      gateGroup.add(hexLed);

      var hStand = hexCenterY - hexR * 0.866 - 0.035;
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.085, hStand, 0.085), metalMat);
      post.position.set(0, 0.045 + hStand / 2, 0);
      gateGroup.add(post);

      var hFoot = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.40), metalMat);
      hFoot.position.set(0, 0.0225, 0);
      gateGroup.add(hFoot);

      var hShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.56), shadowMat);
      hShadow.rotation.x = -Math.PI / 2;
      hShadow.position.set(0, 0.004, 0);
      gateGroup.add(hShadow);
    }

    // Neon glow: soft additive halo around every LED strip + a light pool on the oak floor
    var haloInner = glowMaterial(colorHex, 0.38);
    var haloOuter = glowMaterial(colorHex, 0.08);
    pulseGlows.push({ mat: haloInner, base: 0.38, phase: gi * 0.78 });
    pulseGlows.push({ mat: haloOuter, base: 0.08, phase: gi * 0.78 });
    if (gi === 0) {
      [-1, 1].forEach(function(side) {
        var hv = new THREE.Mesh(new THREE.BoxGeometry(0.12, archH - 0.18, 0.12), haloInner);
        hv.position.set(side * (archW / 2 - 0.06), archH / 2, 0);
        gateGroup.add(hv);
        var hv2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, archH - 0.1, 0.28), haloOuter);
        hv2.position.set(side * (archW / 2 - 0.06), archH / 2, 0);
        gateGroup.add(hv2);
      });
      var ht = new THREE.Mesh(new THREE.BoxGeometry(archW - 0.12, 0.12, 0.12), glowMaterial(0x10b981, 0.4));
      ht.position.set(0, archH - 0.065, 0);
      gateGroup.add(ht);
    } else if (gi % 2 === 1) {
      var hr1 = new THREE.Mesh(new THREE.TorusGeometry(ringR - 0.042, 0.06, 10, 56), haloInner);
      hr1.position.set(0, ringCenterY, 0);
      gateGroup.add(hr1);
      var hr2 = new THREE.Mesh(new THREE.TorusGeometry(ringR - 0.042, 0.11, 10, 56), haloOuter);
      hr2.position.set(0, ringCenterY, 0);
      gateGroup.add(hr2);
    } else {
      var hh1 = new THREE.Mesh(new THREE.TorusGeometry(hexR - 0.044, 0.06, 6, 6), haloInner);
      hh1.position.set(0, hexCenterY, 0);
      gateGroup.add(hh1);
      var hh2 = new THREE.Mesh(new THREE.TorusGeometry(hexR - 0.044, 0.11, 6, 6), haloOuter);
      hh2.position.set(0, hexCenterY, 0);
      gateGroup.add(hh2);
    }
    var poolMat = new THREE.MeshBasicMaterial({ map: glowTex, color: colorHex, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    pulseGlows.push({ mat: poolMat, base: 0.32, phase: gi * 0.78 });
    var pool = new THREE.Mesh(new THREE.PlaneGeometry(gi === 0 ? 3.8 : 2.8, 1.6), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.006, 0);
    gateGroup.add(pool);

    if (gi % 2 === 0 || gi === 1) {
      var gateLight = new THREE.PointLight(colorHex, 0.85, 6.5, 1.8);
      gateLight.position.set(0, pos.y * 0.65, 0);
      gateGroup.add(gateLight);
    }

    scene.add(gateGroup);
  }

  // --------------------------------------------------------------------------
  // 5. Two Ducted Sub-250g Micro-Whoops (CUB-75 Hero + Rival)
  // --------------------------------------------------------------------------
  function buildMicroWhoop(accentHex) {
    var drone = new THREE.Group();
    var frameMat = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.42, metalness: 0.55 });
    var accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.32, metalness: 0.2, emissive: accentHex, emissiveIntensity: 0.9 });
    var propMat = new THREE.MeshBasicMaterial({ color: 0xf4efe6, transparent: true, opacity: 0.28, side: THREE.DoubleSide });

    var canopy = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.065, 0.19), accentMat);
    canopy.position.set(0, 0.025, 0);
    drone.add(canopy);

    var cam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.04, 10),
      new THREE.MeshBasicMaterial({ color: 0x111111 })
    );
    cam.rotation.x = Math.PI / 2;
    cam.position.set(0, 0.035, 0.105);
    drone.add(cam);

    var tailLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      new THREE.MeshBasicMaterial({ color: accentHex })
    );
    tailLed.position.set(0, 0.03, -0.11);
    drone.add(tailLed);

    var propDiscs = [];
    var offsets = [
      [-0.125, 0, 0.125],
      [0.125, 0, 0.125],
      [-0.125, 0, -0.125],
      [0.125, 0, -0.125]
    ];
    for (var i = 0; i < offsets.length; i++) {
      var ox = offsets[i][0];
      var oy = offsets[i][1];
      var oz = offsets[i][2];

      var duct = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 22), frameMat);
      duct.rotation.x = Math.PI / 2;
      duct.position.set(ox, oy, oz);
      drone.add(duct);

      var motor = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8), accentMat);
      motor.position.set(ox, oy, oz);
      drone.add(motor);

      var disc = new THREE.Mesh(new THREE.CircleGeometry(0.072, 16), propMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(ox, oy + 0.015, oz);
      drone.add(disc);
      propDiscs.push(disc);
    }

    // Glowing drone: bright LED dots on each duct, a soft halo, an under-glow, and a small moving light
    var dotMat = new THREE.MeshBasicMaterial({ color: accentHex, toneMapped: false });
    for (var d = 0; d < offsets.length; d++) {
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), dotMat);
      dot.position.set(offsets[d][0] * 1.55, 0.0, offsets[d][2] * 1.55);
      drone.add(dot);
    }
    var haloMat = new THREE.SpriteMaterial({ map: glowTex, color: accentHex, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    var halo = new THREE.Sprite(haloMat);
    halo.scale.set(0.95, 0.95, 0.95);
    drone.add(halo);
    pulseGlows.push({ mat: haloMat, base: 0.85, phase: accentHex % 7, speed: 6 });
    var underMat = new THREE.MeshBasicMaterial({ map: glowTex, color: accentHex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    var under = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), underMat);
    under.rotation.x = -Math.PI / 2;
    under.position.set(0, -0.03, 0);
    drone.add(under);
    var droneLight = new THREE.PointLight(accentHex, 1.1, 3.5, 2);
    drone.add(droneLight);

    drone.scale.setScalar(1.38);
    scene.add(drone);
    return { group: drone, props: propDiscs };
  }

  var heroDrone = buildMicroWhoop(0x10b981);
  var wingDrone = buildMicroWhoop(0x7077cf);

  // Glow trail: a camera-facing ribbon that fades out behind the drone (additive, so it reads as light)
  function createTrail(colorHex, segments) {
    var ribbonPos = new Float32Array(segments * 2 * 3);
    var ribbonCol = new Float32Array(segments * 2 * 3);
    var base = new THREE.Color(colorHex);
    var index = [];
    for (var s = 0; s < segments; s++) {
      var fade = Math.pow(1 - s / (segments - 1), 1.7);
      for (var k = 0; k < 2; k++) {
        var o = (s * 2 + k) * 3;
        ribbonCol[o] = base.r * fade;
        ribbonCol[o + 1] = base.g * fade;
        ribbonCol[o + 2] = base.b * fade;
      }
      if (s < segments - 1) {
        var a = s * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    var rgeo = new THREE.BufferGeometry();
    rgeo.setAttribute('position', new THREE.BufferAttribute(ribbonPos, 3));
    rgeo.setAttribute('color', new THREE.BufferAttribute(ribbonCol, 3));
    rgeo.setIndex(index);
    var rmat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    var ribbon = new THREE.Mesh(rgeo, rmat);
    ribbon.frustumCulled = false;
    scene.add(ribbon);

    var corePos = new Float32Array(segments * 3);
    var coreCol = new Float32Array(segments * 3);
    var white = new THREE.Color(0xffffff).lerp(base, 0.35);
    for (var c2 = 0; c2 < segments; c2++) {
      var f2 = Math.pow(1 - c2 / (segments - 1), 2.2);
      coreCol[c2 * 3] = white.r * f2;
      coreCol[c2 * 3 + 1] = white.g * f2;
      coreCol[c2 * 3 + 2] = white.b * f2;
    }
    var cgeo = new THREE.BufferGeometry();
    cgeo.setAttribute('position', new THREE.BufferAttribute(corePos, 3));
    cgeo.setAttribute('color', new THREE.BufferAttribute(coreCol, 3));
    var core = new THREE.Line(cgeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    core.frustumCulled = false;
    scene.add(core);

    return { ribbon: ribbon, ribbonPos: ribbonPos, core: core, corePos: corePos, segments: segments };
  }
  var heroTrail = createTrail(0x10b981, 48);
  var wingTrail = createTrail(0x7077cf, 44);

  function updateDroneOnTrack(droneObj, trailObj, progress, speedBoost, timeSec, lateralOffset) {
    var u = ((progress % 1) + 1) % 1;
    var uAhead = ((progress + 0.018) % 1 + 1) % 1;
    var pos = trackCurve.getPointAt(u);
    var tan = trackCurve.getTangentAt(u).normalize();
    var tanNext = trackCurve.getTangentAt(uAhead).normalize();

    var right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
    var finalPos = pos.clone().addScaledVector(right, lateralOffset);
    finalPos.y += Math.sin(timeSec * 3.8 + lateralOffset * 5) * 0.035;

    droneObj.group.position.copy(finalPos);
    droneObj.group.lookAt(finalPos.clone().add(tan));

    var turnCross = tan.x * tanNext.z - tan.z * tanNext.x;
    var bankAngle = Math.max(-0.52, Math.min(0.52, turnCross * 9.0));
    droneObj.group.rotateZ(bankAngle);
    droneObj.group.rotateX(0.18 + speedBoost * 0.12);

    for (var p = 0; p < droneObj.props.length; p++) {
      droneObj.props[p].rotation.z += 0.55;
    }

    var rp = trailObj.ribbonPos;
    var cp = trailObj.corePos;
    var segs = trailObj.segments;
    var toCam = new THREE.Vector3();
    var sideVec = new THREE.Vector3();
    for (var s = 0; s < segs; s++) {
      var tu = ((u - (s / segs) * 0.075) % 1 + 1) % 1;
      var tp = trackCurve.getPointAt(tu);
      var tt = trackCurve.getTangentAt(tu).normalize();
      var tr = new THREE.Vector3().crossVectors(tt, new THREE.Vector3(0, 1, 0)).normalize();
      tp.addScaledVector(tr, lateralOffset);
      tp.y += Math.sin(timeSec * 3.8 - s * 0.25 + lateralOffset * 5) * 0.03;
      cp[s * 3] = tp.x;
      cp[s * 3 + 1] = tp.y;
      cp[s * 3 + 2] = tp.z;
      toCam.subVectors(camera.position, tp);
      sideVec.crossVectors(tt, toCam).normalize();
      var halfW = 0.11 * (1 - s / segs) + 0.012;
      var o = s * 6;
      rp[o] = tp.x + sideVec.x * halfW;
      rp[o + 1] = tp.y + sideVec.y * halfW;
      rp[o + 2] = tp.z + sideVec.z * halfW;
      rp[o + 3] = tp.x - sideVec.x * halfW;
      rp[o + 4] = tp.y - sideVec.y * halfW;
      rp[o + 5] = tp.z - sideVec.z * halfW;
    }
    trailObj.ribbon.geometry.attributes.position.needsUpdate = true;
    trailObj.core.geometry.attributes.position.needsUpdate = true;
  }

  // --------------------------------------------------------------------------
  // 6. Asymmetric 5-Waypoint Camera Choreography (Raceway Framed Right/Open)
  // --------------------------------------------------------------------------
  var CAMERA_SHOTS = [
    // 0: Start Gate — Hero level sweep framing Start Arch & hardwood on the right
    { pos: new THREE.Vector3(-4.2, 1.65, 12.2), look: new THREE.Vector3(1.6, 1.50, 3.0) },
    // 1: 4 Stations — Mid-track view looking right across oak planks & gates
    { pos: new THREE.Vector3(10.8, 2.00, 6.4), look: new THREE.Vector3(0.5, 1.60, -2.5) },
    // 2: Programs — High loft corner looking diagonally over the entire race loop
    { pos: new THREE.Vector3(4.8, 3.35, -12.0), look: new THREE.Vector3(-2.6, 1.45, -1.2) },
    // 3: Birthdays — Low sweeping angle past the hexagonal & circular gates
    { pos: new THREE.Vector3(-11.6, 1.65, -3.6), look: new THREE.Vector3(0.2, 1.55, 3.2) },
    // 4: Quick Book — Clean overview of the checkered Start/Finish pit zone
    { pos: new THREE.Vector3(-7.8, 2.30, 9.8), look: new THREE.Vector3(0.8, 1.45, 3.6) }
  ];

  var activeSection = 0;
  var currentCamPos = CAMERA_SHOTS[0].pos.clone();
  var currentLookAt = CAMERA_SHOTS[0].look.clone();
  var pointerX = 0;
  var pointerY = 0;
  var scrollSurge = 0;
  var heroProgress = 0.94;
  var wingProgress = 0.56;
  var elapsedSec = 0;
  var lastTs = performance.now();
  var isTabHidden = false;
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  window.addEventListener('pointermove', function(ev) {
    pointerX = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointerY = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  document.addEventListener('visibilitychange', function() {
    isTabHidden = Boolean(document.hidden);
    if (!isTabHidden) lastTs = performance.now();
  });

  function onResize() {
    var w = window.innerWidth;
    var h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', onResize, { passive: true });

  function animate(now) {
    window.requestAnimationFrame(animate);
    if (isTabHidden) return;

    var rawDt = (now - lastTs) / 1000;
    lastTs = now;
    var dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    elapsedSec += dt;

    scrollSurge *= Math.pow(0.06, dt);
    var motionScale = reduceMotion ? 0.18 : 1.0;

    heroProgress = (heroProgress + dt * (0.068 + scrollSurge * 0.16) * motionScale) % 1;
    wingProgress = (wingProgress + dt * (0.062 + scrollSurge * 0.14) * motionScale) % 1;

    updateDroneOnTrack(heroDrone, heroTrail, heroProgress, scrollSurge, elapsedSec, 0.12);
    updateDroneOnTrack(wingDrone, wingTrail, wingProgress, scrollSurge * 0.8, elapsedSec + 1.4, -0.18);

    var shot = CAMERA_SHOTS[activeSection] || CAMERA_SHOTS[0];
    var orbitX = Math.sin(elapsedSec * 0.32) * 0.32 * motionScale;
    var orbitY = Math.cos(elapsedSec * 0.25) * 0.12 * motionScale;
    var targetPos = shot.pos.clone();
    targetPos.x += orbitX + pointerX * 0.30 * motionScale;
    targetPos.y += orbitY - pointerY * 0.16 * motionScale;

    var targetLook = shot.look.clone();
    targetLook.x += pointerX * 0.22 * motionScale;

    var damp = 1 - Math.exp(-4.0 * dt);
    currentCamPos.lerp(targetPos, damp);
    currentLookAt.lerp(targetLook, damp);

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookAt);

    // Gentle neon breathing on gate halos, floor pools, and drone glows
    for (var gp = 0; gp < pulseGlows.length; gp++) {
      var pg = pulseGlows[gp];
      var sp = pg.speed || 2.4;
      pg.mat.opacity = pg.base * (0.78 + 0.22 * Math.sin(elapsedSec * sp * motionScale + pg.phase));
    }

    renderer.render(scene, camera);
  }

  window.OSITO_WEBGL_TRACK = {
    setSection: function(idx) {
      var clamped = Math.max(0, Math.min(CAMERA_SHOTS.length - 1, Number(idx) || 0));
      if (clamped !== activeSection) {
        scrollSurge = 1.0;
      }
      activeSection = clamped;
    },
    getSection: function() {
      return activeSection;
    }
  };

  window.requestAnimationFrame(animate);
})();
