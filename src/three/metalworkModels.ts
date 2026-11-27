import * as THREE from 'three';

export type FabricationModelId = 'gate' | 'beam' | 'pavilion';

export interface ModelPartMeta {
  object: THREE.Object3D;
  basePosition: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface BuiltFabricationModel {
  group: THREE.Group;
  primaryMeshes: THREE.Mesh[];
  parts: ModelPartMeta[];
  title: string;
  subtitle: string;
  cameraDefaults: {
    position: [number, number, number];
    target: [number, number, number];
  };
  cameraPresets: {
    id: string;
    label: string;
    position: [number, number, number];
    target: [number, number, number];
  }[];
  dispose: () => void;
}

function registerPart(
  parent: THREE.Group,
  object: THREE.Object3D,
  explodeOffset: THREE.Vector3,
  parts: ModelPartMeta[]
) {
  parent.add(object);
  parts.push({
    object,
    basePosition: object.position.clone(),
    explodeOffset,
  });
}

function enableShadows(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

/**
 * MODEL 01 — Arched Lattice Entry Gate (Composite 10-Part Assembly)
 * Inspired by HTDS's bespoke arched geometric driveway & coastal gates.
 * Grounded flush at y = 0.
 */
function buildArchedLatticeGate(
  primaryMat: THREE.MeshPhysicalMaterial,
  accentDarkMat: THREE.MeshPhysicalMaterial,
  hardwareMat: THREE.MeshPhysicalMaterial,
  masonryMat: THREE.MeshStandardMaterial
): BuiltFabricationModel {
  const group = new THREE.Group();
  const primaryMeshes: THREE.Mesh[] = [];
  const parts: ModelPartMeta[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackPrimary = (mesh: THREE.Mesh): THREE.Mesh => {
    primaryMeshes.push(mesh);
    return mesh;
  };

  // 1 & 2. Brick/Stone Piers with Beveled Copings + Fabricated Pier Lantern Cages
  const pierGeo = trackGeo(new THREE.BoxGeometry(0.42, 1.88, 0.42));
  const copingGeo = trackGeo(new THREE.BoxGeometry(0.48, 0.08, 0.48));
  const lanternPostGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.24, 0.025));
  const lanternFrameGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.025, 0.24));
  const lanternGlassGeo = trackGeo(new THREE.BoxGeometry(0.17, 0.2, 0.17));
  const warmGlassMat = new THREE.MeshStandardMaterial({
    color: 0xf7dfba,
    emissive: 0xd9924c,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.05,
  });

  [-1.78, 1.78].forEach((xSign) => {
    const pierGroup = new THREE.Group();
    const pier = new THREE.Mesh(pierGeo, masonryMat);
    pier.position.set(xSign, 0.94, 0);
    pierGroup.add(pier);

    const coping = new THREE.Mesh(copingGeo, masonryMat);
    coping.position.set(xSign, 1.92, 0);
    pierGroup.add(coping);

    // Fabricated steel lantern cage atop pier
    const lanternBase = trackPrimary(new THREE.Mesh(lanternFrameGeo, primaryMat));
    lanternBase.position.set(xSign, 1.975, 0);
    pierGroup.add(lanternBase);

    const lanternTop = trackPrimary(new THREE.Mesh(lanternFrameGeo, primaryMat));
    lanternTop.position.set(xSign, 2.21, 0);
    pierGroup.add(lanternTop);

    [
      [-0.1, -0.1],
      [0.1, -0.1],
      [-0.1, 0.1],
      [0.1, 0.1],
    ].forEach(([dx, dz]) => {
      const post = trackPrimary(new THREE.Mesh(lanternPostGeo, primaryMat));
      post.position.set(xSign + dx, 2.09, dz);
      pierGroup.add(post);
    });

    const bulb = new THREE.Mesh(lanternGlassGeo, warmGlassMat);
    bulb.position.set(xSign, 2.09, 0);
    pierGroup.add(bulb);

    registerPart(
      group,
      pierGroup,
      new THREE.Vector3(xSign > 0 ? 0.55 : -0.55, 0, 0),
      parts
    );
  });

  // Helper to build one mirrored arched gate leaf (left = -1, right = +1)
  const railProfile = trackGeo(new THREE.BoxGeometry(1.48, 0.065, 0.055));
  const stileOuterGeo = trackGeo(new THREE.BoxGeometry(0.065, 1.62, 0.055));
  const stileInnerGeo = trackGeo(new THREE.BoxGeometry(0.065, 1.88, 0.055));
  const picketGeo = trackGeo(new THREE.BoxGeometry(0.026, 1.56, 0.026));
  const crossBarGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.024, 0.024));
  const gussetShape = new THREE.Shape();
  gussetShape.moveTo(0, 0);
  gussetShape.lineTo(0.14, 0);
  gussetShape.lineTo(0, 0.14);
  gussetShape.closePath();
  const gussetGeo = trackGeo(
    new THREE.ExtrudeGeometry(gussetShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelSize: 0.003,
      bevelThickness: 0.003,
      bevelSegments: 2,
    })
  );

  [-1, 1].forEach((side) => {
    const leafGroup = new THREE.Group();
    const innerX = side * 0.04;
    const outerX = side * 1.52;
    const midX = side * 0.78;

    // Bottom horizontal box rail
    const bottomRail = trackPrimary(new THREE.Mesh(railProfile, primaryMat));
    bottomRail.position.set(midX, 0.16, 0);
    leafGroup.add(bottomRail);

    // Outer & inner vertical stiles
    const outerStile = trackPrimary(new THREE.Mesh(stileOuterGeo, primaryMat));
    outerStile.position.set(outerX, 0.94, 0);
    leafGroup.add(outerStile);

    const innerStile = trackPrimary(new THREE.Mesh(stileInnerGeo, primaryMat));
    innerStile.position.set(innerX, 1.07, 0);
    leafGroup.add(innerStile);

    // Curved top arch rail using TubeGeometry
    const archCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(innerX, 1.99, 0),
      new THREE.Vector3(midX, 1.95, 0),
      new THREE.Vector3(outerX, 1.72, 0)
    );
    const archGeo = trackGeo(new THREE.TubeGeometry(archCurve, 28, 0.036, 10, false));
    const archMesh = trackPrimary(new THREE.Mesh(archGeo, primaryMat));
    leafGroup.add(archMesh);

    // Welded corner gussets (accent secondary steel)
    const gusset = new THREE.Mesh(gussetGeo, accentDarkMat);
    gusset.position.set(outerX - side * 0.03, 0.19, -0.006);
    if (side > 0) gusset.rotation.y = Math.PI;
    leafGroup.add(gusset);

    // Vertical bars trimmed cleanly under the arch curve
    const barCount = 6;
    for (let i = 1; i <= barCount; i++) {
      const t = i / (barCount + 1);
      const bx = THREE.MathUtils.lerp(innerX, outerX, t);
      const topPoint = archCurve.getPoint(t);
      const h = topPoint.y - 0.16;
      const bar = trackPrimary(new THREE.Mesh(picketGeo, primaryMat));
      bar.scale.y = h / 1.56;
      bar.position.set(bx, 0.16 + h / 2, 0);
      leafGroup.add(bar);
    }

    // Asymmetric geometric lattice horizontal bars (lower corner & upper corner)
    [0.36, 0.56, 0.76].forEach((yVal) => {
      const lowCross = trackPrimary(new THREE.Mesh(crossBarGeo, primaryMat));
      lowCross.position.set(outerX - side * 0.4, yVal, 0);
      leafGroup.add(lowCross);
    });
    [1.54, 1.72].forEach((yVal, idx) => {
      const topCross = trackPrimary(new THREE.Mesh(crossBarGeo, primaryMat));
      topCross.scale.x = idx === 0 ? 0.85 : 0.6;
      topCross.position.set(innerX + side * (0.34 - idx * 0.08), yVal, 0);
      leafGroup.add(topCross);
    });

    registerPart(
      group,
      leafGroup,
      new THREE.Vector3(side * 0.28, 0.08, side * 0.22),
      parts
    );
  });

  // 5. Heavy-Duty Adjustable Hinge Barrels & Wall Plates (Machined Steel Hardware)
  const hingeGroup = new THREE.Group();
  const hingePlateGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.15, 0.09));
  const hingeBarrelGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 16));
  const hingePinGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.024, 0.024));
  [-1, 1].forEach((side) => {
    [0.34, 1.52].forEach((hy) => {
      const plate = new THREE.Mesh(hingePlateGeo, hardwareMat);
      plate.position.set(side * 1.57, hy, 0);
      hingeGroup.add(plate);

      const barrel = new THREE.Mesh(hingeBarrelGeo, hardwareMat);
      barrel.position.set(side * 1.545, hy, 0);
      hingeGroup.add(barrel);

      const pin = new THREE.Mesh(hingePinGeo, hardwareMat);
      pin.position.set(side * 1.54, hy, 0);
      hingeGroup.add(pin);
    });
  });
  registerPart(group, hingeGroup, new THREE.Vector3(0, 0.16, 0.36), parts);

  // 6. Central Lockbox, Handle Frame & Keypad Housing + Ground Drop-Bolt
  const lockGroup = new THREE.Group();
  const lockBoxGeo = trackGeo(new THREE.BoxGeometry(0.085, 0.24, 0.072));
  const lockBox = new THREE.Mesh(lockBoxGeo, accentDarkMat);
  lockBox.position.set(0.08, 1.02, 0);
  lockGroup.add(lockBox);

  const keypadGeo = trackGeo(new THREE.BoxGeometry(0.048, 0.12, 0.024));
  const keypad = new THREE.Mesh(keypadGeo, hardwareMat);
  keypad.position.set(0.08, 1.04, 0.04);
  lockGroup.add(keypad);

  const dropBoltGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 14));
  const dropBolt = new THREE.Mesh(dropBoltGeo, hardwareMat);
  dropBolt.position.set(-0.04, 0.21, 0.038);
  lockGroup.add(dropBolt);

  registerPart(group, lockGroup, new THREE.Vector3(0, 0.05, 0.62), parts);

  // 7. Recessed Galvanised Threshold Drainage Channel (flush with floor)
  const channelGroup = new THREE.Group();
  const channelGeo = trackGeo(new THREE.BoxGeometry(3.16, 0.028, 0.18));
  const channel = new THREE.Mesh(channelGeo, hardwareMat);
  channel.position.set(0, 0.014, 0);
  channelGroup.add(channel);
  registerPart(group, channelGroup, new THREE.Vector3(0, -0.14, 0.22), parts);

  enableShadows(group);

  return {
    group,
    primaryMeshes,
    parts,
    title: 'Arched Geometric Entry Gates',
    subtitle: 'Double-leaf architectural steel gates with curved top rail, pier lanterns & heavy hinge hardware',
    cameraDefaults: {
      position: [3.2, 1.95, 3.65],
      target: [0, 1.02, 0],
    },
    cameraPresets: [
      { id: 'hero', label: '3/4 View', position: [3.2, 1.95, 3.65], target: [0, 1.02, 0] },
      { id: 'elevation', label: 'Elevation', position: [0, 1.15, 4.4], target: [0, 1.05, 0] },
      { id: 'joinery', label: 'Lock & Lattice', position: [0.95, 1.12, 1.65], target: [0.05, 1.0, 0] },
      { id: 'plan', label: 'Overhead', position: [0.2, 4.6, 2.2], target: [0, 0.9, 0] },
    ],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      warmGlassMat.dispose();
    },
  };
}

