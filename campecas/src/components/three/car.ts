import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Materials } from "./materials";

/** Medidas em metros. A frente do carro aponta para +x; a largura fica no eixo z. */
export const WHEEL_RADIUS = 0.33;
export const WHEEL_X = 1.33;
export const CAR_BOTTOM = 0.27;
const BODY_HALF_WIDTH = 0.9;

/** Pontos de interesse (no espaço do carro) usados pelas legendas da cena. */
export const CAR_ANCHORS = {
  oleo: new THREE.Vector3(0.95, 0.17, 0.12),
  freios: new THREE.Vector3(WHEEL_X, 0.42, 0.72),
  suspensao: new THREE.Vector3(-WHEEL_X, 0.36, 0.56),
} as const;

function bodyShape() {
  const archRadius = 0.45;
  const archY = 0.33;
  const s = new THREE.Shape();
  s.moveTo(-2.14, 0.37);
  s.lineTo(-WHEEL_X - archRadius, archY);
  s.absarc(-WHEEL_X, archY, archRadius, Math.PI, 0, true);
  s.lineTo(WHEEL_X - archRadius, archY);
  s.absarc(WHEEL_X, archY, archRadius, Math.PI, 0, true);
  s.lineTo(2.1, 0.37);
  s.quadraticCurveTo(2.22, 0.4, 2.21, 0.58);
  s.quadraticCurveTo(2.19, 0.75, 2.02, 0.79);
  s.lineTo(0.95, 0.95);
  s.lineTo(-1.78, 0.99);
  s.quadraticCurveTo(-2.14, 0.98, -2.18, 0.8);
  s.quadraticCurveTo(-2.21, 0.5, -2.14, 0.37);
  return s;
}

function cabinShape() {
  const s = new THREE.Shape();
  s.moveTo(1.02, 0.9);
  s.quadraticCurveTo(0.62, 1.16, 0.22, 1.38);
  s.quadraticCurveTo(0.02, 1.47, -0.3, 1.47);
  s.lineTo(-0.92, 1.45);
  s.quadraticCurveTo(-1.22, 1.43, -1.42, 1.28);
  s.lineTo(-1.84, 0.97);
  s.lineTo(-1.84, 0.9);
  s.closePath();
  return s;
}

/** Faixa do teto: acompanha a curva de cima da cabine, um pouco por fora. */
function roofShape() {
  const top = cabinShape()
    .getPoints(40)
    .filter((point) => point.y > 1.36 && point.x < 0.32 && point.x > -1.38);
  const s = new THREE.Shape();
  top.forEach((point, index) => {
    const lifted = new THREE.Vector2(point.x, point.y + 0.056);
    if (index === 0) s.moveTo(lifted.x, lifted.y);
    else s.lineTo(lifted.x, lifted.y);
  });
  [...top].reverse().forEach((point) => s.lineTo(point.x, point.y - 0.03));
  s.closePath();
  return s;
}

