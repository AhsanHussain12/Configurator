import { Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, DirectionalLight,CubeTexture } from "@babylonjs/core";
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

        // Create camera
        this.camera = new ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.5, 10, Vector3.Zero(), this.scene);
        this.camera.attachControl(canvas, true);

        // Add lights
        const hemiLight = new HemisphericLight("hemiLight", new Vector3(0, 1, 0), this.scene);
        hemiLight.intensity = 0.6;

        const dirLight = new DirectionalLight("dirLight", new Vector3(-1, -2, -1), this.scene);
        dirLight.intensity = 0.8;

        const hdrTexture = CubeTexture.CreateFromPrefilteredData("https://playground.babylonjs.com/textures/environment.env",this.scene);
        this.scene.environmentTexture = hdrTexture;
        this.scene.environmentIntensity = 1.2; // Sketchfab style reflections
        this.scene.clearColor = new Color4(1, 1, 1, 1);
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
        const min = new Vector3(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
        const max = new Vector3(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);
        for (const m of meshes) {
            const b = m.getBoundingInfo().boundingBox;
            min.minimizeInPlace(b.minimumWorld);
            max.maximizeInPlace(b.maximumWorld);
        }
        const size = max.subtract(min);
        const center = min.add(size.scale(0.5));
        const radius = Math.max(size.x, size.y, size.z) * 1.5;
        this.camera.radius = Math.max(radius, 1);
        this.camera.setTarget(center);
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