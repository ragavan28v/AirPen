import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Line as DreiLine } from '@react-three/drei';
export const DrawingObject = ({ object, isSelected, onSelect, activeTool, }) => {
    const { points, color, width } = object.data;
    if (!points || points.length < 2)
        return null;
    const arrayPoints = points.map((p) => [p.x, p.y, p.z]);
    const handlePointerDown = (e) => {
        if (activeTool !== 'select')
            return;
        e.stopPropagation();
        onSelect();
    };
    return (_jsxs("group", { onPointerDown: handlePointerDown, children: [_jsx(DreiLine, { points: arrayPoints, color: color || '#000000', lineWidth: width || 3 }), isSelected && (_jsx(DreiLine, { points: arrayPoints, color: "#3b82f6", lineWidth: (width || 3) + 2, dashed: true, dashSize: 0.2, gapSize: 0.1 }))] }));
};
