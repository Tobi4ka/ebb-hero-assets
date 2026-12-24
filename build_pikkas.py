# Сборка экранов pikkas для bolatbekov.kz: python build_pikkas.py assets  -> копирует файлы
#                                          python build_pikkas.py body <hashA> <hashB> -> body.html и загрузчики
import sys, os, re, shutil
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(D)
MAP={'p3':'pikkas-3','p5':'pikkas-5','p6':'pikkas-6','p3b':'pikkas-3-brend','p5b':'pikkas-5-brend','p6b':'pikkas-6-brend','p3i':'pikkas-3-involve','p5i':'pikkas-5-involve','p6i':'pikkas-6-involve','pe':'pervyy-ekran'}
G='https://cdn.jsdelivr.net/gh/Tobi4ka/ebb-hero-assets@'
mode=sys.argv[1]
ONLY=sys.argv[2:] if mode=='assets' else sys.argv[4:]
for k,src in MAP.items():
    if ONLY and k not in ONLY: continue
    s=os.path.join(R,src); d=os.path.join(D,k)
    if mode=='assets':
        if os.path.exists(d): shutil.rmtree(d)
        os.makedirs(d)
        for sub in ('img','fonts'): shutil.copytree(os.path.join(s,sub),os.path.join(d,sub))
        shutil.copy(os.path.join(s,'styles.css'),d)
        js=open(os.path.join(s,'script.js'),encoding='utf-8').read()
        js=js.replace('src="img/${k}.jpg"','src="${IMGB}${k}.jpg"').replace('`img/${k}.jpg`','`${IMGB}${k}.jpg`')
        assert 'img/' not in js, k
        js="document.documentElement.classList.add('js');\nconst IMGB=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'')+'img/';\n"+js
        open(os.path.join(d,'script.js'),'w',encoding='utf-8').write(js)
    else:
        A,B=sys.argv[2],sys.argv[3]
        h=open(os.path.join(s,'index.html'),encoding='utf-8').read()
        body=re.search(r'<body[^>]*>(.*)</body>',h,re.S).group(1)
        body=body.replace('<script src="script.js"></script>','')
        body=re.sub(r'(src|poster|srcset|href)="img/',lambda m:f'{m.group(1)}="{G}{A}/{k}/img/',body)
        assert '"img/' not in body and 'url(img' not in body, k
        body=re.sub(r'\s+',' ',body).strip()
        open(os.path.join(d,'body.html'),'w',encoding='utf-8').write(body)
        bg={'p3':'#BCBCBA','p5':'#E0E0DE','p6':'#F3F3F1','pe':'#BCBCBA'}[k[:2]]
        ld=(f'<link rel="stylesheet" href="{G}{A}/{k}/styles.css"><div id="ebb-root" style="min-height:100vh;background:{bg}"></div>'
            f'<script>(async()=>{{const G="{G}",r=await fetch(G+"{B}/{k}/body.html");document.getElementById("ebb-root").outerHTML=await r.text();'
            f'const s=document.createElement("script");s.src=G+"{A}/{k}/script.js";document.body.appendChild(s)}})()</script>')
        open(os.path.join(D,f'loader-{k}.html'),'w',encoding='utf-8').write(ld)
print('ok',mode)
