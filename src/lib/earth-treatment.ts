import { Color, MeshPhongMaterial, ShaderMaterial, type Object3D } from "three";

/** Refine the library-owned material in place; never replace its texture or mesh. */
export function applyEarthMaterial(material: unknown, rimColor: string): () => void {
  if (!(material instanceof MeshPhongMaterial)) return () => {};
  const previous = { compile: material.onBeforeCompile, key: material.customProgramCacheKey, bump: material.bumpScale, shininess: material.shininess, specular: material.specular.clone() };
  material.bumpScale = 0.12;
  material.shininess = 18;
  material.specular.setScalar(0.08);
  const air = new Color(rimColor);
  material.onBeforeCompile = (shader, renderer) => {
    previous.compile.call(material, shader, renderer);
    shader.uniforms['eaAirColor'] = { value: air };
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 eaAirColor;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      // View-dependent optical depth: light wraps the limb, not the whole map.
      float eaLimb = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.8);
      float eaSunWrap = 0.72 + 0.28 * max(dot(normalize(normal), normalize(vec3(-0.45, 0.6, 1.0))), 0.0);
      outgoingLight = mix(outgoingLight, eaAirColor, (0.025 + 0.48 * eaLimb) * eaSunWrap);
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => 'echo-atlas-air-wrap-v1';
  material.needsUpdate = true;
  return () => {
    material.onBeforeCompile = previous.compile;
    material.customProgramCacheKey = previous.key;
    material.bumpScale = previous.bump;
    material.shininess = previous.shininess;
    material.specular.copy(previous.specular);
    material.needsUpdate = true;
  };
}

/** Tune only the library's existing shell, keeping its depth/marker semantics. */
export function refineEarthAtmosphere(scene: Object3D): void {
  scene.traverse((object) => {
    if (!('__globeObjType' in object) || object.__globeObjType !== 'atmosphere' || !('material' in object)) return;
    const material = object.material;
    if (!(material instanceof ShaderMaterial)) return;
    if (material.uniforms['coefficient']) material.uniforms['coefficient'].value = 0.28;
    if (material.uniforms['power']) material.uniforms['power'].value = 2.4;
  });
}