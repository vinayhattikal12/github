/* -------------------------------------------------------------
 * AURA RING - PREMIUM 3D WebGL ENGINE & EDITORIAL LOGIC
 * ------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  
  /* -----------------------------------------------------------
   * SMOOTH SCROLL (LENIS)
   * ----------------------------------------------------------- */
  const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 0.95,
    smoothTouch: false
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Connect Lenis to GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  /* -----------------------------------------------------------
   * TYPOGRAPHY REVEAL ANIMATIONS (SPLITTYPE & GSAP)
   * ----------------------------------------------------------- */
  const heroSplit = new SplitType('#hero-reveal-title', { types: 'chars' });
  const scienceSplit = new SplitType('#science-reveal-title', { types: 'chars' });

  // Hero title text reveal on load
  gsap.from(heroSplit.chars, {
    opacity: 0,
    y: 35,
    stagger: 0.04,
    duration: 1.2,
    ease: "power4.out",
    delay: 0.2
  });

  // Science title text reveal on scroll
  gsap.from(scienceSplit.chars, {
    scrollTrigger: {
      trigger: "#science",
      start: "top 75%",
      end: "top 40%",
      toggleActions: "play none none reverse"
    },
    opacity: 0,
    y: 35,
    stagger: 0.04,
    duration: 1.2,
    ease: "power4.out"
  });

  /* -----------------------------------------------------------
   * PRODUCT DATA & STATE
   * ----------------------------------------------------------- */
  const state = {
    selectedModel: "horizon",
    selectedColor: "stealth",
    selectedSize: "6",
    cart: []
  };

  const productData = {
    horizon: { name: "Aura Horizon", price: 349, originalPrice: 399 },
    heritage: { name: "Aura Heritage", price: 379, originalPrice: 429 }
  };

  const colorPalettes = {
    stealth: {
      name: "Matte Black",
      color: 0x1a1a1c,
      roughness: 0.45,
      metalness: 0.85
    },
    silver: {
      name: "Titanium Silver",
      color: 0xe2e2e5,
      roughness: 0.15,
      metalness: 0.95
    },
    rose: {
      name: "Rose Gold",
      color: 0xc58f84,
      roughness: 0.18,
      metalness: 0.95
    },
    gold: {
      name: "Polished Gold",
      color: 0xdfba6b,
      roughness: 0.08,
      metalness: 0.98
    }
  };

  /* -----------------------------------------------------------
   * PROCEDURAL HDR ENVIRONMENT MAP GENERATOR
   * ----------------------------------------------------------- */
  // Generates a softbox studio lighting environment map inside a canvas texture
  function createProceduralEnvMap() {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    // Deep slate-grey ambient backdrop
    ctx.fillStyle = "#0c0c0e";
    ctx.fillRect(0, 0, 1024, 512);

    // Large main overhead softbox light
    let gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    gradient.addColorStop(0.5, "rgba(240, 235, 225, 0.4)");
    gradient.addColorStop(1, "rgba(12, 12, 14, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(256, 0, 512, 256);

    // Rim side reflection panel
    gradient = ctx.createLinearGradient(0, 256, 0, 512);
    gradient.addColorStop(0, "rgba(12, 12, 14, 0)");
    gradient.addColorStop(0.5, "rgba(255, 255, 255, 0.85)");
    gradient.addColorStop(1, "rgba(12, 12, 14, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(800, 256, 120, 256);

    // Bottom soft reflector
    gradient = ctx.createLinearGradient(0, 256, 0, 512);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.15)");
    gradient.addColorStop(1, "rgba(12, 12, 14, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(128, 256, 384, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    return texture;
  }

  const sharedEnvMap = createProceduralEnvMap();

  /* -----------------------------------------------------------
   * PROCEDURAL PCB CIRCUIT TEXTURE GENERATOR
   * ----------------------------------------------------------- */
  function createPCBTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    // PCB substrate (dark slate black)
    ctx.fillStyle = "#0c0c0e";
    ctx.fillRect(0, 0, 1024, 128);

    // Copper/Gold circuit tracks
    ctx.strokeStyle = "#cfa035";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    
    // Draw horizontal bus lines
    ctx.moveTo(0, 45); ctx.lineTo(1024, 45);
    ctx.moveTo(0, 83); ctx.lineTo(1024, 83);

    // Dynamic track routing (diagonal jogs and connectors)
    for (let i = 0; i < 20; i++) {
      let x = (i / 20) * 1024;
      ctx.moveTo(x, 45);
      ctx.lineTo(x + 20, 64);
      ctx.lineTo(x + 60, 64);
      ctx.lineTo(x + 80, 83);
      
      ctx.moveTo((x + 256) % 1024, 83);
      ctx.lineTo((x + 276) % 1024, 64);
      ctx.lineTo((x + 316) % 1024, 15);
      ctx.lineTo((x + 336) % 1024, 45);
    }
    ctx.stroke();

    // Golden solder contact pads
    ctx.fillStyle = "#cfa035";
    for (let i = 0; i < 40; i++) {
      let x = (i * 37) % 1024;
      ctx.fillRect(x, 25, 6, 6);
      ctx.fillRect((x + 50) % 1024, 98, 8, 4);
      ctx.beginPath();
      ctx.arc(x, 64, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // White silkscreen components outlines
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < 12; i++) {
      let x = (i * 85) % 1024;
      ctx.strokeRect(x, 50, 15, 12);
      ctx.strokeRect(x + 30, 20, 8, 8);
    }
    ctx.globalAlpha = 1.0;

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }

  const pcbTexture = createPCBTexture();

  /* -----------------------------------------------------------
   * THREE.JS GEOMETRY DEFINITIONS (SMART WEARABLE FORM FACTOR)
   * ----------------------------------------------------------- */
  // 1. Horizon Shape (Lathing points to create a smooth, gold dome comfort-fit profile)
  function createHorizonOuterGeometry() {
    const points = [];
    // Cross-section: x = radius, y = height. Revolved around Y axis.
    points.push(new THREE.Vector2(0.86, -0.225)); // Bottom-inner
    points.push(new THREE.Vector2(0.92, -0.225)); // Bottom-outer chamfer
    points.push(new THREE.Vector2(0.965, -0.11)); // Lower dome profile
    points.push(new THREE.Vector2(0.99, 0.0));     // Center dome (max dome thickness)
    points.push(new THREE.Vector2(0.965, 0.11));  // Upper dome profile
    points.push(new THREE.Vector2(0.92, 0.225));  // Top-outer chamfer
    points.push(new THREE.Vector2(0.86, 0.225));  // Top-inner

    const geometry = new THREE.LatheGeometry(points, 120);
    return geometry;
  }

  // 2. Heritage Shape (Plateau flat top, but with wide bevels to match the domed thickness)
  function createHeritageOuterGeometry() {
    const shape = new THREE.Shape();
    // Plateau dome profile: flat top at y = 0.98, flared bottom arc
    shape.moveTo(0.5, 0.86);
    shape.lineTo(0.2, 0.98);
    shape.lineTo(-0.2, 0.98);
    shape.lineTo(-0.5, 0.86);
    shape.absarc(0, 0, 1.0, 2.1, 2 * Math.PI + 1.04, false);
    shape.lineTo(0.5, 0.86);

    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.86, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    // Wide bevels to make the face curve like the Horizon dome
    const extrudeSettings = {
      depth: 0.35,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05
    };
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.center();
    return geometry;
  }

  // 3. Inner Resin Sleeve (encapsulates sensors inside the metal ring)
  function createResinGeometry() {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.858, 0, Math.PI * 2, false);

    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.818, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    const extrudeSettings = {
      depth: 0.43,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.008,
      bevelThickness: 0.008
    };
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.center();
    return geometry;
  }

  // 4. SMD LED package generator (creates detailed physical chip package)
  function createSMDLED(colorHex) {
    const ledGroup = new THREE.Group();
    
    // Casing (light grey plastic package)
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.04, 0.015),
      new THREE.MeshStandardMaterial({ color: 0xbababa, roughness: 0.5, metalness: 0.1 })
    );
    ledGroup.add(base);

    // Glowing core chip
    const chip = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.02, 0.016),
      new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false })
    );
    chip.position.z = 0.003;
    ledGroup.add(chip);

    ledGroup.userData = { chip };
    return ledGroup;
  }

  /* -----------------------------------------------------------
   * COMPOSITE RING GROUP GENERATION
   * ----------------------------------------------------------- */
  function buildCompositeRing(colorKey, hasExplodedCapacity = false) {
    const rootGroup = new THREE.Group();
    const config = colorPalettes[colorKey];

    // Metallic PBR Material
    const metalMat = new THREE.MeshStandardMaterial({
      color: config.color,
      roughness: config.roughness,
      metalness: config.metalness,
      envMap: sharedEnvMap,
      roughnessMap: null,
      metalnessMap: null
    });

    // 1. Titanium Shell Group (moves up in exploded view)
    const shellGroup = new THREE.Group();
    shellGroup.name = "shellGroup";
    
    const horizonGeom = createHorizonOuterGeometry();
    const horizonMesh = new THREE.Mesh(horizonGeom, metalMat);
    horizonMesh.name = "horizon";
    shellGroup.add(horizonMesh);

    const heritageGeom = createHeritageOuterGeometry();
    const heritageMesh = new THREE.Mesh(heritageGeom, metalMat.clone());
    heritageMesh.name = "heritage";
    heritageMesh.visible = false;
    heritageMesh.rotation.x = Math.PI / 2; // Rotate to align with Horizon's Y-axis
    shellGroup.add(heritageMesh);
    
    rootGroup.add(shellGroup);

    // 2. Resin Sleeve Group (moves down in exploded view)
    const resinGroup = new THREE.Group();
    resinGroup.name = "resinGroup";

    // Transparent glassy sleeve
    const resinMesh = new THREE.Mesh(
      createResinGeometry(),
      new THREE.MeshStandardMaterial({
        color: 0x0a0a0c,
        roughness: 0.08,
        metalness: 0.2,
        transparent: true,
        opacity: 0.5,
        envMap: sharedEnvMap
      })
    );
    resinMesh.rotation.x = Math.PI / 2; // Rotate to align with Horizon's Y-axis
    resinGroup.add(resinMesh);

    // Chrome inner border rings/lips flanking the sleeve borders
    const chromeRimMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 1.0,
      envMap: sharedEnvMap
    });
    const rimGeom = new THREE.TorusGeometry(0.854, 0.008, 8, 80);
    
    const topRim = new THREE.Mesh(rimGeom, chromeRimMat);
    topRim.position.set(0, 0.21, 0);
    topRim.rotation.x = Math.PI / 2;

    const bottomRim = new THREE.Mesh(rimGeom, chromeRimMat);
    bottomRim.position.set(0, -0.21, 0);
    bottomRim.rotation.x = Math.PI / 2;

    resinGroup.add(topRim, bottomRim);

    // Cylinder with gold PCB texture maps underneath the sleeve
    const pcbGeom = new THREE.CylinderGeometry(0.853, 0.853, 0.41, 64, 1, true);
    const pcbMat = new THREE.MeshStandardMaterial({
      map: pcbTexture,
      roughness: 0.35,
      metalness: 0.3,
      transparent: true,
      opacity: 0.95
    });
    const pcbMesh = new THREE.Mesh(pcbGeom, pcbMat);
    pcbMesh.rotation.y = Math.PI / 2;
    resinGroup.add(pcbMesh);

    // 3. Precision Vitals Sensors (detailed SMD LED packages + contacts in X-Z circular plane)
    const sensorsGroup = new THREE.Group();

    // Bottom center Green PPG LED
    const greenLED = createSMDLED(0x00ff87);
    greenLED.position.set(0, 0, 0.835);
    greenLED.rotation.set(0, Math.PI, 0);
    sensorsGroup.add(greenLED);

    // Bottom-left Red Infrared LED (offset left in circular X-Z plane, facing origin)
    const redLED = createSMDLED(0xff2d55);
    const thetaRed = -0.3;
    redLED.position.set(0.835 * Math.sin(thetaRed), 0, 0.835 * Math.cos(thetaRed));
    redLED.rotation.set(0, thetaRed + Math.PI, 0);
    sensorsGroup.add(redLED);

    // Bottom-right Yellow/Ambient Sensor (offset right in circular X-Z plane, facing origin)
    const yellowLED = createSMDLED(0xffd700);
    const thetaYellow = 0.3;
    yellowLED.position.set(0.835 * Math.sin(thetaYellow), 0, 0.835 * Math.cos(thetaYellow));
    yellowLED.rotation.set(0, thetaYellow + Math.PI, 0);
    sensorsGroup.add(yellowLED);

    // Gold contact pads
    const goldPinMat = new THREE.MeshStandardMaterial({
      color: 0xc49d3c,
      roughness: 0.15,
      metalness: 0.85,
      envMap: sharedEnvMap
    });
    const pinGeom = new THREE.BoxGeometry(0.08, 0.04, 0.015);
    
    const pinLeft = new THREE.Mesh(pinGeom, goldPinMat);
    const thetaPinL = -0.65;
    pinLeft.position.set(0.835 * Math.sin(thetaPinL), 0, 0.835 * Math.cos(thetaPinL));
    pinLeft.rotation.set(0, thetaPinL + Math.PI, 0);

    const pinRight = new THREE.Mesh(pinGeom, goldPinMat);
    const thetaPinR = 0.65;
    pinRight.position.set(0.835 * Math.sin(thetaPinR), 0, 0.835 * Math.cos(thetaPinR));
    pinRight.rotation.set(0, thetaPinR + Math.PI, 0);

    sensorsGroup.add(pinLeft, pinRight);
    resinGroup.add(sensorsGroup);
    rootGroup.add(resinGroup);

    // State mapping API
    rootGroup.userData = {
      metalMat,
      greenLed: greenLED.userData.chip,
      redLed: redLED.userData.chip,
      time: 0,
      updateColor: function(key) {
        const palette = colorPalettes[key];
        gsap.to(metalMat.color, {
          r: ((palette.color >> 16) & 255) / 255,
          g: ((palette.color >> 8) & 255) / 255,
          b: (palette.color & 255) / 255,
          duration: 0.8
        });
        gsap.to(metalMat, {
          roughness: palette.roughness,
          metalness: palette.metalness,
          duration: 0.8
        });
        // Sync heritage material copy
        gsap.to(heritageMesh.material.color, {
          r: ((palette.color >> 16) & 255) / 255,
          g: ((palette.color >> 8) & 255) / 255,
          b: (palette.color & 255) / 255,
          duration: 0.8
        });
        gsap.to(heritageMesh.material, {
          roughness: palette.roughness,
          metalness: palette.metalness,
          duration: 0.8
        });
      },
      updateShape: function(shape) {
        horizonMesh.visible = (shape === "horizon");
        heritageMesh.visible = (shape === "heritage");
      }
    };

    return rootGroup;
  }

  /* -----------------------------------------------------------
   * WEBGL SCENE 1: CINEMATIC FIXED BACKGROUND (HERO / SCIENCE)
   * ----------------------------------------------------------- */
  const scrollContainer = document.getElementById("hero-canvas-container");
  const scrollScene = new THREE.Scene();

  const scrollCamera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  scrollCamera.position.set(0, 0, 6.0);

  const scrollRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  scrollRenderer.setSize(window.innerWidth, window.innerHeight);
  scrollRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  scrollRenderer.physicallyCorrectLights = true;
  scrollRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  scrollRenderer.toneMappingExposure = 1.05;
  scrollRenderer.outputEncoding = THREE.sRGBEncoding;
  scrollContainer.appendChild(scrollRenderer.domElement);

  // Studio Lighting
  scrollScene.add(new THREE.AmbientLight(0xffffff, 0.6));
  
  const sDirLight1 = new THREE.DirectionalLight(0xfff8f0, 2.0);
  sDirLight1.position.set(4, 6, 4);
  scrollScene.add(sDirLight1);

  const sDirLightRim = new THREE.DirectionalLight(0xffffff, 3.5);
  sDirLightRim.position.set(-2, 5, -5);
  scrollScene.add(sDirLightRim);

  const sDirLightSoft = new THREE.DirectionalLight(0xe2dbcd, 1.0);
  sDirLightSoft.position.set(-5, -2, 2);
  scrollScene.add(sDirLightSoft);

  // Instantiate scroll 3D ring group hierarchy to avoid GSAP conflict
  const scrollRingGroup = new THREE.Group();
  scrollRingGroup.rotation.set(0.2, -0.4, 0.1);
  scrollScene.add(scrollRingGroup);

  const breathingGroup = new THREE.Group();
  scrollRingGroup.add(breathingGroup);

  const actualRing = buildCompositeRing(state.selectedColor, true);
  breathingGroup.add(actualRing);

  // Link state API to parent
  scrollRingGroup.userData = actualRing.userData;

  /* -----------------------------------------------------------
   * GSAP CINEMATIC CAMERA SCROLLTIMELINE (EXPLODED REVEAL)
   * ----------------------------------------------------------- */
  const outerTitaniumShell = scrollRingGroup.getObjectByName("shellGroup");
  const innerResinSleeve = scrollRingGroup.getObjectByName("resinGroup");

  const cinematicTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      endTrigger: "#science",
      end: "bottom bottom",
      scrub: 1.2,
      invalidateOnRefresh: true
    }
  });

  // Step 1: Camera rotation and positioning as we scroll from Hero to Science
  cinematicTimeline.to(scrollRingGroup.rotation, {
    x: 1.35,              // Tilt forward to expose the interior bottom
    y: Math.PI * 1.5,      // Face the sensors directly to screen
    z: 0.1,
    ease: "power2.inOut"
  }, 0);

  cinematicTimeline.to(scrollRingGroup.position, {
    x: 0,                                          // Always center-aligned
    y: () => window.innerWidth > 1024 ? -0.1 : 0.4,
    z: () => window.innerWidth > 1024 ? 0.85 : -0.2, // Moderate zoom in center column spacer
    ease: "power2.inOut"
  }, 0);

  // Step 2: Explode Ring components at the height of Science Section
  cinematicTimeline.to(outerTitaniumShell.position, {
    y: 0.8,               // Outer Titanium slides up
    ease: "power2.inOut"
  }, 0.4);

  cinematicTimeline.to(innerResinSleeve.position, {
    y: -0.8,              // Inner Resin sleeve slides down
    ease: "power2.inOut"
  }, 0.4);

  // Step 3: Reassemble ring when leaving the Science section
  cinematicTimeline.to(outerTitaniumShell.position, {
    y: 0,
    ease: "power2.inOut"
  }, 0.8);

  cinematicTimeline.to(innerResinSleeve.position, {
    y: 0,
    ease: "power2.inOut"
  }, 0.8);

  cinematicTimeline.to(scrollRingGroup.position, {
    y: () => window.innerWidth > 1024 ? -0.5 : 0.2, // Sink slightly on exit, do not slide off-screen to prevent clipping
    ease: "power2.inOut"
  }, 0.9);

  // Toggle Fixed Canvas visibility state (adds direct display toggle to prevent fixed overlay rendering)
  gsap.to(scrollContainer, {
    scrollTrigger: {
      trigger: "#materials",
      start: "top top",
      end: "bottom top",
      scrub: true,
      onLeave: () => { scrollContainer.style.display = "none"; },
      onEnterBack: () => { scrollContainer.style.display = "block"; }
    },
    opacity: 0,
    pointerEvents: "none"
  });

  gsap.set(scrollContainer, { opacity: 1 });

  /* -----------------------------------------------------------
   * WEBGL SCENE 2: INTERACTIVE CUSTOMIZER CANVAS (360 VIEW)
   * ----------------------------------------------------------- */
  const custContainer = document.getElementById("customizer-canvas-container");
  const custScene = new THREE.Scene();

  const custCamera = new THREE.PerspectiveCamera(36, custContainer.clientWidth / custContainer.clientHeight, 0.1, 100);
  custCamera.position.set(0, 0, 5.8);

  const custRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  custRenderer.setSize(custContainer.clientWidth, custContainer.clientHeight);
  custRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  custRenderer.physicallyCorrectLights = true;
  custRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  custRenderer.toneMappingExposure = 1.05;
  custRenderer.outputEncoding = THREE.sRGBEncoding;
  custContainer.appendChild(custRenderer.domElement);

  // Customizer Studio Lighting
  custScene.add(new THREE.AmbientLight(0xffffff, 0.6));
  
  const cDirLight1 = new THREE.DirectionalLight(0xfff8f0, 2.0);
  cDirLight1.position.set(5, 5, 4);
  custScene.add(cDirLight1);

  const cDirLightRim = new THREE.DirectionalLight(0xffffff, 3.5);
  cDirLightRim.position.set(-2, 5, -5);
  custScene.add(cDirLightRim);

  const cDirLightSoft = new THREE.DirectionalLight(0xe2dbcd, 1.0);
  cDirLightSoft.position.set(-5, -2, 2);
  custScene.add(cDirLightSoft);

  // Customizer Ring model
  const custRingGroup = buildCompositeRing(state.selectedColor, false);
  custRingGroup.rotation.set(0.3, -0.6, 0.15);
  custScene.add(custRingGroup);



  // Interactive 360° Drag-to-Rotate
  let isDragging = false;
  let prevMousePos = { x: 0, y: 0 };
  let dragVelocity = { x: 0, y: 0 };
  const customizerBox = document.getElementById("customizer-preview-box");

  customizerBox.addEventListener("mousedown", (e) => {
    isDragging = true;
    prevMousePos = { x: e.clientX, y: e.clientY };
    dragVelocity = { x: 0, y: 0 };
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    const delta = {
      x: e.clientX - prevMousePos.x,
      y: e.clientY - prevMousePos.y
    };

    const dragAxis = new THREE.Vector3(delta.y, delta.x, 0).normalize();
    const dragDistance = Math.sqrt(delta.x * delta.x + delta.y * delta.y);
    const rotationSpeed = 0.007;

    if (dragDistance > 0) {
      const angle = dragDistance * rotationSpeed;
      const q = new THREE.Quaternion().setFromAxisAngle(dragAxis, angle);
      custRingGroup.quaternion.premultiply(q);

      dragVelocity.x = delta.x * rotationSpeed;
      dragVelocity.y = delta.y * rotationSpeed;
    }

    prevMousePos = { x: e.clientX, y: e.clientY };
  });

  // Mobile Touch rotate support
  customizerBox.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      dragVelocity = { x: 0, y: 0 };
    }
  });

  window.addEventListener("touchend", () => {
    isDragging = false;
  });

  customizerBox.addEventListener("touchmove", (e) => {
    if (!isDragging || e.touches.length !== 1) return;

    const delta = {
      x: e.touches[0].clientX - prevMousePos.x,
      y: e.touches[0].clientY - prevMousePos.y
    };

    const dragAxis = new THREE.Vector3(delta.y, delta.x, 0).normalize();
    const dragDistance = Math.sqrt(delta.x * delta.x + delta.y * delta.y);
    const rotationSpeed = 0.008;

    if (dragDistance > 0) {
      const angle = dragDistance * rotationSpeed;
      const q = new THREE.Quaternion().setFromAxisAngle(dragAxis, angle);
      custRingGroup.quaternion.premultiply(q);

      dragVelocity.x = delta.x * rotationSpeed;
      dragVelocity.y = delta.y * rotationSpeed;
    }

    prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  });

  /* -----------------------------------------------------------
   * DUAL RENDER CLOCK LOOP
   * ----------------------------------------------------------- */
  const clock = new THREE.Clock();

  function tick() {
    const elapsed = clock.getElapsedTime();

    // 1. Subtle cinematic breathing floating motion on scroll ring (smooth dampening on scroll to prevent conflict snaps)
    const scrollY = window.scrollY;
    const amplitude = Math.max(0, 1 - (scrollY / (window.innerHeight * 0.9)));
    breathingGroup.position.y = Math.sin(elapsed * 1.2) * 0.06 * amplitude;
    breathingGroup.rotation.y = Math.cos(elapsed * 0.7) * 0.05 * amplitude;
    breathingGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.03 * amplitude;

    // 2. Pulse vitals sensors emissive rates softly (calm recovery pulse)
    const pulseFactor = 0.7 + Math.sin(elapsed * 3.5) * 0.3;
    scrollRingGroup.userData.greenLed.material.color.setHex(0x00ff87).multiplyScalar(pulseFactor);
    custRingGroup.userData.greenLed.material.color.setHex(0x00ff87).multiplyScalar(pulseFactor);

    // 3. Inertia damping & auto-tumble rotation for Customizer Ring (using Quaternions to prevent gimbal lock)
    if (!isDragging) {
      // Damping velocity
      dragVelocity.x *= 0.95;
      dragVelocity.y *= 0.95;

      const velDist = Math.sqrt(dragVelocity.x * dragVelocity.x + dragVelocity.y * dragVelocity.y);
      if (velDist > 0.0002) {
        const axis = new THREE.Vector3(dragVelocity.y, dragVelocity.x, 0).normalize();
        const q = new THREE.Quaternion().setFromAxisAngle(axis, velDist);
        custRingGroup.quaternion.premultiply(q);
      } else {
        // Organic dual-axis auto-rotation when still (spin around world Y, oscillate vertically on X)
        const autoQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(
          Math.sin(elapsed * 0.6) * 0.0015, // vertical tumble wave
          0.004,                           // gentle horizontal spin
          0,
          'XYZ'
        ));
        custRingGroup.quaternion.premultiply(autoQ);
      }
    }

    // Render loop
    scrollRenderer.render(scrollScene, scrollCamera);
    custRenderer.render(custScene, custCamera);

    window.requestAnimationFrame(tick);
  }

  // Run loops
  tick();

  // Unified Resize handler
  function handleResize() {
    // Scroll renderer resize
    scrollCamera.aspect = window.innerWidth / window.innerHeight;
    scrollCamera.updateProjectionMatrix();
    scrollRenderer.setSize(window.innerWidth, window.innerHeight);

    // Customizer renderer resize
    const w = custContainer.clientWidth;
    const h = custContainer.clientHeight;
    if (w && h) {
      custCamera.aspect = w / h;
      custCamera.updateProjectionMatrix();
      custRenderer.setSize(w, h);
    }
  }

  window.addEventListener("resize", handleResize);
  
  // Call immediately, on DOM completion, and on window load to ensure clientWidth/clientHeight are fully resolved
  handleResize();
  window.addEventListener("load", handleResize);
  setTimeout(handleResize, 100);
  setTimeout(handleResize, 500); // Fail-safe for slow stylesheet load

  /* -----------------------------------------------------------
   * CONFIGURATOR ACTIONS
   * ----------------------------------------------------------- */
  const modelOptions = document.querySelectorAll(".model-option");
  const colorOptions = document.querySelectorAll(".color-option");
  const sizeOptions = document.querySelectorAll(".size-option");
  const activeColorText = document.getElementById("active-color-text");
  const priceDisplay = document.getElementById("cust-price");
  const originalPriceDisplay = document.getElementById("cust-original-price");
  const customizerTitle = document.getElementById("customizer-product-title");
  const customizerDesc = document.getElementById("cust-model-desc");
 
  // Model toggles
  modelOptions.forEach(btn => {
    btn.addEventListener("click", () => {
      modelOptions.forEach(x => x.classList.remove("active"));
      btn.classList.add("active");
 
      const model = btn.getAttribute("data-model");
      state.selectedModel = model;
 
      // Update 3D mesh toggles
      custRingGroup.userData.updateShape(model);
      scrollRingGroup.userData.updateShape(model);
 
      // Micro zoom bounce
      gsap.fromTo(custRingGroup.scale,
        { x: 0.85, y: 0.85, z: 0.85 },
        { x: 1.0, y: 1.0, z: 1.0, duration: 0.6, ease: "back.out(2)" }
      );
 
      // Typography
      const info = productData[model];
      customizerTitle.textContent = info.name.toUpperCase();
      priceDisplay.textContent = `$${info.price}`;
      originalPriceDisplay.textContent = `$${info.originalPrice}`;

      if (customizerDesc) {
        customizerDesc.textContent = model === "horizon"
          ? "A seamless, perfectly circular band crafted from aerospace-grade titanium."
          : "A classic flat-topped silhouette detailing structural strength and luxury style.";
      }
    });
  });

  // Finish updates
  colorOptions.forEach(btn => {
    btn.addEventListener("click", () => {
      colorOptions.forEach(x => x.classList.remove("active"));
      btn.classList.add("active");

      const color = btn.getAttribute("data-color");
      state.selectedColor = color;

      activeColorText.textContent = colorPalettes[color].name;

      // Lerp metal shader properties
      custRingGroup.userData.updateColor(color);
      scrollRingGroup.userData.updateColor(color);
    });
  });

  // Size updates
  sizeOptions.forEach(btn => {
    btn.addEventListener("click", () => {
      sizeOptions.forEach(x => x.classList.remove("active"));
      btn.classList.add("active");
      state.selectedSize = btn.textContent.trim();
    });
  });



  /* -----------------------------------------------------------
   * E-COMMERCE CART DRAWER LOGIC
   * ----------------------------------------------------------- */
  const cartToggleBtn = document.getElementById("cart-toggle-btn");
  const closeCartBtn = document.getElementById("close-cart-btn");
  const cartOverlay = document.getElementById("cart-overlay");
  const cartDrawer = document.getElementById("cart-drawer");
  const addToCartBtn = document.getElementById("add-to-cart-btn");
  const cartItemsList = document.getElementById("cart-items-list");
  const cartTotalPrice = document.getElementById("cart-total-price");
  const headerCartCount = document.getElementById("header-cart-count");

  function openCart() {
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("open");
    lenis.stop(); // Stop scroll while cart drawer is open
  }

  function closeCart() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("open");
    lenis.start();
  }

  cartToggleBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);

  addToCartBtn.addEventListener("click", () => {
    const product = productData[state.selectedModel];
    const color = colorPalettes[state.selectedColor];
    const cartItemId = `${state.selectedModel}-${state.selectedColor}-${state.selectedSize}`;
    
    const existing = state.cart.find(x => x.id === cartItemId);
    
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: cartItemId,
        model: state.selectedModel,
        modelName: product.name,
        color: state.selectedColor,
        colorName: color.name,
        size: state.selectedSize,
        price: product.price,
        qty: 1
      });
    }

    renderCart();
    openCart();

    gsap.fromTo(addToCartBtn, { scale: 0.95 }, { scale: 1, duration: 0.3, ease: "back.out(2)" });
  });

  function renderCart() {
    if (state.cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="cart-empty-message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
          <p>Your shopping bag is empty.</p>
        </div>
      `;
      headerCartCount.classList.remove("active");
      headerCartCount.textContent = "0";
      cartTotalPrice.textContent = "$0";
      lucide.createIcons();
      return;
    }

    let itemsHtml = "";
    let subtotal = 0;
    let totalItems = 0;

    state.cart.forEach(item => {
      subtotal += item.price * item.qty;
      totalItems += item.qty;
      const gradient = getGradientCss(item.color);

      itemsHtml += `
        <div class="cart-item">
          <div class="cart-item-preview" style="background: ${gradient};">
            <svg width="34" height="34" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="6"/>
              <ellipse cx="50" cy="50" rx="28" ry="18" fill="#0d0d0f" />
              <circle cx="50" cy="40" r="2" fill="#00ff87" />
            </svg>
          </div>
          
          <div class="cart-item-info">
            <span class="cart-item-name">${item.modelName}</span>
            <div class="cart-item-meta">
              <span>Finish: ${item.colorName}</span>
              <span>Size: ${item.size}</span>
            </div>
            <span class="cart-item-price">$${item.price}</span>
            
            <div class="cart-item-controls">
              <button class="qty-btn dec-qty" data-id="${item.id}">-</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn inc-qty" data-id="${item.id}">+</button>
            </div>
          </div>
          
          <button class="remove-item-btn" data-id="${item.id}" aria-label="Remove item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;
    });

    cartItemsList.innerHTML = itemsHtml;
    cartTotalPrice.textContent = `$${subtotal}`;
    headerCartCount.textContent = totalItems;
    headerCartCount.classList.add("active");

    // Bind triggers
    document.querySelectorAll(".dec-qty").forEach(btn => {
      btn.addEventListener("click", () => adjustQty(btn.getAttribute("data-id"), -1));
    });
    document.querySelectorAll(".inc-qty").forEach(btn => {
      btn.addEventListener("click", () => adjustQty(btn.getAttribute("data-id"), 1));
    });
    document.querySelectorAll(".remove-item-btn").forEach(btn => {
      btn.addEventListener("click", () => removeItem(btn.getAttribute("data-id")));
    });

    lucide.createIcons();
  }

  function adjustQty(itemId, amount) {
    const item = state.cart.find(x => x.id === itemId);
    if (!item) return;

    item.qty += amount;
    if (item.qty <= 0) {
      removeItem(itemId);
    } else {
      renderCart();
    }
  }

  function removeItem(itemId) {
    state.cart = state.cart.filter(x => x.id !== itemId);
    renderCart();
  }

  function getGradientCss(colorKey) {
    switch (colorKey) {
      case "stealth": return "#1a1a1c";
      case "rose": return "#c58f84";
      case "silver": return "#e2e2e5";
      case "gold": return "#dfba6b";
      default: return "#222";
    }
  }

  /* -----------------------------------------------------------
   * INTERACTIVE BIOMETRIC APP DASHBOARD
   * ----------------------------------------------------------- */
  const tabBtns = document.querySelectorAll(".dashboard-tab-btn");
  const scoreVal = document.getElementById("dashboard-score-val");
  const scoreLabel = document.getElementById("dashboard-score-label");
  const scoreProgress = document.getElementById("score-circle-progress");
  const graphTitle = document.getElementById("graph-title");
  const graphStatVal = document.getElementById("graph-stat-val");
  const graphPathLine = document.getElementById("graph-path-line");
  const vitalHrv = document.getElementById("vital-hrv");
  const vitalTemp = document.getElementById("vital-temp");

  const tabData = {
    readiness: {
      score: 92,
      label: "Optimal",
      offset: 26,
      graphTitle: "Heart Rate (HRV)",
      graphVal: "58 bpm",
      hrv: "74 ms",
      temp: "98.2 °F",
      path: "M 0,80 Q 50,20 100,50 T 200,30 T 300,70"
    },
    sleep: {
      score: 87,
      label: "Restful",
      offset: 42,
      graphTitle: "Sleep Cycles (REM/Deep)",
      graphVal: "7h 45m",
      hrv: "82 ms",
      temp: "97.9 °F",
      path: "M 0,90 L 40,90 L 50,40 L 70,40 L 80,90 L 150,90 L 160,20 L 190,20 L 200,90 L 250,90 L 260,60 L 280,60 L 300,90"
    },
    hrv: {
      score: 79,
      label: "Balanced",
      offset: 68,
      graphTitle: "HRV Autonomic Stress",
      graphVal: "68 ms",
      hrv: "65 ms",
      temp: "98.5 °F",
      path: "M 0,50 C 50,10 100,90 150,50 C 200,10 250,90 300,50"
    }
  };

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(x => x.classList.remove("active"));
      btn.classList.add("active");

      const key = btn.getAttribute("data-dashboard-tab");
      const data = tabData[key];

      if (data) {
        // Animate score value text count
        gsap.to(scoreVal, {
          innerText: data.score,
          duration: 0.8,
          snap: { innerText: 1 },
          ease: "power2.out"
        });

        // Animate progress circle dash offset
        gsap.to(scoreProgress, {
          strokeDashoffset: data.offset,
          duration: 0.8,
          ease: "power2.out"
        });

        scoreLabel.textContent = data.label;
        graphTitle.textContent = data.graphTitle;
        graphStatVal.textContent = data.graphVal;
        vitalHrv.textContent = data.hrv;
        vitalTemp.textContent = data.temp;

        // Animate/morph SVG graph path line
        gsap.to(graphPathLine, {
          attr: { d: data.path },
          duration: 0.8,
          ease: "power2.out"
        });

        // Live draw-in scanning effect
        gsap.fromTo(graphPathLine,
          { strokeDasharray: 350, strokeDashoffset: 350 },
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: "power2.out"
          }
        );
      }
    });
  });

  /* -----------------------------------------------------------
   * METALLURGY BLUEPRINT STATS COUNT UP
   * ----------------------------------------------------------- */
  const statTensile = document.getElementById("stat-tensile");
  const statDensity = document.getElementById("stat-density");

  if (statTensile && statDensity) {
    gsap.fromTo(statTensile, 
      { innerText: 0 },
      {
        innerText: 900,
        duration: 1.8,
        snap: { innerText: 1 },
        scrollTrigger: {
          trigger: ".materials-blueprint-container",
          start: "top 85%",
          toggleActions: "play none none none"
        },
        ease: "power2.out",
        onUpdate: () => {
          statTensile.innerHTML = `${statTensile.innerText}<span>MPa</span>`;
        }
      }
    );

    const densityObj = { value: 0 };
    gsap.to(densityObj, {
      value: 4.43,
      duration: 1.8,
      scrollTrigger: {
        trigger: ".materials-blueprint-container",
        start: "top 85%",
        toggleActions: "play none none none"
      },
      ease: "power2.out",
      onUpdate: () => {
        statDensity.innerHTML = `${densityObj.value.toFixed(2)}<span>g/cm³</span>`;
      }
    });
  }

  document.getElementById("checkout-btn").addEventListener("click", () => {
    if (state.cart.length === 0) return;
    alert("Checkout simulation complete! Thank you for purchasing Aura.");
    state.cart = [];
    renderCart();
    closeCart();
  });
});
