#!/usr/bin/env python3
"""Generate static pages from data/pricing.json. --check detects stale outputs."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOKEN = re.compile(r"\[\[price:([a-z0-9_.]+)(?::(clp))?\]\]")

def render(text, prices):
    def replace(match):
        value = prices
        for key in match[1].split('.'):
            value = value[key]
        if not isinstance(value, int) or isinstance(value, bool) or value < 0:
            raise ValueError('Invalid CLP amount for ' + match[1])
        return f'{value:,}'.replace(',', '.') if match[2] else str(value)
    result = TOKEN.sub(replace, text)
    if '[[price:' in result:
        raise ValueError('Unresolved price token')
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    prices = json.loads((ROOT / 'data/pricing.json').read_text())
    stale = []
    templates = ROOT / 'templates/pricing'
    for template in sorted(templates.rglob('*')):
        if not template.is_file():
            continue
        target = ROOT / template.relative_to(templates)
        rendered = render(template.read_text(), prices)
        if not target.exists() or target.read_text() != rendered:
            stale.append(str(target.relative_to(ROOT)))
            if not args.check:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(rendered)
    if args.check and stale:
        raise SystemExit('Run python3 scripts/build_pricing.py and commit outputs: ' + ', '.join(stale))
    print('Pricing outputs are current.' if args.check else f'Rendered {len(stale)} files.')

if __name__ == '__main__':
    main()
