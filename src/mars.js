import * as THREE from "three";

export function createMars() {
  const textureLoader = new THREE.TextureLoader();
  
  // 1. PATH UPDATE: Points to your local mars webp map
  const marsTexture = textureLoader.load("src/img/mars.webp");

  const marsGroup = new THREE.Group();

  // 2. THE PLANET BODY
  // Keeping radius 70. Increased segments to 128 for hyper-realistic terrain detail.
  const geometry = new THREE.SphereGeometry(70, 128, 128);
  
  const material = new THREE.MeshStandardMaterial({
    map: marsTexture,
    
    // TERRAIN LOGIC: Using the texture as a bump map for mountains and craters
    bumpMap: marsTexture,
    bumpScale: 3.5, 
    
    // SURFACE PROPERTIES: Mars is very dry and rocky (high roughness)
    roughness: 0.9, 
    metalness: 0.0,
    
    // SUBTLE GLOW: Slight emissive red so the shadow side isn't pitch black
    emissive: new THREE.Color(0x220a00),
    emissiveIntensity: 0.2
  });

  const mars = new THREE.Mesh(geometry, material);
  marsGroup.add(mars);

  // 3. HYPER-REALISTIC ATMOSPHERE (The "Dusty Red" Halo)
  const atmosphereGeo = new THREE.SphereGeometry(71.5, 64, 64);
  const atmosphereMat = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0xff4500) }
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
        // Fresnel logic for thin atmosphere
        float intensity = pow(0.6 - vNormal.z, 4.0);
        gl_FragColor = vec4(glowColor, intensity * 0.4);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true
  });

  const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);
  marsGroup.add(atmosphere);

  // 4. ANIMATION LOGIC
  marsGroup.tick = (delta) => {
    // Mars axial rotation
    mars.rotation.y += 0.04 * delta;
  };

  return marsGroup;
}