"""Länder-Umriss für die Figur `countrymap` (actors.js) erzeugen – flächentreu (Lambert azimuthal equal-area),
gleicher Maßstab wie Russland/Texas/`plutomap` (600 px ≙ 7754 km), damit Flächen bei gleicher `scale` vergleichbar sind.

  python3 generator/countrymap.py <land.geo.json> <lon0> <lat0>   (Mittelpunkt des Landes in Grad)
  Quelle z. B. https://raw.githubusercontent.com/johan/world.geo.json/master/countries/<ISO3>.geo.json (Natural Earth, gemeinfrei)

Gibt {w, h, d, km2} aus – in actors.js unter COUNTRY als neue Variante eintragen.
"""
import json, math, sys

R = 6371.0
S = 600 / 7754  # px pro km (fest!)


def main(path, lon0, lat0):
    g = json.load(open(path))
    geom = g['features'][0]['geometry'] if 'features' in g else g
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    l0, p0 = math.radians(lon0), math.radians(lat0)

    def laea(lon, lat):
        if lon0 > 0 and lon < 0:  # über die Datumsgrenze (z. B. Tschukotka)
            lon += 360
        l, p = math.radians(lon), math.radians(lat)
        k = math.sqrt(2 / (1 + math.sin(p0) * math.sin(p) + math.cos(p0) * math.cos(p) * math.cos(l - l0)))
        return R * k * math.cos(p) * math.sin(l - l0), -R * k * (math.cos(p0) * math.sin(p) - math.sin(p0) * math.cos(p) * math.cos(l - l0))

    def area(pts):
        return abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))) / 2

    rings = [[laea(*c) for c in poly[0]] for poly in polys]
    total = sum(area(r) for r in rings)
    rings = [r for r in rings if area(r) > total * 0.001]  # Kleinst-Inseln weglassen
    xs = [p[0] for r in rings for p in r]; ys = [p[1] for r in rings for p in r]
    minx, miny, pad = min(xs), min(ys), 6
    d = ' '.join('M' + ' L'.join(f'{(x - minx) * S + pad:.1f} {(y - miny) * S + pad:.1f}' for x, y in r) + 'Z' for r in rings)
    print(json.dumps({'w': round((max(xs) - minx) * S + 2 * pad), 'h': round((max(ys) - miny) * S + 2 * pad),
                      'km2': round(sum(area(r) for r in rings)), 'd': d}))


if __name__ == '__main__':
    main(sys.argv[1], float(sys.argv[2]), float(sys.argv[3]))
