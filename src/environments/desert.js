// Cinematic low-poly desert: layered dunes, a clear oasis focal point,
// recognizable saguaro cacti, and two curved palms with broad fronds.
export function createDesertEnvironment({ THREE, scene }) {
  const sandMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 1,
    flatShading: true
  });
  const cactusMaterial = new THREE.MeshStandardMaterial({ color: 0x39734a, roughness: 0.92 });
  const cactusHighlight = new THREE.MeshStandardMaterial({ color: 0x5d9360, roughness: 0.9 });
  const palmTrunkMaterial = new THREE.MeshStandardMaterial({ color: 0x96663d, roughness: 1 });
  const palmLeafMaterial = new THREE.MeshStandardMaterial({
    color: 0x477f4d,
    roughness: 0.9,
    side: THREE.DoubleSide
  });
  const palmLeafLight = new THREE.MeshStandardMaterial({
    color: 0x6a9857,
    roughness: 0.92,
    side: THREE.DoubleSide
  });
  const waterMaterial = new THREE.MeshStandardMaterial({
    color: 0x27999d,
    roughness: 0.24,
    metalness: 0.04,
    emissive: 0x082b2d,
    emissiveIntensity: 0.18
  });
  const shoreMaterial = new THREE.MeshStandardMaterial({ color: 0xe9c78e, roughness: 1 });
  const pebbleMaterial = new THREE.MeshStandardMaterial({ color: 0x96764f, roughness: 1 });
  const plantMaterial = new THREE.MeshStandardMaterial({ color: 0x557848, roughness: 1 });

  scene.userData.ownedMaterials = [
    sandMaterial, cactusMaterial, cactusHighlight, palmTrunkMaterial,
    palmLeafMaterial, palmLeafLight, waterMaterial, shoreMaterial,
    pebbleMaterial, plantMaterial
  ];

  const oasis = { x: 3.5, z: -1.5 };

  function duneHeight(x, z) {
    const ridgeA = 4.2 * Math.exp(-Math.pow(
      (z + 17 + Math.sin(x * 0.075) * 2.8) / 8.5, 2
    ));
    const ridgeB = 3.5 * Math.exp(-Math.pow(
      (x - 21 + Math.sin(z * 0.06) * 3.2) / 8.2, 2
    ));
    const ridgeC = 2.7 * Math.exp(-Math.pow(
      (z - 19 + Math.sin(x * 0.05) * 2.1) / 7.5, 2
    ));
    const ridgeD = 1.8 * Math.exp(-Math.pow(
      (x + 25 + Math.sin(z * 0.045) * 2.0) / 9.0, 2
    ));
    const softRoll = 0.12 * (
      Math.sin(x * 0.16 + z * 0.05) + Math.cos(z * 0.13 - x * 0.04)
    );
    const distanceToOasis = (x - oasis.x) ** 2 + (z - oasis.z) ** 2;
    const flattenedBasin = 1 - 0.97 * Math.exp(-distanceToOasis / 72);
    return Math.max(0.06, (0.18 + ridgeA + ridgeB + ridgeC + ridgeD + softRoll) * flattenedBasin);
  }

  function addDuneTerrain() {
    const size = 76;
    const segments = 112;
    const positions = [];
    const colors = [];
    const indices = [];
    const lowSand = new THREE.Color(0xc49359);
    const midSand = new THREE.Color(0xd8ad70);
    const highSand = new THREE.Color(0xefd39a);
    const shadeColor = new THREE.Color();

    for (let zi = 0; zi <= segments; zi += 1) {
      for (let xi = 0; xi <= segments; xi += 1) {
        const x = (xi / segments - 0.5) * size;
        const z = (zi / segments - 0.5) * size;
        const y = duneHeight(x, z);
        positions.push(x, y, z);

        const elevation = THREE.MathUtils.clamp((y - 0.15) / 5.2, 0, 1);
        shadeColor.copy(lowSand).lerp(midSand, Math.min(1, elevation * 1.35));
        if (elevation > 0.5) {
          shadeColor.lerp(highSand, (elevation - 0.5) * 0.55);
        }
        const grain = 0.985 + 0.015 * Math.sin(x * 0.7 + z * 0.31);
        colors.push(shadeColor.r * grain, shadeColor.g * grain, shadeColor.b * grain);
      }
    }

    for (let zi = 0; zi < segments; zi += 1) {
      for (let xi = 0; xi < segments; xi += 1) {
        const a = zi * (segments + 1) + xi;
        const b = a + segments + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const terrain = new THREE.Mesh(geometry, sandMaterial);
    terrain.receiveShadow = true;
    scene.add(terrain);
  }

  function addCactus(x, z, scale = 1, rotation = 0) {
    const cactus = new THREE.Group();
    cactus.position.set(x, duneHeight(x, z), z);
    cactus.rotation.y = rotation;
    cactus.scale.setScalar(scale);

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.46, 3.05, 9),
      cactusMaterial
    );
    body.position.y = 1.52;
    body.castShadow = true;
    body.receiveShadow = true;
    cactus.add(body);

    function addArm(side, height, reach) {
      const elbow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.2, reach, 8),
        cactusMaterial
      );
      elbow.rotation.z = Math.PI / 2;
      elbow.position.set(side * reach * 0.48, height, 0);
      elbow.castShadow = true;
      cactus.add(elbow);

      const upright = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.2, 1.08, 8),
        cactusHighlight
      );
      upright.position.set(side * reach * 0.92, height + 0.52, 0);
      upright.castShadow = true;
      cactus.add(upright);
    }

    addArm(-1, 1.12, 0.92);
    addArm(1, 1.62, 0.72);

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 9, 6),
      cactusHighlight
    );
    crown.scale.y = 0.22;
    crown.position.y = 3.02;
    cactus.add(crown);

    scene.add(cactus);
  }

  function createPalmFrondGeometry(length, width) {
    const positions = [];
    const indices = [];
    const steps = 14;
    const across = [-1, 0, 1];

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const centerY = 0.22 * Math.sin(t * Math.PI) - 1.08 * t * t;
      const bladeWidth = Math.sin(Math.PI * t) * width * (1 - 0.22 * t);
      for (const side of across) {
        const ridge = side === 0 ? 0.045 : -0.015;
        positions.push(length * t, centerY + ridge, side * bladeWidth);
      }
    }

    for (let i = 0; i < steps; i += 1) {
      const a = i * 3;
      const b = a + 3;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
      indices.push(a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }

  const palmSwayTargets = [];

  function addPalm(x, z, rotation = 0, size = 1, phase = 0) {
    const palm = new THREE.Group();
    palm.position.set(x, duneHeight(x, z), z);
    palm.rotation.y = rotation;
    palm.scale.setScalar(size);

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.12, 1.0, 0.02),
      new THREE.Vector3(0.18, 2.1, 0.04),
      new THREE.Vector3(0.02, 3.25, 0.02),
      new THREE.Vector3(-0.2, 4.35, 0)
    ]);
    const trunk = new THREE.Mesh(
      new THREE.TubeGeometry(trunkCurve, 18, 0.22, 7, false),
      palmTrunkMaterial
    );
    trunk.castShadow = true;
    palm.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(-0.2, 4.33, 0);
    palm.add(crown);

    const frondGeometry = createPalmFrondGeometry(2.85, 0.43);
    for (let i = 0; i < 9; i += 1) {
      const angle = (i / 9) * Math.PI * 2;
      const frond = new THREE.Mesh(
        frondGeometry,
        i % 3 === 0 ? palmLeafLight : palmLeafMaterial
      );
      frond.rotation.y = angle;
      frond.castShadow = true;
      crown.add(frond);
    }

    const coconutGeometry = new THREE.SphereGeometry(0.16, 7, 5);
    for (let i = 0; i < 3; i += 1) {
      const coconut = new THREE.Mesh(coconutGeometry, palmTrunkMaterial);
      const angle = (i / 3) * Math.PI * 2;
      coconut.position.set(Math.cos(angle) * 0.19, -0.12, Math.sin(angle) * 0.19);
      crown.add(coconut);
    }

    palmSwayTargets.push({ palm, phase });
    scene.add(palm);
  }

  let waterSurface = null;

  function addOasis() {
    const x = oasis.x;
    const z = oasis.z;
    const baseY = duneHeight(x, z) + 0.04;

    const shore = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.34, 9, 56),
      shoreMaterial
    );
    shore.rotation.x = Math.PI / 2;
    shore.scale.set(1.28, 0.86, 1);
    shore.position.set(x, baseY, z);
    shore.receiveShadow = true;
    scene.add(shore);

    waterSurface = new THREE.Mesh(
      new THREE.CircleGeometry(4.12, 56),
      waterMaterial
    );
    waterSurface.rotation.x = -Math.PI / 2;
    waterSurface.scale.set(1.25, 0.82, 1);
    waterSurface.position.set(x, baseY + 0.12, z);
    waterSurface.receiveShadow = true;
    scene.add(waterSurface);

    addPalm(x - 3.1, z - 1.2, -0.32, 0.92, 0.4);
    addPalm(x + 3.6, z + 1.35, 0.7, 1.04, 1.8);
  }

  function addOasisPlants() {
    const randomPositions = [
      [-2.4, -5.8], [0.2, -6.4], [7.6, -5.0], [9.2, -1.6],
      [0.4, 3.2], [6.8, 3.6], [-1.4, 0.8], [10.1, 1.8]
    ];
    const leafGeometry = new THREE.ConeGeometry(0.18, 0.72, 5);
    for (const [x, z] of randomPositions) {
      const tuft = new THREE.Group();
      tuft.position.set(x, duneHeight(x, z) + 0.12, z);
      for (let i = 0; i < 3; i += 1) {
        const leaf = new THREE.Mesh(leafGeometry, plantMaterial);
        leaf.position.y = 0.24;
        leaf.rotation.z = (i - 1) * 0.48;
        leaf.rotation.y = i * 2.1;
        tuft.add(leaf);
      }
      scene.add(tuft);
    }
  }

  function addScatteredStones() {
    const geometry = new THREE.IcosahedronGeometry(0.34, 0);
    const points = [
      [-16, -3], [-21, 12], [15, 15], [20, -14],
      [-9, 22], [28, 3], [-28, -14], [13, -23]
    ];
    for (let i = 0; i < points.length; i += 1) {
      const [x, z] = points[i];
      const stone = new THREE.Mesh(geometry, pebbleMaterial);
      stone.position.set(x, duneHeight(x, z) + 0.18, z);
      stone.scale.set(0.8 + (i % 3) * 0.3, 0.45 + (i % 2) * 0.2, 0.7 + (i % 4) * 0.15);
      stone.rotation.set(i * 0.31, i * 0.8, i * 0.17);
      stone.castShadow = true;
      scene.add(stone);
    }
  }

  addDuneTerrain();
  addCactus(-13, 8, 1.05, 0.18);
  addCactus(-19, -10, 0.86, 0.4);
  addCactus(13, 10, 1.12, -0.24);
  addCactus(18, -13, 0.94, 0.1);
  addCactus(-2, 20, 0.8, 0.35);
  addOasis();
  addOasisPlants();
  addScatteredStones();

  // Scene-specific presentation settings: no placeholder character in the landscape.
  scene.userData.showCharacter = false;
  scene.userData.camera = {
    target: new THREE.Vector3(2.4, 1.55, -1.2),
    radius: 34,
    height: 12.5,
    startAngle: 0.12,
    arc: 0.24
  };
  scene.userData.update = (seconds) => {
    for (const entry of palmSwayTargets) {
      entry.palm.rotation.z = Math.sin(seconds * 0.72 + entry.phase) * 0.018;
    }
    if (waterSurface) {
      waterSurface.position.y = duneHeight(oasis.x, oasis.z) + 0.16
        + Math.sin(seconds * 1.2) * 0.012;
    }
  };
}
