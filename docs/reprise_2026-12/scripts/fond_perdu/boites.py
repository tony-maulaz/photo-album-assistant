import sys, site
sys.path.append(site.getusersitepackages())
from pypdf import PdfReader
PT = 25.4/72
def mm(box):
    return "[%.2f %.2f %.2f %.2f] = %.2f x %.2f mm" % (float(box[0])*PT, float(box[1])*PT, float(box[2])*PT, float(box[3])*PT, (float(box[2])-float(box[0]))*PT, (float(box[3])-float(box[1]))*PT)
for chemin in sys.argv[1:]:
    r = PdfReader(chemin)
    print("=====", chemin.split('/')[-1], "pages:", len(r.pages))
    try:
        print("  info:", dict(r.metadata or {}))
    except Exception as e:
        print("  info err", e)
    cat = r.trailer["/Root"]
    print("  OutputIntents:", "/OutputIntents" in cat)
    for i, p in enumerate(r.pages[:3]):
        print("  page", i+1)
        for nom in ("/MediaBox", "/CropBox", "/BleedBox", "/TrimBox", "/ArtBox"):
            if nom in p:
                print("   ", nom, mm(p[nom]))
        t = (p.extract_text() or "").strip()
        if t:
            print("    texte:", t[:3000].replace("\n", " | "))
