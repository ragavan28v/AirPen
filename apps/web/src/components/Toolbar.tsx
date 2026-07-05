import React from 'react';
import { MousePointer, StickyNote, PenTool, Trash2, Undo2, Redo2 } from 'lucide-react';
import { useSceneStore } from '../store/sceneStore';
import { ActiveTool } from '@airpen/types';

export const Toolbar: React.FC = () => {
  const { activeTool, setActiveTool, undo, redo, undoStack, redoStack } = useSceneStore();

  const tools: { id: ActiveTool; icon: React.ReactNode; label: string }[] = [
    { id: 'select', icon: <MousePointer className="w-5 h-5" />, label: 'Select & Move' },
    { id: 'sticky', icon: <StickyNote className="w-5 h-5" />, label: 'Sticky Note' },
    { id: 'draw', icon: <PenTool className="w-5 h-5" />, label: 'Draw Spline' },
  ];

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 flex items-center gap-2 px-4 py-2 rounded-full glass-panel shadow-2xl">
      {/* Input Tools */}
      <div className="flex items-center gap-1 border-r border-stone-800 pr-2">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTool(t.id)}
            title={t.label}
            className={`p-2 rounded-full transition-all duration-200 ${
              activeTool === t.id
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-stone-400 hover:text-stone-100 hover:bg-stone-800'
            }`}
          >
            {t.icon}
          </button>
        ))}
      </div>

      {/* Action / History Tools */}
      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          disabled={undoStack.length === 0}
          title="Undo"
          className="p-2 rounded-full text-stone-400 hover:text-stone-100 hover:bg-stone-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
        >
          <Undo2 className="w-5 h-5" />
        </button>
        <button
          onClick={redo}
          disabled={redoStack.length === 0}
          title="Redo"
          className="p-2 rounded-full text-stone-400 hover:text-stone-100 hover:bg-stone-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
        >
          <Redo2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
export default Toolbar;
