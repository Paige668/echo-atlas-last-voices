"""Offline, reproducible NASA texture calibration; never runs in the browser.
Usage: python3 scripts/calibrate-earth-oceans.py --mask /tmp/ne_50m_land.geojson --output /tmp/earth-ocean-calibrated.jpg
Mask: Natural Earth 1:50m land polygons, public domain.
https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson
"""
import argparse
import hashlib
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def smoothstep(lo, hi, x):
    t = np.clip((x-lo)/(hi-lo), 0, 1)
    return t*t*(3-2*t)


def calibrate(source, geography):
    width, height = source.size
    land = Image.new('L', source.size, 0)
    draw = ImageDraw.Draw(land)
    for feature in geography['features']:
        geom = feature['geometry']
        polygons = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
        for polygon in polygons:
            # Fill outer rings including inland water: this is an ocean-only trial.
            draw.polygon([((lon+180)/360*width, (90-lat)/180*height) for lon, lat in polygon[0]], fill=255)
    # Conservative two-pixel coastal guard; tonal confidence handles small islands.
    land = np.asarray(land.filter(ImageFilter.MaxFilter(5))) > 0
    rgb = np.asarray(source.convert('RGB')).astype(np.float32)/255
    r,g,b = rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    confidence = smoothstep(2/255, 10/255, b-r)*smoothstep(1/255, 6/255, b-g)
    confidence *= (~land)
    # Shadow-selective smooth rolloff; no hue replacement or invented detail.
    strength = confidence*(1-smoothstep(0.30,0.65,b))
    delta = np.array([12,42,78],dtype=np.float32)/255 * (1-rgb)**2.5
    out = np.clip(rgb + strength[:,:,None]*delta,0,1)
    encoded = np.rint(out*255).astype(np.uint8)
    original = np.asarray(source.convert('RGB'))
    assert np.array_equal(encoded[land],original[land]), 'Land changed before JPEG encoding'
    return Image.fromarray(encoded), land, strength


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--source',default='public/textures/earth-blue-marble.jpg')
    parser.add_argument('--mask',required=True)
    parser.add_argument('--output',required=True)
    args=parser.parse_args()
    source=Image.open(args.source)
    assert source.size == (4096,2048)
    geography=json.loads(Path(args.mask).read_text())
    calibrated,land,strength=calibrate(source,geography)
    calibrated.save(args.output,quality=95,subsampling=0,optimize=True)
    decoded=np.asarray(Image.open(args.output)).astype(float)
    original=np.asarray(source).astype(float)
    print('Original SHA256:',hashlib.sha256(Path(args.source).read_bytes()).hexdigest())
    print('Mask SHA256:',hashlib.sha256(Path(args.mask).read_bytes()).hexdigest())
    print('Land identical before encoding; mean land JPEG difference:',round(float(np.abs(decoded[land]-original[land]).mean()),3))
    print('Adjusted pixel fraction:',round(float((strength>0).mean()),3))
    print('Dimensions:',calibrated.size,'bytes:',Path(args.output).stat().st_size)
    for name,lat,lon in [('Atlantic',0,-30),('Indian',-20,80),('Pacific',0,-140),('Sahara',22,20),('Amazon',-5,-65)]:
        x=int((lon+180)/360*4096); y=int((90-lat)/180*2048)
        a=original[y-8:y+8,x-8:x+8].mean(axis=(0,1))
        b=decoded[y-8:y+8,x-8:x+8].mean(axis=(0,1))
        print(name,'RGB',np.round(a,1).tolist(),'->',np.round(b,1).tolist())

if __name__=='__main__':
    main()
