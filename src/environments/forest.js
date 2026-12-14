// Forest environment: all world geometry lives here, separate from the engine core.
export function createForestEnvironment({ THREE, scene, materials, seededRandom }) {
  function addGround() {
    const geometry = new THREE.PlaneGeometry(90, 90, 1, 1);
    const ground = new THREE.Mesh(geometry, materials.ground);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.12;
    ground.receiveShadow = true;
    scene.add(ground);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.2, 0.02, 16),
      new THREE.Vector3(-2.2, 0.02, 10),
      new THREE.Vector3(0.5, 0.02, 5),
      new THREE.Vector3(1.2, 0.02, 0),
      new THREE.Vector3(0.2, 0.02, -5)
    ]);
    const path = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 1.05, 8, false),
      materials.path
    );
    path.receiveShadow = true;
    scene.add(path);
  }

  function addTreeInstances() {
    const random = seededRandom(20261214);
    const count = 42;
    const trunkGeometry = new THREE.CylinderGeometry(0.16, 0.22, 2.2, 6);
    const leafGeometry = new THREE.ConeGeometry(1, 2.2, 6);
    const trunks = new THREE.InstancedMesh(trunkGeometry, materials.trunk, count);
    const leavesLow = new THREE.InstancedMesh(leafGeometry, materials.leafA, count);
    const leavesHigh = new THREE.InstancedMesh(leafGeometry, materials.leafB, count);
    const dummy = new THREE.Object3D();
    let placed = 0;

    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const radius = 13 + random() * 15;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (Math.abs(x) < 5 && z > -8 && z < 10) continue;
      const scale = 0.78 + random() * 0.5;

      dummy.position.set(x, 1.1 * scale, z);
      dummy.scale.set(scale, scale, scale);
      dummy.rotation.y = random() * Math.PI;
      dummy.updateMatrix();
      trunks.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(x, 2.45 * scale, z);
      dummy.scale.set(1.05 * scale, 1.05 * scale, 1.05 * scale);
      dummy.updateMatrix();
      leavesLow.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(x, 3.55 * scale, z);
      dummy.scale.set(0.76 * scale, 0.82 * scale, 0.76 * scale);
      dummy.updateMatrix();
      leavesHigh.setMatrixAt(placed, dummy.matrix);
      placed += 1;
    }

    trunks.count = placed;
    leavesLow.count = placed;
    leavesHigh.count = placed;
    trunks.castShadow = true;
    leavesLow.castShadow = true;
    leavesHigh.castShadow = true;
    scene.add(trunks, leavesLow, leavesHigh);
  }

  function addRocks() {
    const random = seededRandom(77);
    const geometry = new THREE.IcosahedronGeometry(1, 0);
    for (let i = 0; i < 13; i += 1) {
      const rock = new THREE.Mesh(geometry, materials.stone);
      const angle = random() * Math.PI * 2;
      const radius = 5 + random() * 11;
      rock.position.set(Math.cos(angle) * radius, 0.35, Math.sin(angle) * radius);
      rock.scale.set(
        0.45 + random() * 0.6,
        0.35 + random() * 0.45,
        0.45 + random() * 0.6
      );
      rock.rotation.set(random(), random() * Math.PI, random());
      rock.castShadow = true;
      rock.receiveShadow = true;
      scene.add(rock);
    }
  }

  function addPlatform() {
    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.5, 0.45, 8),
      materials.stone
    );
    platform.position.set(0, 0.12, 0);
    platform.castShadow = true;
    platform.receiveShadow = true;
    scene.add(platform);
  }

  addGround();
  addTreeInstances();
  addRocks();
  addPlatform();
}
