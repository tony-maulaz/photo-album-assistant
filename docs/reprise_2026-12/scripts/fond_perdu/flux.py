import sys, site, re
sys.path.append(site.getusersitepackages())
from pypdf import PdfReader
PT = 25.4/72
r = PdfReader(sys.argv[1])
p = r.pages[int(sys.argv[2]) if len(sys.argv) > 2 else 0]
d = p.get_contents().get_data().decode('latin-1')
# rectangles et lignes
for m in re.finditer(r'([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) re', d):
    x, y, w, h = [float(v)*PT for v in m.groups()]
    print("re x=%.2f y=%.2f w=%.2f h=%.2f mm" % (x, y, w, h))
ops = re.findall(r'([-\d.]+) ([-\d.]+) (m|l)\b', d)
print("nb m/l:", len(ops))
for x, y, o in ops[:80]:
    print(o, "%.2f %.2f" % (float(x)*PT, float(y)*PT))
print(d[:1500])
