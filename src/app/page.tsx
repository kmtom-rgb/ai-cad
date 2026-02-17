
'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { Save } from 'lucide-react';
import dynamic from 'next/dynamic';

const DrawingCanvas = dynamic(() => import('@/components/Canvas/DrawingCanvas'), {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-gray-900" />
});
const ModelViewer = dynamic(() => import('@/components/Scene/ModelViewer'), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-gray-950 animate-pulse" />
});
const MaterialPanel = dynamic(() => import('@/components/UI/MaterialPanel'), { ssr: false });
const InterferencePanel = dynamic(() => import('@/components/UI/InterferencePanel'), { ssr: false });
const UsageGuide = dynamic(() => import('@/components/UI/UsageGuide'), { ssr: false });

export default function Home() {
    const canvasRef = React.useRef<import('@/components/Canvas/DrawingCanvas').DrawingCanvasRef>(null);
    const { isDrawing, setIsDrawing, analyzeSketch, isAnalyzing, saveProject } = useAppStore();

    const handleAnalyze = async () => {
        if (canvasRef.current) {
            const imageData = canvasRef.current.exportImage();
            if (imageData) {
                await analyzeSketch(imageData);
            }
        }
    };

    return (
        <main className="flex flex-col md:flex-row w-full h-[100dvh] overflow-hidden bg-gray-950 text-gray-200">

            {/* Sidebar — collapsible on mobile/tablet, fixed 280px on desktop */}
            <aside className="w-full md:w-[280px] lg:w-[300px] flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col shadow-2xl z-20 max-h-[40dvh] md:max-h-none">
                {/* Header / Brand */}
                <div className="px-4 py-3 md:p-5 border-b border-gray-800 flex items-center gap-3">
                    <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white text-sm shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                        AI
                    </div>
                    <div>
                        <h1 className="font-bold text-base md:text-lg tracking-wider text-gray-100">AI CAD</h1>
                        <p className="text-[10px] text-gray-500">Design Assistant</p>
                    </div>
                </div>

                {/* Sidebar Content (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-6">

                    {/* Material Panel Content */}
                    <MaterialPanel />

                    {/* Interference Analysis */}
                    <InterferencePanel />

                    {/* Generate Button */}
                    <div className="pt-3 border-t border-gray-800">
                        <button
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-3 rounded-xl shadow-lg shadow-indigo-500/20 font-bold text-base flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:bg-gray-700 disabled:text-gray-500 disabled:shadow-none border border-indigo-400/30"
                            onClick={handleAnalyze}
                            disabled={isAnalyzing}
                        >
                            {isAnalyzing ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    解析中...
                                </>
                            ) : (
                                <>
                                    <span className="text-xl">✨</span>
                                    3D生成
                                </>
                            )}
                        </button>
                    </div>

                    {/* Manage Section */}
                    <div className="space-y-3 pt-3 border-t border-gray-800">
                        <button
                            onClick={saveProject}
                            className="w-full text-indigo-400 hover:text-white flex items-center justify-center gap-2 p-2.5 rounded-lg border border-gray-800 hover:bg-gray-800 transition-all text-sm font-bold"
                        >
                            <Save className="w-4 h-4" />
                            プロジェクト保存
                        </button>
                        <UsageGuide />
                    </div>

                    <div className="text-[10px] text-gray-600 text-center pb-2">
                        v0.3.0 Beta Build
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-h-0 bg-gray-950">

                {/* Top Section: 2D Canvas (60% height — primary workspace) */}
                <div className="h-[60%] md:h-[60%] relative border-b border-gray-800 bg-gray-900/50 flex-shrink-0">
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-gray-800/80 rounded-full text-[10px] font-bold text-gray-400 border border-gray-700 pointer-events-none">
                        2D SKETCH
                    </div>
                    <DrawingCanvas ref={canvasRef} />
                </div>

                {/* Bottom Section: 3D Viewer (65% height) */}
                <div className="flex-1 relative bg-black min-h-0">
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-gray-800/80 rounded-full text-[10px] font-bold text-gray-400 border border-gray-700 pointer-events-none">
                        3D PREVIEW
                    </div>
                    <ModelViewer />
                </div>

            </div>
        </main>
    );
}
