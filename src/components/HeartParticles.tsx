import { useState, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateHeartParticles } from '../utils/math';

const vertexShader = `
  uniform float uTime;
  uniform vec3 uMouse;
  attribute vec3 color;
  varying vec3 vColor;

  void main() {
    vColor = color;
    
    // Base position
    vec3 pos = position;

    // 1. Breathing effect
    // Scale up and down slightly based on time
    float breath = sin(uTime * 2.0) * 0.05 + 1.0;
    pos *= breath;

    // 2. Mouse repulsion
    // Calculate distance between mouse and particle
    float dist = distance(pos.xy, uMouse.xy);
    float maxDist = 1.5;
    
    if (dist < maxDist) {
      // Repel force
      vec2 dir = normalize(pos.xy - uMouse.xy);
      // The closer it is, the stronger the push
      float force = (maxDist - dist) / maxDist;
      // Push out
      pos.xy += dir * force * 0.5;
      
      // Also push a bit in Z to create 3D splash
      pos.z += force * 0.5;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Point size depends on depth (closer points are bigger)
    gl_PointSize = (30.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;

  void main() {
    // Create a circular particle instead of square
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;
    
    // Soft edge
    float alpha = smoothstep(0.5, 0.1, dist);

    // Make the core brighter for Bloom effect
    vec3 bloomColor = mix(vColor, vec3(1.0), 0.2 * alpha);

    gl_FragColor = vec4(bloomColor, alpha * 0.8);
  }
`;

export function HeartParticles({ count = 10000 }) {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  const [positions] = useState(() => {
    return generateHeartParticles(count);
  });

  const [colors] = useState(() => {
    const arr = new Float32Array(count * 3);
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const h = 0.95 + Math.random() * 0.05; 
      const s = 0.8 + Math.random() * 0.2;
      const l = 0.5 + Math.random() * 0.3;
      color.setHSL(h, s, l);
      
      // Multiply color values to exceed 1.0 for better Bloom
      const bloomIntensity = 1.5;
      arr[i * 3] = color.r * bloomIntensity;
      arr[i * 3 + 1] = color.g * bloomIntensity;
      arr[i * 3 + 2] = color.b * bloomIntensity;
    }
    return arr;
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector3(0, 0, 0) }
  }), []);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Convert mouse normalized coordinates (-1 to 1) to world coordinates roughly
      // We assume camera is at Z=5, and we want Z=0 plane coordinates
      const x = (state.pointer.x * state.viewport.width) / 2;
      const y = (state.pointer.y * state.viewport.height) / 2;
      
      // Interpolate for smooth following
      materialRef.current.uniforms.uMouse.value.lerp(new THREE.Vector3(x, y, 0), 0.1);
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
