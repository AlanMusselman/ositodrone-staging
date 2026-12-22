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
  renderer.toneMappingExposure = 1.12;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x17181d);
  scene.fog = new THREE.FogExp2(0x17181d, 0.013);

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

  // Tall Mission St daylight window panes along far north/west walls
  var winMat = new THREE.MeshBasicMaterial({ color: 0xf4efe6, transparent: true, opacity: 0.14 });
  var mullionMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.5, metalness: 0.4 });
  for (var wx = -10; wx <= 10; wx += 5) {
    var pane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.8), winMat);
    pane.position.set(wx, 3.1, -14.8);
    loftGroup.add(pane);

    var frame = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.08, 0.08), mullionMat);
    frame.position.set(wx, 5.0, -14.78);
    loftGroup.add(frame);
  }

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
  var hemiLight = new THREE.HemisphereLight(0xeef0fa, 0x4a321c, 1.05);
  scene.add(hemiLight);

  var dirLight = new THREE.DirectionalLight(0xfff2dc, 1.55);
  dirLight.position.set(7, 12, 9);
  scene.add(dirLight);

  var fillLight = new THREE.DirectionalLight(0x9ea5e8, 0.55);
  fillLight.position.set(-10, 7, -8);
  scene.add(fillLight);

  // --------------------------------------------------------------------------
  // 3b. San Francisco Wall Art (original flat-poster paintings, picture-lit)
  // --------------------------------------------------------------------------
  function sfArtTexture(kind) {
    var W = 1024, H = 768;
    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var g = c.getContext('2d');
    function sky(stops) {
      var gr = g.createLinearGradient(0, 0, 0, H);
      for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    }
    function rect(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }

    if (kind === 'bridge') {
      // Golden Gate at sunset with fog rolling under the deck
      sky([[0, '#2b1f4f'], [0.45, '#e2674a'], [0.7, '#f5b256'], [1, '#f5b256']]);
      g.fillStyle = '#f9d58b';
      g.beginPath(); g.arc(760, 400, 70, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3d5a80'; g.fillRect(0, 470, W, H - 470);
      g.fillStyle = '#4a3a5c';
      g.beginPath(); g.moveTo(0, 470); g.lineTo(0, 360); g.quadraticCurveTo(120, 330, 230, 470); g.closePath(); g.fill();
      var red = '#c0362c';
      [300, 720].forEach(function(x) {
        rect(x - 16, 150, 12, 360, red); rect(x + 4, 150, 12, 360, red);
        rect(x - 18, 190, 36, 10, red); rect(x - 18, 270, 36, 10, red); rect(x - 18, 350, 36, 10, red);
      });
      rect(0, 455, W, 16, red);
      g.strokeStyle = red; g.lineWidth = 6;
      g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(150, 440, 300, 155); g.quadraticCurveTo(510, 470, 720, 155); g.quadraticCurveTo(870, 440, W, 300); g.stroke();
      g.lineWidth = 2;
      for (var hx = 20; hx < W; hx += 22) {
        var t1 = hx / W;
        g.beginPath(); g.moveTo(hx, 455); g.lineTo(hx, 455 - 120 * Math.sin(Math.PI * ((hx % 420) / 420))); g.stroke();
      }
      g.fillStyle = 'rgba(244,239,230,0.75)';
      for (var f = 0; f < 9; f++) {
        g.beginPath(); g.ellipse(60 + f * 120, 500 + (f % 2) * 14, 120, 34, 0, 0, Math.PI * 2); g.fill();
      }
    } else if (kind === 'ladies') {
      // Painted Ladies on Steiner St with the downtown skyline behind
      sky([[0, '#8ecae6'], [1, '#e8f4fa']]);
      g.fillStyle = '#9aa7b8';
      [[560, 300, 60, 200], [630, 250, 50, 250], [690, 320, 70, 180], [770, 270, 40, 230], [820, 330, 80, 170]].forEach(function(b) { rect(b[0], b[1], b[2], b[3], '#9aa7b8'); });
      g.beginPath(); g.moveTo(905, 500); g.lineTo(935, 200); g.lineTo(965, 500); g.closePath(); g.fill();
      g.fillStyle = '#6a994e'; g.beginPath(); g.moveTo(0, 520); g.quadraticCurveTo(512, 440, W, 520); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      var colors = ['#f2a7b3', '#a8dadc', '#f6d186', '#b8a1d9', '#9fd8a8', '#f4a261'];
      for (var i2 = 0; i2 < 6; i2++) {
        var x0 = 40 + i2 * 160, y0 = 470 + i2 * 18;
        rect(x0, y0 - 180, 150, 230, colors[i2]);
        g.fillStyle = colors[i2]; g.beginPath(); g.moveTo(x0 - 6, y0 - 180); g.lineTo(x0 + 75, y0 - 260); g.lineTo(x0 + 156, y0 - 180); g.closePath(); g.fill();
        g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
        rect(x0 + 18, y0 - 150, 34, 50, '#2b2d42'); rect(x0 + 98, y0 - 150, 34, 50, '#2b2d42');
        rect(x0 + 18, y0 - 80, 34, 50, '#2b2d42'); rect(x0 + 60, y0 - 30, 30, 80, '#5c3d2e');
        rect(x0, y0 - 186, 150, 8, '#ffffff');
      }
    } else if (kind === 'skyline') {
      // Downtown at night: tall glass tower, the pyramid, and the Bay Lights
      sky([[0, '#0b1026'], [0.7, '#232a68'], [1, '#303885']]);
      g.fillStyle = '#ffffff';
      for (var st = 0; st < 90; st++) { g.globalAlpha = 0.3 + Math.random() * 0.6; g.fillRect(Math.random() * W, Math.random() * 300, 2, 2); }
      g.globalAlpha = 1;
      var blds = [[40, 380, 90], [140, 330, 70], [220, 400, 110], [500, 360, 80], [590, 300, 90], [700, 390, 100], [820, 340, 70], [900, 410, 110]];
      blds.forEach(function(b) {
        rect(b[0], b[1], b[2], 600 - b[1], '#161a36');
        g.fillStyle = 'rgba(245,178,86,0.8)';
        for (var wy = b[1] + 14; wy < 590; wy += 22) for (var wx = b[0] + 10; wx < b[0] + b[2] - 10; wx += 18) if (Math.random() > 0.45) g.fillRect(wx, wy, 8, 10);
      });
      g.fillStyle = '#1d2244';
      g.beginPath(); g.moveTo(330, 600); g.lineTo(390, 120); g.lineTo(450, 600); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(450, 600); g.quadraticCurveTo(450, 150, 490, 110); g.quadraticCurveTo(530, 150, 530, 600); g.closePath(); g.fill();
      g.fillStyle = '#8e93da'; g.fillRect(485, 110, 10, 18);
      rect(0, 600, W, H - 600, '#0b1026');
      g.strokeStyle = 'rgba(142,147,218,0.9)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, 640); g.lineTo(W, 610); g.stroke();
      for (var bl = 0; bl < W; bl += 14) {
        g.strokeStyle = 'rgba(244,239,230,' + (0.25 + 0.5 * Math.abs(Math.sin(bl * 0.05))) + ')';
        g.beginPath(); g.moveTo(bl, 640 - bl * 0.03); g.lineTo(bl + 40, 560); g.stroke();
      }
      g.fillStyle = 'rgba(245,178,86,0.25)';
      for (var rf = 0; rf < 40; rf++) g.fillRect(Math.random() * W, 660 + Math.random() * 100, 30, 2);
    } else {
      // Cable car climbing a steep street toward the bay
      sky([[0, '#f6c28b'], [1, '#fbe3c4']]);
      g.fillStyle = '#5fa8d3'; g.fillRect(0, 300, W, 90);
      g.fillStyle = '#7d8597'; g.beginPath(); g.moveTo(380, 300); g.lineTo(420, 270); g.lineTo(470, 300); g.fill();
      g.fillStyle = '#b5838d'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, 520); g.lineTo(W, 300); g.lineTo(W, H); g.fill();
      g.fillStyle = '#6d6875'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, 600); g.lineTo(W, 380); g.lineTo(W, H); g.fill();
      g.strokeStyle = '#3a3a3a'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, 640); g.lineTo(W, 420); g.moveTo(0, 690); g.lineTo(W, 470); g.stroke();
      g.save(); g.translate(470, 540); g.rotate(-0.21);
      rect(-170, -140, 340, 150, '#a4161a');
      rect(-176, -160, 352, 26, '#e5c07b');
      for (var wi = 0; wi < 5; wi++) rect(-150 + wi * 62, -120, 46, 56, '#f8edeb');
      rect(-170, -40, 340, 14, '#e5c07b');
      g.fillStyle = '#222'; [-110, 110].forEach(function(wx2) { g.beginPath(); g.arc(wx2, 14, 18, 0, Math.PI * 2); g.fill(); });
      g.fillStyle = '#e5c07b'; g.font = 'bold 26px Georgia'; g.fillText('POWELL & HYDE', -100, -176 + 34);
      g.restore();
    }

    // Poster border + caption strip
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 14;
    g.strokeRect(7, 7, W - 14, H - 14);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = maxAniso;
    return tex;
  }

  var artFrameMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5, metalness: 0.3 });
  var fixtureMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.7 });
  var fixtureGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false });

  function addWallArt(kind, x, z, rotY) {
    var art = new THREE.Group();
    var aw = 3.0, ah = 2.25;
    var tex = sfArtTexture(kind);
    var frame = new THREE.Mesh(new THREE.BoxGeometry(aw + 0.16, ah + 0.16, 0.06), artFrameMat);
    art.add(frame);
    var canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(aw, ah),
      new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.85, fog: false })
    );
    canvasMesh.position.z = 0.032;
    art.add(canvasMesh);

    // Brass picture light: bar fixture above the frame + warm wash glow + real spotlight
    var arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.32), fixtureMat);
    arm.position.set(0, ah / 2 + 0.2, 0.16);
    art.add(arm);
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.4, 12), fixtureMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, ah / 2 + 0.2, 0.34);
    art.add(bar);
    var barGlow = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.012, 0.03), fixtureGlowMat);
    barGlow.position.set(0, ah / 2 + 0.155, 0.36);
    art.add(barGlow);
    var wash = new THREE.Mesh(
      new THREE.PlaneGeometry(aw * 1.25, ah * 0.9),
      new THREE.MeshBasicMaterial({ map: glowTexArt, color: 0xffe3b3, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })
    );
    wash.position.set(0, ah * 0.22, 0.04);
    art.add(wash);
    var spot = new THREE.SpotLight(0xfff1d6, 2.4, 5.5, 0.62, 0.55, 1.4);
    spot.position.set(0, ah / 2 + 0.25, 0.75);
    var target = new THREE.Object3D();
    target.position.set(0, -0.1, 0);
    art.add(target);
    spot.target = target;
    art.add(spot);

    art.position.set(x, 2.55, z);
    art.rotation.y = rotY;
    scene.add(art);
  }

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

  // West wall (seen from the Stations / Programs shots) and east wall (Birthdays shot)
  addWallArt('bridge', -14.85, -9.0, Math.PI / 2);
  addWallArt('ladies', -14.85, -3.0, Math.PI / 2);
  addWallArt('skyline', 14.85, 5.5, -Math.PI / 2);
  addWallArt('cablecar', 14.85, 11.0, -Math.PI / 2);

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
