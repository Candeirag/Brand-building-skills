import * as THREE from "three";

/**
 * Paleta "maquete": quase tudo em branco-prata fosco, com o vermelho do logo
 * só nos detalhes (lanternas, pinças de freio, faixa do elevador).
 */
export function createMaterials() {
  return {
    body: new THREE.MeshPhysicalMaterial({
      color: 0xf2f2f0,
      roughness: 0.4,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x202328,
      roughness: 0.06,
      metalness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    }),
    tire: new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.9 }),
    chassis: new THREE.MeshStandardMaterial({ color: 0x3d4046, roughness: 0.62, metalness: 0.25 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xb4b9c0, roughness: 0.3, metalness: 0.9 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x7c828b, roughness: 0.45, metalness: 0.8 }),
    red: new THREE.MeshStandardMaterial({ color: 0xbf1a2c, roughness: 0.42, metalness: 0.1 }),
    tailLight: new THREE.MeshStandardMaterial({
      color: 0xbf1a2c,
      emissive: 0xbf1a2c,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    }),
    headLight: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf3f5f7,
      emissiveIntensity: 0.6,
      roughness: 0.15,
    }),
    lift: new THREE.MeshStandardMaterial({ color: 0x8a9099, roughness: 0.38, metalness: 0.6 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.95 }),
    seam: new THREE.MeshStandardMaterial({ color: 0xa9adb3, roughness: 0.7 }),
  };
}

export type Materials = ReturnType<typeof createMaterials>;
