import * as THREE from "three";

export function createAsteroidBelt(count = 400) { // Reduced from 6000
  // Slightly more detail for larger rocks
  const geometry = new THREE.IcosahedronGeometry(1, 2); 
  const material = new THREE.MeshStandardMaterial({
    color: 0x777777,
    roughness: 0.9,
    metalness: 0.0
  });

  const mesh = new THREE.InstancedMesh(geometry, material, count);
  const dummy = new THREE.Object3D();
  const asteroidData = [];

  const innerRadius = 4900;
  const outerRadius = 5800;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
    const y = (Math.random() - 0.5) * 600;

    dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);

    // INCREASED SIZE: Now 60 to 180 units (making them look like massive stones)
    const scale = 2 + Math.random() * 20; 
    dummy.scale.set(scale, scale, scale);
    
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    asteroidData.push({
      angle: angle,
      radius: radius,
      y: y,
      rotationSpeed: (Math.random() - 0.5) * 0.01
    });
  }

  mesh.instanceMatrix.needsUpdate = true;

  mesh.tick = (delta) => {
    for (let i = 0; i < count; i++) {
      const data = asteroidData[i];
      // Note: Speed is now handled in main.js via delta multiplier
      data.angle += delta; 

      dummy.position.set(
        Math.cos(data.angle) * data.radius,
        data.y,
        Math.sin(data.angle) * data.radius
      );
      
      dummy.rotation.y += data.rotationSpeed;
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return mesh;
}