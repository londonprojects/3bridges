#!/usr/bin/env python3
"""Give every static text block inside <main> a data-edit="page.N" key, so editors can retype it
with "Edit site". Safe to run again: existing keys are kept and new ones continue the numbering.
Skips text that already has an English/中文 key (data-i18n…), elements with an id (page scripts
fill those in), forms and blocks that contain other blocks or styled elements.
Usage: python3 scripts/add-edit-keys.py *.html"""
import re, sys
from html.parser import HTMLParser

TEXT_TAGS = {'h1', 'h2', 'h3', 'h4', 'h5', 'p', 'li', 'blockquote', 'figcaption', 'dt', 'dd', 'td', 'th', 'summary', 'label'}
INLINE_OK = {'em', 'i', 'strong', 'b', 'br', 'a', 'small'}
VOID = {'br', 'img', 'input', 'meta', 'link', 'hr', 'source', 'wbr', 'area', 'col', 'embed', 'param', 'track'}


class Node:
    def __init__(self, tag, attrs, start, parent):
        self.tag, self.attrs, self.start, self.parent = tag, dict(attrs), start, parent
        self.children, self.text = [], ''


class Tree(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=True)
        self.lines = [0]
        for m in re.finditer('\n', src):
            self.lines.append(m.end())
        self.root = Node('#root', [], 0, None)
        self.cur = self.root
        self.feed(src)

    def off(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.off(), self.cur)
        self.cur.children.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(Node(tag, attrs, self.off(), self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is not self.root:
            self.cur = n.parent

    def handle_data(self, data):
        n = self.cur
        while n:
            n.text += data
            n = n.parent


def walk(n):
    yield n
    for c in n.children:
        yield from walk(c)


def keyed(n):
    return any(k.startswith('data-i18n') or k == 'data-edit' or k == 'data-noedit' for k in n.attrs)


def plain_inline(n):
    """Only simple inline markup inside (what the server keeps when saving)."""
    for c in walk(n):
        if c is n:
            continue
        if c.tag not in INLINE_OK or 'class' in c.attrs or 'id' in c.attrs or keyed(c):
            return False
    return True


def process(path):
    src = open(path, encoding='utf-8').read()
    page = re.sub(r'\.html$', '', path.split('/')[-1])
    tree = Tree(src)
    mains = [n for n in walk(tree.root) if n.tag == 'main']
    if not mains:
        return 0
    used = [int(m) for m in re.findall(r'data-edit="%s\.(\d+)"' % re.escape(page), src)]
    nxt = max(used, default=0) + 1
    picks = []
    for n in walk(mains[0]):
        if n.tag not in TEXT_TAGS or keyed(n) or 'id' in n.attrs or not n.text.strip():
            continue
        if any(keyed(a) or a.tag in ('script', 'template', 'form') for a in ancestors(n)):
            continue
        if not plain_inline(n):
            continue
        picks.append(n)
    out = src
    # number in reading order, insert from the end so offsets stay right
    keys = {}
    for n in picks:
        keys[n] = f'{page}.{nxt}'
        nxt += 1
    for n in sorted(picks, key=lambda n: n.start, reverse=True):
        at = n.start + 1 + len(n.tag)
        out = out[:at] + f' data-edit="{keys[n]}"' + out[at:]
    if picks:
        open(path, 'w', encoding='utf-8').write(out)
    return len(picks)


def ancestors(n):
    a = n.parent
    while a:
        yield a
        a = a.parent


if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(p, process(p))
