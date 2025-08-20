type Props = {
	onView: (view: "front" | "back" | "left" | "right" | "top" | "bottom") => void;
};

export const ViewControls = ({ onView }: Props) => {
	return (
		<div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2 bg-zinc-900/70 px-3 py-2 rounded text-sm">
			<button onClick={() => onView("front")}>Front</button>
			<button onClick={() => onView("back")}>Back</button>
			<button onClick={() => onView("left")}>Left</button>
			<button onClick={() => onView("right")}>Right</button>
			<button onClick={() => onView("top")}>Top</button>
			<button onClick={() => onView("bottom")}>Bottom</button>
		</div>
	);
};


