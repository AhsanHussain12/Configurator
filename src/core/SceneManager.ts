import { Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, DirectionalLight,CubeTexture, HDRCubeTexture } from "@babylonjs/core";
import { Loader } from "./Loader";
import { FileManager } from "./FileManager";
import { TextureManager } from "./TextureManager";
import { PreviewManager } from "./PreviewManager";
import { AnimationController } from "./AnimationController";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Color3,Color4 } from "@babylonjs/core/Maths/math.color";
import type { TextureFlags } from "./types";

// to refactor it create it a singleton
export class SceneManager{

    public engine: Engine;
    public scene: Scene;
    public camera: ArcRotateCamera;
    public canvas : HTMLCanvasElement;

    // Core managers
    public fileManager!: FileManager;
    public loader!: Loader;
    public textureManager!: TextureManager;
    public previewManager!: PreviewManager;
    public animationController!: AnimationController;

    // Data layer
    public meshList: Mesh[] = [];
    public textureFlags: TextureFlags | null = null;

    // UI callbacks
    public onModelLoaded?: (flags: TextureFlags) => void;

    constructor(canvas: HTMLCanvasElement){
        // saves the canvas refrence in class too
        this.canvas = canvas;
        // initialise the engine
        this.engine = new Engine(this.canvas,true);
        // initialise the scene
        this.scene = new Scene(this.engine);

        // Create cameragive
        this.camera = this.getCamera(this.scene) 
        this.camera.attachControl(canvas, true);

        // Add lights
        const hemiLight = new HemisphericLight("hemiLight", new Vector3(0, 1, 0), this.scene);
        hemiLight.intensity = 0.6;

        const dirLight = new DirectionalLight("dirLight", new Vector3(-1, -2, -1), this.scene);
        dirLight.intensity = 0.8;

        // --- HDRI Environment ---
        this.initHDRI(this.scene);
      


        // Start render loop
        this.startRenderLoop();
        //attach windowResize Listner
        window.addEventListener("resize",()=> this.engine.resize());

        // Instantiate core managers
        this.fileManager = new FileManager();
        this.loader = new Loader(this.scene);
        this.textureManager = new TextureManager(this.scene);
        this.previewManager = new PreviewManager(this.scene);
        this.animationController = new AnimationController();
        // Wire loader callbacks to capture scene data
        this.loader.onModelLoaded = (flags, info) => {
            console.log('[SceneManager] onModelLoaded', { flags, info });
            this.meshList = info.meshes as Mesh[];
            this.textureFlags = flags;
            this.animationController.attach(info.animationGroups);
            this.focusCameraOnMeshes(this.meshList);
            this.onModelLoaded?.(flags);
        }
    }

    startRenderLoop(){
        this.engine.runRenderLoop(()=>{
            this.scene.render()
        })
    }

    dispose(){
        this.engine.dispose();
        window.removeEventListener("resize", () => this.engine.resize());
    }

    initHDRI(scene: Scene) {
        const hdrTexture = new HDRCubeTexture("/HDRI/qwantani_late_afternoon_puresky_4k.hdr", scene, 512, false, true);
        scene.environmentTexture = hdrTexture;
        scene.environmentIntensity = 1.2; // Sketchfab style reflections
        
        // Create skybox with correct parameters
        const skybox = scene.createDefaultSkybox(hdrTexture, true, 5000, 0.0, true);
        
        // Ensure skybox renders behind everything
        if (skybox) {
            skybox.renderingGroupId = 0; // Render first (background)
            skybox.infiniteDistance = true; // Always at infinite distance
        }
    }

    getCamera(scene:Scene){
        const camera = new ArcRotateCamera("camera", Math.PI / 2, Math.PI / 4, 10, Vector3.Zero(), scene);
        camera.lowerRadiusLimit = 0.01;
        camera.upperRadiusLimit = 1000;
        camera.minZ = 0.01; // Smaller near clipping plane
        camera.maxZ = 10000; 
        camera.allowUpsideDown = true;
        camera.panningSensibility = 50;
        camera.inertialRadiusOffset = 0.1;
        camera.useAutoRotationBehavior = false;
        camera.wheelDeltaPercentage = 0.01;
        
        return camera;
    }
    // Camera helpers to align with view controls
    setView(direction: "front"|"back"|"left"|"right"|"top"|"bottom"){ 
        const radius = this.camera.radius;
        switch(direction){
            case "front": this.camera.setPosition(new Vector3(0, 0, -radius)); break;
            case "back": this.camera.setPosition(new Vector3(0, 0, radius)); break;
            case "left": this.camera.setPosition(new Vector3(-radius, 0, 0)); break;
            case "right": this.camera.setPosition(new Vector3(radius, 0, 0)); break;
            case "top": this.camera.setPosition(new Vector3(0, radius, 0)); break;
            case "bottom": this.camera.setPosition(new Vector3(0, -radius, 0)); break;
        }
        this.camera.setTarget(Vector3.Zero());
    }

