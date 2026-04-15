import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { HeartParticles } from './components/HeartParticles';
import { CornerSprite } from './components/CornerSprite';

function App() {
  return (
    <div className="w-screen h-screen bg-black">
      <CornerSprite />
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <color attach="background" args={['#050505']} />
        
        {/* Ambient light for subtle scene illumination, though particles are unlit */}
        <ambientLight intensity={0.5} />

        <OrbitControls enableZoom={false} />
        
        <HeartParticles count={20000} />

        <EffectComposer>
          <Bloom luminanceThreshold={0.1} luminanceSmoothing={0.9} mipmapBlur intensity={1.5} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}

export default App
