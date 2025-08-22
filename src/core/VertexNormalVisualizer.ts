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

    show(meshes: Mesh[], scaleFactor = 0.01) { // default ~5% of mesh size
        // --- Dispose previous visualization ---
        if (this.needleMesh) {
            this.needleMesh.dispose();
            this.needleMesh = null;
        }

        const lines: Vector3[][] = [];

        for (const mesh of meshes) {
            // Get positions and normals
            const positions = mesh.getVerticesData("position");
            const normals = mesh.getVerticesData("normal");
            if (!positions || !normals) continue;

            const boundingInfo = mesh.getBoundingInfo(); // returns BoundingInfo
            const boundingBox = boundingInfo.boundingBox; // BoundingBox object
            const sizeVec = boundingBox.maximumWorld.subtract(boundingBox.minimumWorld);
            const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z);
            const needleLength = maxDim * scaleFactor; // scaleFactor ~ 0.02–0.05

            const worldMatrix = mesh.getWorldMatrix();

            for (let i = 0; i < positions.length; i += 3) {
                const pos = new Vector3(positions[i], positions[i + 1], positions[i + 2]);
                const norm = new Vector3(normals[i], normals[i + 1], normals[i + 2]);

                const worldPos = Vector3.TransformCoordinates(pos, worldMatrix);
                const worldNorm = Vector3.TransformNormal(norm, worldMatrix).normalize();

                const tip = worldPos.add(worldNorm.scale(needleLength));
                lines.push([worldPos, tip]);
            }
        }

        this.needleMesh = MeshBuilder.CreateLineSystem("vertexNormals", { lines }, this.scene);
        if (this.needleMesh) this.needleMesh.material = this.needleMaterial;
    }

    hide() {
        if (this.needleMesh) {
            this.needleMesh.dispose();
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
