import re
with open('/root/AI-Projects/imde-browser-bridge/client/index.html', 'r') as f:
    content = f.read()

# Find the script section
match = re.search(r'<script>(.*?)</script>', content, re.DOTALL)
if match:
    script = match.group(1)

    # Find all getElementById calls
    ids = re.findall(r'getElementById\([\'"]([\w-]+)[\'"]\)', script)
    print('getElementById IDs:', ids)

    # Find querySelector
    ids2 = re.findall(r'querySelector\([\'"]#([\w-]+)[\'"]\)', script)
    print('querySelector IDs:', ids2)

    # Find querySelectorAll
    ids3 = re.findall(r'querySelectorAll\([\'"]#([\w-]+)[\'"]\)', script)
    print('querySelectorAll IDs:', ids3)