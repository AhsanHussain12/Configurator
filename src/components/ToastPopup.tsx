type Props = {
	message: string | null;
	onClose: () => void;
};

export const ToastPopup = ({ message, onClose }: Props) => {
	if (!message) return null;
	return (
		<div id="popup-container" className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white px-4 py-2 rounded shadow">
			<div className="flex items-center gap-3">
				<span>{message}</span>
				<button onClick={onClose} className="ml-2 bg-white/20 px-2 rounded">X</button>
			</div>
		</div>
	);
};


