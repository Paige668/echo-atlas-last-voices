import { AdditiveBlending, Color, FrontSide, Mesh, MeshPhongMaterial, ShaderMaterial, SphereGeometry, Vector3, type Object3D } from "three";

/** Four comparable Earth looks; switching only updates shared uniforms (no shader rebuild). */
export type EarthStyleId = "luminous" | "specimen" | "indigo" | "mist";
export interface EarthStyle { id: EarthStyleId; label: string; ambient: number; oceanLift: number; oceanTint: [number, number, number]; shadowFill: number; limb: number; shellGain: number; air: string; dawn: [number, number, number]; dawnAmount: number; desaturate: number; }
export const EARTH_STYLES: EarthStyle[] = [
  { id: "luminous", label: "Luminous", ambient: 1.55, oceanLift: 0.05, oceanTint: [0.55, 0.85, 1.0], shadowFill: 0.18, limb: 0.42, shellGain: 1.5, air: "#d6ecff", dawn: [1, 1, 1], dawnAmount: 0, desaturate: 0 },
  { id: "specimen", label: "Specimen", ambient: 1.45, oceanLift: 0.035, oceanTint: [0.72, 0.78, 0.84], shadowFill: 0.1, limb: 0.22, shellGain: 0.6, air: "#eef3f7", dawn: [1, 1, 1], dawnAmount: 0, desaturate: 0.35 },
  { id: "indigo", label: "Indigo", ambient: 1.35, oceanLift: 0.03, oceanTint: [0.3, 0.38, 0.9], shadowFill: 0.12, limb: 0.36, shellGain: 1.2, air: "#c4d4ff", dawn: [1.0, 0.82, 0.52], dawnAmount: 0.14, desaturate: 0 },
  { id: "mist", label: "Morning Mist", ambient: 1.85, oceanLift: 0.07, oceanTint: [0.7, 0.86, 0.98], shadowFill: 0.32, limb: 0.5, shellGain: 1.8, air: "#e6f2fb", dawn: [1, 1, 1], dawnAmount: 0, desaturate: 0.12 },
];
const shared = {
  eaAirColor: { value: new Color("#d1e8fa") }, eaOceanLift: { value: 0.018 }, eaOceanTint: { value: new Vector3(1, 1, 1) },
  eaShadowFill: { value: 0 }, eaLimbAmount: { value: 0.32 }, eaShellGain: { value: 1 }, eaDawn: { value: new Vector3(1, 1, 1) },
  eaDawnAmount: { value: 0 }, eaDesat: { value: 0 },
};
let current: EarthStyleId = "luminous";
const listeners = new Set<(s: EarthStyle) => void>();
export function getEarthStyle(): EarthStyle { return EARTH_STYLES.find((s) => s.id === current)!; }
export function setEarthStyle(id: EarthStyleId): void {
  const s = EARTH_STYLES.find((x) => x.id === id); if (!s) return;
  current = id;
  shared.eaAirColor.value.set(s.air); shared.eaOceanLift.value = s.oceanLift; shared.eaOceanTint.value.set(...s.oceanTint);
  shared.eaShadowFill.value = s.shadowFill; shared.eaLimbAmount.value = s.limb; shared.eaShellGain.value = s.shellGain;
  shared.eaDawn.value.set(...s.dawn); shared.eaDawnAmount.value = s.dawnAmount; shared.eaDesat.value = s.desaturate;
  listeners.forEach((l) => l(s));
}
export function onEarthStyle(l: (s: EarthStyle) => void): () => void { listeners.add(l); return () => { listeners.delete(l); }; }
setEarthStyle("luminous");

