import * as THREE from "three";

export function createNeptune() {
  const textureLoader = new THREE.TextureLoader();
  
  // 1. PATH UPDATE: Using your local neptune.png
  const neptuneTexture = textureLoader.load("src/img/neptune.png");

  const neptuneGroup = new THREE.Group();

  // 2. THE PLANET BODY
  // Increased segments to 128 for smoother texture wrapping
  const geometry = new THREE.SphereGeometry(200, 128, 128);
  const material = new THREE.MeshStandardMaterial({
    map: neptuneTexture,
    
    // SURFACE LOGIC: Using the texture as a bump map for cloud band depth
    bumpMap: neptuneTexture,
    bumpScale: 2.0,
    
    roughness: 0.8, // Gas giants are matte/diffuse
    metalness: 0.0,
    
    // SUBTLE GLOW: Deep blue emissive to prevent a flat "black" dark side
    emissive: new THREE.Color(0x001144),
    emissiveIntensity: 0.4
  });

  const neptune = new THREE.Mesh(geometry, material);
  neptuneGroup.add(neptune);

  // 3. ATMOSPHERIC GLOW (The "Deep Blue" Halo)
  // This simulates the Rayleigh scattering of Neptune's methane atmosphere
  const atmosphereGeo = new THREE.SphereGeometry(206, 64, 64);
  const atmosphereMat = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0x2244ff) } // Intense Azure Blue
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying vec3 vNormal;
      void main() {
        // Fresnel effect for a realistic atmospheric rim
        float intensity = pow(0.7 - vNormal.z, 4.0);
        gl_FragColor = vec4(glowColor, intensity * 0.5);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false
  });

  const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);
  neptuneGroup.add(atmosphere);

  // 4. ANIMATION LOGIC
  neptuneGroup.tick = (delta) => {
    // Neptune rotates on its axis
    neptune.rotation.y += 0.05 * delta;
  };

  return neptuneGroup;
}