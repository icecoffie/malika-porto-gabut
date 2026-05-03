// ===========================
// Spotlight Effect
// ===========================
document.addEventListener("mousemove", (e) => {
  const spotlight = document.querySelector(".spotlight");
  if (spotlight) {
    spotlight.style.setProperty("--x", e.clientX + "px");
    spotlight.style.setProperty("--y", e.clientY + "px");
  }
});

// ===========================
// NAVBAR TOGGLE
// ===========================
document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".burger");
  const navList = document.getElementById("mainNav");

  if (navToggle && navList) {
    navToggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("open");
      navToggle.classList.toggle("active", isOpen);
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    navList.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navList.classList.remove("open");
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ===========================
  // PROJECTS - LOAD MORE
  // ===========================
  const projects = Array.from(document.querySelectorAll("#projectsList .proj-card"));
  const initial = 6;
  const btn = document.getElementById("loadMoreBtn");

  if (projects.length > initial) {
    projects.slice(initial).forEach((card) => card.classList.add("is-hidden"));
    btn.style.display = "";
    btn.addEventListener("click", () => {
      projects.forEach((card) => card.classList.remove("is-hidden"));
      btn.style.display = "none";
    });
  } else if (btn) {
    btn.style.display = "none";
  }

  // ===========================
  // CONTACT FORM AJAX
  // ===========================
  const form = document.getElementById("contact-form");
  if (form) {
    const status = document.getElementById("form-status");
    const btn = form.querySelector("button");
    const btnText = btn.querySelector(".btn-text");
    const spinner = btn.querySelector(".spinner");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      btn.disabled = true;
      btnText.textContent = "Sending...";
      spinner.classList.remove("hidden");

      const data = new FormData(form);
      try {
        const response = await fetch(form.action, {
          method: form.method,
          body: data,
          headers: { Accept: "application/json" },
        });

        if (response.ok) {
          status.textContent = "Thanks! Your message has been sent 🌱";
          status.className = "form-status-success";
          form.reset();
        } else {
          status.textContent = "Oops! Something went wrong 🐟";
          status.className = "form-status-error";
        }
      } catch (err) {
        status.textContent = "Network error. Please try again 🐧";
        status.className = "form-status-error";
      }

      btn.disabled = false;
      btnText.textContent = "Send Message";
      spinner.classList.add("hidden");
    });
  }

  // ===========================
  // LAZY LOAD THREE.JS
  // ===========================
  if (document.querySelector(".skill-card") || document.getElementById("three-contact")) {
    import("https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js")
      .then((THREE) => {
        initSkills(THREE);
        initContactScene(THREE);
      })
      .catch((err) => console.error("Failed to load Three.js", err));
  }
});

// ===========================
// SKILLS 3D SHAPES
// ===========================
function initSkills(THREE) {
  const skills = [
    { shape: "icosahedron", color: 0x3b82f6 },
    { shape: "torus", color: 0x61dafb },
    { shape: "tetrahedron", color: 0xf47228 },
    { shape: "torus", color: 0xffcc00 },
  ];

  document.querySelectorAll(".skill-card").forEach((card, index) => {
    const canvas = card.querySelector(".skill-canvas");
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, card.clientWidth / card.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(card.clientWidth, card.clientHeight);
    camera.position.z = 2;

    const geometryMap = {
      icosahedron: new THREE.IcosahedronGeometry(0.7, 0),
      dodecahedron: new THREE.DodecahedronGeometry(0.7, 0),
      tetrahedron: new THREE.TetrahedronGeometry(0.7, 0),
      torus: new THREE.TorusGeometry(0.7, 0.2, 16, 100),
    };

    const skill = skills[index % skills.length];
    const meshMaterial = new THREE.MeshStandardMaterial({
      color: skill.color,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.5,
    });
    const mesh = new THREE.Mesh(geometryMap[skill.shape], meshMaterial);
    scene.add(mesh);

    const wireframe = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometryMap[skill.shape]),
      new THREE.LineBasicMaterial({ color: skill.color, transparent: true, opacity: 0.5 })
    );
    scene.add(wireframe);

    const pointLight = new THREE.PointLight(skill.color, 1.5, 100);
    pointLight.position.set(0, 0, 5);
    scene.add(pointLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    function animate() {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    }
    animate();
  });
}

// ===========================
// CONTACT 3D SPHERE
// ===========================
function initContactScene(THREE) {
  const canvas = document.getElementById("three-contact");
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(2, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0x00aaff,
      metalness: 0.6,
      roughness: 0.1,
      transparent: true,
      opacity: 0.9,
      wireframe: true,
    })
  );
  scene.add(sphere);

  const light = new THREE.PointLight(0xffffff, 2.5);
  light.position.set(5, 5, 5);
  scene.add(light);

  const ambient = new THREE.AmbientLight(0xffffff, 1.5);
  scene.add(ambient);

  let targetX = 0,
    targetY = 0;
  window.addEventListener("mousemove", (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * Math.PI * 0.3;
    targetY = (e.clientY / window.innerHeight - 0.5) * Math.PI * 0.3;
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    sphere.position.y = Math.sin(t) * 0.3;
    sphere.rotation.x += (targetY - sphere.rotation.x) * 0.05;
    sphere.rotation.y += (targetX - sphere.rotation.y) * 0.05;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  });
}