function extrude(shape: THREE.Shape, depth: number, bevelThickness: number, bevelSize: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 8,
    curveSegments: 48,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

function tireGeometry() {
  const outer = WHEEL_RADIUS;
  const inner = 0.215;
  const half = 0.12;
  const corner = 0.05;
  const points: THREE.Vector2[] = [new THREE.Vector2(inner, -half)];
  for (let i = 0; i <= 8; i++) {
    const angle = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
    points.push(new THREE.Vector2(outer - corner + corner * Math.cos(angle), -half + corner + corner * Math.sin(angle)));
  }
  for (let i = 0; i <= 8; i++) {
    const angle = (i / 8) * (Math.PI / 2);
    points.push(new THREE.Vector2(outer - corner + corner * Math.cos(angle), half - corner + corner * Math.sin(angle)));
  }
  points.push(new THREE.Vector2(inner, half));
  const geometry = new THREE.LatheGeometry(points, 64);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

/** Roda com a face externa voltada para +z. */
function createWheel(materials: Materials) {
  const wheel = new THREE.Group();

  const tire = new THREE.Mesh(tireGeometry(), materials.tire);
  tire.castShadow = true;
  wheel.add(tire);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.216, 0.216, 0.2, 48, 1, true), materials.chassis);
  barrel.rotation.x = Math.PI / 2;
  barrel.material = materials.chassis.clone();
  (barrel.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  wheel.add(barrel);

  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.014, 10, 64), materials.steel);
  lip.position.z = 0.095;
  wheel.add(lip);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.05, 32), materials.steel);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.085;
  wheel.add(hub);

  const spokeGeometry = new RoundedBoxGeometry(0.17, 0.042, 0.03, 2, 0.012);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const spoke = new THREE.Mesh(spokeGeometry, materials.steel);
    spoke.position.set(Math.cos(angle) * 0.125, Math.sin(angle) * 0.125, 0.085);
    spoke.rotation.z = angle;
    wheel.add(spoke);
  }

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.024, 48), materials.darkSteel);
  disc.rotation.x = Math.PI / 2;
  disc.position.z = 0.0;
  wheel.add(disc);

  const caliper = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.13, 0.06, 2, 0.02), materials.red);
  caliper.position.set(-0.12, 0.09, 0.02);
  caliper.rotation.z = -0.6;
  wheel.add(caliper);

  return wheel;
}

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(
    private radius: number,
    private height: number,
    private turns: number,
  ) {
    super();
  }

  getPoint(t: number, target = new THREE.Vector3()) {
    const angle = t * this.turns * Math.PI * 2;
    return target.set(Math.cos(angle) * this.radius, t * this.height, Math.sin(angle) * this.radius);
  }
}

function box(w: number, h: number, d: number, material: THREE.Material, radius = 0.02) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, w / 2, h / 2, d / 2)), material);
  mesh.castShadow = true;
  return mesh;
}

