import * as THREE from "three";

export function createSaturn() {
  const textureLoader = new THREE.TextureLoader();
  
  // Load local textures
  const saturnTexture = textureLoader.load("src/img/saturn.jpg");
  const ringTexture = textureLoader.load("src/img/saturnring.jpg");

  const saturnGroup = new THREE.Group();

  // --- 1. SATURN BODY ---
  const geometry = new THREE.SphereGeometry(320, 128, 128);
  const material = new THREE.MeshStandardMaterial({
    map: saturnTexture,
    bumpMap: saturnTexture,
    bumpScale: 1.5,
    roughness: 1,
    metalness: 0
  });
  const saturn = new THREE.Mesh(geometry, material);
  saturnGroup.add(saturn);

  // --- 2. ATMOSPHERIC HAZE ---
  const overlayGeo = new THREE.SphereGeometry(323, 128, 128);
  const overlayMat = new THREE.MeshLambertMaterial({
    color: 0xe3d4a5, 
    transparent: true,
    opacity: 0.15,
    side: THREE.FrontSide
  });
  const atmosphere = new THREE.Mesh(overlayGeo, overlayMat);
  saturnGroup.add(atmosphere);

  // --- 3. THE RINGS (Reduced Size & Fixed Texture) ---
  // Reduced Outer Radius from 780 to 620 for a tighter look
  const innerRadius = 400; 
  const outerRadius = 620; 
  const ringGeo = new THREE.RingGeometry(innerRadius, outerRadius, 256);
  
  // UV Correction: Mapping the strip texture to a circular path
  const pos = ringGeo.attributes.position;
  const uv = ringGeo.attributes.uv;
  const v3 = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const dist = v3.length(); 
    
    // This maps the 'x' of your texture across the width of the ring
    const u = (dist - innerRadius) / (outerRadius - innerRadius);
    
    // Set UV: u is the radial distance, v (0.5) stays in the middle of the strip
    uv.setXY(i, u, 0.5);
  }

  const ringMat = new THREE.MeshStandardMaterial({
    map: ringTexture,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    roughness: 0.4,
    metalness: 0,
    alphaTest: 0.05 // Removes black/transparent edges cleanly
  });

  const rings = new THREE.Mesh(ringGeo, ringMat);
  
  // Flat horizontal orientation
  rings.rotation.x = -Math.PI / 2; 
  saturnGroup.add(rings);

  // 4. AXIAL TILT
  saturnGroup.rotation.z = 0.466; 

  // --- 5. ANIMATION TICK ---
  saturnGroup.tick = (delta) => {
    saturn.rotation.y += 0.05 * delta;
    atmosphere.rotation.y = saturn.rotation.y;
    
    // Slow ring spin
    rings.rotation.z += 0.0005 * delta;
  };

  return saturnGroup;
}