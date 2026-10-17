import { AdditiveBlending, Color, FrontSide, Mesh, MeshPhongMaterial, ShaderMaterial, SphereGeometry, type Object3D } from "three";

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
      #ifdef USE_MAP
        // The existing linear-space map gates dark, blue-dominant water only.
        // Neutral radiance lifts luminance without amplifying the blue channel.
        float eaMapLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float eaBlueDominance = (diffuseColor.b - max(diffuseColor.r, diffuseColor.g)) / max(diffuseColor.b, 0.0001);
        float eaWater = smoothstep(0.28, 0.60, eaBlueDominance) * (1.0 - smoothstep(0.04, 0.22, eaMapLuma));
        float eaDarkWater = 1.0 - smoothstep(0.015, 0.16, dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)));
        outgoingLight += vec3(0.018) * eaWater * eaDarkWater;
      #endif
      // View-dependent optical depth: light wraps the limb, not the whole map.
      float eaLimb = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 4.0);
      float eaSunWrap = 0.62 + 0.38 * max(dot(normalize(normal), normalize(vec3(0.55, 0.65, 0.5))), 0.0);
      outgoingLight = mix(outgoingLight, eaAirColor, (0.012 + 0.32 * eaLimb) * eaSunWrap);
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => `${previous.key.call(material)}|echo-atlas-luminous-water-v3`;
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
  const shells = [
    { name: 'echo-atlas-atmosphere-inner', radius: 102.4, strength: 0.32, falloff: 0.014 },
    { name: 'echo-atlas-atmosphere-outer', radius: 108, strength: 0.18, falloff: 0.036 },
  ].map(({ name, radius, strength, falloff }) => {
    const geometry = new SphereGeometry(radius, 64, 48);
    const material = new ShaderMaterial({
    side: FrontSide, transparent: true, depthWrite: false, depthTest: true,
    blending: AdditiveBlending,
    uniforms: {
      airColor: { value: new Color(color) },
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
    fragmentShader: `uniform vec3 airColor; uniform float airRadius;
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
        float glow = haze * airStrength * mix(0.38, 1.0, sunlit);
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