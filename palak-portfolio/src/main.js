
import './style.css';
import * as THREE from 'three';

// ============================================
// PALAK SHAH — INTERACTIVE 3D PORTFOLIO
// ============================================

// PERSONAL DETAILS
const profile = {
  name: 'Palak Shah',
  role: 'AI Engineer & Researcher',
  github: 'https://github.com/palakshah23',
  linkedin: 'https://www.linkedin.com/in/palak-shah-27515b349/'
};

// ============================================
// PROJECT DATA
// ============================================

const projects = [
  {
    number: '01',
    name: 'NexusLLM',
    category: 'AI INFRASTRUCTURE',
    icon: '✳',
    description:
      'An intelligent LLM gateway and reliability platform focused on model routing, cost optimization, provider integration and observability.',
    tags: ['Python', 'LLMs', 'Groq', 'Routing', 'Reliability'],
    github: 'https://github.com/palakshah23/NexusLLM',
    color: 'lavender'
  },
  {
    number: '02',
    name: 'AxiomRAG',
    category: 'GENERATIVE AI',
    icon: '◎',
    description:
      'A self-healing Retrieval-Augmented Generation system featuring document retrieval, grounding verification, critic feedback and automated retries.',
    tags: ['Python', 'RAG', 'Embeddings', 'Ollama', 'LLMs'],
    github: 'https://github.com/palakshah23/AxiomRAG',
    color: 'blue'
  },
  {
    number: '03',
    name: 'UrbanFlow AI',
    category: 'MULTI-AGENT AI',
    icon: '⌁',
    description:
      'An intelligent transportation platform exploring traffic perception, congestion prediction, emergency routing and coordinated decision support.',
    tags: ['FastAPI', 'LangGraph', 'Multi-Agent AI', 'Python'],
    github: 'https://github.com/palakshah23/UrbanFlow-AI',
    color: 'peach'
  }
];

// ============================================
// GENERATE PROJECT CARDS
// ============================================

const projectGrid = document.querySelector('#project-grid');

if (projectGrid) {
  projectGrid.innerHTML = projects.map((project) => `
    <article
      class="project-card"
      tabindex="0"
      role="link"
      aria-label="Open ${project.name} GitHub repository"
      data-github="${project.github}"
    >
      <span class="project-number">${project.number} / FEATURED PROJECT</span>

      <span class="project-icon">${project.icon}</span>

      <span class="project-category">${project.category}</span>

      <h3>${project.name}</h3>

      <p>${project.description}</p>

      <div class="project-tags">
        ${project.tags.map(tag => `<span>${tag}</span>`).join('')}
      </div>

      <a
        class="project-link"
        href="${project.github}"
        target="_blank"
        rel="noopener noreferrer"
      >
        EXPLORE PROJECT <span>↗</span>
      </a>
    </article>
  `).join('');

  projectGrid.querySelectorAll('.project-card').forEach(card => {
    const openProject = () => {
      window.open(
        card.dataset.github,
        '_blank',
        'noopener,noreferrer'
      );
    };

    card.addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      openProject();
    });

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProject();
      }
    });
  });
}

// ============================================
// NAVIGATION
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(
      link.getAttribute('href')
    );

    if (!target) return;

    event.preventDefault();

    target.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });
});

// ============================================
// SCROLL REVEAL
// ============================================

const revealElements = document.querySelectorAll(
  '.section, .project-card, .toolkit-banner, .marquee'
);

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  revealElements.forEach(element => {
    element.classList.add('reveal');
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add('visible');
  });
}

// ============================================
// THREE.JS 3D SCENE
// ============================================

const canvas = document.querySelector('#webgl');

let renderer;
let animationFrame;
let scene;
let camera;

const containers = [];
const rings = [];
const raycaster = new THREE.Raycaster();

const pointer = new THREE.Vector2(10, 10);

let hoveredContainer = null;
let sceneReady = false;