/**
 * MODEL 02 — Structural I-Beam Bolted Splice & Gusset Assembly (Composite 10-Part Assembly)
 * Represents Nick's 30+ years of structural steelwork & subcontract fabrication heritage.
 */
function buildStructuralBeamAssembly(
  primaryMat: THREE.MeshPhysicalMaterial,
  accentDarkMat: THREE.MeshPhysicalMaterial,
  hardwareMat: THREE.MeshPhysicalMaterial
): BuiltFabricationModel {
  const group = new THREE.Group();
  const primaryMeshes: THREE.Mesh[] = [];
  const parts: ModelPartMeta[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackPrimary = (mesh: THREE.Mesh): THREE.Mesh => {
    primaryMeshes.push(mesh);
    return mesh;
  };

  // Helper to create an authentic beveled I-Beam ExtrudeGeometry
  const makeIBeamShape = (width: number, height: number, flangeT: number, webT: number) => {
    const hw = width / 2;
    const hh = height / 2;
    const hweb = webT / 2;
    const s = new THREE.Shape();
    s.moveTo(-hw, -hh);
    s.lineTo(hw, -hh);
    s.lineTo(hw, -hh + flangeT);
    s.lineTo(hweb, -hh + flangeT);
    s.lineTo(hweb, hh - flangeT);
    s.lineTo(hw, hh - flangeT);
    s.lineTo(hw, hh);
    s.lineTo(-hw, hh);
    s.lineTo(-hw, hh - flangeT);
    s.lineTo(-hweb, hh - flangeT);
    s.lineTo(-hweb, -hh + flangeT);
    s.lineTo(-hw, -hh + flangeT);
    s.closePath();
    return s;
  };

  // 1. Heavy Anchored Baseplate (grounded flush at y = 0)
  const basePlateGroup = new THREE.Group();
  const basePlateGeo = trackGeo(new THREE.BoxGeometry(1.15, 0.075, 1.15));
  const basePlate = new THREE.Mesh(basePlateGeo, accentDarkMat);
  basePlate.position.set(-0.55, 0.0375, 0);
  basePlateGroup.add(basePlate);
  registerPart(group, basePlateGroup, new THREE.Vector3(0, -0.26, 0), parts);

  // 2. Vertical Structural H-Column
  const colGroup = new THREE.Group();
  const colShape = makeIBeamShape(0.46, 0.46, 0.055, 0.042);
  const colGeo = trackGeo(
    new THREE.ExtrudeGeometry(colShape, {
      depth: 2.1,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    })
  );
  colGeo.rotateX(-Math.PI / 2);
  const colMesh = trackPrimary(new THREE.Mesh(colGeo, primaryMat));
  colMesh.position.set(-0.55, 0.075, 0);
  colGroup.add(colMesh);
  registerPart(group, colGroup, new THREE.Vector3(-0.32, 0.06, 0), parts);

  // 3. Base Stiffener Fin Plates (4 welded vertical fins on baseplate)
  const baseFinGroup = new THREE.Group();
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.28, 0);
  finShape.lineTo(0, 0.34);
  finShape.closePath();
  const finGeo = trackGeo(
    new THREE.ExtrudeGeometry(finShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    })
  );
  [
    { x: -0.32, z: -0.14, rotY: 0 },
    { x: -0.32, z: 0.11, rotY: 0 },
    { x: -0.78, z: -0.11, rotY: Math.PI },
    { x: -0.78, z: 0.14, rotY: Math.PI },
  ].forEach(({ x, z, rotY }) => {
    const fin = new THREE.Mesh(finGeo, accentDarkMat);
    fin.position.set(x, 0.075, z);
    fin.rotation.y = rotY;
    baseFinGroup.add(fin);
  });
  registerPart(group, baseFinGroup, new THREE.Vector3(-0.18, 0.18, 0.26), parts);

  // 4. Primary Cantilevered Structural I-Beam
  const beamGroup = new THREE.Group();
  const beamShape = makeIBeamShape(0.34, 0.56, 0.052, 0.036);
  const beamGeo = trackGeo(
    new THREE.ExtrudeGeometry(beamShape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    })
  );
  beamGeo.rotateY(Math.PI / 2);
  const beamMesh = trackPrimary(new THREE.Mesh(beamGeo, primaryMat));
  beamMesh.position.set(-0.27, 1.48, 0);
  beamGroup.add(beamMesh);
  registerPart(group, beamGroup, new THREE.Vector3(0.45, 0.1, 0), parts);

  // 5. Heavy End-Plate Connection (welded to beam end & bolted to column flange)
  const endPlateGroup = new THREE.Group();
  const endPlateGeo = trackGeo(new THREE.BoxGeometry(0.048, 0.78, 0.44));
  const endPlate = new THREE.Mesh(endPlateGeo, accentDarkMat);
  endPlate.position.set(-0.295, 1.48, 0);
  endPlateGroup.add(endPlate);
  registerPart(group, endPlateGroup, new THREE.Vector3(0.18, 0.08, 0), parts);

  // 6. Welded Triangular Haunch / Knee Brace under I-Beam
  const haunchGroup = new THREE.Group();
  const haunchShape = new THREE.Shape();
  haunchShape.moveTo(0, 0);
  haunchShape.lineTo(0.84, 0);
  haunchShape.lineTo(0, -0.58);
  haunchShape.closePath();
  const haunchWebGeo = trackGeo(
    new THREE.ExtrudeGeometry(haunchShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    })
  );
  const haunchWeb = trackPrimary(new THREE.Mesh(haunchWebGeo, primaryMat));
  haunchWeb.position.set(-0.27, 1.2, -0.018);
  haunchGroup.add(haunchWeb);

  // Angled lower flange on the haunch
  const diagLen = Math.hypot(0.84, 0.58);
  const diagAngle = Math.atan2(0.58, 0.84);
  const haunchFlangeGeo = trackGeo(new THREE.BoxGeometry(diagLen, 0.045, 0.28));
  const haunchFlange = new THREE.Mesh(haunchFlangeGeo, accentDarkMat);
  haunchFlange.position.set(0.15, 0.91, 0);
  haunchFlange.rotation.z = diagAngle;
  haunchGroup.add(haunchFlange);
  registerPart(group, haunchGroup, new THREE.Vector3(0.32, -0.22, 0), parts);

  // 7. Web Stiffener Plates inside Beam Channel (4 plates)
  const stiffenerGroup = new THREE.Group();
  const stiffGeo = trackGeo(new THREE.BoxGeometry(0.026, 0.45, 0.14));
  [0.24, 0.86].forEach((sx) => {
    [-0.095, 0.095].forEach((sz) => {
      const st = new THREE.Mesh(stiffGeo, accentDarkMat);
      st.position.set(sx, 1.48, sz);
      stiffenerGroup.add(st);
    });
  });
  registerPart(group, stiffenerGroup, new THREE.Vector3(0.45, 0.28, 0.34), parts);

  // 8. Column Cap Plate
  const capGroup = new THREE.Group();
  const capGeo = trackGeo(new THREE.BoxGeometry(0.52, 0.038, 0.52));
  const capMesh = new THREE.Mesh(capGeo, accentDarkMat);
  capMesh.position.set(-0.55, 2.2, 0);
  capGroup.add(capMesh);
  registerPart(group, capGroup, new THREE.Vector3(-0.32, 0.42, 0), parts);

  // 9. InstancedMesh Structural Hex Bolts & Washers (24 bolts — zero draw-call bloat!)
  const boltGroup = new THREE.Group();
  const hexBoltGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 6));
  const washerGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 16));

  const boltTransforms: { pos: [number, number, number]; rot: [number, number, number] }[] = [];
  // 8 Baseplate anchor studs (vertical)
  [-0.98, -0.12].forEach((bx) => {
    [-0.42, -0.18, 0.18, 0.42].forEach((bz) => {
      boltTransforms.push({ pos: [bx, 0.1, bz], rot: [0, 0, 0] });
    });
  });
  // 10 End-plate flange bolts (horizontal along X)
  [1.14, 1.32, 1.48, 1.64, 1.82].forEach((by) => {
    [-0.145, 0.145].forEach((bz) => {
      boltTransforms.push({ pos: [-0.31, by, bz], rot: [0, 0, Math.PI / 2] });
    });
  });
  // 6 Beam top-flange splice bolts (vertical)
  [0.54, 0.88, 1.22].forEach((bx) => {
    [-0.1, 0.1].forEach((bz) => {
      boltTransforms.push({ pos: [bx, 1.78, bz], rot: [0, 0, 0] });
    });
  });

  const boltInst = new THREE.InstancedMesh(hexBoltGeo, hardwareMat, boltTransforms.length);
  const washerInst = new THREE.InstancedMesh(washerGeo, hardwareMat, boltTransforms.length);
  const dummy = new THREE.Object3D();

  boltTransforms.forEach((b, idx) => {
    dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
    dummy.rotation.set(b.rot[0], b.rot[1], b.rot[2]);
    dummy.updateMatrix();
    boltInst.setMatrixAt(idx, dummy.matrix);

    // Offset washer slightly toward contact face
    dummy.position.set(
      b.pos[0] + (b.rot[2] !== 0 ? 0.025 : 0),
      b.pos[1] - (b.rot[2] === 0 ? 0.025 : 0),
      b.pos[2]
    );
    dummy.updateMatrix();
    washerInst.setMatrixAt(idx, dummy.matrix);
  });
  boltInst.instanceMatrix.needsUpdate = true;
  washerInst.instanceMatrix.needsUpdate = true;
  boltInst.computeBoundingSphere();
  washerInst.computeBoundingSphere();

  boltGroup.add(boltInst);
  boltGroup.add(washerInst);
  registerPart(group, boltGroup, new THREE.Vector3(0.05, 0.25, 0.45), parts);

  enableShadows(group);

  return {
    group,
    primaryMeshes,
    parts,
    title: 'Structural I-Beam Haunch Splice',
    subtitle: 'Beveled H-column, end-plate bolted connection, welded knee haunch & web stiffeners',
    cameraDefaults: {
      position: [2.85, 1.95, 2.95],
      target: [0.05, 1.05, 0],
    },
    cameraPresets: [
      { id: 'hero', label: '3/4 View', position: [2.85, 1.95, 2.95], target: [0.05, 1.05, 0] },
      { id: 'elevation', label: 'Side Profile', position: [0.1, 1.25, 3.85], target: [0.1, 1.15, 0] },
      { id: 'joinery', label: 'Bolt Splice', position: [0.85, 1.65, 1.45], target: [-0.2, 1.42, 0] },
      { id: 'plan', label: 'Baseplate', position: [1.5, 1.2, 1.7], target: [-0.45, 0.25, 0] },
    ],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
    },
  };
}

