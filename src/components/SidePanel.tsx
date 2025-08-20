import { useRef } from "react";

type Props = {
	onSelectTexture: (kind: "albedo" | "normal" | "metallic" | "roughness", file: File) => void;
	onPickColor: (hex: string) => void;
};

export const SidePanel = ({ onSelectTexture, onPickColor }: Props) => {
	const fileRef = useRef<HTMLInputElement>(null);

	return (
		<div id="side-panel" className="fixed right-4 top-4 z-10 w-64 rounded bg-zinc-900/80 p-4 text-sm text-gray-100 shadow">
			<div className="font-semibold mb-2">Textures</div>
			<div className="space-y-2">
				<label className="block">
					<span>Albedo</span>
					<input
						type="file"
						accept="image/*"
						className="mt-1 block w-full text-xs"
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) onSelectTexture("albedo", f);
						}}
					/>
				</label>
				<label className="block">
					<span>Normal</span>
					<input
						type="file"
						accept="image/*"
						className="mt-1 block w-full text-xs"
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) onSelectTexture("normal", f);
						}}
					/>
				</label>
				<label className="block">
					<span>Metallic</span>
					<input
						type="file"
						accept="image/*"
						className="mt-1 block w-full text-xs"
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) onSelectTexture("metallic", f);
						}}
					/>
				</label>
				<label className="block">
					<span>Roughness</span>
					<input
						type="file"
						accept="image/*"
						className="mt-1 block w-full text-xs"
						onChange={(e) => {
							const f = e.target.files?.[0];
							if (f) onSelectTexture("roughness", f);
						}}
					/>
				</label>
			</div>

			<div className="font-semibold mt-4 mb-2">STL Color</div>
			<input
				className="w-full"
				type="color"
				onChange={(e) => onPickColor(e.target.value)}
			/>
		</div>
	);
};