const mouse = {
  x: 0,
  y: 0
};

// ============================================
// CREATE TEXTURE FOR CONTAINER LABELS
// ============================================

function createLabelTexture(title, subtitle) {
  const labelCanvas = document.createElement('canvas');

  labelCanvas.width = 512;
  labelCanvas.height = 256;

  const context = labelCanvas.getContext('2d');

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, 512, 256);

  context.fillStyle = '#29263b';
  context.font = 'bold 54px Arial';
  context.fillText(title, 30, 105);

  context.fillStyle = '#8465c9';
  context.font = 'bold 24px Arial';
  context.fillText(subtitle, 32, 155);

  context.fillStyle = '#b9a5e8';
  context.fillRect(32, 185, 110, 7);

  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

// ============================================
// CREATE CORRUGATED CONTAINER
// ============================================

function createShippingContainer(data, index) {
  const group = new THREE.Group();

  const width = data.width || 1.8;
  const height = data.height || 1.05;
  const depth = 0.85;

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: data.color,
    roughness: 0.55,
    metalness: 0.12
  });

  // Main container body
  const bodyGeometry = new THREE.BoxGeometry(
    width,
    height,
    depth
  );

  const body = new THREE.Mesh(
    bodyGeometry,
    bodyMaterial
  );

  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Corrugated vertical ribs on front and back
  const ribCount = 11;
  const ribWidth = 0.035;

  const ribMaterial = new THREE.MeshStandardMaterial({
    color: data.ribColor,
    roughness: 0.45,
    metalness: 0.15
  });

  for (let i = 0; i < ribCount; i++) {
    const x = -width / 2 + (i / (ribCount - 1)) * width;

    const ribGeometry = new THREE.BoxGeometry(
      ribWidth,
      height * 0.94,
      0.035
    );

    const frontRib = new THREE.Mesh(
      ribGeometry,
      ribMaterial
    );

    frontRib.position.set(x, 0, depth / 2 + 0.025);
    group.add(frontRib);

    const backRib = new THREE.Mesh(
      ribGeometry,
      ribMaterial
    );

    backRib.position.set(x, 0, -depth / 2 - 0.025);
    group.add(backRib);
  }

  // Front label
  const labelTexture = createLabelTexture(
    data.title,
    data.subtitle
  );

  const labelMaterial = new THREE.MeshBasicMaterial({
    map: labelTexture,
    transparent: true,
    side: THREE.DoubleSide
  });

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.68, height * 0.36),
    labelMaterial
  );

  label.position.set(0, 0, depth / 2 + 0.055);
  group.add(label);

  // Container top rim
  const rimMaterial = new THREE.MeshStandardMaterial({
    color: data.ribColor,
    roughness: 0.4,
    metalness: 0.2
  });

  const rimGeometry = new THREE.BoxGeometry(
    width + 0.08,
    0.06,
    depth + 0.08
  );

  const rim = new THREE.Mesh(rimGeometry, rimMaterial);
  rim.position.y = height / 2 + 0.035;
  group.add(rim);

  // Position and rotation
  group.position.set(
    data.position[0],
    data.position[1],
    data.position[2]
  );

  group.rotation.set(
    data.rotation[0],
    data.rotation[1],
    data.rotation[2]
  );

  group.userData = {
    target: data.target,
    originalY: data.position[1],
    speed: 0.7 + index * 0.12,
    rotationSpeed: 0.0015 + index * 0.0005,
    originalScale: 1
  };

  scene.add(group);
  containers.push(group);
}

// ============================================
// CRANE STRUCTURE
// ============================================

