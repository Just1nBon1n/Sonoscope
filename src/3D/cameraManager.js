// cameraManager.js
// Ce module gère la création et la configuration de la caméra pour la scène 3D
// Importation de la bibliothèque Three.js
import * as THREE from "three";

// === Fonction de création et de la configuration de la caméra ================
export class CameraManager {
  constructor() {
    // Création de la caméra
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
  }

  resize(width, height) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}
// =============================================================================