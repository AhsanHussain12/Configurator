import { Scene, Mesh, Color3, PBRMaterial, StandardMaterial,Texture, BaseTexture, ShaderMaterial, Effect  } from "@babylonjs/core";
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
    this.restoreOriginalMaterials(); // reset first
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


  // Toggle vertex normals
  toggleVertexNormals(meshes: Mesh[], enabled: boolean) {
	if (enabled) this.vertexVisualizer.show(meshes, 0.05);
	else this.vertexVisualizer.hide();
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
    this.restoreOriginalMaterials(); // reset first
    if(enabled){
      if(this.originalMaterials.size === 0) {
        this.saveOriginalMaterials(meshes);
      }
      meshes.forEach((mesh, index) => {
        if (index !== 0) this.applyUVChecker(mesh, this.scene); // skip root if needed
      });

    }
    else{
      console.log("restoring original materials");
      this.restoreOriginalMaterials();
    }
  }

  // --- NormalMap Preview ---
  setNormalPreview(meshes: Mesh[], enabled: boolean) {
    this.restoreOriginalMaterials(); // reset first
    	// checks if the original materials are saved
    if(enabled){
      if(this.originalMaterials.size === 0) {
        this.saveOriginalMaterials(meshes);
      }
      const rootMesh = meshes[0];
      meshes.forEach((mesh:Mesh)=>{
        if(mesh !== rootMesh && this.hasNormalMap(mesh)){
          this.applyNormalMap(mesh, this.scene);
        }
      })
    }
    else{
      console.log("restoring original materials");
      this.restoreOriginalMaterials();
    }

  }

  hasNormalMap(mesh: Mesh): boolean{
    if (!mesh.material) return false;
    const mat = mesh.material;

    // Only PBRMaterial and StandardMaterial support bumpTexture
    if (mat instanceof PBRMaterial || mat instanceof StandardMaterial) {
        return mat.bumpTexture !== null && mat.bumpTexture !== undefined;
    }

    // Other material types: assume no normal map
    return false;
  }

  // --- Roughness / Metalness ---
  setRoughnessPreview(meshes: Mesh[], enabled: boolean) {
    this.restoreOriginalMaterials(); // reset first
  
    if(enabled){

      if(this.originalMaterials.size === 0) {
        this.saveOriginalMaterials(meshes);
      }

      const rootMesh = meshes[0];
      meshes.forEach(mesh => {
        if (mesh !== rootMesh) this.applyRoughnessPreview(mesh, this.scene);
      });

    }
    else{
      console.log("restoring original materials");
      this.restoreOriginalMaterials();
    }
  }

  setMetalnessPreview(meshes: Mesh[], enabled: boolean) {
    this.restoreOriginalMaterials(); // reset first
  
    if(enabled){

      if(this.originalMaterials.size === 0) {
        this.saveOriginalMaterials(meshes);
      }

      const rootMesh = meshes[0];
      meshes.forEach(mesh => {
        if (mesh !== rootMesh) this.applyMetalnessPreview(mesh, this.scene);
      });

    }
    else{
      console.log("restoring original materials");
      this.restoreOriginalMaterials();
    }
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
	// this.originalMaterials.clear();
  }



  private applyNormalMap(mesh: Mesh, scene: Scene) {
    if (!mesh.material) return;

    const mat = mesh.material;
    let normalTexture: BaseTexture | null = null;

    if ((mat instanceof PBRMaterial || mat instanceof StandardMaterial) && mat.bumpTexture) {
        normalTexture = mat.bumpTexture;
    }

    if (normalTexture) {
        const previewMat = new StandardMaterial(`normalPreview_${mesh.name}`, scene);
        previewMat.diffuseTexture = normalTexture;  // show raw RGB
        previewMat.disableLighting = true;          // ignore scene lighting
        previewMat.emissiveColor = Color3.White();  // optional: make colors fully visible
        mesh.material = previewMat;
    }
  }

  private applyUVChecker(mesh: Mesh, scene: Scene) {
    if (!mesh) return;

    // Create a StandardMaterial
    const uvMat = new StandardMaterial(`uvChecker_${mesh.name}`, scene);

    // Create a checker texture
    // You can replace the URL with any checker image (must be power of 2)
    uvMat.diffuseTexture = new Texture(
      "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/uv_grid_opengl.jpg", // simple checkerboard
      scene
    );

    // Optional tweaks
    uvMat.diffuseTexture.hasAlpha = false;
    uvMat.backFaceCulling = false;

    // Apply the material
    mesh.material = uvMat;
  }

  private applyRoughnessPreview(mesh: Mesh, scene: Scene) {

    const pbr = mesh.material as PBRMaterial;
    if (!pbr.metallicTexture) return;

    // Create a standard material for the debug view
    const debugMaterial = new StandardMaterial("RoughnessDebug", scene);
    
    // Use the metallic texture as diffuse texture
    // The roughness is stored in the green channel
    debugMaterial.diffuseTexture = pbr.metallicTexture;
    
    // Define the vertex shader first
    Effect.ShadersStore["roughnessDebugVertexShader"] = `
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 worldViewProjection;
        varying vec2 vUV;
        
        void main(void) {
            gl_Position = worldViewProjection * vec4(position, 1.0);
            vUV = uv;
        }
    `;

    // Define the fragment shader to extract green channel
    Effect.ShadersStore["roughnessDebugFragmentShader"] = `
        precision mediump float;
        varying vec2 vUV;
        uniform sampler2D textureSampler;
        
        void main(void) {
            vec4 texColor = texture2D(textureSampler, vUV);
            float roughness = texColor.g; // Extract green channel (roughness)
            gl_FragColor = vec4(roughness, roughness, roughness, 1.0); // Grayscale output
        }
    `;

    // Create a custom shader material to extract only the green channel
    const shaderMaterial = new ShaderMaterial("RoughnessShader", scene, {
        vertex: "roughnessDebug",
        fragment: "roughnessDebug"
    }, {
        attributes: ["position", "uv"],
        uniforms: ["worldViewProjection"],
        samplers: ["textureSampler"]
    });

    // Set the texture
    shaderMaterial.setTexture("textureSampler", pbr.metallicTexture);
    
    // Apply the shader material to the mesh
    mesh.material = shaderMaterial;
  }

  private applyMatcap(mesh:Mesh, scene:Scene){
    const matcapTexture = new Texture("matcap.png", scene);
    const shaderMaterial = new ShaderMaterial("matcap", scene, {
        vertex: "matcap",   // vertex shader name
        fragment: "matcap", // fragment shader name
      }, {
          attributes: ["position", "normal"],
          uniforms: ["worldViewProjection", "matcapTexture"]
      });
    
    shaderMaterial.setTexture("matcapTexture", matcapTexture);
    mesh.material = shaderMaterial;
  }

  private applyMetalnessPreview(mesh: Mesh, scene: Scene) {

    const pbr = mesh.material as PBRMaterial;
    if (!pbr.metallicTexture) return;

    // Define the vertex shader first
    Effect.ShadersStore["metalnessDebugVertexShader"] = `
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 worldViewProjection;
        varying vec2 vUV;
        
        void main(void) {
            gl_Position = worldViewProjection * vec4(position, 1.0);
            vUV = uv;
        }
    `;

    // Define the fragment shader to extract blue channel
    Effect.ShadersStore["metalnessDebugFragmentShader"] = `
        precision mediump float;
        varying vec2 vUV;
        uniform sampler2D textureSampler;
        
        void main(void) {
            vec4 texColor = texture2D(textureSampler, vUV);
            float metalness = texColor.b; // Extract blue channel (metalness)
            gl_FragColor = vec4(metalness, metalness, metalness, 1.0); // Grayscale output
        }
    `;

    // Create a custom shader material to extract only the blue channel
    const shaderMaterial = new ShaderMaterial("MetalnessShader", scene, {
        vertex: "metalnessDebug",
        fragment: "metalnessDebug"
    }, {
        attributes: ["position", "uv"],
        uniforms: ["worldViewProjection"],
        samplers: ["textureSampler"]
    });

    // Set the texture
    shaderMaterial.setTexture("textureSampler", pbr.metallicTexture);
    
    // Apply the shader material to the mesh
    mesh.material = shaderMaterial;
  }

}
