import * as THREE from "three";

export function createMercury() {
  const textureLoader = new THREE.TextureLoader();
  
  // 1. PATH UPDATE: Points to your local mercury map
  const mercuryTexture = textureLoader.load("src/img/mercury.jpg");

  const mercuryGroup = new THREE.Group();

  // 2. THE PLANET BODY
  // Keeping the geometry at 50 as per your provided code
  const geometry = new THREE.SphereGeometry(50, 128, 128);
  
  const material = new THREE.MeshStandardMaterial({
    map: mercuryTexture,
    
    // BUMP MAPPING: Using the same texture for craters 
    // This gives Mercury its characteristic rocky, rough look
    bumpMap: mercuryTexture,
    bumpScale: 3,           // Increased slightly for more visible crater depth
    
    roughness: 0.9,         // Very high roughness since Mercury has no liquid or atmosphere
    metalness: 0.0          // Non-metallic rocky surface
  });

  const mercury = new THREE.Mesh(geometry, material);
  mercuryGroup.add(mercury);

  // 3. ANIMATION LOGIC
  mercuryGroup.tick = (delta) => {
    // Mercury rotates very slowly on its axis
    mercury.rotation.y += 0.02 * delta;
  };

  return mercuryGroup;
}