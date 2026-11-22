import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { CAR_BOTTOM } from "./car";
import type { Materials } from "./materials";

const POST_X = -0.05;
const POST_Z = 1.44;
const POST_HEIGHT = 3.2;
/** Altura máxima do elevador, em metros. */
export const LIFT_MAX = 1.75;

function rounded(w: number, h: number, d: number, material: THREE.Material, radius = 0.03) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radius), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Barra entre dois pontos no plano xz (os braços do elevador). */
function bar(from: THREE.Vector3, to: THREE.Vector3, material: THREE.Material) {
  const delta = new THREE.Vector3().subVectors(to, from);
  const mesh = rounded(Math.hypot(delta.x, delta.z), 0.07, 0.1, material, 0.025);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.rotation.y = -Math.atan2(delta.z, delta.x);
  return mesh;
}

/**
 * Elevador automotivo de duas colunas.
 * `fixed` são as colunas; `carriage` são os carros + braços que sobem com o veículo.
 */
export function createLift(materials: Materials) {
  const fixed = new THREE.Group();
  const carriage = new THREE.Group();
  const armY = CAR_BOTTOM - 0.105;

  for (const side of [-1, 1]) {
    const z = side * POST_Z;

    const post = rounded(0.3, POST_HEIGHT, 0.34, materials.lift);
    post.position.set(POST_X, POST_HEIGHT / 2, z);
    fixed.add(post);

    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.08, POST_HEIGHT - 0.3, 0.01), materials.chassis);
    groove.position.set(POST_X, POST_HEIGHT / 2, z - side * 0.172);
    fixed.add(groove);

    const base = rounded(0.66, 0.035, 0.62, materials.darkSteel, 0.012);
    base.position.set(POST_X, 0.0175, z);
    fixed.add(base);

    const band = rounded(0.304, 0.12, 0.344, materials.red, 0.02);
    band.position.set(POST_X, POST_HEIGHT - 0.32, z);
    fixed.add(band);

    const sled = rounded(0.4, 0.5, 0.42, materials.darkSteel, 0.03);
    sled.position.set(POST_X, armY + 0.2, z - side * 0.06);
    carriage.add(sled);

    const pivot = new THREE.Vector3(POST_X, armY, z - side * 0.18);
    for (const x of [0.98, -1.08]) {
      const end = new THREE.Vector3(x, armY, side * 0.66);
      carriage.add(bar(pivot, end, materials.lift));

      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 28), materials.rubber);
      pad.position.set(x, armY + 0.07, side * 0.66);
      pad.castShadow = true;
      carriage.add(pad);
    }
  }

  const beam = rounded(0.16, 0.16, POST_Z * 2 + 0.34, materials.lift);
  beam.position.set(POST_X, POST_HEIGHT + 0.08, 0);
  fixed.add(beam);

  return { fixed, carriage };
}
