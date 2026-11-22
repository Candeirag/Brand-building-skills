import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAR_ANCHORS, createCar } from "./car";
import { createLift, LIFT_MAX } from "./lift";
import { createMaterials } from "./materials";

export type AnchorId = keyof typeof CAR_ANCHORS;
export type AnchorScreen = { id: AnchorId; x: number; y: number; visible: boolean };

export type GarageFrame = { anchors: AnchorScreen[]; liftHeight: number; progress: number };

export type Garage = {
  /** Progresso da cena (0 = carro no chão, 1 = elevador no alto e câmera embaixo). */
  setProgress: (progress: number) => void;
  resize: (width: number, height: number) => void;
  /** Altura atual do elevador, em metros. */
  liftHeight: () => number;
  dispose: () => void;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (t: number) => t * t * (3 - 2 * t);
const range = (value: number, from: number, to: number) => clamp01((value - from) / (to - from));

type Shot = { at: number; position: THREE.Vector3; target: THREE.Vector3 };

/** Roteiro da câmera ao longo da rolagem. */
// A câmera fica quase de frente para o carro: assim as colunas do elevador
// ficam nas laterais do quadro, sem cobrir o carro.
const SHOTS: Shot[] = [
  { at: 0, position: new THREE.Vector3(8.4, 2.6, 3.3), target: new THREE.Vector3(-0.2, 1.05, 0.1) },
  { at: 0.14, position: new THREE.Vector3(8.0, 2.35, 3.1), target: new THREE.Vector3(-0.1, 1.1, 0.1) },
  { at: 0.62, position: new THREE.Vector3(7.9, 1.05, 3.0), target: new THREE.Vector3(-0.1, 1.95, 0.05) },
  { at: 1, position: new THREE.Vector3(7.5, 0.36, 2.9), target: new THREE.Vector3(-0.05, 2.0, 0.1) },
];

/** Quanto o elevador subiu, em função do progresso. */
export const liftAt = (progress: number) => smooth(range(progress, 0.14, 0.62)) * LIFT_MAX;

function shadowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(20,22,26,0.55)");
    gradient.addColorStop(0.55, "rgba(20,22,26,0.22)");
    gradient.addColorStop(1, "rgba(20,22,26,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Cena da mecânica: carro no elevador. Renderiza só quando algo muda
 * (rolagem ou tamanho), e avisa `onFrame` depois de cada render.
 */
export function createGarage(canvas: HTMLCanvasElement, onFrame?: (frame: GarageFrame) => void): Garage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);

  /* luz de estúdio: uma principal com sombra, uma de preenchimento */
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3.5, 9, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 20;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9dce0, 0.55));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.13 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const blobTexture = shadowTexture();
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.9),
    new THREE.MeshBasicMaterial({ map: blobTexture, transparent: true, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.002;
  scene.add(blob);

  const materials = createMaterials();
  const car = createCar(materials);
  scene.add(car);
  const lift = createLift(materials);
  scene.add(lift.fixed, lift.carriage);

  /* estado */
  let width = 1;
  let height = 1;
  let progress = 0;
  let distanceScale = 1;
  let wide = true;
  let frame = 0;
  const position = new THREE.Vector3();
  const target = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const anchorList = Object.entries(CAR_ANCHORS) as [AnchorId, THREE.Vector3][];

  function placeCamera() {
    let index = 0;
    while (index < SHOTS.length - 2 && progress > SHOTS[index + 1].at) index++;
    const from = SHOTS[index];
    const to = SHOTS[index + 1];
    const t = smooth(range(progress, from.at, to.at));
    target.lerpVectors(from.target, to.target, t);
    // Em tela estreita a abertura mostra a cena menor, abaixo do texto; depois ela cresce.
    const opening = wide ? 1 : 1 + 0.3 * (1 - smooth(range(progress, 0.04, 0.16)));
    position
      .lerpVectors(from.position, to.position, t)
      .sub(target)
      .multiplyScalar(distanceScale * opening)
      .add(target);
    camera.position.copy(position);
    camera.lookAt(target);
  }

  function render() {
    frame = 0;
    const lifted = liftAt(progress);
    car.position.y = lifted;
    lift.carriage.position.y = lifted;

    const blobFade = lifted / LIFT_MAX;
    (blob.material as THREE.MeshBasicMaterial).opacity = 1 - blobFade * 0.7;
    blob.scale.setScalar(1 + blobFade * 0.35);

    // Deslocamento do quadro: tela larga = carro à direita (texto à esquerda);
    // tela estreita = carro embaixo durante a abertura e em cima depois (texto embaixo).
    const shiftX = wide ? 0.15 : 0;
    const shiftY = wide ? 0 : -0.25 + 0.42 * smooth(range(progress, 0.04, 0.16));
    camera.setViewOffset(width, height, -shiftX * width, shiftY * height, width, height);
    camera.updateProjectionMatrix();

    placeCamera();
    renderer.render(scene, camera);

    const anchors = anchorList.map(([id, local]) => {
      projected.copy(local);
      car.localToWorld(projected);
      projected.project(camera);
      return {
        id,
        x: (projected.x * 0.5 + 0.5) * width,
        y: (-projected.y * 0.5 + 0.5) * height,
        visible: projected.z < 1 && Math.abs(projected.x) < 1.05 && Math.abs(projected.y) < 1.05,
      };
    });
    onFrame?.({ anchors, liftHeight: lifted, progress });
  }

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  return {
    setProgress(value) {
      progress = clamp01(value);
      requestRender();
    },
    resize(nextWidth, nextHeight) {
      width = Math.max(1, nextWidth);
      height = Math.max(1, nextHeight);
      const aspect = width / height;
      wide = aspect >= 1.05;
      // Em tela estreita a câmera se afasta para o carro caber, e o carro sobe (texto embaixo).
      distanceScale = wide ? Math.max(1, 1.35 / aspect) : Math.min(2.4, Math.max(1, 0.95 / aspect));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, wide ? 2 : 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = aspect;
      requestRender();
    },
    liftHeight: () => liftAt(progress),
    dispose() {
      if (frame) cancelAnimationFrame(frame);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const list = Array.isArray(object.material) ? object.material : [object.material];
          list.forEach((material) => material.dispose());
        }
      });
      blobTexture.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
