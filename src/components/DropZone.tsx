import { useCallback } from "react";

type Props = {
	onDropFolder: (dt: DataTransfer) => void;
};

export const DropZone = ({ onDropFolder }: Props) => {
	const onDrop = useCallback(
		(e: React.DragEvent<HTMLDivElement>) => {
			e.preventDefault();
			if (e.dataTransfer) onDropFolder(e.dataTransfer);
		},
		[onDropFolder]
	);

	const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
		e.preventDefault();
	}, []);

	return (
		<div
			id="drop-zone"
			className="fixed left-4 top-4 z-10 rounded border border-dashed border-gray-500 p-4 text-sm text-gray-300 bg-black/30"
			onDrop={onDrop}
			onDragOver={onDragOver}
		>
			Drag & drop a model folder here
		</div>
	);
};


