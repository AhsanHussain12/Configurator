import { useCallback, useRef } from "react";

type Props = {
    loading: boolean;
    onDrop: (dt: DataTransfer) => void;
    onPickFolder: (files: FileList) => void;
    onPickFiles: (files: FileList) => void;
};

export const StartScreen = ({ loading, onDrop, onPickFolder, onPickFiles }: Props) => {
    const folderInputRef = useRef<HTMLInputElement>(null);
    const filesInputRef = useRef<HTMLInputElement>(null);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer) onDrop(e.dataTransfer);
    }, [onDrop]);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    }, []);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 text-gray-100"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
        >
            <div className="max-w-xl w-full mx-4 rounded-2xl bg-black/30 backdrop-blur border border-white/10 shadow-2xl p-8 text-center">
                <h1 className="text-2xl font-semibold">Web‑Based 3D Model Viewer</h1>
                <p className="mt-2 text-gray-300">Drop a model folder (GLB/GLTF/OBJ/MTL+textures, STL, PLY, DAE) or pick from disk.</p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                        className="rounded-lg bg-indigo-600 hover:bg-indigo-500 transition py-3 font-medium"
                        onClick={() => folderInputRef.current?.click()}
                        disabled={loading}
                    >
                        Choose Folder
                    </button>
                    <button
                        className="rounded-lg bg-zinc-700 hover:bg-zinc-600 transition py-3 font-medium"
                        onClick={() => filesInputRef.current?.click()}
                        disabled={loading}
                    >
                        Choose Files
                    </button>
                </div>

                <div className="mt-6 text-sm text-gray-400">or drag & drop anywhere on this screen</div>

                {loading && (
                    <div className="mt-6 text-indigo-300 animate-pulse">Loading model…</div>
                )}

                {/* Hidden inputs */}
                <input
                    ref={folderInputRef}
                    type="file"
                    // @ts-expect-error webkitdirectory is non-standard but supported in Chromium
                    webkitdirectory="true"
                    directory="true"
                    multiple
                    className="hidden"
                    onChange={(e) => e.target.files && onPickFolder(e.target.files)}
                />
                <input
                    ref={filesInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => e.target.files && onPickFiles(e.target.files)}
                />
            </div>
        </div>
    );
};