/**
 * MODEL 03 — Arched Weathered Steel Garden Pavilion & Fire Bowl (Composite 8-Part Assembly)
 * Directly inspired by HTDS's bespoke arched curved-rib pavilion & fire pit installation.
 */
function buildGardenPavilion(
  primaryMat: THREE.MeshPhysicalMaterial,
  accentDarkMat: THREE.MeshPhysicalMaterial,
  hardwareMat: THREE.MeshPhysicalMaterial,
  timberMat: THREE.MeshStandardMaterial
): BuiltFabricationModel {
  const group = new THREE.Group();
  const primaryMeshes: THREE.Mesh[] = [];
  const parts: ModelPartMeta[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackPrimary = (mesh: THREE.Mesh): THREE.Mesh => {
    primaryMeshes.push(mesh);
    return mesh;
  };

  // 1. Timber Decking Plinth & Steel Subframe (grounded flush at y = 0)
  const deckGroup = new THREE.Group();
  const subFrameGeo = trackGeo(new THREE.BoxGeometry(2.58, 0.07, 2.18));
  const subFrame = new THREE.Mesh(subFrameGeo, accentDarkMat);
  subFrame.position.set(0, 0.035, 0);
  deckGroup.add(subFrame);

  const plankGeo = trackGeo(new THREE.BoxGeometry(2.48, 0.032, 0.16));
  for (let i = 0; i < 12; i++) {
    const plank = new THREE.Mesh(plankGeo, timberMat);
    plank.position.set(0, 0.086, -0.96 + i * 0.175);
    deckGroup.add(plank);
  }
  registerPart(group, deckGroup, new THREE.Vector3(0, -0.24, 0), parts);

  // 2. Twin Welded Perimeter Sill Runners with Anchor Tabs
  const sillGroup = new THREE.Group();
  const sillGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.045, 2.08));
  [-1.22, 1.22].forEach((sx) => {
    const sill = trackPrimary(new THREE.Mesh(sillGeo, primaryMat));
    sill.position.set(sx, 0.125, 0);
    sillGroup.add(sill);
  });
  registerPart(group, sillGroup, new THREE.Vector3(0, 0.06, 0), parts);

  // 3. Seven Curved Tubular Steel Arch Ribs (TubeGeometry)
  const archPts: THREE.Vector3[] = [];
  const archHalfSpan = 1.22;
  const straightH = 1.05;
  const archR = archHalfSpan;
  archPts.push(new THREE.Vector3(-archHalfSpan, 0.14, 0));
  archPts.push(new THREE.Vector3(-archHalfSpan, straightH, 0));
  for (let i = 1; i <= 16; i++) {
    const theta = Math.PI - (i / 16) * Math.PI;
    archPts.push(
      new THREE.Vector3(Math.cos(theta) * archR, straightH + Math.sin(theta) * archR, 0)
    );
  }
  archPts.push(new THREE.Vector3(archHalfSpan, 0.14, 0));
  const ribCurve = new THREE.CatmullRomCurve3(archPts, false, 'catmullrom', 0.1);
  const ribGeo = trackGeo(new THREE.TubeGeometry(ribCurve, 44, 0.026, 10, false));

  const ribsGroup = new THREE.Group();
  const ribZPositions = [-0.96, -0.64, -0.32, 0, 0.32, 0.64, 0.96];
  ribZPositions.forEach((rz) => {
    const rib = trackPrimary(new THREE.Mesh(ribGeo, primaryMat));
    rib.position.z = rz;
    ribsGroup.add(rib);
  });
  registerPart(group, ribsGroup, new THREE.Vector3(0, 0.34, 0), parts);

  // 4. Longitudinal Welded Purlin Tie Rods spanning all 7 ribs
  const purlinGroup = new THREE.Group();
  const purlinGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 1.98, 10));
  purlinGeo.rotateX(Math.PI / 2);

  const purlinFractions = [0.08, 0.18, 0.3, 0.42, 0.5, 0.58, 0.7, 0.82, 0.92];
  purlinFractions.forEach((f) => {
    const pt = ribCurve.getPoint(f);
    const purlin = trackPrimary(new THREE.Mesh(purlinGeo, primaryMat));
    purlin.position.set(pt.x, pt.y, 0);
    purlinGroup.add(purlin);
  });
  registerPart(group, purlinGroup, new THREE.Vector3(0, 0.58, 0.32), parts);

  // 5. Sculptural Spun Steel Fire Bowl (LatheGeometry) & Welded Tripod Cradle
  const fireGroup = new THREE.Group();
  const bowlProfile = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.18, 0.01),
    new THREE.Vector2(0.36, 0.07),
    new THREE.Vector2(0.47, 0.17),
    new THREE.Vector2(0.49, 0.22),
    new THREE.Vector2(0.46, 0.22),
    new THREE.Vector2(0.34, 0.1),
    new THREE.Vector2(0.16, 0.04),
    new THREE.Vector2(0.001, 0.03),
  ];
  const bowlGeo = trackGeo(new THREE.LatheGeometry(bowlProfile, 36));
  const bowl = new THREE.Mesh(bowlGeo, accentDarkMat);
  bowl.position.set(0, 0.26, 0.18);
  fireGroup.add(bowl);

  // Welded ring collar + 3 legs
  const ringGeo = trackGeo(new THREE.TorusGeometry(0.24, 0.014, 10, 28));
  ringGeo.rotateX(Math.PI / 2);
  const ring = new THREE.Mesh(ringGeo, hardwareMat);
  ring.position.set(0, 0.27, 0.18);
  fireGroup.add(ring);

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.016, 0.21, 10));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const leg = new THREE.Mesh(legGeo, accentDarkMat);
    leg.position.set(Math.cos(a) * 0.24, 0.19, 0.18 + Math.sin(a) * 0.24);
    leg.rotation.z = -Math.cos(a) * 0.18;
    leg.rotation.x = Math.sin(a) * 0.18;
    fireGroup.add(leg);
  }
  registerPart(group, fireGroup, new THREE.Vector3(0, 0.12, 0.56), parts);

  // 6. Anchor Fixing Bolts (InstancedMesh along both sill runners)
  const anchorGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.045, 6));
  const anchorCount = 14;
  const anchorInst = new THREE.InstancedMesh(anchorGeo, hardwareMat, anchorCount);
  const dummy = new THREE.Object3D();
  let idx = 0;
  [-1.22, 1.22].forEach((ax) => {
    ribZPositions.forEach((az) => {
      dummy.position.set(ax, 0.155, az);
      dummy.updateMatrix();
      anchorInst.setMatrixAt(idx++, dummy.matrix);
    });
  });
  anchorInst.instanceMatrix.needsUpdate = true;
  anchorInst.computeBoundingSphere();
  registerPart(group, anchorInst, new THREE.Vector3(0, 0.22, 0), parts);

  enableShadows(group);

  return {
    group,
    primaryMeshes,
    parts,
    title: 'Curved-Rib Garden Pavilion',
    subtitle: 'Seven tubular steel arch ribs, longitudinal welded purlins & spun-steel fire bowl on timber deck',
    cameraDefaults: {
      position: [3.25, 2.05, 3.65],
      target: [0, 1.1, 0],
    },
    cameraPresets: [
      { id: 'hero', label: '3/4 View', position: [3.25, 2.05, 3.65], target: [0, 1.1, 0] },
      { id: 'elevation', label: 'Front Arch', position: [0, 1.2, 4.45], target: [0, 1.12, 0] },
      { id: 'joinery', label: 'Ribs & Bowl', position: [1.35, 1.15, 1.75], target: [0.1, 0.65, 0.1] },
      { id: 'plan', label: 'Overhead', position: [0.2, 4.9, 2.1], target: [0, 0.9, 0] },
    ],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
    },
  };
}

