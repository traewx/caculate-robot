export function generateHeartParticles(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  
  for (let i = 0; i < count; i++) {
    // Generate random angle
    const t = Math.random() * Math.PI * 2;
    
    // Base heart shape equations
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    
    // Fill the volume by scaling from 0 to 1 randomly
    // Use sqrt or pow for better distribution (more particles near edge or evenly distributed)
    const scaleFactor = Math.pow(Math.random(), 0.5); 
    const scale = 0.1 * scaleFactor;
    
    // Add some random spread/volume
    const dx = (Math.random() - 0.5) * 0.2;
    const dy = (Math.random() - 0.5) * 0.2;
    // For Z, thicker at center, thinner at edges
    const zScale = 1 - scaleFactor; 
    const dz = (Math.random() - 0.5) * zScale * 2.0; 

    positions[i * 3] = x * scale + dx;
    positions[i * 3 + 1] = y * scale + dy;
    positions[i * 3 + 2] = dz;
  }
  
  return positions;
}
