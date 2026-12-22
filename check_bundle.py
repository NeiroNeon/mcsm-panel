import re

s = open('bundle-preview.html', encoding='utf-8').read()
scripts = re.findall(r'<script>(.*?)</script>', s, re.S)
print('scripts:', len(scripts))

def check(sc, name):
    i = 0; n = len(sc); line = 1
    stack = []
    instr = None; esc = False
    prev_sig = ''
    while i < n:
        ch = sc[i]
        if ch == '\n': line += 1; i += 1; prev_sig = '\n'; continue
        if ch in ' \t\r': i += 1; continue
        if instr:
            if esc: esc = False
            elif ch == '\\': esc = True
            elif ch == instr: instr = None
            i += 1; continue
        if ch == '/' and i + 1 < n and sc[i+1] == '/':
            while i < n and sc[i] != '\n': i += 1
            continue
        if ch == '/' and i + 1 < n and sc[i+1] == '*':
            i += 2
            while i + 1 < n and not (sc[i] == '*' and sc[i+1] == '/'):
                if sc[i] == '\n': line += 1
                i += 1
            i += 2; continue
        if ch == '/' and (prev_sig in '(,=:[!&|?{};+-*%~^<>' or prev_sig == ''):
            i += 1
            inclass = False
            while i < n:
                c = sc[i]
                if c == '\\': i += 2; continue
                if c == '\n': break
                if c == '[': inclass = True
                elif c == ']': inclass = False
                elif c == '/' and not inclass: break
                i += 1
            i += 1
            while i < n and sc[i].isalpha(): i += 1
            prev_sig = 'r'
            continue
        if ch in '"\'`':
            instr = ch; i += 1; prev_sig = ch; continue
        if ch == '(':
            stack.append(line)
        elif ch == ')':
            if stack: stack.pop()
            else: print(f'{name}: extra ) at line {line}')
        if not ch.isspace(): prev_sig = ch
        i += 1
    if stack:
        print(f'{name}: unclosed ( at lines {stack[:5]}')

for i, sc in enumerate(scripts):
    check(sc, f'script{i}')
print('done')
