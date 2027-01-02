"""python teste-ifc.py  (precisa de ifcopenshell e de node)"""
import json, subprocess, tempfile, unittest
from pathlib import Path
import ifcopenshell.geom, ifcopenshell.util.element as ue, ifcopenshell.util.shape as us
import exportar_ifc

AQUI = Path(__file__).parent

def layout():
    d = tempfile.mkdtemp()
    subprocess.run(['node', 'exportar_tipos_layouts.cjs', '.', d], cwd=AQUI, check=True, capture_output=True)
    return json.loads(Path(d, 'pt-alentejo.json').read_text())

def caixa(*els):
    """(min xyz, max xyz) em metros, coordenadas do modelo, com os cortes aplicados."""
    s = ifcopenshell.geom.settings(); s.set('use-world-coords', True)
    v = [p for e in els for p in us.get_vertices(ifcopenshell.geom.create_shape(s, e).geometry)]
    return [min(p[i] for p in v) for i in range(3)], [max(p[i] for p in v) for i in range(3)]

def medidas(e):
    a, b = caixa(e); d = [b[i] - a[i] for i in range(3)]
    return round(max(d[0], d[1]), 2), round(d[2], 3), round(a[2], 2)

class IFC(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lay = layout(); cls.f = exportar_ifc.build(cls.lay)
    def t(self, c): return self.f.by_type(c)
    def perto(self, a, b, tol=0.01):
        for x, y in zip(a, b): self.assertAlmostEqual(x, y, delta=tol)

    def test_elementos(self):
        for c, n in (('IfcWall', 4), ('IfcDoor', 1), ('IfcWindow', 5), ('IfcOpeningElement', 6), ('IfcSlab', 3)):
            self.assertEqual(len(self.t(c)), n, c)
        a, b = caixa(*self.t('IfcWall'))
        self.perto((b[0] - a[0], b[1] - a[1]), (14, 5.5))

    def test_vaos(self):
        self.perto(medidas(self.t('IfcDoor')[0]), (0.70, 2.10, 0))
        j = sorted(medidas(w) for w in self.t('IfcWindow'))
        for m, larg in zip(j, (0.20, 0.20, 0.51, 0.51, 0.51)): self.perto(m, (larg, 1.375, 0.75))

    def test_cobertura(self):
        r = self.t('IfcRoof'); self.assertEqual(len(r), 1)
        aguas = ue.get_decomposition(r[0]); self.assertEqual(len(aguas), 2)
        a, b = caixa(*aguas)
        self.perto((b[1] - a[1], b[0] - a[0]), (5.5 + 0.7, 14 + 0.7))
        self.perto((b[2],), (3.84 + 0.17,))   # cumeeira interior 3,84 + 0,15 de espessura

    def test_empenas(self):
        topos = sorted(caixa(w)[1][2] for w in self.t('IfcWall'))
        self.perto(topos, (2.74, 2.74, 3.84, 3.84))

    def test_chamine(self):
        c = self.t('IfcChimney'); self.assertEqual(len(c), 1)
        a, b = caixa(c[0])
        self.perto((b[0] - a[0], b[1] - a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[2]), (1.05, 0.78, 3.08, -1.10, 4.82))

    def test_certeza(self):
        for c in ('IfcWall', 'IfcDoor', 'IfcWindow', 'IfcSlab', 'IfcRoof', 'IfcChimney'):
            for e in self.t(c):
                self.assertEqual(ue.get_pset(e, 'Pset_FormaClima', 'Certeza'), 'hipótese', e.Name)

    def test_recusa(self):
        for mudanca in ({'floors': 2}, {'rects': self.lay['rects'] * 2}, {'edges': self.lay['edges'][:3]}):
            with self.assertRaises(ValueError): exportar_ifc.build({**self.lay, **mudanca})

if __name__ == '__main__':
    unittest.main()
