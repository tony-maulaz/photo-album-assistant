import sys, site
sys.path.append(site.getusersitepackages())
from pypdf import PdfReader
r = PdfReader(sys.argv[1])
for i, p in enumerate(r.pages):
    print("--- page", i+1, [round(float(v)*25.4/72,1) for v in p.mediabox])
    print((p.extract_text() or "")[:6000])
