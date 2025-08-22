import { Scene } from "@babylonjs/core/scene";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader";
import { AssetContainer } from "@babylonjs/core/assetContainer";
import "@babylonjs/loaders"; // enable all loaders
import type { FileMap, TextureFlags, ModelInfo } from "./types";

// Loader: loads a model using in-memory blob URLs and intercepts URIs
export class Loader {
	private scene: Scene;
	public onModelLoaded?: (flags: TextureFlags, info: ModelInfo) => void;
	public onError?: (message: string) => void;

	constructor(scene: Scene) {
		this.scene = scene;
	}

	// Load model by main URL, intercepting plugin URL requests to blob URLs
	async loadModel(mainKey: string, fileMap: FileMap): Promise<void> {
		console.log('[Loader] loadModel called with mainKey:', mainKey, 'fileMap:', fileMap);
		const main = fileMap.get(mainKey);
		if (!main) {
			console.error('[Loader] Main model file not found in map for key:', mainKey);
			this.onError?.("Main model file not found in map.");
			return;
		}

		// Validate header/signature for common formats to catch mislabeled or corrupt files early
		await this.validateFileSignature(mainKey, main.file);

		// Intercept urls via plugin hook
		const observer = SceneLoader.OnPluginActivatedObservable.add((plugin) => {
            const anyPlugin = plugin as any;
            const original = anyPlugin.preprocessUrlAsync?.bind(anyPlugin);
            anyPlugin.preprocessUrlAsync = async (url: string, rootUrl: string) => {
                // Allow absolute
                if (/^(https?:|blob:|data:)/i.test(url)) {
                    return original ? original(url, rootUrl) : url;
                }
                // Exact match
                const relKey = this.normalizeKey(url);
                let entry = fileMap.get(relKey);
                // Try join with rootUrl (strip protocol for blob roots)
                if (!entry && rootUrl) {
                    const cleanedRoot = rootUrl.replace(/^blob:[^/]*\/?/, "");
                    const combined = this.normalizeKey(cleanedRoot + url);
                    entry = fileMap.get(combined);
                }
                // Fallback by basename search
                if (!entry) {
                    const base = relKey.split("/").pop();
                    if (base) {
                        for (const [k, v] of fileMap.entries()) {
                            if (k.endsWith("/" + base) || k === base) { entry = v; break; }
                        }
                    }
                }
                if (entry) return entry.url;
                return original ? original(url, rootUrl) : url;
            };
        });

		try {
			console.log('[Loader] Loading model file:', main.file);
			// Load from the actual File object so Babylon reads correct bytes and infers plugin from name
			const container: AssetContainer = await SceneLoader.LoadAssetContainerAsync(
				"",
				main.file,
				this.scene
			);
			console.log('[Loader] Model loaded, container:', container);
			container.addAllToScene();
			const meshes = container.meshes.filter((m: any) => m && m.name);
			const materials = container.materials;
			const animationGroups = container.animationGroups;
			console.log('[Loader] Meshes:', meshes, 'Materials:', materials, 'AnimationGroups:', animationGroups);
			const flags: TextureFlags = this.scanTextureFlags(materials);
			this.onModelLoaded?.(flags, { meshes: meshes as any, materials, animationGroups });
		} catch (err) {
			console.error('[Loader] Failed to load model:', err);
			this.onError?.("Failed to load model: " + (err as Error).message);
			throw err;
		} finally {
			SceneLoader.OnPluginActivatedObservable.remove(observer);
		}
	}

	// Basic magic/signature checks to provide clearer errors for common cases
	private async validateFileSignature(mainKey: string, file: File): Promise<void> {
		const lower = mainKey.toLowerCase();
		if (lower.endsWith('.glb')) {
			const buf = await file.slice(0, 4).arrayBuffer();
			const magic = new DataView(buf).getUint32(0, true); // little-endian
			const GLB_MAGIC = 0x46546c67; // 'glTF'
			if (magic !== GLB_MAGIC) {
				throw new Error(`Invalid GLB: header magic mismatch (expected 0x46546c67 'glTF', got 0x${magic.toString(16)})`);
			}
		} else if (lower.endsWith('.gltf')) {
			const head = await file.slice(0, 1).text();
			if (head !== '{') {
				// GLTF should be JSON text
				throw new Error('Invalid GLTF: not a JSON file.');
			}
		}
	}

	private scanTextureFlags(materials: any[]): TextureFlags {
		let hasNormal = false;
		let hasRoughness = false;
		let hasMetallic = false;
		let hasOcclusion = false;
		for (const mat of materials) {
			const p: any = mat as any;
			hasNormal ||= Boolean(p.bumpTexture || p.normalTexture);
			hasRoughness ||= Boolean(p.roughnessTexture);
			hasMetallic ||= Boolean(p.metallicTexture || p.metallicRoughnessTexture);
			hasOcclusion ||= Boolean(p.ambientTexture || p.occlusionTexture);
		}
		return { hasNormal, hasRoughness, hasMetallic, hasOcclusion };
	}

	private normalizeKey(path: string): string {
		return path.replace(/\\/g, "/").toLowerCase();
	}
}


