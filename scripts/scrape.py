import re, json, html, sys, urllib.request, concurrent.futures as cf
from html.parser import HTMLParser
BASE='https://www.3bridges.org.uk'
UA={'User-Agent':'Mozilla/5.0 (site redesign preview)'}
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read().decode('utf-8','replace')
CATS=[("watch","Watch Videos","watch-videos-test"),("stories","Listen to Stories","listen-to-stories"),
("books","Read Books","read-books"),("health","Health & Wellness","health-wellness"),("growth","Inner Growth","innergrowth"),
("audiobooks","Audiobooks","audiobooks"),("civilization","Rethinking Civilization","civilization-reflection1"),
("meaning","Meaning of Life","meaning-of-life"),("people","People & Their Times","people-their-times"),
("science","Science & the Unknown","science-the-unknown"),("music","Song & Music","songs"),("features","Features","features")]
post_cats={}; order=[]
for key,name,slug in CATS:
    h=get(f'{BASE}/blog/categories/{slug}')
    for s in dict.fromkeys(re.findall(r'href="https://www\.3bridges\.org\.uk/post/([^"?#]+)"',h)):
        post_cats.setdefault(s,[]).append(key)
        if s not in order: order.append(s)
EXTRA={'lily-lotus-porridge-set-with-rice-dates-%E5%AE%89%E5%BF%83%E7%99%BE%E5%90%88%E8%8E%B2%E5%AD%90%E7%B2%A5':['health']}
for s_,c_ in EXTRA.items():
    if s_ not in post_cats: post_cats[s_]=c_; order.append(s_)
class Body(HTMLParser):
    def __init__(s): super().__init__(); s.depth=0; s.cur=None; s.buf=''; s.out=[]
    def handle_starttag(s,t,a):
        if t=='article': s.depth+=1
        if s.depth and t in('p','h2','h3','li','blockquote') and s.cur is None: s.cur=t; s.buf=''
    def handle_endtag(s,t):
        if s.depth and t==s.cur:
            txt=re.sub(r'\s+',' ',s.buf).strip()
            if txt: s.out.append([s.cur,txt])
            s.cur=None
        if t=='article': s.depth-=1
    def handle_data(s,d):
        if s.cur: s.buf+=d
def meta(h,p):
    m=re.search(r'<meta[^>]+property="'+p+r'"[^>]+content="([^"]*)"',h); return html.unescape(m.group(1)) if m else ''
def one(slug):
    try: h=get(f'{BASE}/post/{slug}')
    except Exception as e: return slug,None
    b=Body(); b.feed(h)
    catnames={n for _,n,_ in CATS}
    body=[x for x in b.out if not (x[0]=='li' and x[1] in catnames)][:60]
    img=meta(h,'og:image')
    wh=re.search(r'/v1/fill/w_(\d+),h_(\d+),',img or '')
    iw,ih=(int(wh.group(1)),int(wh.group(2))) if wh else (16,9)
    img=re.sub(r'/v1/fill/w_\d+,h_\d+,','/v1/fill/w_1200,h_675,',img) if img else ''
    m=re.search(r'"datePublished":"([^"]+)"',h)
    rt=re.search(r'(\d+) min read',h)
    v=re.search(r'video\.wixstatic\.com/video/(\w+)/(\w+)/mp4/file\.mp4',h)
    yt=re.search(r'youtube\.com/embed/([\w-]{11})',h)
    title=meta(h,'og:title') or slug
    title=re.sub(r'\s*\|\s*FTL English\s*$','',title)
    return slug,dict(slug=slug,title=title,desc=meta(h,'og:description'),img=img,date=(m.group(1)[:10] if m else ''),
        min=int(rt.group(1)) if rt else None,video=(f'https://video.wixstatic.com/video/{v.group(1)}/720p/mp4/file.mp4' if v else ''),
        yt=yt.group(1) if yt else '',iw=iw,ih=ih,body=body)
posts=[]
with cf.ThreadPoolExecutor(8) as ex:
    res=dict(ex.map(one,order))
for s in order:
    p=res.get(s)
    if p: p['cats']=post_cats[s]; posts.append(p)
posts.sort(key=lambda p:p['date'],reverse=True)
cats=[dict(key=k,name=n,src=f'{BASE}/blog/categories/{sl}') for k,n,sl in CATS]
out=sys.argv[1]
open(out,'w').write('// Snapshot of 3bridges.org.uk posts, scraped for the redesign preview.\nwindow.FTL = '+json.dumps(dict(cats=cats,posts=posts),ensure_ascii=False,indent=0)+';\n')
print(len(posts),'posts;', sum(1 for p in posts if p['video']),'videos;', sum(1 for p in posts if p['yt']),'yt;', sum(1 for p in posts if not p['img']),'no img')
