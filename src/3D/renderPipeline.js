// renderPipeline.js
// Ce module gère le pipeline de rendu pour la scène 3D
// Importation de la bibliothèque Three.js
import * as THREE from "three";

// Importation du PostProcessing pour les effets visuels
import { 
    EffectComposer, 
    RenderPass, 
    BloomEffect, 
    GodRaysEffect, 
    EffectPass, 
    SMAAEffect,
    EdgeDetectionMode
} from "postprocessing";

// =============================================================================
export class RenderPipeline {
  // --- Initialisation du pipeline de rendu -----------------------------------
  constructor(canvas3D) {
    // Création du rendu
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas3D,
      antialias: false,   // Post-processing gère l'anti-aliasing
      powerPreference: "high-performance",
    });

    // Configuration du color space et du tone mapping
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Configuration de la taille du rendu et du pixel ratio pour une meilleure qualité
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));  

    // Initialisation des variables du post-processing
    this.composer = null;
    this.bloomEffect = null;
    this.godRaysEffect = null;
  }

  // --- Fonction de setup du post-processing ----------------------------------
  setupPostProcessing(scene, camera, sourceLumineuse) {
    // 1. Création du composer pour le post-processing
    this.composer = new EffectComposer(this.renderer, {
      frameBufferType: THREE.FloatType,
      multisampling: 8
    });

    // 2. Configuration du rendu de base
    this.composer.addPass(new RenderPass(scene, camera));

    // 3. Configuration du bloom pour l'effet de lueur
    this.bloomEffect = new BloomEffect({
      intensity: 1.5,
      luminanceThreshold: 0.3,
      luminanceSmoothing: 0.2,
    });

    // 4. Configurations des rayons de lumière (God Rays) 
    this.godRaysEffect = new GodRaysEffect(camera, sourceLumineuse, {
      height: 480,
      density: 0.96,
      decay: 0.97,
      weight: 0.3,
      exposure: 0.1,
      samples: 100, // Nombre de rayons 
      clampMax: 10.0
    });

    // 5. Anti-aliasing de haute qualité (SMAA)
    // Pas en this. avec effect pass car pas besoin de le réutiliser ailleurs
    const smaaEffect = new SMAAEffect({
      preset: 3, // Preset de qualité élevée
      edgeDetectionMode: EdgeDetectionMode.COLOR
    });

    // 6. Ajout des passes dans le composer (ordre important)
    const effectPass = new EffectPass(
      camera,
      godRaysEffect,
      bloomEffect,
      smaaEffect
    );
    this.composer.addPass(effectPass);
  }

  // --- Fonction de rendu de la scène avec post-processing --------------------
  render() {
    // Si le composer est défini, on utilise le post-processing pour le rendu
    if (this.composer) {
      this.composer.render();
    }
  }

  // --- Fonction de redimensionnement du rendu --------------------------------
  resize(width, height) {
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setSize(width, height);
    }
  }
}
// =============================================================================