function createCrane() {
  const crane = new THREE.Group();

  const metalMaterial = new THREE.MeshStandardMaterial({
    color: '#9b85c5',
    roughness: 0.55,
    metalness: 0.35
  });

  function addBeam(width, height, depth, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      metalMaterial
    );

    mesh.position.set(x, y, z);
    crane.add(mesh);
  }

  // Upper beam
  addBeam(7.1, 0.11, 0.16, 0, 3.05, -1.3);

  // Support pillars
  addBeam(0.12, 4.5, 0.16, -3.45, 0.85, -1.3);
  addBeam(0.12, 4.5, 0.16, 3.45, 0.85, -1.3);

  // Top trolley
  addBeam(0.75, 0.18, 0.38, -1.25, 2.87, -1.3);

  // Crane cable
  const cableMaterial = new THREE.MeshBasicMaterial({
    color: '#a18acb'
  });

  const cable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.95, 8),
    cableMaterial
  );

  cable.position.set(-1.25, 2.35, -1.3);
  crane.add(cable);

  // Hook
  const hook = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.025, 8, 20, Math.PI * 1.5),
    cableMaterial
  );

  hook.rotation.z = Math.PI;
  hook.position.set(-1.25, 1.86, -1.3);
  crane.add(hook);

  scene.add(crane);
}

// ============================================
// DECORATIVE ORBIT RINGS
// ============================================

function createOrbitRings() {
  const ringColors = [
    '#d3b9ff',
    '#a9d8ff',
    '#ffc6d9'
  ];

  ringColors.forEach((color, index) => {
    const geometry = new THREE.TorusGeometry(
      2.35 + index * 0.28,
      0.012,
      8,
      120
    );

    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.55
    });

    const ring = new THREE.Mesh(geometry, material);

    ring.position.set(0, 0, -2.1);
    ring.rotation.x = Math.PI / 2.6 + index * 0.3;
    ring.rotation.y = index * 0.45;

    scene.add(ring);
    rings.push(ring);
  });
}

// ============================================
// FLOATING PARTICLES
// ============================================

function createParticles() {
  const count = 350;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 11;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, 3)
  );

  const material = new THREE.PointsMaterial({
    color: '#b7a2e8',
    size: 0.025,
    transparent: true,
    opacity: 0.8
  });

  const points = new THREE.Points(geometry, material);

  scene.add(points);

  return points;
}

// ============================================
// INITIALIZE THREE.JS
// ============================================

