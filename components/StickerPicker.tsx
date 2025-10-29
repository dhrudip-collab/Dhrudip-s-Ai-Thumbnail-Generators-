import React from 'react';
import { stickers } from '../assets/stickers';

interface StickerPickerProps {
    onSelectSticker: (imageUrl: string) => void;
    onClose: () => void;
}

export const StickerPicker: React.FC<StickerPickerProps> = ({ onSelectSticker, onClose }) => {
    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
            onClick={onClose}
        >
            <div 
                className="bg-gray-800 rounded-lg shadow-2xl p-6 border border-gray-700 max-w-lg w-full"
                onClick={e => e.stopPropagation()}
            >
                <h3 className="text-xl font-bold mb-4 text-white">Choose a Sticker</h3>
                <div className="grid grid-cols-4 gap-4 max-h-80 overflow-y-auto">
                    {stickers.map((stickerUrl, index) => (
                        <div 
                            key={index} 
                            className="p-2 bg-gray-700 rounded-md hover:bg-gray-600 cursor-pointer transition-colors"
                            onClick={() => onSelectSticker(stickerUrl)}
                        >
                            <img src={stickerUrl} alt={`Sticker ${index + 1}`} className="w-full h-full object-contain" />
                        </div>
                    ))}
                </div>
                 <button onClick={onClose} className="mt-6 w-full bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded-md text-sm transition-colors">
                    Cancel
                </button>
            </div>
        </div>
    );
};
