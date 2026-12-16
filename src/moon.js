import * as THREE from "three";

export function createMoon() {
  const textureLoader = new THREE.TextureLoader();
  
  // Using your local paths
  const moonTexture = textureLoader.load("src/img/moonmap4k.jpg");
  const moonBump = textureLoader.load("src/img/moonbump4k.jpg");

  const moonGroup = new THREE.Group();

  // Moon radius is ~0.27x Earth (Earth is 200, so Moon is ~54)
  const geometry = new THREE.SphereGeometry(54, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    map: moonTexture,
    bumpMap: moonBump,
    bumpScale: 2,
    roughness: 1,
    metalness: 0
  });

  const moon = new THREE.Mesh(geometry, material);
  moonGroup.add(moon);

  // Position it away from Earth center
  // Earth radius is 200, so we place moon at 600
  moon.position.set(600, 0, 0);

  moonGroup.tick = (delta) => {
    // Moon's rotation on its own axis
    moon.rotation.y += 0.05 * delta;
    // Moon's revolution around the Earth axis
    moonGroup.rotation.y += 0.5 * delta; 
  };

  return moonGroup;
}