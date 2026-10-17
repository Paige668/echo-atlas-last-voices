import { describe, expect, it } from 'vitest';
import { MeshPhongMaterial, Scene, Texture } from 'three';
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
  it('adds only one optical shell and removes it without touching existing scene objects', () => {
    const scene = new Scene();
    const existing = new Scene();
    scene.add(existing);
    const remove = addEarthRim(scene, '#d1e8fa');
    expect(scene.children).toHaveLength(2);
    remove();
    expect(scene.children).toEqual([existing]);
  });
});