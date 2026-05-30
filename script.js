import * as THREE from "./assets/vendor/three.module.min.js";

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

const hours = document.querySelector("#hours");
const hoursValue = document.querySelector("#hours-value");
const utilization = document.querySelector("#utilization");
const utilizationValue = document.querySelector("#utilization-value");
const capacity = document.querySelector("#capacity");
const tariff = document.querySelector("#tariff");
const temperature = document.querySelector("#temperature");
const annualGeneration = document.querySelector("#annual-generation");
const annualSavings = document.querySelector("#annual-savings");
const co2Offset = document.querySelector("#co2-offset");
const suggestedSystem = document.querySelector("#suggested-system");
const estimatedPayback = document.querySelector("#estimated-payback");
const afterSubsidy = document.querySelector("#after-subsidy");

function formatInr(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatKwh(value) {
  return `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)} kWh`;
}

function updateCalculator() {
  if (!hours || !utilization || !capacity || !tariff) return;

  const selectedCapacity = Number(capacity.value);
  const selectedHours = Number(hours.value);
  const selectedTariff = Number(tariff.value);
  const selectedTemperature = temperature ? Number(temperature.value) : 150;
  const utilizationRatio = Number(utilization.value) / 100;
  const annualKwh = selectedCapacity * selectedHours * 365 * utilizationRatio;
  const savings = annualKwh * selectedTariff;
  const co2 = annualKwh * 0.00082;
  const baseCostPerKw = selectedCapacity >= 500 ? 800000 : selectedCapacity >= 50 ? 900000 : 1100000;
  const estimatedSystemCost = selectedCapacity * baseCostPerKw;
  const subsidyAdjustedCost = estimatedSystemCost * 0.7;
  const payback = savings > 0 ? subsidyAdjustedCost / savings : 0;
  const temperatureFit =
    selectedTemperature < 90
      ? "Custom low-temp review"
      : selectedCapacity >= 500
        ? `${selectedCapacity} kW+ ORC`
        : `${selectedCapacity} kW ORC`;

  hoursValue.textContent = String(selectedHours);
  utilizationValue.textContent = String(Math.round(utilizationRatio * 100));
  annualGeneration.textContent = formatKwh(annualKwh);
  annualSavings.textContent = formatInr(savings);
  co2Offset.textContent = `${co2.toFixed(1)} t/year`;
  suggestedSystem.textContent = temperatureFit;
  if (estimatedPayback) estimatedPayback.textContent = `${payback.toFixed(1)} years`;
  if (afterSubsidy) afterSubsidy.textContent = formatInr(subsidyAdjustedCost);
}

[hours, utilization, capacity, tariff, temperature].forEach((input) => {
  input?.addEventListener("input", updateCalculator);
});
updateCalculator();

const leadForm = document.querySelector("#lead-form");
const formNote = document.querySelector("#form-note");

leadForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  leadForm.reset();
  if (formNote) {
    formNote.textContent = "Thank you. This draft form is ready for backend/email integration.";
  }
});