function initThree() {
  if (!canvas) {
    console.warn('3D canvas #webgl was not found.');
    return;
  }

  try {
    scene = new THREE.Scene();
    scene.background = null;

    camera = new THREE.PerspectiveCamera(
      42,
      1,
      0.1,
      100
    );

    camera.position.set(0, 0, 10.5);
    camera.lookAt(0, 0, 0);

    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Lighting
    scene.add(
      new THREE.AmbientLight('#ffffff', 2.1)
    );

    const directional = new THREE.DirectionalLight(
      '#ffffff',
      3
    );

    directional.position.set(4, 7, 8);
    directional.castShadow = true;
    scene.add(directional);

    const pinkLight = new THREE.PointLight(
      '#ffb8d7',
      18,
      20
    );

    pinkLight.position.set(-4, 3, 5);
    scene.add(pinkLight);

    const blueLight = new THREE.PointLight(
      '#b8dfff',
      15,
      20
    );

    blueLight.position.set(4, -2, 5);
    scene.add(blueLight);

    // Container collection
    const containerData = [
      {
        title: 'ABOUT',
        subtitle: 'THE BUILDER',
        target: '#about',
        color: '#bda7e8',
        ribColor: '#a58dce',
        position: [-2.05, 1.15, 0],
        rotation: [0.05, 0.32, -0.08],
        width: 1.8,
        height: 1.05
      },
      {
        title: 'PROJECTS',
        subtitle: 'THINGS I BUILD',
        target: '#projects',
        color: '#a8d5f5',
        ribColor: '#7fb6df',
        position: [1.95, 1.25, -0.5],
        rotation: [-0.08, -0.32, 0.07],
        width: 2,
        height: 1.12
      },
      {
        title: 'SKILLS',
        subtitle: 'MY TOOLKIT',
        target: '#skills',
        color: '#ffc5d8',
        ribColor: '#eaa0bb',
        position: [-1.95, -1.45, -0.3],
        rotation: [0.06, 0.28, 0.06],
        width: 1.75,
        height: 1.05
      },
      {
        title: 'RESEARCH',
        subtitle: 'NEW IDEAS',
        target: '#research',
        color: '#ffd0ad',
        ribColor: '#e9ad87',
        position: [2.05, -1.4, 0],
        rotation: [-0.05, -0.25, -0.07],
        width: 1.85,
        height: 1.05
      }
    ];

    containerData.forEach(createShippingContainer);

    createCrane();
    createOrbitRings();

    const particles = createParticles();

    sceneReady = true;

    resizeScene();

    // Mouse interaction
    canvas.addEventListener('pointermove', onPointerMove);

    canvas.addEventListener('pointerleave', () => {
      hoveredContainer = null;
      canvas.style.cursor = 'default';
    });

    canvas.addEventListener('click', onCanvasClick);

    // Animation
    const clock = new THREE.Clock();

    function animate() {
      animationFrame = requestAnimationFrame(animate);

      if (!sceneReady) return;

      const elapsed = clock.getElapsedTime();

      containers.forEach((container, index) => {
        const data = container.userData;

        container.position.y =
          data.originalY +
          Math.sin(elapsed * data.speed + index) * 0.13;

        container.rotation.y += data.rotationSpeed;

        const targetScale =
          container === hoveredContainer ? 1.12 : 1;

        const current = container.scale.x;
        const next = THREE.MathUtils.lerp(
          current,
          targetScale,
          0.08
        );

        container.scale.setScalar(next);
      });

      rings.forEach((ring, index) => {
        ring.rotation.z += 0.0008 * (index + 1);
      });

      particles.rotation.y = elapsed * 0.012;

      camera.position.x +=
        (mouse.x * 0.25 - camera.position.x) * 0.018;

      camera.position.y +=
        (mouse.y * 0.18 - camera.position.y) * 0.018;

      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }

    animate();

  } catch (error) {
    console.error('Three.js initialization failed:', error);
  }
}

// ============================================
// POINTER INTERACTION
// ============================================

function onPointerMove(event) {
  if (!renderer || !camera || !canvas) return;

  const rect = canvas.getBoundingClientRect();

  pointer.x =
    ((event.clientX - rect.left) / rect.width) * 2 - 1;

  pointer.y =
    -((event.clientY - rect.top) / rect.height) * 2 + 1;

  mouse.x = pointer.x;
  mouse.y = pointer.y;

  raycaster.setFromCamera(pointer, camera);

  const intersections = raycaster.intersectObjects(
    containers,
    true
  );

  let selected = intersections.length
    ? intersections[0].object
    : null;

  while (selected && !selected.userData.target) {
    selected = selected.parent;
  }

  hoveredContainer = selected || null;

  canvas.style.cursor = hoveredContainer
    ? 'pointer'
    : 'default';
}

function onCanvasClick() {
  if (!hoveredContainer?.userData?.target) return;

  const section = document.querySelector(
    hoveredContainer.userData.target
  );

  section?.scrollIntoView({
    behavior: 'smooth'
  });
}

// ============================================
// RESPONSIVE RESIZING
// ============================================

function resizeScene() {
  if (!renderer || !camera || !canvas) return;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
}

window.addEventListener('resize', resizeScene);

initThree();

// ============================================
// CLEANUP
// ============================================

document.addEventListener('visibilitychange', () => {
  if (!renderer) return;

  if (document.hidden) {
    cancelAnimationFrame(animationFrame);
  }
});

// ============================================
// CONSOLE
// ============================================

console.log('✳ Palak Shah — 3D Portfolio initialized');
console.log('Projects:', projects.length);
console.log('GitHub:', profile.github);
