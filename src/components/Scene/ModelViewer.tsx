
import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, OrthographicCamera, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '@/lib/store';
import { calculateExpansion } from '@/lib/physics/thermal';

const SceneContent = () => {
    const { viewMode, selectedMaterial, temperature, generatedModel } = useAppStore();
    const meshRef = useRef<THREE.Mesh>(null);

    // Thermal Expansion Logic
    const expansionFactor = calculateExpansion(selectedMaterial.id, temperature);

    useFrame(() => {
        if (meshRef.current) {
            meshRef.current.scale.lerp(new THREE.Vector3(expansionFactor, expansionFactor, expansionFactor), 0.1);
        }
    });

    const Geometry = () => {
        if (!generatedModel) return <boxGeometry args={[1, 1, 1]} />;
        const { shape, dimensions } = generatedModel;
        // Normalize dimensions to viewable scale (e.g. max 3 units)
        const width = dimensions.width / 50;
        const height = dimensions.height / 50;
        const depth = dimensions.depth / 50;

        switch (shape) {
            case 'cylinder':
                return <cylinderGeometry args={[width / 2, width / 2, height, 32]} />;
            case 'sphere':
                return <sphereGeometry args={[width / 2, 32, 32]} />;
            default:
                return <boxGeometry args={[width, height, depth]} />;
        }
    };

    return (
        <>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
            <Environment preset="city" />

            <group position={[0, 0, 0]}>
                <mesh ref={meshRef} castShadow receiveShadow>
                    <Geometry />
                    <meshStandardMaterial
                        color={selectedMaterial.color}
                        roughness={0.3}
                        metalness={0.8}
                    />
                </mesh>
                {/* Visual Guide for Material Tag */}
                {generatedModel && (
                    <mesh position={[0, 1.5, 0]}>
                        {/* Text or Label could go here */}
                    </mesh>
                )}
            </group>

            <ContactShadows position={[0, -0.5, 0]} opacity={0.4} scale={10} blur={2} far={4} />
            <gridHelper args={[10, 10]} position={[0, -0.5, 0]} />
            <axesHelper args={[5]} />
        </>
    );
};

// Separate component for Camera Management to avoid hooks issues
const CameraManager = () => {
    const { viewMode } = useAppStore();

    if (viewMode === 'top') {
        return <OrthographicCamera makeDefault position={[0, 5, 0]} zoom={100} onUpdate={c => c.lookAt(0, 0, 0)} />
    }
    if (viewMode === 'front') {
        return <OrthographicCamera makeDefault position={[0, 0, 5]} zoom={100} onUpdate={c => c.lookAt(0, 0, 0)} />
    }
    if (viewMode === 'side') {
        return <OrthographicCamera makeDefault position={[5, 0, 0]} zoom={100} onUpdate={c => c.lookAt(0, 0, 0)} />
    }

    return <PerspectiveCamera makeDefault position={[3, 3, 3]} fov={50} onUpdate={c => c.lookAt(0, 0, 0)} />
}

const VIEW_MODES = [
    { id: 'perspective', label: '透視投影' },
    { id: 'top', label: '上面図' },
    { id: 'front', label: '正面図' },
    { id: 'side', label: '側面図' },
] as const;

const ModelViewer: React.FC = () => {
    const { viewMode, setViewMode } = useAppStore();
    const isOrtho = viewMode !== 'perspective';

    return (
        <div className="relative w-full h-full bg-gray-950">
            <Canvas shadows dpr={[1, 2]}>
                <CameraManager />
                <OrbitControls
                    makeDefault
                    enableDamping={false}
                    enableRotate={!isOrtho} // Lock rotation in 2D views
                    enableZoom={true}
                />
                <SceneContent />
            </Canvas>

            {/* View Mode Toggles */}
            <div className="absolute top-4 left-4 bg-gray-900/90 backdrop-blur-sm p-1.5 rounded-xl shadow-lg flex flex-col gap-1 border border-gray-700">
                {VIEW_MODES.map((mode) => (
                    <button
                        key={mode.id}
                        onClick={() => setViewMode(mode.id)}
                        className={`px-3 py-2 text-xs font-bold rounded-lg transition-all ${viewMode === mode.id
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                            }`}
                    >
                        {mode.label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ModelViewer;