/** Carro em estilo maquete. O grupo tem a origem no chão, no centro do carro. */
export function createCar(materials: Materials) {
  const car = new THREE.Group();
  car.name = "car";

  /* lataria */
  const body = new THREE.Mesh(extrude(bodyShape(), 1.66, 0.07, 0.045), materials.body);
  body.castShadow = true;
  body.name = "body";
  car.add(body);

  const cabin = new THREE.Mesh(extrude(cabinShape(), 1.12, 0.12, 0.04), materials.glass);
  cabin.castShadow = true;
  car.add(cabin);

  const roof = new THREE.Mesh(extrude(roofShape(), 1.12, 0.126, 0.04), materials.body);
  roof.castShadow = true;
  roof.name = "roof";
  car.add(roof);

  const pillar = box(0.08, 0.46, 1.4, materials.body, 0.03);
  pillar.position.set(-0.46, 1.17, 0);
  pillar.rotation.z = 0.06;
  pillar.name = "pillar";
  car.add(pillar);

  /* frisos das portas e retrovisores, dos dois lados */
  for (const side of [-1, 1]) {
    for (const x of [0.64, -0.5, -1.52]) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.5, 0.004), materials.seam);
      seam.position.set(x, 0.68, side * (BODY_HALF_WIDTH + 0.001));
      car.add(seam);
    }
    const mirror = box(0.16, 0.09, 0.14, materials.body, 0.04);
    mirror.position.set(0.74, 1.03, side * 0.83);
    mirror.name = "mirror";
    car.add(mirror);

    // farol: moldura escura com a luz por dentro (branco sobre branco some)
    const housing = box(0.07, 0.085, 0.46, materials.glass, 0.03);
    housing.position.set(2.205, 0.705, side * 0.5);
    housing.rotation.z = 0.5;
    car.add(housing);
    const headLight = box(0.02, 0.026, 0.38, materials.headLight, 0.01);
    headLight.position.set(2.238, 0.712, side * 0.5);
    headLight.rotation.z = 0.5;
    car.add(headLight);
  }

  const grille = box(0.07, 0.12, 0.8, materials.chassis, 0.03);
  grille.position.set(2.245, 0.6, 0);
  car.add(grille);

  const intake = box(0.07, 0.075, 1.2, materials.chassis, 0.03);
  intake.position.set(2.225, 0.44, 0);
  car.add(intake);

  for (const side of [-1, 1]) {
    const skirt = box(2.0, 0.05, 0.03, materials.chassis, 0.012);
    skirt.position.set(0, 0.31, side * (BODY_HALF_WIDTH - 0.005));
    car.add(skirt);
  }

  const tailLight = box(0.04, 0.055, 1.46, materials.tailLight, 0.02);
  tailLight.position.set(-2.215, 0.84, 0);
  car.add(tailLight);

  /* caixas de roda (escondem o "túnel" da extrusão) */
  const wellShape = new THREE.Shape();
  wellShape.moveTo(-0.39, 0);
  wellShape.absarc(0, 0, 0.39, Math.PI, 0, true);
  wellShape.closePath();
  const wellGeometry = new THREE.ExtrudeGeometry(wellShape, { depth: 1.0, bevelEnabled: false, curveSegments: 32 });
  wellGeometry.translate(0, 0, -0.5);

  /* rodas, suspensão */
  const springGeometry = new THREE.TubeGeometry(new Helix(0.055, 0.3, 5), 120, 0.011, 8, false);
  for (const x of [-WHEEL_X, WHEEL_X]) {
    const well = new THREE.Mesh(wellGeometry, materials.chassis);
    well.position.set(x, 0.33, 0);
    car.add(well);

    for (const side of [-1, 1]) {
      const wheel = createWheel(materials);
      wheel.position.set(x, WHEEL_RADIUS, side * 0.74);
      if (side < 0) wheel.rotation.y = Math.PI;
      car.add(wheel);

      const spring = new THREE.Mesh(springGeometry, materials.steel);
      spring.position.set(x, 0.3, side * 0.56);
      car.add(spring);

      const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 12), materials.darkSteel);
      shock.position.set(x, 0.46, side * 0.56);
      car.add(shock);

      const arm = box(0.08, 0.04, 0.5, materials.darkSteel, 0.015);
      arm.position.set(x, 0.29, side * 0.38);
      car.add(arm);
    }
  }

  /* assoalho e mecânica de baixo */
  const floorPan = box(1.7, 0.03, 1.34, materials.chassis, 0.012);
  floorPan.position.set(-0.05, 0.265, 0);
  car.add(floorPan);

  const subframe = box(0.9, 0.05, 1.1, materials.darkSteel, 0.02);
  subframe.position.set(1.12, 0.255, 0);
  car.add(subframe);

  const oilPan = box(0.56, 0.12, 0.46, materials.steel, 0.035);
  oilPan.position.set(0.95, 0.22, 0.12);
  car.add(oilPan);

  const drainPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 16), materials.red);
  drainPlug.position.set(0.95, 0.145, 0.12);
  car.add(drainPlug);

  const tank = box(0.66, 0.12, 0.9, materials.chassis, 0.04);
  tank.position.set(-0.75, 0.235, -0.12);
  car.add(tank);

  const exhaustPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.7, 0.23, 0.3),
    new THREE.Vector3(0.1, 0.215, 0.36),
    new THREE.Vector3(-1.0, 0.215, 0.38),
    new THREE.Vector3(-1.9, 0.225, 0.38),
    new THREE.Vector3(-2.3, 0.26, 0.38),
  ]);
  const exhaust = new THREE.Mesh(new THREE.TubeGeometry(exhaustPath, 80, 0.032, 12, false), materials.steel);
  exhaust.castShadow = true;
  car.add(exhaust);

  const muffler = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.46, 6, 20), materials.steel);
  muffler.rotation.z = Math.PI / 2;
  muffler.position.set(-1.62, 0.225, 0.38);
  muffler.castShadow = true;
  car.add(muffler);

  return car;
}