/** Refine the library-owned material in place; never replace its texture or mesh. */
export function applyEarthMaterial(material: unknown, rimColor: string): () => void {
  if (!(material instanceof MeshPhongMaterial)) return () => {};
  const previous = { compile: material.onBeforeCompile, key: material.customProgramCacheKey, bump: material.bumpScale, shininess: material.shininess, specular: material.specular.clone() };
  material.bumpScale = 0.12;
  material.shininess = 18;
  material.specular.setScalar(0.08);
  void rimColor;
  material.onBeforeCompile = (shader, renderer) => {
    previous.compile.call(material, shader, renderer);
    Object.assign(shader.uniforms, shared);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 eaAirColor; uniform float eaOceanLift; uniform vec3 eaOceanTint; uniform float eaShadowFill; uniform float eaLimbAmount; uniform vec3 eaDawn; uniform float eaDawnAmount; uniform float eaDesat;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      #ifdef USE_MAP
        // The existing linear-space map gates dark, blue-dominant water only.
        // Neutral radiance lifts luminance without amplifying the blue channel.
        float eaMapLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float eaBlueDominance = (diffuseColor.b - max(diffuseColor.r, diffuseColor.g)) / max(diffuseColor.b, 0.0001);
        float eaWater = smoothstep(0.28, 0.60, eaBlueDominance) * (1.0 - smoothstep(0.04, 0.22, eaMapLuma));
        float eaDarkWater = 1.0 - smoothstep(0.015, 0.16, dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)));
        outgoingLight += eaOceanTint * eaOceanLift * eaWater * eaDarkWater;
        float eaSun0 = max(dot(normalize(normal), normalize(vec3(0.55, 0.65, 0.5))), 0.0);
        outgoingLight += diffuseColor.rgb * eaShadowFill * (1.0 - eaSun0);
      #endif
      float eaGray = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
      outgoingLight = mix(outgoingLight, vec3(eaGray), eaDesat);
      // View-dependent optical depth: light wraps the limb, not the whole map.
      float eaLimb = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 4.0);
      float eaSunWrap = 0.62 + 0.38 * max(dot(normalize(normal), normalize(vec3(0.55, 0.65, 0.5))), 0.0);
      outgoingLight = mix(outgoingLight, eaAirColor, (0.012 + eaLimbAmount * eaLimb) * eaSunWrap);
      float eaTerm = 1.0 - abs(dot(normalize(normal), normalize(vec3(0.55, 0.65, 0.5))));
      outgoingLight = mix(outgoingLight, outgoingLight * eaDawn * 1.15, eaDawnAmount * pow(eaTerm, 6.0));
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => `${previous.key.call(material)}|echo-atlas-luminous-styles-v4`;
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

/** Two static additive shells on the same renderer; no picking or animation loop. */
export function addEarthRim(scene: Object3D, color: string): () => void {
  void color;
  const shells = [
    { name: 'echo-atlas-atmosphere-inner', radius: 102.4, strength: 0.32, falloff: 0.014 },
    { name: 'echo-atlas-atmosphere-outer', radius: 108, strength: 0.18, falloff: 0.036 },
  ].map(({ name, radius, strength, falloff }) => {
    const geometry = new SphereGeometry(radius, 64, 48);
    const material = new ShaderMaterial({
    side: FrontSide, transparent: true, depthWrite: false, depthTest: true,
    blending: AdditiveBlending,
    uniforms: {
      airColor: shared.eaAirColor, airGain: shared.eaShellGain,
      airRadius: { value: radius / 100 },
      airStrength: { value: strength },
      airFalloff: { value: falloff },
    },
    vertexShader: `varying vec3 airNormal; varying vec3 airPosition; varying vec3 airCenter;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        airNormal = normalize(normalMatrix * normal);
        airPosition = viewPosition.xyz;
        airCenter = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        gl_Position = projectionMatrix * viewPosition;
      }`,
    fragmentShader: `uniform vec3 airColor; uniform float airRadius; uniform float airGain;
      uniform float airStrength; uniform float airFalloff;
      varying vec3 airNormal; varying vec3 airPosition; varying vec3 airCenter;
      void main() {
        // Ray impact distance keeps the fade tied to the true Earth silhouette
        // at every zoom, rather than making a hard outline at the shell edge.
        float radial = length(cross(airPosition - airCenter, normalize(airPosition))) / 100.0;
        float innerFade = smoothstep(0.965, 1.002, radial);
        float outerFade = 1.0 - smoothstep(airRadius - 0.012, airRadius, radial);
        float haze = exp(-max(radial - 1.0, 0.0) / airFalloff) * innerFade * outerFade;
        float sunlit = smoothstep(-0.45, 0.8, dot(normalize(airNormal), normalize(vec3(0.55, 0.65, 0.5))));
        float glow = haze * airStrength * airGain * mix(0.38, 1.0, sunlit);
        gl_FragColor = vec4(airColor, glow);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    });
    const shell = new Mesh(geometry, material);
    shell.name = name;
    shell.raycast = () => {};
    scene.add(shell);
    return shell;
  });
  return () => {
    for (const shell of shells) {
      scene.remove(shell);
      shell.geometry.dispose();
      shell.material.dispose();
    }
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