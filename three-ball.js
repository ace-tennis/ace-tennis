import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';

const host = document.querySelector('#tennis-ball-scene');

if (host) {
  const fallback = host.querySelector('.tennis-ball');
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0, 4.2);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x586128, 1.7));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(-3, 4, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd7f333, 0.8);
    fillLight.position.set(4, -2, 3);
    scene.add(fillLight);

    const ball = new THREE.Group();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 48),
      new THREE.MeshStandardMaterial({ color: 0xd7f333, roughness: 0.82 })
    );
    ball.add(sphere);

    const seamPoints = [];
    const steps = 240;
    for (let index = 0; index < steps; index += 1) {
      const angle = (index / steps) * Math.PI * 2;
      const latitude = Math.PI / 2 + 0.38 * Math.sin(angle * 2);
      const radius = 1.008;
      seamPoints.push(new THREE.Vector3(
        radius * Math.sin(latitude) * Math.cos(angle),
        radius * Math.cos(latitude),
        radius * Math.sin(latitude) * Math.sin(angle)
      ));
    }

    const seamCurve = new THREE.CatmullRomCurve3(seamPoints, true, 'centripetal');
    const seam = new THREE.Mesh(
      new THREE.TubeGeometry(seamCurve, 320, 0.027, 8, true),
      new THREE.MeshStandardMaterial({ color: 0xf7f7dc, roughness: 0.9 })
    );
    ball.add(seam);
    ball.rotation.x = 0.16;
    scene.add(ball);

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();
    if (fallback) fallback.hidden = true;

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const animate = () => {
        ball.rotation.y += 0.003;
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
  } catch {
    if (renderer) renderer.dispose();
  }
}