    // Focus the camera to fit loaded meshes
    private focusCameraOnMeshes(meshes: Mesh[]) {
        if (meshes.length === 0) return;
    
        // Calculate world bounding box for all meshes
        const min = new Vector3(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
        const max = new Vector3(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);
        
        for (const mesh of meshes) {
            const boundingInfo = mesh.getBoundingInfo();
            min.minimizeInPlace(boundingInfo.boundingBox.minimumWorld);
            max.maximizeInPlace(boundingInfo.boundingBox.maximumWorld);
        }
    
        // Calculate bounding box center and size
        const size = max.subtract(min);
        const center = min.add(size.scale(0.5));
        
        // Calculate the bounding sphere radius (half the diagonal)
        const boundingSphereRadius = size.length() * 0.5;
        
        // Handle edge case of zero-size model
        if (boundingSphereRadius === 0) {
            console.warn("Model has zero size, using default camera position");
            this.camera.radius = 5;
            this.camera.setTarget(Vector3.Zero());
            return;
        }
    
        // Set camera distance: bounding sphere radius + fixed offset (3-5 meters)
        const fixedOffset = 4; // meters away from the model surface
        const targetRadius = boundingSphereRadius + fixedOffset;
        
        // Set minimum radius to prevent getting inside the model
        const minRadius = boundingSphereRadius * 0.2;
        const maxRadius = boundingSphereRadius * 20; // Allow zooming out significantly
        
        // Apply the calculated radius
        this.camera.radius = Math.max(targetRadius, minRadius);
        
        // Set the camera target to the center of the bounding box
        this.camera.setTarget(center);
        
        // Set interaction limits
        this.camera.lowerRadiusLimit = minRadius;
        this.camera.upperRadiusLimit = maxRadius;
        
        // Debug logging
        console.log(`Model size: ${size.toString()}`);
        console.log(`Bounding sphere radius: ${boundingSphereRadius.toFixed(2)}`);
        console.log(`Camera distance: ${this.camera.radius.toFixed(2)}`);
    }

    // UI actions bridging to managers
    async ingestDroppedFolder(dt: DataTransfer){
        await this.fileManager.ingestDataTransfer(dt);
        if (!this.fileManager.mainModelPath){
            console.warn("No main model found.");
            return;
        }
        await this.loader.loadModel(this.fileManager.mainModelPath, this.fileManager.fileMap);
    }

    async ingestPickedFiles(files: FileList){
        await this.fileManager.ingestFileList(files);
        if (!this.fileManager.mainModelPath){
            console.warn("No main model found.");
            return;
        }
        await this.loader.loadModel(this.fileManager.mainModelPath, this.fileManager.fileMap);
    }

    applyTexture(kind: "albedo"|"normal"|"metallic"|"roughness", blobUrl: string){
        this.textureManager.applyTextureToAll(this.meshList, kind, blobUrl);
    }

    setSTLColor(hex: string){
        const c = Color3.FromHexString(hex);
        this.textureManager.applySolidColor(this.meshList, c);
    }

    toggleWireframe(enabled: boolean){
        console.log('[SceneManager] toggleWireframe', enabled, this.meshList);
        this.previewManager.toggleWireframe(this.meshList, enabled);
    }

    toggleUVChecker(enabled: boolean){
        console.log('[SceneManager] toggleUVChecker', enabled, this.meshList);
        this.previewManager.setUVChecker(this.meshList, enabled);
    }

    toggleNormal(enabled: boolean){
        console.log('[SceneManager] toggleNormal', enabled, this.meshList);
        this.previewManager.setNormalPreview(this.meshList, enabled);
    }

    toggleRoughness(enabled: boolean){
        console.log('[SceneManager] toggleRoughness', enabled, this.meshList);
        this.previewManager.setRoughnessPreview(this.meshList, enabled);
    }

    toggleMetalness(enabled: boolean){
        console.log('[SceneManager] toggleMetalness', enabled, this.meshList);
        this.previewManager.setMetalnessPreview(this.meshList, enabled);
    }

    toggleMatcap(enabled: boolean){
        console.log('[SceneManager] toggleMatcap', enabled, this.meshList);
        this.previewManager.setMatcap(this.meshList, enabled);
    }
    toggleVertexNormals(enabled: boolean){
        console.log('[SceneManager] toggleVertexNormals', enabled, this.meshList);
        this.previewManager.toggleVertexNormals(this.meshList, enabled);
    }

    playAnimations(){ this.animationController.play(); }
    pauseAnimations(){ this.animationController.pause(); }
    resetAnimations(){ this.animationController.reset(); }
}