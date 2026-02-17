'use client';

import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { Pencil, Eraser, Trash2, Slash, Square, Circle as CircleIcon, Type } from 'lucide-react';

export interface DrawingCanvasRef {
    exportImage: () => string | null;
}

type Tool = 'pencil' | 'eraser' | 'line' | 'rect' | 'circle' | 'text';

interface Annotation {
    id: string;
    x: number;
    y: number;
    text: string;
}

const DrawingCanvas = forwardRef<DrawingCanvasRef, {}>((props, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const previewCanvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const [isDrawing, setIsDrawing] = useState(false);
    const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
    const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);
    const [previewCtx, setPreviewCtx] = useState<CanvasRenderingContext2D | null>(null);
    const { isDrawing: appIsDrawing, addAnnotation } = useAppStore();

    const [tool, setTool] = useState<Tool>('pencil');
    const [color, setColor] = useState('#ffffff');
    const [lineWidth, setLineWidth] = useState(2);

    // Annotation state
    const [annotations, setAnnotations] = useState<Annotation[]>([]);
    const [editingAnnotation, setEditingAnnotation] = useState<{ x: number; y: number } | null>(null);
    const [annotationText, setAnnotationText] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
        exportImage: () => {
            if (!canvasRef.current) return null;
            // Create a temporary canvas to combine drawing + annotations
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvasRef.current.width;
            tempCanvas.height = canvasRef.current.height;
            const tempCtx = tempCanvas.getContext('2d');
            if (!tempCtx) return null;

            // Fill black background
            tempCtx.fillStyle = '#000000';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

            // Draw the main canvas content
            tempCtx.drawImage(canvasRef.current, 0, 0);

            // Draw annotations as text
            tempCtx.font = 'bold 14px monospace';
            tempCtx.fillStyle = '#00ff88';
            annotations.forEach(a => {
                tempCtx.fillText(a.text, a.x, a.y);
            });

            return tempCanvas.toDataURL('image/png');
        }
    }));

    // Resize handler
    useEffect(() => {
        const canvas = canvasRef.current;
        const previewCanvas = previewCanvasRef.current;
        const container = containerRef.current;
        if (!canvas || !previewCanvas || !container) return;

        const resizeCanvas = () => {
            const w = container.clientWidth;
            const h = container.clientHeight;
            canvas.width = w;
            canvas.height = h;
            previewCanvas.width = w;
            previewCanvas.height = h;

            const context = canvas.getContext('2d');
            const pContext = previewCanvas.getContext('2d');
            if (context) {
                context.lineCap = 'round';
                context.lineJoin = 'round';
                setCtx(context);
            }
            if (pContext) {
                pContext.lineCap = 'round';
                pContext.lineJoin = 'round';
                setPreviewCtx(pContext);
            }
        };

        resizeCanvas();
        const observer = new ResizeObserver(resizeCanvas);
        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    // Focus input when annotation editing
    useEffect(() => {
        if (editingAnnotation && inputRef.current) {
            inputRef.current.focus();
        }
    }, [editingAnnotation]);

    const getPos = (e: React.MouseEvent | React.TouchEvent) => {
        const rect = (previewCanvasRef.current || canvasRef.current)?.getBoundingClientRect();
        if (!rect) return { x: 0, y: 0 };
        if ('touches' in e && e.touches.length > 0) {
            return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
        }
        return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
    };

    const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
        if (!appIsDrawing) return;

        const pos = getPos(e);

        if (tool === 'text') {
            setEditingAnnotation(pos);
            setAnnotationText('');
            return;
        }

        setIsDrawing(true);
        setStartPos(pos);

        if (tool === 'pencil' || tool === 'eraser') {
            if (ctx) {
                ctx.beginPath();
                ctx.moveTo(pos.x, pos.y);
            }
        }
    };

    const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const pos = getPos(e);

        if (tool === 'pencil' || tool === 'eraser') {
            if (!ctx) return;
            ctx.lineWidth = tool === 'eraser' ? 20 : lineWidth;
            ctx.strokeStyle = tool === 'eraser' ? '#000000' : color;
            ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y);
        } else if (startPos && previewCtx && previewCanvasRef.current) {
            // Shape preview
            previewCtx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height);
            drawShape(previewCtx, startPos, pos);
        }
    };

    const handlePointerUp = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        setIsDrawing(false);

        // For shape tools: commit preview to main canvas
        if (tool !== 'pencil' && tool !== 'eraser' && tool !== 'text' && startPos && ctx) {
            let endPos: { x: number; y: number };
            // touchend doesn't include touches, use changedTouches
            if ('changedTouches' in e && e.changedTouches.length > 0) {
                const rect = previewCanvasRef.current?.getBoundingClientRect();
                if (rect) {
                    endPos = { x: e.changedTouches[0].clientX - rect.left, y: e.changedTouches[0].clientY - rect.top };
                } else {
                    endPos = startPos;
                }
            } else {
                endPos = getPos(e);
            }
            drawShape(ctx, startPos, endPos);
        }

        // Clear preview
        if (previewCtx && previewCanvasRef.current) {
            previewCtx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height);
        }

        if (ctx) ctx.beginPath();
        setStartPos(null);
    };

    const drawShape = (context: CanvasRenderingContext2D, start: { x: number; y: number }, end: { x: number; y: number }) => {
        context.beginPath();
        context.lineWidth = lineWidth;
        context.strokeStyle = color;
        context.globalCompositeOperation = 'source-over';

        if (tool === 'line') {
            context.moveTo(start.x, start.y);
            context.lineTo(end.x, end.y);
        } else if (tool === 'rect') {
            context.rect(start.x, start.y, end.x - start.x, end.y - start.y);
        } else if (tool === 'circle') {
            const r = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
            context.arc(start.x, start.y, r, 0, Math.PI * 2);
        }
        context.stroke();
    };

    const commitAnnotation = () => {
        if (!editingAnnotation || !annotationText.trim()) {
            setEditingAnnotation(null);
            return;
        }
        const newAnnotation: Annotation = {
            id: Date.now().toString(),
            x: editingAnnotation.x,
            y: editingAnnotation.y,
            text: annotationText.trim()
        };
        setAnnotations(prev => [...prev, newAnnotation]);

        // Also add to global store for AI detection
        addAnnotation(newAnnotation);

        // Draw the text on the canvas permanently
        if (ctx) {
            ctx.font = 'bold 14px monospace';
            ctx.fillStyle = '#00ff88';
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillText(newAnnotation.text, newAnnotation.x, newAnnotation.y);
        }

        setEditingAnnotation(null);
        setAnnotationText('');
    };

    const clearCanvas = () => {
        if (ctx && canvasRef.current) {
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
        if (previewCtx && previewCanvasRef.current) {
            previewCtx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height);
        }
        setAnnotations([]);
    };

    return (
        <div ref={containerRef} className="relative w-full h-full bg-gray-900 overflow-hidden group">
            {/* Main Canvas */}
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
            {/* Preview Canvas (receives pointer events) */}
            <canvas
                ref={previewCanvasRef}
                onMouseDown={handlePointerDown}
                onMouseUp={handlePointerUp}
                onMouseLeave={handlePointerUp}
                onMouseMove={handlePointerMove}
                onTouchStart={handlePointerDown}
                onTouchEnd={handlePointerUp}
                onTouchMove={handlePointerMove}
                className={`absolute inset-0 w-full h-full touch-none ${appIsDrawing ? 'cursor-crosshair pointer-events-auto' : 'pointer-events-none'}`}
            />

            {/* Annotation Overlays */}
            {annotations.map(a => (
                <div
                    key={a.id}
                    className="absolute pointer-events-none text-[#00ff88] text-sm font-mono font-bold drop-shadow-[0_0_4px_rgba(0,255,136,0.5)]"
                    style={{ left: a.x, top: a.y - 18 }}
                >
                    {a.text}
                </div>
            ))}

            {/* Annotation Input */}
            {editingAnnotation && (
                <div
                    className="absolute z-50"
                    style={{ left: editingAnnotation.x, top: editingAnnotation.y - 32 }}
                >
                    <input
                        ref={inputRef}
                        type="text"
                        value={annotationText}
                        onChange={(e) => setAnnotationText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') commitAnnotation();
                            if (e.key === 'Escape') setEditingAnnotation(null);
                        }}
                        onBlur={commitAnnotation}
                        placeholder="例: 50mm, SUS304..."
                        className="bg-gray-800 text-[#00ff88] font-mono text-sm border border-[#00ff88]/50 rounded px-2 py-1 outline-none focus:border-[#00ff88] shadow-lg shadow-[#00ff88]/10 w-40"
                    />
                </div>
            )}

            {/* Toolbar */}
            {appIsDrawing && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-gray-800/90 backdrop-blur-md p-1.5 sm:p-2 rounded-xl shadow-xl border border-gray-600 flex items-center gap-1 sm:gap-2 pointer-events-auto opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                    <button onClick={() => setTool('pencil')} className={`p-2 sm:p-3 rounded-lg transition-all ${tool === 'pencil' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`} title="ペンシル"><Pencil size={16} /></button>
                    <button onClick={() => setTool('eraser')} className={`p-2 sm:p-3 rounded-lg transition-all ${tool === 'eraser' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`} title="消しゴム"><Eraser size={16} /></button>

                    <div className="h-5 w-[1px] bg-gray-600 mx-0.5" />

                    <button onClick={() => setTool('line')} className={`p-2 sm:p-3 rounded-lg transition-all ${tool === 'line' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`} title="直線"><Slash size={16} /></button>
                    <button onClick={() => setTool('rect')} className={`p-2 sm:p-3 rounded-lg transition-all ${tool === 'rect' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`} title="四角形"><Square size={16} /></button>
                    <button onClick={() => setTool('circle')} className={`p-2 sm:p-3 rounded-lg transition-all ${tool === 'circle' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`} title="円"><CircleIcon size={16} /></button>
                    <button onClick={() => setTool('text')} className={`p-2 sm:p-3 rounded-lg transition-all ${tool === 'text' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`} title="テキスト/寸法"><Type size={16} /></button>

                    <div className="h-5 w-[1px] bg-gray-600 mx-0.5" />

                    <div className="flex items-center gap-1 px-1">
                        {['#ffffff', '#ef4444', '#3b82f6', '#10b981', '#00ff88'].map(c => (
                            <button
                                key={c}
                                className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-gray-500 transition-transform hover:scale-110 ${color === c ? 'ring-2 ring-indigo-500 ring-offset-1 ring-offset-gray-800' : ''}`}
                                style={{ backgroundColor: c }}
                                onClick={() => setColor(c)}
                            />
                        ))}
                    </div>

                    <div className="h-5 w-[1px] bg-gray-600 mx-0.5" />

                    <button onClick={clearCanvas} className="p-2 sm:p-3 rounded-lg text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-colors" title="全消去"><Trash2 size={16} /></button>
                </div>
            )}
        </div>
    );
});
DrawingCanvas.displayName = 'DrawingCanvas';
export default DrawingCanvas;
