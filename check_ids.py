import re
with open('/root/AI-Projects/imde-browser-bridge/client/index.html', 'r') as f:
    content = f.read()

# Check all element IDs used in JavaScript
ids_in_js = set(re.findall(r'getElementById\([\'"]([\'"]+)', content))
ids_in_js.update(re.findall(r'querySelector\([\'"]#([\w-]+)[\'"]', content))
ids_in_js.update(re.findall(r'querySelectorAll\([\'"]#([\w-]+)[\'"]', content))

# Check all element IDs in HTML
ids_in_html = set(re.findall(r'id=[\'"]([\w-]+)[\'"]', content))

print('IDs in JavaScript ({}):'.format(len(ids_in_js)))
for id in sorted(ids_in_js):
    status = 'OK' if id in ids_in_html else 'MISSING!'
    print('  {}: {}'.format(id, status))

print()
print('IDs in HTML only ({}):'.format(len(ids_in_html - ids_in_js)))
for id in sorted(ids_in_html - ids_in_js):
    print('  {}'.format(id))