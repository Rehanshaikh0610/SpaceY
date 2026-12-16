import * as THREE from "three";
import Globe from "three-globe";

export function createGlobe() {
  const textureLoader = new THREE.TextureLoader();
  
  // Use colorful Earth textures - NASA Blue Marble style
  // Try the colorful texture first, fallback to dark if needed
  const earthTextureUrl = "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
  const earthBumpTexture = textureLoader.load("https://unpkg.com/three-globe/example/img/earth-topology.png");
  const earthCloudsTexture = textureLoader.load("src/earthCloud.png");
  
  // Set texture properties for maximum quality
  [earthBumpTexture, earthCloudsTexture].forEach(tex => {
    if (tex) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 16;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
    }
  });

  // Create the globe with colorful Earth texture
  const globe = new Globe()
    .globeImageUrl(earthTextureUrl)
    .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
    .showAtmosphere(true)
    .atmosphereColor("#4a90e2")
    .atmosphereAltitude(0.3);

  // Enhance the globe material after it loads for better colors and detail
  const enhanceMaterial = () => {
    requestAnimationFrame(() => {
      const findMaterial = (obj) => {
        if (obj instanceof THREE.Mesh && obj.material) {
          const mat = obj.material;
          if (mat instanceof THREE.MeshPhongMaterial || mat instanceof THREE.MeshStandardMaterial) {
            // Add bump mapping for terrain detail
            if (earthBumpTexture && earthBumpTexture.image && earthBumpTexture.image.complete) {
              mat.bumpMap = earthBumpTexture;
              mat.bumpScale = 200.0; // Increased for more pronounced terrain detail
            }
            // Enhance shininess for water reflections
            mat.specular = new THREE.Color(0x444444); // Adjusted for better water reflections
            mat.shininess = 20; // Increased for more prominent reflections
            // Ensure colors are visible
            mat.color = new THREE.Color(0xffffff);
            mat.needsUpdate = true;
            return true;
          }
        }
        return false;
      };
      
      const search = (obj) => {
        if (findMaterial(obj)) return;
        if (obj.children) obj.children.forEach(child => search(child));
      };
      search(globe);
    });
  };
  
  // Try to enhance when textures load
  if (earthBumpTexture) {
    earthBumpTexture.addEventListener('load', enhanceMaterial);
  }
  enhanceMaterial();

  const points = [
    { lat: 37.7749, lng: -122.4194, text: "San Francisco" },
    { lat: 28.6139, lng: 77.2090, text: "New Delhi" },
    { lat: 51.5074, lng: -0.1278, text: "London" },
    { lat: 35.6895, lng: 139.6917, text: "Tokyo" },
    { lat: 40.7128, lng: -74.0060, text: "New York" },
    { lat: -33.8688, lng: 151.2093, text: "Sydney" },
    { lat: 55.7558, lng: 37.6173, text: "Moscow" },
    { lat: -22.9068, lng: -43.1729, text: "Rio de Janeiro" }
  ];

  globe
    .labelsData(points)
    .labelLat(d => d.lat)
    .labelLng(d => d.lng)
    .labelText(d => d.text)
    .labelColor(() => "rgba(255,255,255,0.95)")
    .labelSize(1.5)
    .labelAltitude(0.025)
    .labelResolution(3);

  const arcs = [
    { startLat: 37.7749, startLng: -122.4194, endLat: 51.5074, endLng: -0.1278, color: ["#38bdf8", "#a78bfa"] },
    { startLat: 28.6139, startLng: 77.2090, endLat: 35.6895, endLng: 139.6917, color: ["#a78bfa", "#f472b6"] },
    { startLat: -23.5505, startLng: -46.6333, endLat: 40.7128, endLng: -74.0060, color: ["#38bdf8", "#f472b6"] },
    { startLat: 40.7128, startLng: -74.0060, endLat: 51.5074, endLng: -0.1278, color: ["#60a5fa", "#34d399"] },
    { startLat: 35.6895, startLng: 139.6917, endLat: -33.8688, endLng: 151.2093, color: ["#f472b6", "#fb923c"] }
  ];

  globe
    .arcsData(arcs)
    .arcColor(d => d.color)
    .arcAltitude(() => 0.25)
    .arcDashLength(0.4)
    .arcDashGap(0.8)
    .arcDashAnimateTime(3500)
    .arcsTransitionDuration(0);

  // Group to hold globe + enhanced layers
  const group = new THREE.Group();
  group.add(globe);

  // High-resolution cloud layer with realistic properties
  // Make clouds more visible and realistic
  const cloudsGeo = new THREE.SphereGeometry(100, 128, 128);
  const cloudsMat = new THREE.MeshPhongMaterial({
    map: earthCloudsTexture,
    transparent: true,
    opacity: 0.8, // Decreased for better visibility
    depthWrite: false,
    blending: THREE.AdditiveBlending, // Changed to AdditiveBlending for a more ethereal look
    side: THREE.DoubleSide,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.2 // Decreased for a more noticeable glow
  });
  const clouds = new THREE.Mesh(cloudsGeo, cloudsMat);
  clouds.scale.set(1.04, 1.04, 1.04); // Slightly larger for better visibility
  group.add(clouds);

  // Enhanced atmospheric glow layer
  const atmosphereGeo = new THREE.SphereGeometry(100.5, 96, 96);
  const atmosphereMat = new THREE.ShaderMaterial({
    uniforms: {
      c: { value: 0.35 },
      p: { value: 1.4 },
      glowColor: { value: new THREE.Color(0x4a90e2) },
      viewVector: { value: new THREE.Vector3(0, 0, 1) }
    },
    vertexShader: `
      uniform vec3 viewVector;
      uniform float c;
      uniform float p;
      varying float intensity;
      void main() {
        vec3 vNormal = normalize(normalMatrix * normal);
        vec3 vNormel = normalize(normalMatrix * viewVector);
        intensity = pow(c - dot(vNormal, vNormel), p);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying float intensity;
      void main() {
        vec3 glow = glowColor * intensity;
        gl_FragColor = vec4(glow, intensity * 0.8);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false
  });
  const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);
  group.add(atmosphere);

  // Store camera reference for atmosphere updates
  let cameraRef = null;
  
  const updateAtmosphere = () => {
    if (atmosphereMat.uniforms && cameraRef) {
      try {
        const worldPos = new THREE.Vector3();
        cameraRef.getWorldPosition(worldPos);
        const localPos = atmosphere.worldToLocal(worldPos.clone());
        atmosphereMat.uniforms.viewVector.value = localPos.normalize();
      } catch (e) {
        // Handle errors silently
      }
    }
  };
  
  group.setCamera = (camera) => {
    cameraRef = camera;
  };

  // Animation tick
  group.tick = (delta) => {
    // Realistic Earth rotation (one rotation per day)
    const earthRotationSpeedRadPerSec = (2 * Math.PI) / 86400;
    globe.rotation.y += earthRotationSpeedRadPerSec * delta;
    
    // Clouds rotate slightly faster (wind effect)
    clouds.rotation.y += earthRotationSpeedRadPerSec * 1.1 * delta;
    
    // Atmosphere follows Earth
    atmosphere.rotation.y = globe.rotation.y;
    
    updateAtmosphere();
  };

  return group;
}
