'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { MATERIALS, getExpansionDelta } from '@/lib/physics/thermal';
import { AlertTriangle, Plus, X, ArrowLeftRight } from 'lucide-react';

const InterferencePanel: React.FC = () => {
    const temperature = useAppStore((state) => state.temperature);
    const interferenceParts = useAppStore((state) => state.interferenceParts);
    const updateInterferencePart = useAppStore((state) => state.updateInterferencePart);
    const addInterferencePart = useAppStore((state) => state.addInterferencePart);
    const removeInterferencePart = useAppStore((state) => state.removeInterferencePart);

    // Calculate interference between consecutive parts
    const calculateInterference = () => {
        if (interferenceParts.length < 2) return null;

        const partA = interferenceParts[0];
        const partB = interferenceParts[1];

        const deltaA = getExpansionDelta(partA.length, partA.materialId, temperature);
        const deltaB = getExpansionDelta(partB.length, partB.materialId, temperature);

        const totalExpansion = deltaA + deltaB;
        const gap = partA.gapAtRoom - totalExpansion;

        return {
            deltaA,
            deltaB,
            totalExpansion,
            gap,
            isInterfering: gap < 0
        };
    };

    const result = calculateInterference();

    return (
        <div className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 space-y-4">
            <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
                <ArrowLeftRight className="w-3.5 h-3.5 text-amber-500" />
                干渉解析（2部品間）
            </h3>

            {/* Parts Editor */}
            {interferenceParts.slice(0, 2).map((part, idx) => (
                <div key={part.id} className="space-y-2 p-3 bg-gray-900/50 rounded-lg border border-gray-700/50">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-indigo-400">{part.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-[10px] text-gray-500 block mb-1">材質</label>
                            <select
                                value={part.materialId}
                                onChange={(e) => updateInterferencePart(part.id, { materialId: e.target.value })}
                                className="w-full p-1.5 text-xs bg-gray-800 border border-gray-600 rounded text-gray-200 outline-none focus:border-indigo-500"
                            >
                                {Object.values(MATERIALS).map((m) => (
                                    <option key={m.id} value={m.id}>{m.id}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] text-gray-500 block mb-1">長さ (mm)</label>
                            <input
                                type="number"
                                value={part.length}
                                onChange={(e) => updateInterferencePart(part.id, { length: Number(e.target.value) })}
                                className="w-full p-1.5 text-xs bg-gray-800 border border-gray-600 rounded text-gray-200 outline-none focus:border-indigo-500 font-mono"
                            />
                        </div>
                    </div>
                    {idx === 0 && (
                        <div>
                            <label className="text-[10px] text-gray-500 block mb-1">初期隙間 (mm) @ 20°C</label>
                            <input
                                type="number"
                                step="0.01"
                                value={part.gapAtRoom}
                                onChange={(e) => updateInterferencePart(part.id, { gapAtRoom: Number(e.target.value) })}
                                className="w-full p-1.5 text-xs bg-gray-800 border border-gray-600 rounded text-gray-200 outline-none focus:border-indigo-500 font-mono"
                            />
                        </div>
                    )}
                </div>
            ))}

            {/* Results */}
            {result && (
                <div className={`p-3 rounded-lg border ${result.isInterfering
                    ? 'bg-red-900/30 border-red-500/50'
                    : 'bg-emerald-900/20 border-emerald-500/30'
                    }`}>
                    <div className="flex items-center gap-2 mb-2">
                        {result.isInterfering && <AlertTriangle className="w-4 h-4 text-red-400" />}
                        <span className={`text-xs font-bold uppercase tracking-wider ${result.isInterfering ? 'text-red-400' : 'text-emerald-400'}`}>
                            {result.isInterfering ? '⚠ 干渉あり' : '✓ 干渉なし'}
                        </span>
                    </div>

                    <div className="space-y-1 text-xs font-mono">
                        <div className="flex justify-between text-gray-400">
                            <span>ΔL(A):</span>
                            <span className="text-gray-200">{result.deltaA.toFixed(4)} mm</span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                            <span>ΔL(B):</span>
                            <span className="text-gray-200">{result.deltaB.toFixed(4)} mm</span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                            <span>膨張合計:</span>
                            <span className="text-amber-300">{result.totalExpansion.toFixed(4)} mm</span>
                        </div>
                        <div className="h-px bg-gray-600 my-1" />
                        <div className="flex justify-between font-bold">
                            <span className="text-gray-300">{temperature}°Cでの隙間:</span>
                            <span className={result.isInterfering ? 'text-red-400' : 'text-emerald-400'}>
                                {result.gap.toFixed(4)} mm
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InterferencePanel;
