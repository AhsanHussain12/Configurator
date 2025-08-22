# 🟦 Normal Maps in 3D Graphics

## 📌 What is a Normal Map?
A **normal map** is a type of **texture** used in 3D graphics to simulate surface detail (bumps, wrinkles, grooves, scratches, etc.) **without increasing geometry complexity**.  

Instead of storing height or color, it stores **surface normals** in **RGB values**:

each RGB Pixel corresponds to a Normal in X,Y,Z direction
- **R (Red)** → X direction of the normal  
- **G (Green)** → Y direction of the normal  
- **B (Blue)** → Z direction of the normal  

Each pixel in the normal map represents a **fake surface orientation** that the renderer uses during **lighting calculations**.

---

## 🧠 How Does It Work?
Normally, lighting (like diffuse and specular reflection) depends on the **surface normal** of a polygon.  

With a **normal map**:
- The engine reads the RGB values from the texture.  
- It interprets them as a **new local normal vector** for that pixel.  
- Lighting is calculated using this modified normal → simulating **tiny surface details**.  

👉 This means a **flat plane** can look like it has **deep cracks or bumps**, but it's still just 2 triangles.

---

## 🎨 Example
- A brick wall can be a **simple flat rectangle**.  
- By applying a **normal map**, light interacts as if every brick and groove has real depth.  
- This saves performance compared to modeling every single brick.