
import React, { useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { MATERIALS, MATERIAL_CATEGORIES } from '@/lib/physics/thermal';
import { Thermometer, Zap, Layers, ChevronDown } from 'lucide-react';

const PropertyRow = ({ label, value, unit }: { label: string; value: string | number; unit?: string }) => (
    <div className="flex justify-between items-baseline py-0.5">
        <span className="text-[10px] text-gray-500">{label}</span>
        <span className="text-[11px] font-mono text-gray-300">
            {value}{unit && <span className="text-gray-500 ml-0.5">{unit}</span>}
        </span>
    </div>
);

const MaterialPanel: React.FC = () => {
    const selectedMaterial = useAppStore((state) => state.selectedMaterial);
    const setSelectedMaterial = useAppStore((state) => state.setSelectedMaterial);
    const temperature = useAppStore((state) => state.temperature);
    const setTemperature = useAppStore((state) => state.setTemperature);

    const groupedMaterials = useMemo(() => {
        const groups: Record<string, { id: string; name: string }[]> = {};
        Object.values(MATERIALS).forEach(mat => {
            if (!groups[mat.category]) groups[mat.category] = [];
            groups[mat.category].push({ id: mat.id, name: mat.name });
        });
        return groups;
    }, []);

    const m = selectedMaterial;

    return (
        <div className="space-y-4">
            <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2 border-b border-gray-700 pb-2">
                <Layers className="w-4 h-4 text-indigo-500" />
                設計パラメータ
            </h2>

            {/* Material Selector */}
            <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-400 uppercase">材質選択</label>
                <div className="relative">
                    <select
                        value={m.id}
                        onChange={(e) => setSelectedMaterial(e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-gray-600 bg-gray-800 text-gray-200 focus:ring-2 focus:ring-indigo-500/50 outline-none text-xs transition-colors hover:border-gray-500 appearance-none pr-8"
                    >
                        {Object.entries(groupedMaterials).map(([catKey, mats]) => (
                            <optgroup key={catKey} label={MATERIAL_CATEGORIES[catKey] || catKey}>
                                {mats.map((mat) => (
                                    <option key={mat.id} value={mat.id}>{mat.name}</option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
                </div>
            </div>

            {/* Material Detail Card */}
            <div className="bg-gray-800/60 rounded-xl border border-gray-700/50 overflow-hidden">
                {/* Header */}
                <div className="px-3 py-2 bg-gray-700/30 border-b border-gray-700/50 flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full border border-gray-500 shadow-sm" style={{ backgroundColor: m.color }} />
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                        {MATERIAL_CATEGORIES[m.category] || m.category}
                    </span>
                </div>

                {/* Description */}
                <div className="px-3 py-2 border-b border-gray-700/30">
                    <p className="text-[11px] text-gray-400 leading-relaxed">{m.description}</p>
                </div>

                {/* Properties Grid */}
                <div className="px-3 py-2 space-y-0.5">
                    <div className="text-[9px] font-bold text-gray-600 uppercase tracking-widest mb-1">基本物性</div>
                    <PropertyRow label="密度" value={m.density} unit="g/cm³" />
                    <PropertyRow label="融点" value={m.meltingPoint} unit="°C" />
                    <PropertyRow label="最高使用温度" value={m.maxServiceTemp} unit="°C" />
                </div>

                <div className="px-3 py-2 border-t border-gray-700/30 space-y-0.5">
                    <div className="text-[9px] font-bold text-gray-600 uppercase tracking-widest mb-1">機械的特性</div>
                    <PropertyRow label="引張強さ" value={m.tensileStrength} unit="MPa" />
                    <PropertyRow label="耐力(降伏点)" value={m.yieldStrength} unit="MPa" />
                    <PropertyRow label="ヤング率" value={m.youngsModulus} unit="GPa" />
                    <PropertyRow label="ポアソン比" value={m.poissonRatio} />
                    <PropertyRow label="硬度" value={m.hardness} />
                </div>

                <div className="px-3 py-2 border-t border-gray-700/30 space-y-0.5">
                    <div className="text-[9px] font-bold text-gray-600 uppercase tracking-widest mb-1">熱的特性</div>
                    <PropertyRow label="熱膨張係数" value={m.cte} unit="µm/m·K" />
                    <PropertyRow label="熱伝導率" value={m.thermalConductivity} unit="W/(m·K)" />
                </div>
            </div>

            {/* Temperature Slider */}
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-gray-400 uppercase flex items-center gap-1">
                        <Thermometer className="w-3 h-3" /> 環境温度
                    </label>
                    <span className="text-sm font-mono font-bold text-indigo-400">{temperature}°C</span>
                </div>
                <input
                    type="range" min="-50" max="1200"
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <div className="flex justify-between text-[10px] text-gray-600 font-mono">
                    <span>-50°C</span>
                    <span>1200°C</span>
                </div>
            </div>

            {/* Expansion Indicator */}
            <div className="p-3 bg-gray-800/50 rounded-lg border border-indigo-500/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1 opacity-10">
                    <Zap className="w-10 h-10 text-indigo-500" />
                </div>
                <h3 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">熱膨張予測</h3>
                <div className="text-2xl font-mono text-gray-200">
                    {((1 + (m.cte * 1e-6 * (temperature - 20))) * 100 - 100).toFixed(4)}%
                </div>
                <div className="text-[10px] text-gray-500 mt-1">20°C 基準の寸法変化率</div>
            </div>
        </div>
    );
};

export default MaterialPanel;
