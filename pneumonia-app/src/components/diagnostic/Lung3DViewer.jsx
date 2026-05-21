import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

// Point Cloud Component
const PointCloud = ({ points, colors }) => {
  const pointsRef = useRef();
  
  // Convert data to Three.js format
  const geometry = useMemo(() => {
    if (!points || !colors || points.length === 0) return null;
    
    const positions = new Float32Array(points.length * 3);
    const colorArray = new Float32Array(points.length * 3);
    
    points.forEach((point, i) => {
      positions[i * 3] = point[0];
      positions[i * 3 + 1] = point[1];
      positions[i * 3 + 2] = point[2];
      
      // Normalize colors (they come as 0-1 from backend)
      colorArray[i * 3] = colors[i][0];
      colorArray[i * 3 + 1] = colors[i][1];
      colorArray[i * 3 + 2] = colors[i][2];
    });
    
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
    
    return geom;
  }, [points, colors]);
  
  // Rotate the point cloud slowly
  useFrame((state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.1;
    }
  });
  
  if (!geometry) return null;
  
  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.5}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation={true}
      />
    </points>
  );
};

// Mesh Component for consolidation regions
const ConsolidationMesh = ({ mesh }) => {
  const meshRef = useRef();
  
  const geometry = useMemo(() => {
    if (!mesh || !mesh.vertices || !mesh.faces) return null;
    
    const geom = new THREE.BufferGeometry();
    const vertices = new Float32Array(mesh.vertices.flat());
    const indices = new Uint32Array(mesh.faces.flat());
    
    geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    
    return geom;
  }, [mesh]);
  
  if (!geometry) return null;
  
  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        color="#ff4444"
        transparent
        opacity={0.6}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

// Main 3D Viewer Component
const Lung3DViewer = ({ pointCloud, mesh }) => {
  const controlsRef = useRef();
  
  if (!pointCloud || !pointCloud.points || pointCloud.points.length === 0) {
    return (
      <div className="w-full h-96 bg-slate-950 rounded-xl flex items-center justify-center border border-indigo-800/30">
        <p className="text-indigo-400">No 3D data available</p>
      </div>
    );
  }
  
  return (
    <div className="w-full h-96 bg-black rounded-xl overflow-hidden border border-indigo-700/30 relative">
      <Canvas
        camera={{ position: [0, 0, 50], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 50]} />
        
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        <directionalLight position={[0, 10, 5]} intensity={0.8} />
        
        {/* Grid helper */}
        <gridHelper args={[100, 100, '#444444', '#222222']} />
        <axesHelper args={[20]} />
        
        {/* Point Cloud */}
        <PointCloud points={pointCloud.points} colors={pointCloud.colors} />
        
        {/* Consolidation Mesh */}
        {mesh && <ConsolidationMesh mesh={mesh} />}
        
        {/* Controls */}
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.05}
          minDistance={20}
          maxDistance={200}
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
        />
      </Canvas>
      
      {/* Controls Info */}
      <div className="absolute bottom-4 left-4 bg-black/70 text-white text-xs p-2 rounded backdrop-blur-sm">
        <div>🖱️ Left Click + Drag: Rotate</div>
        <div>🖱️ Right Click + Drag: Pan</div>
        <div>🔍 Scroll: Zoom</div>
      </div>
    </div>
  );
};

export default Lung3DViewer;

