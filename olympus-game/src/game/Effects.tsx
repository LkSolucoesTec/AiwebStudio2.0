import { EffectComposer, Bloom, Vignette, BrightnessContrast, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';

export function Effects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom luminanceThreshold={1.0} luminanceSmoothing={0.3} intensity={0.7} mipmapBlur radius={0.65} />
      <BrightnessContrast brightness={0.01} contrast={0.08} />
      <Vignette offset={0.28} darkness={0.55} eskil={false} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
