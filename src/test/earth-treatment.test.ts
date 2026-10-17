import { describe, expect, it, vi } from 'vitest';
import { AdditiveBlending, Mesh, MeshPhongMaterial, Raycaster, Scene, ShaderMaterial, Texture } from 'three';
import { addEarthRim, applyEarthMaterial } from '@/lib/earth-treatment';

describe('Earth treatment lifecycle', () => {
  it('preserves geographic texture identity and restores the existing material on cleanup', () => {
    const map = new Texture();
    const material = new MeshPhongMaterial({ map });
    const originalCompile = material.onBeforeCompile;
    const originalBump = material.bumpScale;
    const restore = applyEarthMaterial(material, '#d1e8fa');
    expect(material.map).toBe(map);
    expect(material.onBeforeCompile).not.toBe(originalCompile);
    restore();
    expect(material.onBeforeCompile).toBe(originalCompile);
    expect(material.bumpScale).toBe(originalBump);
    expect(material.map).toBe(map);
  });
  it('adds exactly two additive, non-pickable shells and disposes both without touching existing scene objects', () => {
    const scene = new Scene();
    const existing = new Scene();
    scene.add(existing);
    const remove = addEarthRim(scene, '#d1e8fa');
    expect(scene.children).toHaveLength(3);
    const shells = scene.children.filter((object): object is Mesh => object instanceof Mesh);
    const disposals = shells.flatMap((shell) => {
      expect(shell.material).toBeInstanceOf(ShaderMaterial);
      if (!(shell.material instanceof ShaderMaterial)) throw new Error('Expected atmosphere shader');
      expect(shell.material.blending).toBe(AdditiveBlending);
      expect(shell.material.depthWrite).toBe(false);
      expect(shell.material.depthTest).toBe(true);
      const intersections: never[] = [];
      shell.raycast(new Raycaster(), intersections);
      expect(intersections).toHaveLength(0);
      return [vi.spyOn(shell.geometry, 'dispose'), vi.spyOn(shell.material, 'dispose')];
    });
    remove();
    expect(scene.children).toEqual([existing]);
    for (const dispose of disposals) expect(dispose).toHaveBeenCalledOnce();
  });
});