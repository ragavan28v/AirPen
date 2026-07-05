import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MousePointer, StickyNote, PenTool, Undo2, Redo2 } from 'lucide-react';
import { useSceneStore } from '../store/sceneStore';
export const Toolbar = () => {
    const { activeTool, setActiveTool, undo, redo, undoStack, redoStack } = useSceneStore();
    const tools = [
        { id: 'select', icon: _jsx(MousePointer, { className: "w-5 h-5" }), label: 'Select & Move' },
        { id: 'sticky', icon: _jsx(StickyNote, { className: "w-5 h-5" }), label: 'Sticky Note' },
        { id: 'draw', icon: _jsx(PenTool, { className: "w-5 h-5" }), label: 'Draw Spline' },
    ];
    return (_jsxs("div", { className: "absolute top-4 left-1/2 transform -translate-x-1/2 z-10 flex items-center gap-2 px-4 py-2 rounded-full glass-panel shadow-2xl", children: [_jsx("div", { className: "flex items-center gap-1 border-r border-stone-800 pr-2", children: tools.map((t) => (_jsx("button", { onClick: () => setActiveTool(t.id), title: t.label, className: `p-2 rounded-full transition-all duration-200 ${activeTool === t.id
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'text-stone-400 hover:text-stone-100 hover:bg-stone-800'}`, children: t.icon }, t.id))) }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { onClick: undo, disabled: undoStack.length === 0, title: "Undo", className: "p-2 rounded-full text-stone-400 hover:text-stone-100 hover:bg-stone-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all", children: _jsx(Undo2, { className: "w-5 h-5" }) }), _jsx("button", { onClick: redo, disabled: redoStack.length === 0, title: "Redo", className: "p-2 rounded-full text-stone-400 hover:text-stone-100 hover:bg-stone-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all", children: _jsx(Redo2, { className: "w-5 h-5" }) })] })] }));
};
export default Toolbar;
