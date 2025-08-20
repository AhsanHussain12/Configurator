type Props = {
	state: {
		wireframe: boolean;
		uvChecker: boolean;
		normal: boolean;
		roughness: boolean;
		metalness: boolean;
		matcap: boolean;
		vertexNormals: boolean;
	};
	onToggle: (key: keyof Props["state"]) => void;
};

export const PreviewButtons = ({ state, onToggle }: Props) => {
	return (
		<div className="fixed left-4 bottom-4 z-10 flex flex-col gap-2 bg-zinc-900/70 p-2 rounded text-sm">
			<button onClick={() => onToggle("wireframe")} className={state.wireframe ? "border border-green-500" : ""}>
				Wireframe
			</button>
			<button onClick={() => onToggle("uvChecker")} className={state.uvChecker ? "border border-green-500" : ""}>
				UV Checker
			</button>
			<button onClick={() => onToggle("normal")} className={state.normal ? "border border-green-500" : ""}>
				Normal
			</button>
			<button onClick={() => onToggle("roughness")} className={state.roughness ? "border border-green-500" : ""}>
				Roughness
			</button>
			<button onClick={() => onToggle("metalness")} className={state.metalness ? "border border-green-500" : ""}>
				Metalness
			</button>
			<button onClick={() => onToggle("matcap")} className={state.matcap ? "border border-green-500" : ""}>
				Matcap
			</button>
			<button onClick={() => onToggle("vertexNormals")} className={state.vertexNormals ? "border border-green-500" : ""}>
				VertexNormals
			</button>
		</div>
	);
};


