import * as THREE from "three";

export function createVenus() {
  const textureLoader = new THREE.TextureLoader();
  
  // 1. PATH UPDATE: Points to your local venus map
  const venusTexture = textureLoader.load("src/img/venus.jpg");

  const venusGroup = new THREE.Group();

  // 2. THE PLANET BODY
  // Using the radius 110 from your provided code
  const geometry = new THREE.SphereGeometry(110, 128, 128);
  
  const material = new THREE.MeshStandardMaterial({
    map: venusTexture,
    
    // BUMP LOGIC: Uses the cloud texture to create subtle atmospheric depth
    bumpMap: venusTexture,
    bumpScale: 2, 
    
    // LIGHTING: Venus has a high Albedo (reflectivity) due to thick clouds
    emissive: new THREE.Color(0x221100), 
    emissiveIntensity: 0.3,
    
    roughness: 0.9, // Thick clouds are very matte/diffuse
    metalness: 0.0,
    color: new THREE.Color(0xffffff) // Keeping base color neutral to let texture shine
  });

  const venus = new THREE.Mesh(geometry, material);
  venusGroup.add(venus);

  // 3. ANIMATION LOGIC
  venusGroup.tick = (delta) => {
    // Venus rotates extremely slowly on its axis
    venus.rotation.y += 0.01 * delta;
  };

  return venusGroup;
}