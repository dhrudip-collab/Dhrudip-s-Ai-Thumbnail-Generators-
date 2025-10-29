import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StickerPicker } from './StickerPicker';

type TextElement = { id: string; type: 'text'; x: number; y: number; text: string; fontSize: number; color: string; width: number; height: number; };
type ImageElement = { id: string; type: 'image'; x: number; y: number; imageUrl: string; width: number; height: number; };
type EditorElement = TextElement | ImageElement;

interface ImageEditorProps {
  imageUrl: string;
  onClose: () => void;
}

export const ImageEditor: React.FC<ImageEditorProps> = ({ imageUrl, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [elements, setElements] = useState<EditorElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isStickerPickerOpen, setIsStickerPickerOpen] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = imageUrl;
    image.onload = () => setBackgroundImage(image);
  }, [imageUrl]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !backgroundImage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);

    elements.forEach(element => {
      if (element.type === 'text') {
        ctx.font = `${element.fontSize}px sans-serif`;
        ctx.fillStyle = element.color;
        ctx.textBaseline = 'top';
        ctx.fillText(element.text, element.x, element.y);
      } else if (element.type === 'image') {
        const img = new Image();
        img.src = element.imageUrl;
        if (img.complete) {
            ctx.drawImage(img, element.x, element.y, element.width, element.height);
        } else {
            img.onload = () => {
                // Redraw needed after image loads
                draw();
            };
        }
      }

      if (element.id === selectedElementId) {
        ctx.strokeStyle = '#0ea5e9';
        ctx.lineWidth = 2;
        ctx.strokeRect(element.x - 2, element.y - 2, element.width + 4, element.height + 4);
      }
    });
  }, [elements, selectedElementId, backgroundImage]);

  useEffect(() => {
    draw();
  }, [draw]);

  const getElementAtPosition = (x: number, y: number) => {
    // Iterate backwards to select the top-most element
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      if (x >= el.x && x <= el.x + el.width && y >= el.y && y <= el.y + el.height) {
        return el;
      }
    }
    return null;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedElement = getElementAtPosition(x, y);
    setSelectedElementId(clickedElement ? clickedElement.id : null);

    if (clickedElement) {
      setIsDragging(true);
      setDragStart({ x: x - clickedElement.x, y: y - clickedElement.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !selectedElementId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setElements(prev =>
      prev.map(el =>
        el.id === selectedElementId
          ? { ...el, x: x - dragStart.x, y: y - dragStart.y }
          : el
      )
    );
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const addText = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const newText: TextElement = {
      id: Date.now().toString(),
      type: 'text',
      text: 'Hello World',
      fontSize: 48,
      color: '#FFFFFF',
      x: 50,
      y: 50,
      width: 0,
      height: 0,
    };
    
    ctx.font = `${newText.fontSize}px sans-serif`;
    const metrics = ctx.measureText(newText.text);
    newText.width = metrics.width;
    newText.height = newText.fontSize;

    setElements([...elements, newText]);
    setSelectedElementId(newText.id);
  };
  
  const addImage = (imageUrl: string) => {
    const image = new Image();
    image.src = imageUrl;
    image.onload = () => {
      const newImage: ImageElement = {
          id: Date.now().toString(),
          type: 'image',
          imageUrl,
          x: 50,
          y: 50,
          width: image.width > 200 ? 200 : image.width, // Start with a sensible default size
          height: image.width > 200 ? (image.height * 200 / image.width) : image.height
      };
      setElements(prev => [...prev, newImage]);
      setSelectedElementId(newImage.id);
    }
  }

  const handleDownload = () => {
    // Deselect element before downloading to remove the border
    setSelectedElementId(null);

    // Use a timeout to allow the canvas to redraw without the selection border
    setTimeout(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = 'edited-thumbnail.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    }, 50);
  };

  const handleAddImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          addImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
    if(e.target) {
      e.target.value = '';
    }
  };
  
  const updateElement = (id: string, updates: Partial<EditorElement>) => {
    setElements(prev =>
      prev.map(el => {
        if (el.id === id) {
          const newEl = { ...el, ...updates };
           if (newEl.type === 'text') {
                const canvas = canvasRef.current;
                if(canvas) {
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.font = `${newEl.fontSize}px sans-serif`;
                        const metrics = ctx.measureText(newEl.text);
                        newEl.width = metrics.width;
                        newEl.height = newEl.fontSize;
                    }
                }
            }
          return newEl;
        }
        return el;
      })
    );
  };
  
  const selectedElement = elements.find(el => el.id === selectedElementId);

  return (
    <div className="w-full">
        <div className="flex flex-wrap items-center justify-center gap-2 p-3 bg-gray-800 rounded-t-lg border-b border-gray-700">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
             <button onClick={addText} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md text-sm transition-colors">Add Text</button>
             <button onClick={handleAddImageClick} className="bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-4 rounded-md text-sm transition-colors">Add Your Image</button>
             <button onClick={() => setIsStickerPickerOpen(true)} className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-md text-sm transition-colors">Add Sticker</button>
             <div className="flex-grow"></div>
             <button onClick={handleDownload} className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-md text-sm transition-colors">Download</button>
             <button onClick={onClose} className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded-md text-sm transition-colors">Close Editor</button>
        </div>

        {selectedElement && (
            <div className="p-3 bg-gray-800 border-b border-gray-700 flex flex-wrap gap-4 items-center text-sm">
                {selectedElement.type === 'text' && (
                    <>
                        <label className="flex items-center gap-2">Text:
                            <input type="text" value={selectedElement.text} onChange={e => updateElement(selectedElement.id, { text: e.target.value })} className="bg-gray-900 border border-gray-600 rounded px-2 py-1 w-40"/>
                        </label>
                        <label className="flex items-center gap-2">Size:
                            <input type="number" value={selectedElement.fontSize} onChange={e => updateElement(selectedElement.id, { fontSize: parseInt(e.target.value) || 12 })} className="bg-gray-900 border border-gray-600 rounded px-2 py-1 w-20"/>
                        </label>
                        <label className="flex items-center gap-2">Color:
                            <input type="color" value={selectedElement.color} onChange={e => updateElement(selectedElement.id, { color: e.target.value })} className="bg-gray-900 border-gray-600 h-8 w-8 p-0 border-0 rounded cursor-pointer"/>
                        </label>
                    </>
                )}
                 {selectedElement.type === 'image' && (
                    <>
                        <label className="flex items-center gap-2">Size:
                            <input type="range" min="20" max="800" value={selectedElement.width} onChange={e => {
                                const newWidth = parseInt(e.target.value);
                                const aspectRatio = selectedElement.height / selectedElement.width;
                                updateElement(selectedElement.id, { width: newWidth, height: newWidth * aspectRatio })
                            }} className="w-40"/>
                        </label>
                    </>
                )}
            </div>
        )}
      
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        className="w-full h-auto border-4 border-gray-800 rounded-b-lg cursor-pointer"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      {isStickerPickerOpen && (
        <StickerPicker 
            onSelectSticker={stickerUrl => {
                addImage(stickerUrl);
                setIsStickerPickerOpen(false);
            }}
            onClose={() => setIsStickerPickerOpen(false)}
        />
      )}
    </div>
  );
};