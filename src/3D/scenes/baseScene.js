// baseScene.js
// Ce module définit la classe de base pour les scènes 3D
// Importation de la bibliothèque Three.js
import * as THREE from 'three';

// === Classe de base pour les scènes 3D =======================================
export class BaseScene {
  constructor() {
    // Création de la scène
    this.scene = new THREE.Scene();
    // webgl pour le moment webGPU à voir plus tard
    this.rendererType = "webgl"; 
    // initialisation pour les god rays
    this.sourceLumineuse = null; 
  }

  init() {}
  update() {}
  destroy() {}
}
// =============================================================================