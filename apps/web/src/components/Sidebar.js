import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Layers, StickyNote, PenTool, Trash2 } from 'lucide-react';
import { useSceneStore } from '../store/sceneStore';
export const Sidebar = () => {
    const { objects, selectedObjectId, setSelectedObjectId, deleteObject } = useSceneStore();
    return (_jsxs("div", { className: "absolute top-4 left-4 bottom-4 w-72 z-10 rounded-2xl glass-panel shadow-2xl flex flex-col overflow-hidden", children: [_jsxs("div", { className: "p-4 border-b border-stone-800 flex items-center gap-2", children: [_jsx(Layers, { className: "w-5 h-5 text-blue-500" }), _jsx("h2", { className: "font-semibold text-lg tracking-wide text-stone-100", children: "Objects Layer" })] }), _jsx("div", { className: "flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar", children: objects.length === 0 ? (_jsxs("div", { className: "h-40 flex flex-col items-center justify-center text-stone-500 text-sm", children: [_jsx("span", { children: "No objects in room" }), _jsx("span", { className: "text-xs mt-1", children: "Select a tool to place items" })] })) : (objects.map((obj) => {
                    const isSelected = selectedObjectId === obj.id;
                    return (_jsxs("div", { onClick: () => setSelectedObjectId(obj.id), className: `group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200 ${isSelected
                            ? 'bg-blue-600/25 border border-blue-500/50 text-white'
                            : 'border border-transparent hover:bg-stone-800/40 text-stone-300'}`, children: [_jsxs("div", { className: "flex items-center gap-2.5 overflow-hidden", children: [obj.type === 'sticky' ? (_jsx(StickyNote, { className: "w-4 h-4 text-amber-400 flex-shrink-0" })) : (_jsx(PenTool, { className: "w-4 h-4 text-blue-400 flex-shrink-0" })), _jsx("span", { className: "text-sm truncate", children: obj.type === 'sticky'
                                            ? (obj.data.text || 'Empty Sticky Note')
                                            : `Spline (${obj.data.points?.length || 0} pts)` })] }), _jsx("button", { onClick: (e) => {
                                    e.stopPropagation();
                                    deleteObject(obj.id);
                                }, className: "p-1 rounded hover:bg-red-950/60 hover:text-red-400 text-stone-500 opacity-0 group-hover:opacity-100 transition-opacity", children: _jsx(Trash2, { className: "w-4 h-4" }) })] }, obj.id));
                })) }), _jsxs("div", { className: "p-3 bg-stone-900/30 border-t border-stone-800/80 text-xs text-stone-500 flex justify-between", children: [_jsxs("span", { children: ["Total: ", objects.length, " objects"] }), _jsx("span", { children: "Local Persistence" })] })] }));
};
export default Sidebar;