export function buildFabricationModel(
  modelId: FabricationModelId,
  primaryMat: THREE.MeshPhysicalMaterial
): BuiltFabricationModel {
  const accentDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x262420,
    metalness: 0.68,
    roughness: 0.42,
    envMapIntensity: 1.0,
  });

  const hardwareMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8ccd0,
    metalness: 0.92,
    roughness: 0.24,
    envMapIntensity: 1.25,
  });

  const masonryMat = new THREE.MeshStandardMaterial({
    color: 0x8f5b42,
    metalness: 0.0,
    roughness: 0.92,
  });

  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x9b8667,
    metalness: 0.0,
    roughness: 0.86,
  });

  let built: BuiltFabricationModel;
  if (modelId === 'gate') {
    built = buildArchedLatticeGate(primaryMat, accentDarkMat, hardwareMat, masonryMat);
  } else if (modelId === 'beam') {
    built = buildStructuralBeamAssembly(primaryMat, accentDarkMat, hardwareMat);
  } else {
    built = buildGardenPavilion(primaryMat, accentDarkMat, hardwareMat, timberMat);
  }

  const baseDispose = built.dispose;
  built.dispose = () => {
    baseDispose();
    accentDarkMat.dispose();
    hardwareMat.dispose();
    masonryMat.dispose();
    timberMat.dispose();
  };

  return built;
}
