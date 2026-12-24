# Весь сайт для bolatbekov.kz: python -X utf8 build_sayt.py assets -> папка s (берёт ../sayt)
#                              после коммита и push: python -X utf8 build_sayt.py loader <хеш> -> loader-s.html для блока T123
# Политика и согласие лежат прямо в блоке Тильды, без ИИН: в публичный репозиторий они не попадают.
import sys, os, re, shutil
D=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(D,'..','sayt'); T=os.path.join(D,'s')
rd=lambda p:open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8',newline='\n').write(s)
def r(s,a,b,n=1):
    assert s.count(a)==n,(a,s.count(a)); return s.replace(a,b)
if sys.argv[1]=='assets':
    if os.path.exists(T): shutil.rmtree(T)
    os.makedirs(T+'/img'); shutil.copytree(S+'/fonts',T+'/fonts')
    h=rd(S+'/index.html'); js=rd(S+'/script.js'); css=rd(S+'/styles.css')
    js=js.replace('src="img/${k}.jpg"','src="${IMGB}${k}.jpg"').replace('`img/${k}.jpg`','`${IMGB}${k}.jpg`')
    js=r(js,"lang === 'kk' ? 'img/cert-kk.webp' : 'img/cert.webp'","IMGB + (lang === 'kk' ? 'cert-kk.webp' : 'cert.webp')")
    js,n=re.subn(r"try \{ h = await \(await fetch\(u\)\)\.text\(\); \} catch \(e\) \{[^}]*\}[^\n]*","h = document.getElementById('d-' + u.replace('.html', '')).textContent;",js); assert n==1
    js=r(js,"    if (e.ctrlKey || e.metaKey || e.shiftKey) return;\n    e.preventDefault();\n    docGo(","    e.preventDefault();\n    docGo(")
    assert "img/" not in js.replace('+\'img/\'','')
    js="document.documentElement.classList.add('js');\nconst IMGB=document.currentScript.src.replace(/[^/]*$/,'')+'img/';\n"+js
    b=re.search(r'<body[^>]*>(.*)</body>',h,re.S).group(1)
    b=r(r(b,'<script src="script.js"></script>',''),'<script src="kz.js"></script>','')
    b=re.sub(r'(src|poster|srcset|href|data-org)="img/',r'\1="@@/img/',b); assert '"img/' not in b
    b=re.sub(r'<!--.*?-->','',b,flags=re.S)
    wr(T+'/body.html',b.strip()); wr(T+'/script.js',js); wr(T+'/styles.css',css.rstrip()+'\n'+rd(S+'/doc.css')); shutil.copy(S+'/kz.js',T)
    use=b+js+css; big=0
    for f in sorted(os.listdir(S+'/img')):
        k=os.path.splitext(f)[0]
        if f in use or re.search(r"POOL\s*=\s*\[[^\]]*['\"]"+re.escape(k)+"['\"]",js) or re.fullmatch(r'[fk]\d',k): shutil.copy(S+'/img/'+f,T+'/img')
        else: print('не беру',f)
    print('МБ',sum(os.path.getsize(os.path.join(a,f)) for a,_,c in os.walk(T) for f in c)/1048576)
else:
    B='https://cdn.jsdelivr.net/gh/Tobi4ka/ebb-hero-assets@'+sys.argv[2]+'/s' if len(sys.argv)<4 else sys.argv[3]
    docs=''
    for n in ('politika','soglasie'):
        m=re.search(r'<main>.*?</main>',rd(S+f'/{n}.html'),re.S).group(0)
        m,k=re.subn(r',(\s|&nbsp;)*ИИН(\s|&nbsp;)*850714400163','',m); assert k==1 and '850714400163' not in m and '</script' not in m
        docs+=f'<script type="text/plain" id="d-{n}">{m}</script>\n'
    ld=(f'<link rel="stylesheet" href="{B}/styles.css">\n{docs}<div id="ebb-root" style="min-height:100vh;background:#BCBCBA"></div>\n'
        f'<script>(async()=>{{const B="{B}",E=document.documentElement;E.classList.add("js");E.lang="ru";const t=await(await fetch(B+"/body.html")).text();'
        'document.getElementById("ebb-root").outerHTML=t.split("@@").join(B);'
        'for(const f of["kz.js","script.js"])await new Promise(ok=>{const s=document.createElement("script");s.src=B+"/"+f;s.onload=ok;document.body.appendChild(s)})})()</script>')
    wr(os.path.join(D,'loader-s.html' if len(sys.argv)<4 else 'test-s.html'),ld); print(len(ld))
