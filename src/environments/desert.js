// Simple low-poly desert with rolling dunes, cacti and a small palm oasis.
export function createDesertEnvironment({ THREE, scene }) {
  const sandMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 1
  });
  const cactusMaterial = new THREE.MeshStandardMaterial({ color: 0x3f7548, roughness: 0.95 });
  const cactusDarkMaterial = new THREE.MeshStandardMaterial({ color: 0x2f5e3a, roughness: 1 });
  const palmTrunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8a6038, roughness: 1 });
  const palmLeafMaterial = new THREE.MeshStandardMaterial({ color: 0x47794a, roughness: 1 });
  const waterMaterial = new THREE.MeshStandardMaterial({
    color: 0x36a9aa,
    roughness: 0.28,
    metalness: 0.05
  });
  const shoreMaterial = new THREE.MeshStandardMaterial({ color: 0xe7c58c, roughness: 1 });
  scene.userData.ownedMaterials = [
    sandMaterial,
    cactusMaterial,
    cactusDarkMaterial,
    palmTrunkMaterial,
    palmLeafMaterial,
    waterMaterial,
    shoreMaterial
  ];

  function duneHeight(x, z) {
    const ridgeA = 2.25 * Math.exp(-Math.pow((x + 23 + Math.sin(z * 0.055) * 2.5) / 12, 2));
    const ridgeB = 1.75 * Math.exp(-Math.pow((x - 22 + Math.sin(z * 0.045) * 3) / 13, 2));
    const ridgeC = 1.35 * Math.exp(-Math.pow((z - 25 + Math.sin(x * 0.04) * 2) / 11, 2));
    const rolling = 0.16 * (Math.sin(x * 0.11 + z * 0.035) + 1);
    const oasisDistance = (x - 7) ** 2 + (z + 5) ** 2;
    const oasisFlattening = 1 - 0.78 * Math.exp(-oasisDistance / 55);
    return Math.max(0.04, (0.12 + ridgeA + ridgeB + ridgeC + rolling) * oasisFlattening);
  }

  function addDuneTerrain() {
    const size = 110;
    const segments = 110;
    const positions = [];
    const colors = [];
    const indices = [];
    const lowSand = new THREE.Color(0xc69b61);
    const highSand = new THREE.Color(0xe4c184);
    const color = new THREE.Color();

    for (let zIndex = 0; zIndex <= segments; zIndex += 1) {
      for (let xIndex = 0; xIndex <= segments; xIndex += 1) {
        const x = (xIndex / segments - 0.5) * size;
        const z = (zIndex / segments - 0.5) * size;
        const y = duneHeight(x, z);
        positions.push(x, y, z);

        const shade = THREE.MathUtils.clamp(y / 3.8, 0, 1);
        color.copy(lowSand).lerp(highSand, shade);
        colors.push(color.r, color.g, color.b);
      }
    }

    for (let zIndex = 0; zIndex < segments; zIndex += 1) {
      for (let xIndex = 0; xIndex < segments; xIndex += 1) {
        const a = zIndex * (segments + 1) + xIndex;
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

  function addCactus(x, z, scale = 1) {
    const cactus = new THREE.Group();
    cactus.position.set(x, duneHeight(x, z), z);
    cactus.scale.setScalar(scale);

    const mainStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.34, 2.25, 7),
      cactusMaterial
    );
    mainStem.position.y = 1.12;
    mainStem.castShadow = true;
    cactus.add(mainStem);

    const leftArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.15, 0.78, 6),
      cactusMaterial
    );
    leftArm.rotation.z = Math.PI / 2;
    leftArm.position.set(-0.34, 1.05, 0);
    leftArm.castShadow = true;
    cactus.add(leftArm);

    const leftTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.14, 0.72, 6),
      cactusDarkMaterial
    );
    leftTip.position.set(-0.71, 1.43, 0);
    leftTip.castShadow = true;
    cactus.add(leftTip);

    const rightArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.62, 6),
      cactusMaterial
    );
    rightArm.rotation.z = Math.PI / 2;
    rightArm.position.set(0.31, 0.82, 0);
    rightArm.castShadow = true;
    cactus.add(rightArm);

    const rightTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.13, 0.55, 6),
      cactusDarkMaterial
    );
    rightTip.position.set(0.59, 1.1, 0);
    rightTip.castShadow = true;
    cactus.add(rightTip);

    scene.add(cactus);
  }

  function addPalm(x, z, rotation = 0) {
    const palm = new THREE.Group();
    palm.position.set(x, duneHeight(x, z), z);
    palm.rotation.y = rotation;

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 1.1, 0),
      new THREE.Vector3(0.02, 2.3, 0.03),
      new THREE.Vector3(-0.16, 3.45, 0.05),
      new THREE.Vector3(-0.12, 4.35, 0.02)
    ]);
    const trunk = new THREE.Mesh(
      new THREE.TubeGeometry(trunkCurve, 10, 0.18, 6, false),
      palmTrunkMaterial
    );
    trunk.castShadow = true;
    palm.add(trunk);

    const crown = new THREE.Vector3(-0.12, 4.35, 0.02);
    for (let i = 0; i < 7; i += 1) {
      const angle = (i / 7) * Math.PI * 2;
      const direction = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      const end = crown.clone().add(direction.clone().multiplyScalar(2.15));
      end.y -= 0.85 + (i % 2) * 0.12;
      const middle = crown.clone().add(direction.clone().multiplyScalar(1.0));
      middle.y += 0.38;
      const frondCurve = new THREE.CatmullRomCurve3([crown.clone(), middle, end]);
      const frond = new THREE.Mesh(
        new THREE.TubeGeometry(frondCurve, 8, 0.075, 5, false),
        palmLeafMaterial
      );
      frond.castShadow = true;
      palm.add(frond);
    }

    scene.add(palm);
  }

  function addOasis() {
    const x = 7;
    const z = -5;
    const baseY = duneHeight(x, z);

    const shore = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.28, 7, 40),
      shoreMaterial
    );
    shore.rotation.x = Math.PI / 2;
    shore.scale.set(1.28, 0.86, 1);
    shore.position.set(x, baseY + 0.04, z);
    shore.receiveShadow = true;
    scene.add(shore);

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(3.05, 3.05, 0.14, 32),
      waterMaterial
    );
    water.scale.set(1.28, 1, 0.86);
    water.position.set(x, baseY + 0.08, z);
    water.receiveShadow = true;
    scene.add(water);

    addPalm(4.5, -7.1, 0.2);
    addPalm(9.8, -5.8, 1.1);
  }

  addDuneTerrain();
  addCactus(-10, -8, 0.95);
  addCactus(-18, 9, 1.1);
  addCactus(1, 15, 0.82);
  addCactus(20, 12, 1.05);
  addCactus(-24, -18, 0.9);
  addOasis();
}
