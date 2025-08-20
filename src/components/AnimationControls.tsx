type Props = {
	onPlay: () => void;
	onPause: () => void;
	onReset: () => void;
};

export const AnimationControls = ({ onPlay, onPause, onReset }: Props) => {
	return (
		<div className="fixed right-4 bottom-4 z-10 flex gap-2 bg-zinc-900/70 px-3 py-2 rounded text-sm">
			<button id="playAnim" onClick={onPlay}>Play</button>
			<button id="pauseAnim" onClick={onPause}>Pause</button>
			<button id="resetAnim" onClick={onReset}>Reset</button>
		</div>
	);
};


