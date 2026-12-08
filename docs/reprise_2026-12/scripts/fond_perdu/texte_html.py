import re, html, sys
s = open(sys.argv[1], encoding='utf-8', errors='replace').read()
s = re.sub(r'<script.*?</script>|<style.*?</style>|<!--.*?-->', '', s, flags=re.S)
s = re.sub(r'<(br|/p|/div|/h\d|/li|/tr)[^>]*>', '\n', s)
s = re.sub(r'<[^>]+>', ' ', s)
s = html.unescape(s)
s = re.sub(r'[ \t]+', ' ', s)
s = re.sub(r'\n\s*\n+', '\n', s)
debut = int(sys.argv[2]) if len(sys.argv) > 2 else 0
fin = int(sys.argv[3]) if len(sys.argv) > 3 else 100000
print(s[debut:fin])
