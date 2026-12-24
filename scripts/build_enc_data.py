#!/usr/bin/env python3
import json, os, collections, datetime
CACHE="scripts/enc-cache"; OUT="src/data/enc"; os.makedirs(OUT,exist_ok=True)
cats=json.load(open(f"{CACHE}/categories.json",encoding="utf-8"))
mem=json.load(open(f"{CACHE}/membership.json",encoding="utf-8"))
membership,titles=mem["membership"],mem["titles"]
grades=collections.Counter(); excluded=[]; items=[]; details={}
for hid in sorted(membership,key=int):
    d=json.load(open(f"{CACHE}/one/{hid}.json",encoding="utf-8"))
    grade=(d.get("grade") or "").strip(); grades[grade]+=1
    text=(d.get("hadeeth") or "").strip()
    ok_grade = ("ضعيف" not in grade) and any(w in grade for w in ("صحيح","صحيحة","صحيحان","حسن","تصحيح","صححه"))
    if not ok_grade or not text:
        excluded.append({"id":hid,"grade":grade,"reason":"grade" if not ok_grade else "empty"})
        continue
    leaf=[str(c) for c in d.get("categories",[])] or membership[hid]
    items.append({"id":hid,"title":d.get("title") or titles.get(hid,""),"grade":grade,"cats":leaf})
    details[hid]={
        "text":d["hadeeth"],"attribution":d.get("attribution",""),"grade":grade,
        "explanation":d.get("explanation",""),"benefits":d.get("hints",[]),
        "words":d.get("words_meanings",[]),"reference":d.get("reference",""),
    }
meta={
 "source":"موسوعة الأحاديث النبوية hadeethenc.com",
 "importedAt":datetime.date.today().isoformat(),
 "categories":len(cats),"placements":sum(len(v) for v in membership.values()),
 "unique":len(items),"grades":dict(grades),"excluded":excluded,
}
json.dump(cats,open(f"{OUT}/categories.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
json.dump({"meta":meta,"items":items},open(f"{OUT}/index.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
json.dump(details,open(f"{OUT}/details.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print(json.dumps(meta,ensure_ascii=False,indent=1))
for f in sorted(os.listdir(OUT)): print(f,os.path.getsize(f"{OUT}/{f}"))