function initOrcScene() {
  const canvas = document.querySelector("#orc-scene");
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0f0d, 9, 28);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(7.8, 5.2, 11.5);
  camera.lookAt(0, 0.5, 0);

  const group = new THREE.Group();
  group.position.set(1.7, -0.4, 0);
  scene.add(group);

  const ambient = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(5, 8, 6);
  scene.add(key);

  const heatLight = new THREE.PointLight(0xe85a24, 7, 12);
  heatLight.position.set(-4, 1.5, 1.8);
  scene.add(heatLight);

  const powerLight = new THREE.PointLight(0x45e077, 6, 12);
  powerLight.position.set(4, 1.3, -1.6);
  scene.add(powerLight);

  const materials = {
    frame: new THREE.MeshStandardMaterial({ color: 0x070807, metalness: 0.76, roughness: 0.34 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x9aa19c, metalness: 0.88, roughness: 0.23 }),
    hot: new THREE.MeshStandardMaterial({
      color: 0xe85a24,
      emissive: 0x7a1e08,
      metalness: 0.2,
      roughness: 0.38,
    }),
    green: new THREE.MeshStandardMaterial({
      color: 0x198947,
      emissive: 0x003d1e,
      metalness: 0.24,
      roughness: 0.42,
    }),
    fluid: new THREE.MeshStandardMaterial({
      color: 0x8bbcff,
      emissive: 0x143d72,
      metalness: 0.1,
      roughness: 0.24,
    }),
  };

  function box(name, size, position, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.name = name;
    mesh.position.set(...position);
    group.add(mesh);
    return mesh;
  }

  function cylinder(name, radius, length, position, rotation, material) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 48), material);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    group.add(mesh);
    return mesh;
  }

  const frameHeight = 3.1;
  const frameWidth = 7.2;
  const frameDepth = 3.8;
  const beam = 0.09;

  for (const x of [-frameWidth / 2, frameWidth / 2]) {
    for (const z of [-frameDepth / 2, frameDepth / 2]) {
      box("vertical frame", [beam, frameHeight, beam], [x, frameHeight / 2 - 0.25, z], materials.frame);
    }
  }

  for (const y of [-0.25, frameHeight - 0.25]) {
    box("front rail", [frameWidth + beam, beam, beam], [0, y, -frameDepth / 2], materials.frame);
    box("rear rail", [frameWidth + beam, beam, beam], [0, y, frameDepth / 2], materials.frame);
    box("left rail", [beam, beam, frameDepth + beam], [-frameWidth / 2, y, 0], materials.frame);
    box("right rail", [beam, beam, frameDepth + beam], [frameWidth / 2, y, 0], materials.frame);
  }

  box("base skid", [7.9, 0.13, 4.4], [0, -0.38, 0], materials.frame);

  const evaporator = cylinder("evaporator", 0.55, 3.1, [-2.1, 1.05, -0.95], [0, 0, Math.PI / 2], materials.hot);
  const condenser = cylinder("condenser", 0.48, 2.9, [1.35, 0.55, 1.05], [0, 0, Math.PI / 2], materials.green);
  const turbine = cylinder("turbine", 0.48, 0.95, [2.75, 1.2, -0.65], [Math.PI / 2, 0, 0], materials.steel);
  const generator = cylinder("generator", 0.42, 0.72, [3.55, 1.2, -0.65], [Math.PI / 2, 0, 0], materials.green);
  cylinder("pump", 0.28, 0.74, [-1.35, 0.1, 1.15], [Math.PI / 2, 0, 0], materials.steel);

  const pipeMat = materials.steel;
  const curves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 1.1, -1.15),
      new THREE.Vector3(-3.2, 1.12, -1.1),
      new THREE.Vector3(-2.0, 1.1, -1.0),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, 1.2, -0.95),
      new THREE.Vector3(0.7, 1.65, -0.85),
      new THREE.Vector3(2.35, 1.2, -0.65),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.7, 0.9, -0.3),
      new THREE.Vector3(2.2, 0.45, 0.55),
      new THREE.Vector3(1.1, 0.55, 1.05),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.55, 1.05),
      new THREE.Vector3(-0.8, 0.15, 1.12),
      new THREE.Vector3(-1.35, 0.1, 1.15),
      new THREE.Vector3(-2.6, 0.4, 0.6),
      new THREE.Vector3(-2.8, 0.82, -0.75),
    ]),
  ];

  const particleMaterials = [
    new THREE.MeshBasicMaterial({ color: 0xe85a24 }),
    new THREE.MeshBasicMaterial({ color: 0xffa536 }),
    new THREE.MeshBasicMaterial({ color: 0x45e077 }),
    new THREE.MeshBasicMaterial({ color: 0x87bfff }),
  ];

  const particles = [];

  curves.forEach((curve, index) => {
    const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 54, 0.045, 12, false), pipeMat);
    group.add(pipe);

    for (let i = 0; i < 5; i += 1) {
      const particle = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), particleMaterials[index]);
      particle.userData = {
        curve,
        offset: i / 5,
        speed: 0.08 + index * 0.018,
      };
      particles.push(particle);
      group.add(particle);
    }
  });

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ color: 0x111715, metalness: 0, roughness: 0.92 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.48;
  scene.add(floor);

  const grid = new THREE.GridHelper(24, 24, 0x2f8f3a, 0x27302d);
  grid.position.y = -0.47;
  scene.add(grid);

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (canvas.width !== clientWidth || canvas.height !== clientHeight) {
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    }
  }

  const clock = new THREE.Clock();

  function animate() {
    const delta = clock.getDelta();
    const elapsed = clock.elapsedTime;

    resize();
    group.rotation.y = Math.sin(elapsed * 0.22) * 0.18 - 0.18;
    evaporator.rotation.x += delta * 0.08;
    condenser.rotation.x -= delta * 0.06;
    turbine.rotation.z += delta * 3.6;
    generator.rotation.z += delta * 2.4;
    heatLight.intensity = 6 + Math.sin(elapsed * 2) * 1.2;
    powerLight.intensity = 5.4 + Math.cos(elapsed * 2.3) * 1;

    particles.forEach((particle) => {
      const userData = particle.userData;
      userData.offset = (userData.offset + delta * userData.speed) % 1;
      particle.position.copy(userData.curve.getPointAt(userData.offset));
    });

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();
}

initOrcScene();
