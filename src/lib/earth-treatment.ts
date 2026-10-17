import { BackSide, Color, Mesh, MeshPhongMaterial, ShaderMaterial, SphereGeometry, type Object3D } from "three";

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
      float eaLimb = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 4.0);
      float eaSunWrap = 0.72 + 0.28 * max(dot(normalize(normal), normalize(vec3(-0.45, 0.6, 1.0))), 0.0);
      outgoingLight = mix(outgoingLight, eaAirColor, (0.012 + 0.32 * eaLimb) * eaSunWrap);
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => 'echo-atlas-air-wrap-v2';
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

/** One thin optical shell on the same renderer; no picking or animation loop. */
export function addEarthRim(scene: Object3D, color: string): () => void {
  const geometry = new SphereGeometry(102.2, 64, 48);
  const material = new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false,
    uniforms: { airColor: { value: new Color(color) } },
    vertexShader: `varying vec3 airNormal; varying vec3 airView;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        airNormal = normalize(normalMatrix * normal);
        airView = -viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }`,
    fragmentShader: `uniform vec3 airColor; varying vec3 airNormal; varying vec3 airView;
      void main() {
        float facing = abs(dot(normalize(airNormal), normalize(airView)));
        float rim = pow(1.0 - facing, 2.5) * smoothstep(0.0, 0.16, facing);
        gl_FragColor = vec4(airColor, rim * 0.58);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const shell = new Mesh(geometry, material);
  shell.name = 'echo-atlas-optical-rim';
  shell.raycast = () => {};
  scene.add(shell);
  return () => { scene.remove(shell); geometry.dispose(); material.dispose(); };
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