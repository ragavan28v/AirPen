import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Sliders, Trash2 } from 'lucide-react';
import { useSceneStore } from '../store/sceneStore';
export const PropertiesPanel = () => {
    const { objects, selectedObjectId, updateObject, deleteObject } = useSceneStore();
    const selectedObject = objects.find((o) => o.id === selectedObjectId);
    if (!selectedObject) {
        return (_jsxs("div", { className: "absolute top-4 right-4 bottom-4 w-72 z-10 rounded-2xl glass-panel shadow-2xl flex flex-col items-center justify-center p-6 text-stone-500 text-sm text-center", children: [_jsx(Sliders, { className: "w-8 h-8 mb-2 text-stone-600" }), _jsx("p", { className: "font-medium", children: "No object selected" }), _jsx("p", { className: "text-xs mt-1 text-stone-600", children: "Select an object to modify its properties" })] }));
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
    return (_jsxs("div", { className: "absolute top-4 right-4 bottom-4 w-72 z-10 rounded-2xl glass-panel shadow-2xl flex flex-col overflow-hidden", children: [_jsxs("div", { className: "p-4 border-b border-stone-800 flex items-center gap-2", children: [_jsx(Sliders, { className: "w-5 h-5 text-blue-500" }), _jsx("h2", { className: "font-semibold text-lg tracking-wide text-stone-100", children: "Properties" })] }), _jsxs("div", { className: "flex-1 overflow-y-auto p-4 space-y-5 no-scrollbar", children: [_jsxs("div", { children: [_jsx("span", { className: "text-xs text-stone-500 uppercase font-semibold tracking-wider", children: "Type" }), _jsxs("p", { className: "text-sm font-medium mt-1 text-stone-200 capitalize", children: [type, " Object"] })] }), type === 'sticky' && (_jsxs(_Fragment, { children: [_jsxs("div", { children: [_jsx("span", { className: "text-xs text-stone-500 uppercase font-semibold tracking-wider", children: "Note Color" }), _jsx("div", { className: "flex items-center gap-2 mt-2", children: stickyColors.map((color) => (_jsx("button", { onClick: () => updateObject(selectedObject.id, { color: color.value }), className: `w-7 h-7 rounded-full border transition-transform duration-150 ${data.color === color.value
                                                ? 'border-white scale-110 shadow-md shadow-white/10'
                                                : 'border-stone-800 hover:scale-105'}`, style: { backgroundColor: color.value }, title: color.name }, color.value))) })] }), _jsxs("div", { children: [_jsx("span", { className: "text-xs text-stone-500 uppercase font-semibold tracking-wider", children: "Content" }), _jsx("textarea", { value: data.text || '', onChange: (e) => updateObject(selectedObject.id, { text: e.target.value }), className: "w-full h-32 mt-2 p-3 bg-stone-900/60 border border-stone-800 rounded-xl outline-none resize-none text-sm text-stone-200 focus:border-stone-700 focus:bg-stone-900 transition-all", placeholder: "Type note content..." })] })] })), type === 'drawing' && (_jsxs(_Fragment, { children: [_jsxs("div", { children: [_jsx("span", { className: "text-xs text-stone-500 uppercase font-semibold tracking-wider", children: "Spline Color" }), _jsx("div", { className: "flex items-center gap-2 mt-2", children: drawingColors.map((color) => (_jsx("button", { onClick: () => updateObject(selectedObject.id, { color: color.value }), className: `w-7 h-7 rounded-full border transition-transform duration-150 ${data.color === color.value
                                                ? 'border-white scale-110 shadow-md shadow-white/10'
                                                : 'border-stone-800 hover:scale-105'}`, style: { backgroundColor: color.value }, title: color.name }, color.value))) })] }), _jsxs("div", { children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-xs text-stone-500 uppercase font-semibold tracking-wider", children: "Thickness" }), _jsxs("span", { className: "text-xs text-stone-300 font-mono", children: [data.width || 3, "px"] })] }), _jsx("input", { type: "range", min: "1", max: "10", value: data.width || 3, onChange: (e) => updateObject(selectedObject.id, { width: parseInt(e.target.value) }), className: "w-full mt-2 accent-blue-500 bg-stone-800 rounded-lg appearance-none cursor-pointer" })] })] })), _jsx("div", { className: "pt-4 border-t border-stone-800/80", children: _jsxs("button", { onClick: () => deleteObject(selectedObject.id), className: "w-full py-2.5 px-4 rounded-xl border border-red-900/30 bg-red-950/20 hover:bg-red-950/40 text-red-400 text-sm font-medium flex items-center justify-center gap-2 transition-all", children: [_jsx(Trash2, { className: "w-4 h-4" }), "Delete Object"] }) })] })] }));
};
export default PropertiesPanel;
