import * as THREE from "three";

export function createUranus() {
  const textureLoader = new THREE.TextureLoader();
  
  // 1. PATH FIX: Ensuring texture mapping is handled correctly
  const uranusTexture = textureLoader.load("src/img/uranus.jpg", (tex) => {
    // These settings help prevent stretching and seams
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  });

  const uranusGroup = new THREE.Group();

  // 2. THE PLANET BODY
  const geometry = new THREE.SphereGeometry(220, 128, 128);
  const material = new THREE.MeshStandardMaterial({
    map: uranusTexture,
    roughness: 0.8,
    metalness: 0.0,
    emissive: new THREE.Color(0x001a1a),
    emissiveIntensity: 0.3
  });

  const uranus = new THREE.Mesh(geometry, material);
  
  // 3. AXIAL TILT CORRECTION
  // Uranus rotates on its side. We wrap it in a group to keep the 
  // texture orientation stable while it spins.
  uranus.rotation.z = Math.PI / 2; 
  uranusGroup.add(uranus);

  // 4. ATMOSPHERIC GLOW
  const atmosphereGeo = new THREE.SphereGeometry(226, 64, 64);
  const atmosphereMat = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0xd1f3ff) }, // Slightly brighter cyan
      viewVector: { value: new THREE.Vector3() }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        // Corrected Fresnel for better rim lighting
        vec3 nVpos = normalize(-vPosition);
        float intensity = pow(0.7 - dot(vNormal, nVpos), 3.0);
        gl_FragColor = vec4(glowColor, intensity);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false
  });

  const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);
  uranusGroup.add(atmosphere);

  // 5. ANIMATION LOGIC
  uranusGroup.tick = (delta) => {
    // Because the mesh is tilted 90 deg on Z, 
    // we rotate on the X axis to simulate side-rolling rotation
    uranus.rotation.x += 0.04 * delta;
  };

  return uranusGroup;
}