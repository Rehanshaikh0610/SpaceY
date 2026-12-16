import * as THREE from "three";

export function createJupiter() {
  const textureLoader = new THREE.TextureLoader();
  
  // 1. PATH UPDATE: Points to your local jupiter map
  const jupiterTexture = textureLoader.load("src/img/jupiter.jpg");

  const jupiterGroup = new THREE.Group();

  // 2. THE PLANET BODY
  // Keeping radius 400. Increased segments to 128 for high-quality cloud rendering.
  const geometry = new THREE.SphereGeometry(400, 128, 128);
  
  const material = new THREE.MeshStandardMaterial({
    map: jupiterTexture,
    
    // GAS GIANT TEXTURE: Using the texture as a bump map 
    // This creates subtle depth between the different storm bands.
    bumpMap: jupiterTexture,
    bumpScale: 1.5, 
    
    roughness: 1.0, // Gas giants are completely matte (no solid surface)
    metalness: 0.0,
    
    // SUBTLE AMBIENT GLOW: Helps highlight the cloud colors in shadow
    emissive: new THREE.Color(0x221100),
    emissiveIntensity: 0.1
  });

  const jupiter = new THREE.Mesh(geometry, material);
  jupiterGroup.add(jupiter);

  // 3. ATMOSPHERIC HAZE (Fresnel Effect)
  // This adds a thin blue/white rim characteristic of Jupiter's atmosphere
  const atmosphereGeo = new THREE.SphereGeometry(405, 64, 64);
  const atmosphereMat = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0xd1b399) } // Sandy/Cream color to match clouds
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
        // Fresnel logic for gas giant depth
        float intensity = pow(0.6 - vNormal.z, 3.0);
        gl_FragColor = vec4(glowColor, intensity * 0.3);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true
  });

  const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);
  jupiterGroup.add(atmosphere);

  // 4. ANIMATION LOGIC
  jupiterGroup.tick = (delta) => {
    // Jupiter rotates very fast (the fastest in the solar system)
    jupiter.rotation.y += 0.08 * delta;
  };

  return jupiterGroup;
}