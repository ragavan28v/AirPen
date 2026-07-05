import React from 'react';
import { Sliders, Trash2 } from 'lucide-react';
import { useSceneStore } from '../store/sceneStore';

export const PropertiesPanel: React.FC = () => {
  const { objects, selectedObjectId, updateObject, deleteObject } = useSceneStore();

  const selectedObject = objects.find((o) => o.id === selectedObjectId);

  if (!selectedObject) {
    return (
      <div className="absolute top-4 right-4 bottom-4 w-72 z-10 rounded-2xl glass-panel shadow-2xl flex flex-col items-center justify-center p-6 text-stone-500 text-sm text-center">
        <Sliders className="w-8 h-8 mb-2 text-stone-600" />
        <p className="font-medium">No object selected</p>
        <p className="text-xs mt-1 text-stone-600">Select an object to modify its properties</p>
      </div>
    );
  }

  const { type, data } = selectedObject;

  const stickyColors = [
    { name: 'Yellow', value: '#fef08a' },
    { name: 'Blue', value: '#bfdbfe' },
    { name: 'Green', value: '#bbf7d0' },
    { name: 'Pink', value: '#fbcfe8' },
    { name: 'Purple', value: '#e9d5ff' },
  ];

  const drawingColors = [
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Green', value: '#10b981' },
    { name: 'Yellow', value: '#f59e0b' },
    { name: 'White', value: '#ffffff' },
  ];

  return (
    <div className="absolute top-4 right-4 bottom-4 w-72 z-10 rounded-2xl glass-panel shadow-2xl flex flex-col overflow-hidden">
      {/* Title */}
      <div className="p-4 border-b border-stone-800 flex items-center gap-2">
        <Sliders className="w-5 h-5 text-blue-500" />
        <h2 className="font-semibold text-lg tracking-wide text-stone-100">Properties</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 no-scrollbar">
        {/* Type Info */}
        <div>
          <span className="text-xs text-stone-500 uppercase font-semibold tracking-wider">Type</span>
          <p className="text-sm font-medium mt-1 text-stone-200 capitalize">{type} Object</p>
        </div>

        {/* Sticky Note properties */}
        {type === 'sticky' && (
          <>
            {/* Color selector */}
            <div>
              <span className="text-xs text-stone-500 uppercase font-semibold tracking-wider">Note Color</span>
              <div className="flex items-center gap-2 mt-2">
                {stickyColors.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => updateObject(selectedObject.id, { color: color.value })}
                    className={`w-7 h-7 rounded-full border transition-transform duration-150 ${
                      data.color === color.value
                        ? 'border-white scale-110 shadow-md shadow-white/10'
                        : 'border-stone-800 hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Content text */}
            <div>
              <span className="text-xs text-stone-500 uppercase font-semibold tracking-wider">Content</span>
              <textarea
                value={data.text || ''}
                onChange={(e) => updateObject(selectedObject.id, { text: e.target.value })}
                className="w-full h-32 mt-2 p-3 bg-stone-900/60 border border-stone-800 rounded-xl outline-none resize-none text-sm text-stone-200 focus:border-stone-700 focus:bg-stone-900 transition-all"
                placeholder="Type note content..."
              />
            </div>
          </>
        )}

        {/* Drawing properties */}
        {type === 'drawing' && (
          <>
            {/* Color selector */}
            <div>
              <span className="text-xs text-stone-500 uppercase font-semibold tracking-wider">Spline Color</span>
              <div className="flex items-center gap-2 mt-2">
                {drawingColors.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => updateObject(selectedObject.id, { color: color.value })}
                    className={`w-7 h-7 rounded-full border transition-transform duration-150 ${
                      data.color === color.value
                        ? 'border-white scale-110 shadow-md shadow-white/10'
                        : 'border-stone-800 hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Thickness slider */}
            <div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-stone-500 uppercase font-semibold tracking-wider">Thickness</span>
                <span className="text-xs text-stone-300 font-mono">{data.width || 3}px</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={data.width || 3}
                onChange={(e) => updateObject(selectedObject.id, { width: parseInt(e.target.value) })}
                className="w-full mt-2 accent-blue-500 bg-stone-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </>
        )}

        {/* Delete Object Action */}
        <div className="pt-4 border-t border-stone-800/80">
          <button
            onClick={() => deleteObject(selectedObject.id)}
            className="w-full py-2.5 px-4 rounded-xl border border-red-900/30 bg-red-950/20 hover:bg-red-950/40 text-red-400 text-sm font-medium flex items-center justify-center gap-2 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Delete Object
          </button>
        </div>
      </div>
    </div>
  );
};
export default PropertiesPanel;
