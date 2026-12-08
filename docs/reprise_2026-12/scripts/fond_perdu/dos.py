import sys, site, re
sys.path.append(site.getusersitepackages())
from pypdf import PdfReader
for c in sys.argv[1:]:
    r = PdfReader(c)
    t = r.pages[0].extract_text() or ""
    m = re.findall(r'(Endformat [\d. x]+ mm|PDF-Grösse: [\d. x]+ mm|Buchrücken [\d.]+ mm|\d+ mm Beschnitt|Falz / Gelenk \d+ mm)', t)
    print(c.split('/')[-1], '|', ' | '.join(dict.fromkeys(m)))
