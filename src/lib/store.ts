import { create } from 'zustand';
import { Material, MATERIALS } from '@/lib/physics/thermal';

export interface GeneratedModel {
    shape: 'box' | 'cylinder' | 'sphere';
    dimensions: { width: number; height: number; depth: number };
    material: string;
    explanation?: string;
}

export interface CanvasAnnotation {
    id: string;
    x: number;
    y: number;
    text: string;
}

export interface InterferencePart {
    id: string;
    name: string;
    materialId: string;
    length: number; // mm
    gapAtRoom: number; // mm, initial gap between parts at 20°C
}

interface AppState {
    // Drawing State
    isDrawing: boolean;
    setIsDrawing: (isDrawing: boolean) => void;

    // 3D Scene State
    viewMode: 'perspective' | 'top' | 'front' | 'side';
    setViewMode: (mode: 'perspective' | 'top' | 'front' | 'side') => void;

    // Material/Physics State
    selectedMaterial: Material;
    setSelectedMaterial: (materialId: string) => void;
    temperature: number;
    setTemperature: (temp: number) => void;

    // Analysis State
    generatedModel: GeneratedModel | null;
    setGeneratedModel: (model: GeneratedModel | null) => void;
    isAnalyzing: boolean;
    setIsAnalyzing: (isAnalyzing: boolean) => void;
    analyzeSketch: (imageData: string) => Promise<void>;

    // Project Management
    projectMetadata: {
        lastSaved: string | null;
    };
    saveProject: () => void;

    // Annotation System
    annotations: CanvasAnnotation[];
    addAnnotation: (annotation: CanvasAnnotation) => void;
    clearAnnotations: () => void;

    // Interference Analysis
    interferenceParts: InterferencePart[];
    setInterferenceParts: (parts: InterferencePart[]) => void;
    addInterferencePart: (part: InterferencePart) => void;
    removeInterferencePart: (id: string) => void;
    updateInterferencePart: (id: string, updates: Partial<InterferencePart>) => void;
}

export const useAppStore = create<AppState>((set) => ({
    isDrawing: true,
    setIsDrawing: (isDrawing) => set({ isDrawing }),

    viewMode: 'perspective',
    setViewMode: (viewMode) => set({ viewMode }),

    selectedMaterial: MATERIALS.SUS304,
    setSelectedMaterial: (materialId) => set({ selectedMaterial: MATERIALS[materialId] || MATERIALS.SUS304 }),
    temperature: 20,
    setTemperature: (temperature) => set({ temperature }),

    generatedModel: null,
    setGeneratedModel: (generatedModel) => set({ generatedModel }),
    isAnalyzing: false,
    setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),

    analyzeSketch: async (imageData: string) => {
        set({ isAnalyzing: true });
        try {
            const response = await fetch('/api/analyze-sketch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData })
            });

            if (!response.ok) throw new Error('Analysis failed');

            const data = await response.json();
            set((state) => ({
                generatedModel: data,
                selectedMaterial: MATERIALS[data.material] || state.selectedMaterial,
                isDrawing: false
            }));
        } catch (e) {
            console.error(e);
            alert("AI解析に失敗しました。");
        } finally {
            set({ isAnalyzing: false });
        }
    },

    projectMetadata: { lastSaved: null },
    saveProject: () => {
        const state = useAppStore.getState();
        const projectData = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            model: state.generatedModel,
            materialId: state.selectedMaterial.id,
            temperature: state.temperature,
            viewMode: state.viewMode,
            annotations: state.annotations,
            interferenceParts: state.interferenceParts
        };

        const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-cad-project-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        set((state) => ({
            projectMetadata: { ...state.projectMetadata, lastSaved: new Date().toISOString() }
        }));
    },

    // Annotation System
    annotations: [],
    addAnnotation: (annotation) => {
        set((state) => {
            const newAnnotations = [...state.annotations, annotation];

            // Auto-detect material from annotation text
            const text = annotation.text.toUpperCase().trim();
            const matchedMaterial = Object.keys(MATERIALS).find(key =>
                text.includes(key.toUpperCase())
            );
            if (matchedMaterial) {
                return {
                    annotations: newAnnotations,
                    selectedMaterial: MATERIALS[matchedMaterial]
                };
            }
            return { annotations: newAnnotations };
        });
    },
    clearAnnotations: () => set({ annotations: [] }),

    // Interference Analysis
    interferenceParts: [
        { id: '1', name: 'パーツA', materialId: 'SUS304', length: 100, gapAtRoom: 0.5 },
        { id: '2', name: 'パーツB', materialId: 'A6061', length: 100, gapAtRoom: 0.5 }
    ],
    setInterferenceParts: (parts) => set({ interferenceParts: parts }),
    addInterferencePart: (part) => set((state) => ({
        interferenceParts: [...state.interferenceParts, part]
    })),
    removeInterferencePart: (id) => set((state) => ({
        interferenceParts: state.interferenceParts.filter(p => p.id !== id)
    })),
    updateInterferencePart: (id, updates) => set((state) => ({
        interferenceParts: state.interferenceParts.map(p =>
            p.id === id ? { ...p, ...updates } : p
        )
    }))
}));
