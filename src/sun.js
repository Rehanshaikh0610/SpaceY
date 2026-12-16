import * as THREE from "three";

export function createSun() {
  const textureLoader = new THREE.TextureLoader();
  
  // Base paths for your custom local images
  const sunTexture = textureLoader.load("src/img/sun1.png");
  const cloudTexture = textureLoader.load("src/img/suncloud.jpg");

  const sunGroup = new THREE.Group();

  // 1. THE CORE PHOTOSPHERE
  const sunGeo = new THREE.SphereGeometry(800, 512, 512); 
  const sunMat = new THREE.MeshStandardMaterial({
    map: sunTexture,
    displacementMap: sunTexture,
    displacementScale: 25,
    displacementBias: -5,
    bumpMap: sunTexture,
    bumpScale: 12,
    emissiveMap: sunTexture,
    emissive: new THREE.Color(0xffaa00),
    emissiveIntensity: 3.5,
    roughness: 0.9,
    metalness: 0
  });

  const sunMain = new THREE.Mesh(sunGeo, sunMat);
  sunGroup.add(sunMain);

  // 2. THE CLOUD LAYER (Chromosphere)
  // Added suncloud.jpg slightly above the core (812)
  const cloudGeo = new THREE.SphereGeometry(810, 128, 128);
  const cloudMat = new THREE.MeshStandardMaterial({
    map: cloudTexture,
    transparent: true,
    opacity: 0.2, // Low transparency as requested
    blending: THREE.AdditiveBlending, // Makes it look like glowing gas
    side: THREE.DoubleSide,
    depthWrite: false, // Prevents flickering artifacts
    emissive: new THREE.Color(0xffaa00),
    emissiveIntensity: 1.0
  });

  const sunClouds = new THREE.Mesh(cloudGeo, cloudMat);
  sunGroup.add(sunClouds);

  // 3. THE ATMOSPHERE (Fresnel Glow)
  const glowGeo = new THREE.SphereGeometry(820, 128, 128);
  const glowMat = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0xff8800) }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPositionNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying vec3 vNormal;
      varying vec3 vPositionNormal;
      void main() {
        float intensity = pow(0.7 + dot(vNormal, vPositionNormal), 5.0);
        gl_FragColor = vec4(glowColor, intensity);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false 
  });

  const glowMesh = new THREE.Mesh(glowGeo, glowMat);
  sunGroup.add(glowMesh);

  // 4. ANIMATION
  sunGroup.tick = (delta) => {
    // Core rotation
    sunMain.rotation.y += 0.03 * delta;
    
    // Cloud layer rotation (slightly faster for parallax effect)
    sunClouds.rotation.y += 0.04 * delta;
    sunClouds.rotation.z += 0.01 * delta;
  };

  return sunGroup;
}