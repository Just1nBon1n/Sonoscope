// sceneManager.js
// Ce module 

// === Classe de gestion des scènes 3D =========================================
export class SceneManager {
  // --- Initialisation du gestionnaire de scènes ------------------------------
  constructor(renderPipeline, cameraManager) {
    this.renderPipeline = renderPipeline;
    this.cameraManager = cameraManager;
    this.currentScene = null;
  }

  loadScene(sceneInstance) {
    if (this.currentScene) {
      this.currentScene.destroy();
    }
  
    this.currentScene = sceneInstance;
    const monde = this.currentScene.init();

    this.renderPipeline.setupPostProcessing(
      this.currentScene.scene,
      this.cameraManager.camera,
      this.currentScene.sourceLumineuse
    );

    return monde;
  }

  // --- Fonction de mise à jour de la scène -----------------------------------
  update(deltaTime, audioData, palette) {
    if (this.currentScene) {
      this.currentScene.update(deltaTime, audioData, palette);
    }
  }

  // --- Fonction de rendu de la scène -----------------------------------------
  render() {
    this.renderPipeline.render();
  }

  // --- Fonction de redimensionnement de la scène -----------------------------
  resize(width, height) {
    this.cameraManager.resize(width, height);
    this.renderPipeline.resize(width, height);
  }
}
// =============================================================================
