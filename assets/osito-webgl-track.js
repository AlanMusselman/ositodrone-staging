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

  // Anodized Charcoal Aluminum Gates — strictly plumb vertical (0 deg pitch/roll) and flush on oak floor (y = 0)
  var gateAccentColors = [0xf6f4ee, 0x7077cf, 0x10b981, 0x7077cf, 0xf6f4ee, 0x7077cf, 0x10b981, 0x7077cf];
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

    var ledMat = new THREE.MeshBasicMaterial({ color: colorHex });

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
    var accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.32, metalness: 0.2 });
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

    drone.scale.setScalar(1.38);
    scene.add(drone);
    return { group: drone, props: propDiscs };
  }

  var heroDrone = buildMicroWhoop(0x10b981);
  var wingDrone = buildMicroWhoop(0x7077cf);

  function createTrail(colorHex, segments) {
    var positions = new Float32Array(segments * 3);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.45 });
    var line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    scene.add(line);
    return { line: line, positions: positions, segments: segments };
  }
  var heroTrail = createTrail(0x10b981, 22);
  var wingTrail = createTrail(0x7077cf, 20);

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

    var arr = trailObj.positions;
    var segs = trailObj.segments;
    for (var s = 0; s < segs; s++) {
      var tu = ((u - (s / segs) * 0.045) % 1 + 1) % 1;
      var tp = trackCurve.getPointAt(tu);
      var tt = trackCurve.getTangentAt(tu).normalize();
      var tr = new THREE.Vector3().crossVectors(tt, new THREE.Vector3(0, 1, 0)).normalize();
      tp.addScaledVector(tr, lateralOffset);
      tp.y += Math.sin(timeSec * 3.8 - s * 0.25 + lateralOffset * 5) * 0.03;
      arr[s * 3] = tp.x;
      arr[s * 3 + 1] = tp.y;
      arr[s * 3 + 2] = tp.z;
    }
    trailObj.line.geometry.attributes.position.needsUpdate = true;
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
