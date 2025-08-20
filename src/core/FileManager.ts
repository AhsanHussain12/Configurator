import type { FileMap, FileMapEntry } from "./types";

// FileManager: reads a dropped folder, builds blob URLs, and identifies the main model file
export class FileManager {
	public fileMap: FileMap = new Map();
	public mainModelPath: string | null = null; // normalized key into fileMap

	// Callbacks to notify React/UI
	public onFolderParsed?: (fileCount: number) => void;
	public onDAEConverted?: (convertedFile: File) => void;
	public onError?: (message: string) => void;

	// Entry point: accept a DataTransfer from drag-and-drop or an array of FileSystemFileHandle
	async ingestDataTransfer(dataTransfer: DataTransfer): Promise<void> {
		const items = dataTransfer.items;
		const pending: Promise<void>[] = [];
		for (let i = 0; i < items.length; i++) {
			const item = (items[i] as any).webkitGetAsEntry?.();
			if (item) {
				pending.push(this.walkEntry(item, ""));
			}
		}
		await Promise.all(pending);
		this.identifyMainModel();
		this.onFolderParsed?.(this.fileMap.size);
	}

	// Entry point: accept files from a <input type="file" webkitdirectory> or multi-file picker
	async ingestFileList(files: FileList): Promise<void> {
		this.cleanup();
		const tasks: Promise<void>[] = [];
		for (let i = 0; i < files.length; i++) {
			const f = files[i];
			const rel = (f as any).webkitRelativePath || f.name;
			tasks.push(this.addFile(rel, f));
		}
		await Promise.all(tasks);
		this.identifyMainModel();
		this.onFolderParsed?.(this.fileMap.size);
	}

	// Recursively traverse directories and collect files
	private async walkEntry(entry: any, pathPrefix: string): Promise<void> {
		if (entry.isDirectory) {
			await new Promise<void>((resolve) => {
				const reader = entry.createReader();
				const readBatch = () => {
					reader.readEntries(async (entries: any[]) => {
						if (!entries.length) return resolve();
						await Promise.all(
							entries.map((e) => this.walkEntry(e, pathPrefix + entry.name + "/"))
						);
						readBatch();
					});
				};
				readBatch();
			});
		} else if (entry.isFile) {
			await new Promise<void>((resolve) => {
				entry.file(async (file: File) => {
					await this.addFile(pathPrefix + file.name, file);
					resolve();
				});
			});
		}
	}

	// Store file by normalized key and create blob URL
	private async addFile(relPath: string, file: File): Promise<void> {
		const key = this.normalizeKey(relPath);
		const url = URL.createObjectURL(file);
		const entry: FileMapEntry = { url, file };
		this.fileMap.set(key, entry);
	}

	// Decide which file is the main model: prefer .glb/.gltf then .obj then others
	private identifyMainModel(): void {
		const priority = [".glb", ".gltf", ".obj", ".stl", ".ply", ".splat", ".dae"]; // .splat placeholder
		let best: { key: string; rank: number } | null = null;
		for (const key of this.fileMap.keys()) {
			const lower = key.toLowerCase();
			const ext = lower.slice(lower.lastIndexOf("."));
			const rank = priority.indexOf(ext);
			if (rank !== -1 && (!best || rank < best.rank)) {
				best = { key, rank };
			}
		}
		this.mainModelPath = best?.key ?? null;
	}

	// Normalize keys to be case-insensitive and path-separator agnostic
	private normalizeKey(relPath: string): string {
		return relPath.replace(/\\/g, "/").toLowerCase();
	}

	// Attempt DAE -> GLB conversion hook. Actual conversion would require a converter.
	// Here we only signal where it would be integrated.
	async maybeConvertDAE(): Promise<void> {
		if (!this.mainModelPath?.endsWith(".dae")) return;
		this.onError?.("DAE conversion not implemented. Provide GLTF/GLB if possible.");
	}

	// Cleanup all blob URLs when resetting scene
	cleanup(): void {
		for (const entry of this.fileMap.values()) {
			URL.revokeObjectURL(entry.url);
		}
		this.fileMap.clear();
		this.mainModelPath = null;
	}
}


