/* ============================================================================
 * Osito Drone Studio (2141 Mission St, Suite 201) — WebGL Micro-Drone Race Track
 * Procedural Varnished Hardwood Loft Floor + 8 GlowGates + 2 Ducted Whoops
 * Frame-rate independent dt physics & 5-waypoint scroll camera choreography.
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
  renderer.toneMappingExposure = 1.15;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e1f);
  scene.fog = new THREE.FogExp2(0x0b0e1f, 0.019);

  var camera = new THREE.PerspectiveCamera(52, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 120);
  camera.position.set(0, 1.85, 11.5);

  var maxAniso = 4;
  try {
    maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  } catch (e) {}

  // --------------------------------------------------------------------------
  // 1. Procedural Varnished Hardwood Floor Textures (Diffuse + Bump + Gloss)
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

    // Warm base fill
    ctx.fillStyle = '#8b572a';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, size, size);

    var rows = 8;
    var plankH = size / rows;
    var seed = 1337;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    var palette = [
      [176, 114, 58],
      [158, 98, 46],
      [191, 130, 72],
      [142, 86, 40],
      [168, 108, 54]
    ];

    for (var r = 0; r < rows; r++) {
      var y = r * plankH;
      var x = -Math.floor(rand() * 240);
      while (x < size) {
        var w = 260 + Math.floor(rand() * 260);
        var col = palette[Math.floor(rand() * palette.length)];
        var toneShift = Math.floor((rand() - 0.5) * 18);
        var rr = Math.min(255, Math.max(0, col[0] + toneShift));
        var gg = Math.min(255, Math.max(0, col[1] + Math.floor(toneShift * 0.75)));
        var bb = Math.min(255, Math.max(0, col[2] + Math.floor(toneShift * 0.5)));

        ctx.fillStyle = 'rgb(' + rr + ',' + gg + ',' + bb + ')';
        ctx.fillRect(x, y, w, plankH);

        // Slight plank height variation in bump map
        var bVal = 132 + Math.floor((rand() - 0.5) * 28);
        bctx.fillStyle = 'rgb(' + bVal + ',' + bVal + ',' + bVal + ')';
        bctx.fillRect(x, y, w, plankH);

        // Organic longitudinal wood grain streaks
        for (var g = 0; g < 38; g++) {
          var gy = y + 3 + rand() * (plankH - 6);
          var gh = 1 + rand() * 2.2;
          var dark = rand() > 0.35;
          ctx.fillStyle = dark ? 'rgba(62, 32, 12, 0.14)' : 'rgba(235, 185, 125, 0.10)';
          ctx.beginPath();
          ctx.moveTo(x + 2, gy);
          var midX = x + w * 0.5;
          var bend = (rand() - 0.5) * 5;
          ctx.quadraticCurveTo(midX, gy + bend, x + w - 2, gy);
          ctx.lineTo(x + w - 2, gy + gh);
          ctx.quadraticCurveTo(midX, gy + bend + gh, x + 2, gy + gh);
          ctx.closePath();
          ctx.fill();

          bctx.fillStyle = dark ? 'rgba(95,95,95,0.25)' : 'rgba(170,170,170,0.18)';
          bctx.fillRect(x + 2, gy, w - 4, 1);
        }

        // Subtle plank seam bevels
        ctx.fillStyle = 'rgba(28, 14, 5, 0.72)';
        ctx.fillRect(x, y, w, 2);
        ctx.fillRect(x, y, 2, plankH);

        bctx.fillStyle = '#222222';
        bctx.fillRect(x, y, w, 2.5);
        bctx.fillRect(x, y, 2.5, plankH);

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
    bumpScale: 0.025,
    roughness: 0.30,
    metalness: 0.08
  });
  var floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  scene.add(floorMesh);

  // Subtle Suite 201 loft perimeter framing & overhead beams
  var loftGroup = new THREE.Group();
  var beamMat = new THREE.MeshStandardMaterial({ color: 0x161926, roughness: 0.7, metalness: 0.3 });
  for (var bz = -16; bz <= 16; bz += 8) {
    var beam = new THREE.Mesh(new THREE.BoxGeometry(32, 0.28, 0.32), beamMat);
    beam.position.set(0, 5.8, bz);
    loftGroup.add(beam);
  }
  // Subtle safety-netting grid boundary panels around the raceway
  var netGridMat = new THREE.LineBasicMaterial({ color: 0x4b539e, transparent: true, opacity: 0.14 });
  function addNetWall(w, h, x, y, z, rotY) {
    var cols = Math.floor(w / 1.2);
    var rows = Math.floor(h / 1.0);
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
  addNetWall(30, 5.2, 0, 2.6, -14.5, 0);
  addNetWall(30, 5.2, 0, 2.6, 14.5, 0);
  addNetWall(29, 5.2, -15, 2.6, 0, Math.PI / 2);
  addNetWall(29, 5.2, 15, 2.6, 0, Math.PI / 2);
  scene.add(loftGroup);

  // --------------------------------------------------------------------------
  // 2. Lighting (Warm Overhead Loft Spots + Ambient Fill)
  // --------------------------------------------------------------------------
  var hemiLight = new THREE.HemisphereLight(0x8e93da, 0x2a1a0d, 0.85);
  scene.add(hemiLight);

  var dirLight = new THREE.DirectionalLight(0xffe6c2, 1.05);
  dirLight.position.set(6, 11, 8);
  scene.add(dirLight);

  var fillLight = new THREE.DirectionalLight(0x7077cf, 0.55);
  fillLight.position.set(-9, 7, -6);
  scene.add(fillLight);

  // --------------------------------------------------------------------------
  // 3. Closed 3D Micro-Drone Race Track Spline + 8 Glowing LED Gates
  // --------------------------------------------------------------------------
  var trackWaypoints = [
    new THREE.Vector3(0.0, 1.15, 7.6),
    new THREE.Vector3(5.6, 1.55, 6.4),
    new THREE.Vector3(8.8, 2.25, 1.6),
    new THREE.Vector3(7.4, 1.35, -4.6),
    new THREE.Vector3(2.2, 2.55, -8.2),
    new THREE.Vector3(-4.8, 1.65, -7.2),
    new THREE.Vector3(-8.8, 1.25, -1.8),
    new THREE.Vector3(-6.4, 2.10, 4.8)
  ];
  var trackCurve = new THREE.CatmullRomCurve3(trackWaypoints, true, 'catmullrom', 0.5);

  // Glowing floor guide line hugging the hardwood floor directly under the track
  var floorSamples = [];
  var sampleCount = 160;
  for (var si = 0; si <= sampleCount; si++) {
    var pt = trackCurve.getPointAt(si / sampleCount);
    floorSamples.push(new THREE.Vector3(pt.x, 0.03, pt.z));
  }
  var floorTrackCurve = new THREE.CatmullRomCurve3(floorSamples, true);
  var floorLineGeo = new THREE.TubeGeometry(floorTrackCurve, 180, 0.045, 6, true);
  var floorLineMat = new THREE.MeshBasicMaterial({ color: 0x7077cf, transparent: true, opacity: 0.55 });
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
    var strip = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.85),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -1 })
    );
    strip.rotation.x = -Math.PI / 2;
    var p0 = trackCurve.getPointAt(0);
    var t0 = trackCurve.getTangentAt(0);
    strip.position.set(p0.x, 0.012, p0.z);
    strip.rotation.z = -Math.atan2(t0.x, t0.z);
    scene.add(strip);
  }
  createCheckeredStrip();

  // Build 8 Glowing Race Gates along the spline
  var gateColors = [0x10b981, 0x7077cf, 0xf5b256, 0x10b981, 0x7077cf, 0x10b981, 0xf5b256, 0x7077cf];
  var baseMat = new THREE.MeshStandardMaterial({ color: 0x1a1d2e, roughness: 0.45, metalness: 0.55 });

  for (var gi = 0; gi < 8; gi++) {
    var u = gi / 8;
    var pos = trackCurve.getPointAt(u);
    var tan = trackCurve.getTangentAt(u).normalize();
    var colorHex = gateColors[gi];

    var gateGroup = new THREE.Group();
    gateGroup.position.copy(pos);
    var lookTarget = pos.clone().add(tan);
    gateGroup.lookAt(lookTarget);

    var neonMat = new THREE.MeshBasicMaterial({ color: colorHex });
    var innerCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });

    if (gi === 0) {
      // Start/Finish Square Arch anchored to the hardwood floor
      var archW = 2.6;
      var archH = pos.y + 1.05;
      var floorOffset = -pos.y;

      var leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, archH, 10), neonMat);
      leftPost.position.set(-archW / 2, floorOffset + archH / 2, 0);
      gateGroup.add(leftPost);

      var rightPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, archH, 10), neonMat);
      rightPost.position.set(archW / 2, floorOffset + archH / 2, 0);
      gateGroup.add(rightPost);

      var topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, archW + 0.14, 10), new THREE.MeshBasicMaterial({ color: 0xf5b256 }));
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, floorOffset + archH, 0);
      gateGroup.add(topBar);

      var basePadL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.36), baseMat);
      basePadL.position.set(-archW / 2, floorOffset + 0.04, 0);
      gateGroup.add(basePadL);
      var basePadR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.36), baseMat);
      basePadR.position.set(archW / 2, floorOffset + 0.04, 0);
      gateGroup.add(basePadR);
    } else if (gi % 2 === 1) {
      // Glowing Circular Race Hoop on Hardwood Floor Stand
      var ringR = 1.15;
      var ring = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.048, 12, 36), neonMat);
      gateGroup.add(ring);
      var coreRing = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.018, 8, 36), innerCoreMat);
      gateGroup.add(coreRing);

      var standH = Math.max(0.15, pos.y - ringR);
      var stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, standH, 8), baseMat);
      stand.position.set(0, -ringR - standH / 2, 0);
      gateGroup.add(stand);

      var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.07, 12), baseMat);
      foot.position.set(0, -pos.y + 0.035, 0);
      gateGroup.add(foot);
    } else {
      // Hexagonal / Diamond Gate Frame
      var hexR = 1.24;
      var hex = new THREE.Mesh(new THREE.TorusGeometry(hexR, 0.05, 8, 6), neonMat);
      gateGroup.add(hex);
      var hexInner = new THREE.Mesh(new THREE.TorusGeometry(hexR - 0.03, 0.018, 6, 6), innerCoreMat);
      gateGroup.add(hexInner);

      var hStand = Math.max(0.15, pos.y - hexR * 0.86);
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, hStand, 8), baseMat);
      post.position.set(0, -hexR * 0.86 - hStand / 2, 0);
      gateGroup.add(post);
      var hFoot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.36), baseMat);
      hFoot.position.set(0, -pos.y + 0.03, 0);
      gateGroup.add(hFoot);
    }

    // Cast subtle colored pool of light onto the varnished hardwood floor underneath
    if (gi % 2 === 0 || gi === 1) {
      var gateLight = new THREE.PointLight(colorHex, 1.45, 7.2, 1.7);
      gateLight.position.set(0, -pos.y * 0.35, 0);
      gateGroup.add(gateLight);
    }

    scene.add(gateGroup);
  }

  // --------------------------------------------------------------------------
  // 4. Two Animated Ducted Micro-Whoop Drones (Hero CUB-75 + Rival)
  // --------------------------------------------------------------------------
  function buildMicroWhoop(accentHex) {
    var drone = new THREE.Group();
    var frameMat = new THREE.MeshStandardMaterial({ color: 0x1b1e2c, roughness: 0.4, metalness: 0.5 });
    var accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.3, metalness: 0.25, emissive: accentHex, emissiveIntensity: 0.22 });
    var propMat = new THREE.MeshBasicMaterial({ color: 0xeef0fa, transparent: true, opacity: 0.32, side: THREE.DoubleSide });

    // Central canopy
    var canopy = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.065, 0.19), accentMat);
    canopy.position.set(0, 0.025, 0);
    drone.add(canopy);

    // FPV Camera lens
    var cam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.04, 10),
      new THREE.MeshBasicMaterial({ color: 0x111111 })
    );
    cam.rotation.x = Math.PI / 2;
    cam.position.set(0, 0.035, 0.105);
    drone.add(cam);

    // Tail LED beacon
    var tailLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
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

    var droneLight = new THREE.PointLight(accentHex, 0.9, 4.2, 2.0);
    droneLight.position.set(0, -0.05, 0);
    drone.add(droneLight);

    drone.scale.setScalar(1.35);
    scene.add(drone);
    return { group: drone, props: propDiscs };
  }

  var heroDrone = buildMicroWhoop(0x10b981);
  var wingDrone = buildMicroWhoop(0x7077cf);

  // Glowing motion-trail ribbons behind each drone
  function createTrail(colorHex, segments) {
    var positions = new Float32Array(segments * 3);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72 });
    var line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    scene.add(line);
    return { line: line, positions: positions, segments: segments };
  }
  var heroTrail = createTrail(0x10b981, 28);
  var wingTrail = createTrail(0x7077cf, 24);

  function updateDroneOnTrack(droneObj, trailObj, progress, speedBoost, timeSec, lateralOffset) {
    var u = ((progress % 1) + 1) % 1;
    var uAhead = ((progress + 0.018) % 1 + 1) % 1;
    var pos = trackCurve.getPointAt(u);
    var tan = trackCurve.getTangentAt(u).normalize();
    var tanNext = trackCurve.getTangentAt(uAhead).normalize();

    var right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
    var finalPos = pos.clone().addScaledVector(right, lateralOffset);
    finalPos.y += Math.sin(timeSec * 3.8 + lateralOffset * 5) * 0.04;

    droneObj.group.position.copy(finalPos);
    var target = finalPos.clone().add(tan);
    droneObj.group.lookAt(target);

    // Curvature-driven aerodynamic banking roll + forward speed pitch
    var turnCross = tan.x * tanNext.z - tan.z * tanNext.x;
    var bankAngle = Math.max(-0.55, Math.min(0.55, turnCross * 9.5));
    droneObj.group.rotateZ(bankAngle);
    droneObj.group.rotateX(0.18 + speedBoost * 0.14);

    for (var p = 0; p < droneObj.props.length; p++) {
      droneObj.props[p].rotation.z += 0.55;
    }

    // Update trailing spline ribbon
    var arr = trailObj.positions;
    var segs = trailObj.segments;
    for (var s = 0; s < segs; s++) {
      var tu = ((u - (s / segs) * 0.055) % 1 + 1) % 1;
      var tp = trackCurve.getPointAt(tu);
      var tt = trackCurve.getTangentAt(tu).normalize();
      var tr = new THREE.Vector3().crossVectors(tt, new THREE.Vector3(0, 1, 0)).normalize();
      tp.addScaledVector(tr, lateralOffset);
      tp.y += Math.sin(timeSec * 3.8 - s * 0.25 + lateralOffset * 5) * 0.035;
      arr[s * 3] = tp.x;
      arr[s * 3 + 1] = tp.y;
      arr[s * 3 + 2] = tp.z;
    }
    trailObj.line.geometry.attributes.position.needsUpdate = true;
  }

  // --------------------------------------------------------------------------
  // 5. Scroll-Driven 5-Section Camera Choreography
  // --------------------------------------------------------------------------
  var CAMERA_SHOTS = [
    // 0: Start Gate — Low sweeping hero angle over varnished hardwood floor
    { pos: new THREE.Vector3(-1.4, 1.55, 11.4), look: new THREE.Vector3(1.8, 1.35, 3.2) },
    // 1: 4 Stations — Mid-track banking angle along slalom corridor
    { pos: new THREE.Vector3(10.8, 2.55, 5.2), look: new THREE.Vector3(2.2, 1.65, -2.2) },
    // 2: Programs — Elevated sweeping corner overlooking the whole oak raceway
    { pos: new THREE.Vector3(5.6, 4.10, -11.2), look: new THREE.Vector3(-2.4, 1.35, -1.6) },
    // 3: Weekend Birthdays — Low dynamic sweep past the glowing finish arch
    { pos: new THREE.Vector3(-11.4, 1.70, -4.4), look: new THREE.Vector3(-1.2, 1.45, 3.6) },
    // 4: Quick Book — Clean overview of the checkered Start/Finish pit zone
    { pos: new THREE.Vector3(-6.2, 2.85, 9.6), look: new THREE.Vector3(0.4, 1.25, 3.8) }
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

    // Decay scroll speed burst smoothly
    scrollSurge *= Math.pow(0.06, dt);
    var motionScale = reduceMotion ? 0.18 : 1.0;

    heroProgress = (heroProgress + dt * (0.072 + scrollSurge * 0.18) * motionScale) % 1;
    wingProgress = (wingProgress + dt * (0.066 + scrollSurge * 0.15) * motionScale) % 1;

    updateDroneOnTrack(heroDrone, heroTrail, heroProgress, scrollSurge, elapsedSec, 0.12);
    updateDroneOnTrack(wingDrone, wingTrail, wingProgress, scrollSurge * 0.8, elapsedSec + 1.4, -0.18);

    // Smooth dt-scaled camera glide toward active section waypoint + subtle orbit & pointer parallax
    var shot = CAMERA_SHOTS[activeSection] || CAMERA_SHOTS[0];
    var orbitX = Math.sin(elapsedSec * 0.35) * 0.38 * motionScale;
    var orbitY = Math.cos(elapsedSec * 0.28) * 0.14 * motionScale;
    var targetPos = shot.pos.clone();
    targetPos.x += orbitX + pointerX * 0.35 * motionScale;
    targetPos.y += orbitY - pointerY * 0.18 * motionScale;

    var targetLook = shot.look.clone();
    targetLook.x += pointerX * 0.25 * motionScale;

    var damp = 1 - Math.exp(-4.2 * dt);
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
