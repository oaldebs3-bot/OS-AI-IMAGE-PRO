import React, { useState, useCallback, useRef, useEffect } from 'react';
import { generateImage, editImage, ImageData } from '../services/geminiService';
import { useLocalization } from '../hooks/useLocalization';
import { ASPECT_RATIOS, AspectRatio, LOCAL_STORAGE_HISTORY_KEY } from '../constants';
import { DownloadIcon, ImagePlaceholderIcon, UploadIcon, ClearIcon, UndoIcon, RedoIcon } from './IconComponents';
import Spinner from './Spinner';

const ImageGenerator: React.FC = () => {
    const { t } = useLocalization();
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState<number>(-1);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
            if (storedHistory) {
                const parsedHistory = JSON.parse(storedHistory);
                if (Array.isArray(parsedHistory.history) && typeof parsedHistory.index === 'number') {
                    setHistory(parsedHistory.history);
                    setHistoryIndex(parsedHistory.index);
                }
            }
        } catch (e) {
            console.error("Failed to load history from localStorage", e);
            localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY);
        }
    }, []);

    useEffect(() => {
        try {
            if (history.length > 0) {
                const dataToStore = JSON.stringify({ history, index: historyIndex });
                localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, dataToStore);
            } else {
                localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY);
            }
        } catch (e) {
            console.error("Failed to save history to localStorage", e);
        }
    }, [history, historyIndex]);
    
    const imageUrl = history[historyIndex] || null;

    const getUploadedImageFromDataUrl = (dataUrl: string | null): ImageData | null => {
        if (!dataUrl) return null;
        try {
            const [header, data] = dataUrl.split(',');
            if (!header || !data) return null;
            const mimeType = header.match(/:(.*?);/)?.[1];
            if (!mimeType) return null;
            return { data, mimeType };
        } catch (e) {
            console.error("Failed to parse data URL", e);
            return null;
        }
    };
    
    const currentImageForEdit = getUploadedImageFromDataUrl(imageUrl);

    const updateHistory = (newImageUrl: string) => {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(newImageUrl);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            updateHistory(dataUrl);
            setError(null);
        };
        reader.onerror = () => {
             setError("Failed to read the uploaded file.");
        }
        reader.readAsDataURL(file);
    };

    const handleGenerate = useCallback(async () => {
        if (!prompt || isLoading) return;
        setIsLoading(true);
        setError(null);
        
        try {
            let url: string;
            if (currentImageForEdit) {
                url = await editImage(prompt, currentImageForEdit);
            } else {
                url = await generateImage(prompt, aspectRatio);
            }
            updateHistory(url);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unknown error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    }, [prompt, aspectRatio, isLoading, history, historyIndex, currentImageForEdit]);

    const handleDownload = () => {
        if (!imageUrl) return;
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `ai-generated-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleClearImage = () => {
        setHistory([]);
        setHistoryIndex(-1);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleUndo = () => {
        if (historyIndex > 0) {
            setHistoryIndex(historyIndex - 1);
        }
    };

    const handleRedo = () => {
        if (historyIndex < history.length - 1) {
            setHistoryIndex(historyIndex + 1);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Controls Column */}
            <div className="lg:col-span-1 flex flex-col gap-6">
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                />
                <div className="flex flex-col gap-2">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={t('promptPlaceholder')}
                        className="w-full h-40 p-4 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                        dir="auto"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label className={`font-semibold text-gray-300 transition-opacity ${currentImageForEdit ? 'opacity-50' : 'opacity-100'}`}>{t('aspectRatioLabel')}</label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {ASPECT_RATIOS.map((ratio) => (
                            <button
                                key={ratio}
                                onClick={() => setAspectRatio(ratio)}
                                disabled={!!currentImageForEdit}
                                className={`py-2 px-3 rounded-md text-sm transition-colors ${
                                    aspectRatio === ratio && !currentImageForEdit
                                        ? 'bg-purple-600 text-white font-bold ring-2 ring-purple-400'
                                        : 'bg-gray-700 text-gray-300'
                                } ${!!currentImageForEdit ? 'cursor-not-allowed opacity-50' : 'hover:bg-gray-600'}`}
                            >
                                {ratio}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isLoading}
                        className="w-full py-3 px-4 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all duration-300 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                       <UploadIcon className="w-5 h-5" />
                       {t('uploadButton')}
                    </button>
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt}
                        className="w-full py-3 px-4 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading && <Spinner className="w-5 h-5" />}
                        {isLoading ? t('generatingButton') : t('generateButton')}
                    </button>
                 </div>
            </div>

            {/* Image Display Column */}
            <div className="lg:col-span-2 aspect-square bg-gray-800 border-2 border-dashed border-gray-700 rounded-lg flex items-center justify-center p-4 relative overflow-hidden">
                {isLoading && (
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
                        <Spinner className="w-16 h-16" />
                        <p className="mt-4 text-lg">{t('generatingButton')}</p>
                    </div>
                )}
                
                {error && !isLoading && (
                     <div className="text-center text-red-400">
                        <h3 className="text-xl font-bold mb-2">{t('generationErrorTitle')}</h3>
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {!isLoading && !imageUrl && !error && (
                    <div className="text-center text-gray-500">
                         <ImagePlaceholderIcon className="w-24 h-24 mx-auto mb-4" />
                         <h3 className="text-xl font-bold text-gray-300 mb-2">{t('placeholderTitle')}</h3>
                         <p className="max-w-sm mx-auto">{t('placeholderText')}</p>
                    </div>
                )}
                
                {imageUrl && !isLoading && (
                    <>
                        <img src={imageUrl} alt={prompt || "Generated or edited image"} className="max-w-full max-h-full object-contain" />
                         <div className="absolute bottom-4 end-4 flex items-center gap-3">
                            <div className="flex items-center gap-1 bg-black/60 rounded-lg p-1 backdrop-blur-sm">
                                <button
                                    onClick={handleUndo}
                                    disabled={historyIndex <= 0}
                                    className="p-2 text-white rounded-md hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    aria-label={t('undoButton')}
                                >
                                    <UndoIcon className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={handleRedo}
                                    disabled={historyIndex >= history.length - 1}
                                    className="p-2 text-white rounded-md hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    aria-label={t('redoButton')}
                                >
                                    <RedoIcon className="w-5 h-5" />
                                </button>
                            </div>
                            <button
                                onClick={handleClearImage}
                                className="p-3 bg-red-600/80 text-white rounded-lg hover:bg-red-700/90 transition-all backdrop-blur-sm"
                                aria-label={t('clearImageButton')}
                            >
                                <ClearIcon className="w-5 h-5" />
                            </button>
                            <button
                                onClick={handleDownload}
                                className="flex items-center gap-2 px-4 py-2 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-all backdrop-blur-sm"
                            >
                                <DownloadIcon className="w-5 h-5" />
                                {t('downloadButton')}
                            </button>
                         </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ImageGenerator;