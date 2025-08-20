import { useRef,useEffect } from "react";
import  { SceneManager } from "../core/SceneManager";

type Props = {
  onReady?: (sm: SceneManager) => void;
}

export const ViewerCanvas =(props: Props)=>{
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const sceneManagerRef = useRef<SceneManager | null>(null);
   
    useEffect(() => {
        if (!canvasRef.current) return;

        // Initialize SceneManager
        sceneManagerRef.current = new SceneManager(canvasRef.current);
        props.onReady?.(sceneManagerRef.current);

        // Cleanup
        return () => {
        sceneManagerRef.current?.dispose();
        };
    }, []);

  return (
    <>
        <canvas ref={canvasRef} id="renderCanvas" style={{ width: "100%", height: "100vh" }} />
    </>
  )
}
