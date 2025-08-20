import { Scene } from "@babylonjs/core/scene";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";

// TextureManager: assigns textures and STL colors, stores originals for undo
export class TextureManager {
	private scene: Scene;
	public originalMaterials = new Map<Mesh, any>();

	constructor(scene: Scene) {
		this.scene = scene;
	}

	// Assign a texture to all PBR-like materials if property exists
	applyTextureToAll(meshes: Mesh[], kind: "albedo" | "normal" | "metallic" | "roughness", textureUrl: string): void {
		for (const mesh of meshes) {
			if (!mesh.material) continue;
			this.ensureOriginal(mesh);
			const anyMat: any = mesh.material;
			const tex = new Texture(textureUrl, this.scene, true, false, Texture.TRILINEAR_SAMPLINGMODE);
			if (anyMat instanceof PBRMaterial) {
				// PBR
				switch (kind) {
					case "albedo": anyMat.albedoTexture = tex; break;
					case "normal": anyMat.bumpTexture = tex; break;
					case "metallic": anyMat.metallicTexture = tex; break;
					case "roughness": anyMat.metallicTexture = tex; break; // minimal fallback
				}
			} else {
				// Standard material fallback
				switch (kind) {
					case "albedo": anyMat.diffuseTexture = tex; break;
					case "normal": anyMat.bumpTexture = tex; break;
					case "metallic": anyMat.specularTexture = tex; break;
					case "roughness": anyMat.roughnessTexture = tex; break;
				}
			}
		}
	}

	// Colorize STL-like models which usually have no materials
	applySolidColor(meshes: Mesh[], color: Color3): void {
		for (const mesh of meshes) {
			if (!mesh.material) continue;
			this.ensureOriginal(mesh);
			const anyMat: any = mesh.material;
			anyMat.albedoColor = color;
		}
	}

	// Restore saved original materials
	reset(meshes: Mesh[]): void {
		for (const mesh of meshes) {
			const original = this.originalMaterials.get(mesh);
			if (original) {
				mesh.material = original;
			}
		}
		this.originalMaterials.clear();
	}

	private ensureOriginal(mesh: Mesh): void {
		if (!this.originalMaterials.has(mesh) && mesh.material) {
			this.originalMaterials.set(mesh, mesh.material.clone("originalClone"));
		}
	}
}


