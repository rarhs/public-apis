#!/usr/bin/env python3
"""Parse ../README.md and output apis.json with structured API data."""

import json
import re
import os

ANCHOR_RE = re.compile(r'###\s(.+)')
LINK_RE = re.compile(r'\[(.+)\]\((http.*)\)')

def parse_readme(path):
    with open(path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    categories = []
    apis = []
    current_category = None
    in_table = False

    for line in lines:
        line = line.strip()

        # Detect category headers
        match = ANCHOR_RE.match(line)
        if match:
            current_category = match.group(1).strip()
            if current_category not in categories:
                categories.append(current_category)
            in_table = False
            continue

        # Skip lines before first category
        if current_category is None:
            continue

        # Skip separator rows and header rows
        if line.startswith('|---') or line.startswith('|:---'):
            in_table = True
            continue

        if not line.startswith('|'):
            in_table = False
            continue

        # Skip table header row (contains "API" and "Description")
        if 'API' in line and 'Description' in line:
            continue

        # Parse API row
        segments = line.split('|')
        # Remove empty first/last from leading/trailing pipes
        segments = [s.strip() for s in segments if s.strip()]

        if len(segments) < 5:
            continue

        name_cell = segments[0]
        description = segments[1]
        auth = segments[2].strip('` ')
        https_val = segments[3]
        cors_val = segments[4]

        # Extract name and URL
        link_match = LINK_RE.search(name_cell)
        if not link_match:
            continue

        name = link_match.group(1)
        url = link_match.group(2)

        apis.append({
            'name': name,
            'url': url,
            'description': description,
            'auth': auth if auth else 'No',
            'https': https_val == 'Yes',
            'cors': cors_val,
            'category': current_category
        })

    return {'categories': categories, 'apis': apis}


if __name__ == '__main__':
    script_dir = os.path.dirname(os.path.abspath(__file__))
    readme_path = os.path.join(script_dir, '..', 'README.md')
    output_path = os.path.join(script_dir, 'apis.json')

    data = parse_readme(readme_path)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    print(f"Parsed {len(data['apis'])} APIs across {len(data['categories'])} categories")
    print(f"Written to {output_path}")
