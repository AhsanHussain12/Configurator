import { Scene } from "@babylonjs/core/scene";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
//import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import  {VertexNormalsVisualizer}  from "./VertexNormalVisualizer";


// PreviewManager: handles wireframe, UV, normal, roughness, metalness, matcap previews
export class PreviewManager {
  private scene: Scene;
  private originalMaterials = new Map<Mesh, StandardMaterial>();
  private wireframeMaterial: StandardMaterial | null = null;
  private vertexVisualizer: VertexNormalsVisualizer;

  constructor(scene: Scene) {
    this.scene = scene;
	this.vertexVisualizer = new VertexNormalsVisualizer(scene);
  }


  /*
  This function applies wireframe material to a meshes of the model it first saves the original materials 
  in a hashmap for resetting 
  1- intializes the wireframe materail
  2- applies the mesh or resets it based on enabled 
  */
  toggleWireframe(meshes: Mesh[], enabled: boolean) {

	// checks if the original materials are saved
	if(this.originalMaterials.size === 0) {
		this.saveOriginalMaterials(meshes);
	}

	
	if(enabled){
		// create a new wireframe material and apply it to the meshes
		if(!this.wireframeMaterial){
			console.log("creating new wireframe material");
			this.initializeWireFrameMaterial();
		}
		console.log("applying wireframe material");
		this.applyMaterialToMeshes(meshes, this.wireframeMaterial!);
	}
	else{
		// restore the original materials
		console.log("restoring original materials");
		this.restoreOriginalMaterials();
	}
 
  }

  toggleVertexNormals(meshes: Mesh[], enabled: boolean) {
    if (enabled) {
	  console.log("creating vertexNormals")
      this.vertexVisualizer.show(meshes);
    } else {
      this.vertexVisualizer.hide();
    }
  }

  private initializeWireFrameMaterial() {
	this.wireframeMaterial = new StandardMaterial("wireMat",this.scene);
	this.wireframeMaterial.wireframe = true;
	this.wireframeMaterial.diffuseColor = Color3.Green();
  }

  setWireframeColor(colorHex: string) {
    if (this.wireframeMaterial) {
      this.wireframeMaterial.diffuseColor = Color3.FromHexString(colorHex);
    }
  }

  // --- UV Checker Preview ---
  setUVChecker(meshes: Mesh[], enabled: boolean) {
    // if (enabled) {
    //   const checker = new Texture("https://playground.babylonjs.com/textures/checker.png", this.scene);
    //   this.applyClonedMaterial(meshes, (mat) => {
    //     mat.diffuseTexture = checker;
    //   });
    // } else {
    //   this.disposeClones();
    // }
  }

  // --- Normal Preview ---
  setNormalPreview(meshes: Mesh[], enabled: boolean) {

  }

  // --- Roughness / Metalness ---
  setRoughnessPreview(meshes: Mesh[], enabled: boolean) {
    // if (enabled) {
    //   this.applyClonedMaterial(meshes, (mat) => {
    //     mat.diffuseColor = new Color3(0.7, 0.7, 0.7);
    //     mat.specularPower = 8;
    //   });
    // } else {
    //   this.disposeClones();
    // }
  }

  setMetalnessPreview(meshes: Mesh[], enabled: boolean) {
    // if (enabled) {
    //   this.applyClonedMaterial(meshes, (mat) => {
    //     mat.diffuseColor = new Color3(0.5, 0.5, 0.55);
    //     mat.specularPower = 128;
    //   });
    // } else {
    //   this.disposeClones();
    // }
  }

  // --- Matcap Preview ---
  setMatcap(meshes: Mesh[], enabled: boolean) {
    // if (enabled) {
    //   const matcap = new Texture("https://assets.babylonjs.com/textures/matcap.png", this.scene);
    //   matcap.coordinatesMode = Texture.SPHERICAL_MODE;
    //   this.applyClonedMaterial(meshes, (mat) => {
    //     mat.reflectionTexture = matcap;
    //     mat.diffuseColor = Color3.White();
    //   });
    // } else {
    //   this.disposeClones();
    // }
  }

  private saveOriginalMaterials(meshes: Mesh[]) {
    for (const mesh of meshes) {
      this.originalMaterials.set(mesh, mesh.material as StandardMaterial);
    }
  }

  // --- Helper: clone meshes and apply material changes ---
  private applyMaterialToMeshes(meshes: Mesh[], material: StandardMaterial) {

	meshes.forEach(mesh => {
		mesh.material = material;
	});
  }

  // --- Dispose clones and restore originals ---
  private restoreOriginalMaterials() {
	this.originalMaterials.forEach((material, mesh) => {
		mesh.material = material;
	});
	this.originalMaterials.clear();
  }
}
