// visuSphere.js
// Ce module définit la scène 3D VisuSphere avec Three.js
// Importation de la bibliothèque Three.js
import * as THREE from 'three';
// Importation de la classe de base pour les scènes 3D
import { BaseScene } from './scenes/baseScene.js';

// === Fonction de génération de nombre aléatoire dans une plage ===============
function rand(min, max) {
  if (max === undefined) { max = min; min = 0; }
  return min + (max - min) * Math.random();
}
// =============================================================================

// === Classe VisuSphere =======================================================
export class VisuSphere extends BaseScene {
  // --- Constructeur  ---------------------------------------------------------
  constructor() {
    super();
    // Rayon de la sphère
    this.rayonSpere = 4;
    // Création d'un objet "monde" pour organiser les éléments de la scène
    this.monde = null;
  }

  // === Initialisation de la scène ============================================
  init() {
    // Ajout du brouillard pour plus de profondeur
    this.scene.fog = new THREE.FogExp2(0x020202, 0.008); 
    // Configuration de la couleur de fond du rendu
    this.renderer.setClearColor(0x020202);

    // Création des lumières directionnelles pour éclairer les socles et les cubes
    // Directionnel vers le haut
    const lightTop = new THREE.DirectionalLight(0xffffff, 2);
    lightTop.position.set(0, 15, 0); // Éclaire les socles par le dessus/devant
    this.scene.add(lightTop);
  
    // Directionnel vers le bas
    const lightBottom = new THREE.DirectionalLight(0xffffff, 2);
    lightBottom.position.set(0, -15, 0); // Éclaire les socles par le dessous
    this.scene.add(lightBottom);
  
    // Debug visuel de la lumiere du haut
    // const helperTop = new THREE.DirectionalLightHelper(lightTop, 5);
    // this.scene.add(helperTop);
  
    // Debug visuel de la lumiere du bas
    // Pour ta DirectionalLight (lightBottom)
    // const helperBottom = new THREE.DirectionalLightHelper(lightBottom, 5);
    // this.scene.add(helperBottom);

    // Création de la source des rayons (Gods Rays)
    const sourceGeo = new THREE.SphereGeometry(2, 32, 32);
    const sourceMat = new THREE.MeshStandardMaterial({ 
      color: 0x000000,           
      emissive: 0xffffff,        
      emissiveIntensity: 0.2,    
      transparent: true,
      opacity: 0.8
    });
    this.sourceLumineuse = new THREE.Mesh(sourceGeo, sourceMat);
    // Positionnement au centre
    this.sourceLumineuse.position.set(0, 0, 0); 
    this.scene.add(this.sourceLumineuse);

    // Création d'un objet "monde" pour organiser les éléments de la scène
    this.monde = {
      socleBas: new THREE.Group(),
      socleHaut: new THREE.Group(),
      murEQ: new THREE.Group(),
      fluxCentral: new THREE.Group(),
      cubesFlux: [],
      rayonSpere: this.rayonSpere
    };
    this.scene.add(
      this.monde.socleBas,
      this.monde.socleHaut,
      this.monde.murEQ,
      this.monde.fluxCentral
    );

    // --- SOCLES (Haut et Bas et Bases) -----------------------------------------
    // Création du socle Bas
    for (let i = 0; i < 3; i++) {
      const rayonInterieur = 13 - (i * 2);
      const rayonExterieur = 12.3 - (i * 2);
      const geoSocleBas = new THREE.CylinderGeometry(rayonExterieur, rayonInterieur, .7, 12);
      const matSocleBas = new THREE.MeshStandardMaterial({ 
        color: 0x9e9e9e,
        metalness: 0.2, 
        roughness: 0.9,
        flatShading: true 
      });
      const etageBas = new THREE.Mesh(geoSocleBas, matSocleBas);
      // Pars a -9 et monte de 0.7
      etageBas.position.y = -9 + (i * .7);
      this.monde.socleBas.add(etageBas);
    }
  
  
    // Création du socle Haut
    for (let i = 0; i < 3; i++) {
      // Inverse les rayons pour faire le socle à l'envers
      const rayonInterieur = 12.3 - (i * 2);
      const rayonExterieur = 13 - (i * 2);
      const geoSocleHaut = new THREE.CylinderGeometry(rayonExterieur, rayonInterieur, .7, 12);
      const matSocleHaut = new THREE.MeshStandardMaterial({
        color: 0x9e9e9e,
        metalness: 0.2, 
        roughness: 0.9,
        flatShading: true 
      });
      const etageHaut = new THREE.Mesh(geoSocleHaut, matSocleHaut);
      // Pars a 9 et descend de 0.7
      etageHaut.position.y = 9 - (i * .7);
      this.monde.socleHaut.add(etageHaut);
    }
  
    // Création de la base des socles 
    const geoBaseSocle = new THREE.CylinderGeometry(14, 14, 2, 64);
    const matBaseSocle = new THREE.MeshStandardMaterial({
      color: 0x333333,
      metalness: 0.2,
      roughness: 0.9 
    });
    const baseSocleBas = new THREE.Mesh(geoBaseSocle, matBaseSocle);
    baseSocleBas.position.y = -10;
    baseSocleBas.name = "baseFixe";

    const baseSocleHaut = new THREE.Mesh(geoBaseSocle, matBaseSocle);
    baseSocleHaut.position.y = 10;
    baseSocleHaut.name = "baseFixe";

    this.monde.socleBas.add(baseSocleBas);
    this.monde.socleHaut.add(baseSocleHaut);

    // --- MUR EQ ----------------------------------------------------------------
    // Configuration du mur EQ
    const configMurEQ = {
      nbColonnes: 64,
      cubesParColonne: 14,
      rayon: 34,
      tailleCube: 2,
      espacement: 1
    };
  
    // Tableau pour stocker les références des cubes du mur EQ
    this.monde.colonnesEQ = []; 
  
    // Géo identique mais mat différent pour chaque cube du mur EQ
    const geoCubeEQ = new THREE.BoxGeometry(configMurEQ.tailleCube, configMurEQ.tailleCube, configMurEQ.tailleCube);
  
    // Création des colonnes du mur EQ
    for (let i = 0; i < configMurEQ.nbColonnes; i++) {
      const colonne = [];
  
      // Calcul de la position angulaire de chaque colonne (pour faire un cercle)
      const angle = (i / configMurEQ.nbColonnes) * Math.PI * 2;
      const x = Math.cos(angle) * configMurEQ.rayon;
      const z = Math.sin(angle) * configMurEQ.rayon;
  
      // Création des cubes pour chaque colonne
      for (let j = 0; j < configMurEQ.cubesParColonne; j++) {
        const matIndividuel = new THREE.MeshStandardMaterial({ 
          color: 0x000000,           
          emissive: 0x000000,        
          emissiveIntensity: 1.0,    
          metalness: 0.2,            
          roughness: 0.9, 
        });
  
        const cube = new THREE.Mesh(geoCubeEQ, matIndividuel);
        // Calcul de la position verticale du cube dans la colonne
        // 1. Calcul de la hauteur totale de la colonne (cubes + espacement)
        const hauteurTotaleColonne = configMurEQ.cubesParColonne * configMurEQ.tailleCube + (configMurEQ.cubesParColonne - 1) * configMurEQ.espacement;
        // 2. Positionnement du cube en fonction de son index dans la colonne
        const yPos = (j * (configMurEQ.tailleCube + configMurEQ.espacement)) - (hauteurTotaleColonne / 2) + (configMurEQ.tailleCube / 2);
        // 3. application des positions 
        cube.position.set(x, yPos, z);
        cube.lookAt(0, yPos, 0);
        // 4. Variation aléatoire en Z (range: -1 à 1)
        const variationZ = (Math.random() - 0.5) * 2.0; 
        cube.translateZ(variationZ);
  
        // Stockage de la position originale du cube pour l'animation
        cube.userData.originalPos = cube.position.clone();
  
        // Ajout du cube à la scène et à la colonne
        this.monde.murEQ.add(cube);
        colonne.push(cube);
      }
      this.monde.colonnesEQ.push(colonne);
    }

    // --- FLUX CENTRAL ----------------------------------------------------------
    const nbObjet = 150;
    const geoFlux = new THREE.BoxGeometry(1, 1, 1);

    for (let i = 0; i < nbObjet; i++) {
      // 1. Couleur de base aléatoire
      const baseColCube = rand(30, 50) | 0;

      // 2. Création matériau avec la couleur de base
      const matFlux = new THREE.MeshStandardMaterial({ 
          color: `hsl(0, 0%, ${baseColCube}%)`, 
          emissive: `hsl(0, 0%, ${baseColCube}%)`,
          emissiveIntensity: 0.5,
          metalness: 0.9, 
          roughness: 0.3,
          transparent: true,
          opacity: 1.0
      });

      // 3. Création du mesh avec la géométrie et le matériau
      const cube = new THREE.Mesh(geoFlux, matFlux);

      // 4. Stockage de la valeur pour l'animation
      cube.userData.baseColCube = new THREE.Color(`hsl(0, 0%, ${baseColCube}%)`);

      // 5. Positionnement des cubes dans une sphère 
      // PHI = gère l'étagement (arc demie-cercle - vertical)
      // 1. (-1 + (2 * i) / nbObjet) : distribue les points entre -1 et 1
      // 2. Math.acos() : transforme -1 à 1 en un angle entre 0 et π
      const phi = Math.acos(-1 + (2 * i) / nbObjet); 
      
      // THETA = gère l'éparpillement (arc cercle complet - horizontal)
      // 1. (nbObjet * Math.PI) : surface de la sphère (proportionnelle au nombre d'objets)
      // 2. Math.sqrt() : pour éviter que les concentration de points
      // 3. * phi : pour faire tourner les points en fonction de leur latitude (phi)
      const theta = Math.sqrt(nbObjet * Math.PI) * phi;

      // Positionnement du cube en coordonnées sphériques
      // Math.sin(phi) = taille de l'anneau à la latitude donnée (cette hauteur)
      // Math.cos(theta) et Math.sin(theta) : placer le point sur l'anneau
      // Math.cos(phi) : pour la hauteur du point
      cube.position.set(
          this.rayonSpere * Math.cos(theta) * Math.sin(phi),   // X
          this.rayonSpere * Math.sin(theta) * Math.sin(phi),   // Z
          this.rayonSpere * Math.cos(phi)                      // Y
      );

      // 6. Scale random
      const s = rand(0.4, 1.4);
      cube.scale.set(s, s, s);

      // 7. Stockage de la position originale du cube pour l'animation
      cube.userData.originalPos = cube.position.clone();

      // 8. Stockage du scale original du cube pour l'animation
      cube.userData.originalScale = s;

      // 9. Faire face au centre
      cube.lookAt(0, 0, 0);

      // 10. Ajout du cube à la scène et au tableau de cubes du flux central
      this.monde.fluxCentral.add(cube);
      this.monde.cubesFlux.push(cube);
    }

    return this.monde;
  }
  // ===========================================================================

  // === Fonction de destruction de la scène ===================================
  destroy() {
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((mat) => mat.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}
// =============================================================================