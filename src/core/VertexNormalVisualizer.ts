import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Scene } from "@babylonjs/core/scene";
import { Vector3, MeshBuilder } from "@babylonjs/core";

export class VertexNormalsVisualizer {
    private scene: Scene;
    private needleMesh: Mesh | null = null;
    private needleMaterial: StandardMaterial;
  
    constructor(scene: Scene) {
      this.scene = scene;
      this.needleMaterial = new StandardMaterial("vertexNeedleMat", scene);
      this.needleMaterial.emissiveColor = Color3.Red();
      this.needleMaterial.disableLighting = true;
    }
  
    show(meshes: Mesh[], scaleFactor = 0.01) {
        // --- Step 1: Dispose previous visualization ---
        if (this.needleMesh) {
            this.needleMesh.dispose();
            this.needleMesh = null;
        }
    
        // --- Step 2: Prepare lines array ---
        const lines: Vector3[][] = [];
    
        // --- Step 3: Calculate combined bounding box to determine scene scale ---
        const boundingBoxes = meshes.map(mesh => mesh.getBoundingInfo().boundingBox);
        const min = boundingBoxes.map(b => b.minimumWorld).reduce((acc, cur) => Vector3.Minimize(acc, cur));
        const max = boundingBoxes.map(b => b.maximumWorld).reduce((acc, cur) => Vector3.Maximize(acc, cur));
        const sceneScale = max.subtract(min).length();
    
    
        // Needle length proportional to scene/model size
        const needleLength = sceneScale * scaleFactor;
    
        // --- Step 4: Iterate through all meshes and their vertices ---
        for (const mesh of meshes) {
            // Get positions and normals
            const positions = mesh.getVerticesData("position");
            const normals = mesh.getVerticesData("normal");
    
            // Skip if no vertex data
            if (!positions || !normals) continue;
    
            const worldMatrix = mesh.getWorldMatrix();
    
            // Loop through each vertex
            for (let i = 0; i < positions.length; i += 3) {
                // Vertex position
                const pos = new Vector3(positions[i], positions[i + 1], positions[i + 2]);
                // Vertex normal
                const norm = new Vector3(normals[i], normals[i + 1], normals[i + 2]);
    
                // Transform to world space
                const worldPos = Vector3.TransformCoordinates(pos, worldMatrix);
                const worldNorm = Vector3.TransformNormal(norm, worldMatrix).normalize();
    
                // Calculate the tip of the needle
                const tip = worldPos.add(worldNorm.scale(needleLength));
    
                // Add the line [start, end] to the lines array
                lines.push([worldPos, tip]);
            }
        }
    
        // --- Step 5: Create the line mesh for vertex normals ---
        this.needleMesh = MeshBuilder.CreateLineSystem("vertexNormals", { lines }, this.scene);
        if(this.needleMesh)
        this.needleMesh.material = this.needleMaterial; // assign red emissive material
    }
  
    hide() {
        // Check if the needle mesh exists
        if (this.needleMesh) {
            // Dispose the line system to remove it from the scene
            this.needleMesh.dispose();
            // Clear the reference
            this.needleMesh = null;
        }
    }
  
    setColor(color: Color3) {
      this.needleMaterial.emissiveColor = color;
    }
  
    dispose() {
      this.hide();
      this.needleMaterial.dispose();
    }
  }
  