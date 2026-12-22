import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, ScrollTrigger, ensureGsapPlugins } from "@/lib/gsap";

export default function HeroNetwork() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    ensureGsapPlugins();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.z = 8;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const count = 84;
    const scattered = new Float32Array(count * 3);
    const ordered = new Float32Array(count * 3);
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      scattered[offset] = (Math.random() - 0.5) * 10;
      scattered[offset + 1] = (Math.random() - 0.5) * 7;
      scattered[offset + 2] = (Math.random() - 0.5) * 3;
      const group = index % 3;
      const angle = index * 0.55;
      ordered[offset] = (group - 1) * 2.4 + Math.cos(angle) * 0.8;
      ordered[offset + 1] = Math.sin(angle) * 1.5;
      ordered[offset + 2] = Math.cos(angle * 0.7) * 0.5;
      positions.set(scattered.subarray(offset, offset + 3), offset);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0x092328, size: 0.075, transparent: true, opacity: 0.72 });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const lineGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.4, 0, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(2.4, 0, 0),
    ]);
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x8bbb92, transparent: true, opacity: 0 });
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    const progress = { value: 0 };
    const context = gsap.context(() => {
      gsap.to(progress, {
        value: 1,
        ease: "none",
        scrollTrigger: { trigger: host, start: "top 80%", end: "bottom 10%", scrub: 0.6 },
      });
    }, host);
    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    let visible = true;
    let frame = 0;
    const intersection = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? true; });
    intersection.observe(host);
    const render = () => {
      frame = requestAnimationFrame(render);
      if (!visible || document.hidden) return;
      for (let index = 0; index < positions.length; index += 1) {
        const from = scattered[index] ?? 0;
        const to = ordered[index] ?? 0;
        positions[index] = from + (to - from) * progress.value;
      }
      geometry.attributes["position"]!.needsUpdate = true;
      points.rotation.z += 0.00035;
      lineMaterial.opacity = Math.max(0, progress.value - 0.45) * 0.8;
      renderer.render(scene, camera);
    };
    render();
    return () => {
      cancelAnimationFrame(frame);
      context.revert();
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === host) trigger.kill();
      });
      observer.disconnect();
      intersection.disconnect();
      geometry.dispose();
      material.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />;
}
