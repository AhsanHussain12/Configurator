// Shared types for core layer

export type FileMapEntry = {
	url: string; // blob URL for the file
	file: File; // original file handle for later use if needed
};

export type FileMap = Map<string, FileMapEntry>; // keys are normalized lowercase relative paths

export type TextureFlags = {
	hasNormal: boolean;
	hasRoughness: boolean;
	hasMetallic: boolean;
	hasOcclusion: boolean;
};

export type ModelInfo = {
	meshes: import("@babylonjs/core").Mesh[];
	materials: import("@babylonjs/core").Material[];
	animationGroups: import("@babylonjs/core").AnimationGroup[];
};

export type PreviewState = {
	wireframe: boolean;
	uvChecker: boolean;
	normal: boolean;
	roughness: boolean;
	metalness: boolean;
	matcap: boolean;
	vertexNormals: boolean;
};


