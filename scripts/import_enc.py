#!/usr/bin/env python3
import json, os, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE="https://hadeethenc.com/api/v1"
CACHE="scripts/enc-cache"; os.makedirs(CACHE+"/one",exist_ok=True); os.makedirs(CACHE+"/list",exist_ok=True)
def fetch(url):
    for attempt in range(5):
        try:
            req=urllib.request.Request(url,headers={"User-Agent":"ResalahImport/1.0 (hadeethenc attribution preserved)"})
            with urllib.request.urlopen(req,timeout=60) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:
            if attempt==4: raise
            time.sleep(2**attempt*2)
def cached(path,url):
    if os.path.exists(path):
        with open(path,encoding="utf-8") as f: return json.load(f)
    data=fetch(url)
    with open(path,"w",encoding="utf-8") as f: json.dump(data,f,ensure_ascii=False)
    return data

cats=cached(f"{CACHE}/categories.json",f"{BASE}/categories/list/?language=ar")
print("categories",len(cats),flush=True)
# list all categories (only leaf+all; memberships from every category listing)
def list_cat(c):
    cid=c["id"]; path=f"{CACHE}/list/{cid}.json"
    if os.path.exists(path):
        with open(path,encoding="utf-8") as f: return cid,json.load(f)
    items=[]; page=1
    while True:
        d=fetch(f"{BASE}/hadeeths/list/?language=ar&category_id={cid}&page={page}&per_page=100")
        items+=d.get("data",[])
        if page>=int(d["meta"]["last_page"]): break
        page+=1
    with open(path,"w",encoding="utf-8") as f: json.dump(items,f,ensure_ascii=False)
    return cid,items

membership={}; titles={}
with ThreadPoolExecutor(max_workers=4) as ex:
    futs=[ex.submit(list_cat,c) for c in cats]
    done=0
    for fut in as_completed(futs):
        cid,items=fut.result(); done+=1
        for it in items:
            membership.setdefault(it["id"],[]).append(cid)
            titles[it["id"]]=it.get("title","")
        if done%100==0: print("lists",done,"unique",len(membership),flush=True)
print("unique ids",len(membership),"placements",sum(len(v) for v in membership.values()),flush=True)
with open(f"{CACHE}/membership.json","w",encoding="utf-8") as f: json.dump({"membership":membership,"titles":titles},f,ensure_ascii=False)

def one(hid):
    return hid,cached(f"{CACHE}/one/{hid}.json",f"{BASE}/hadeeths/one/?language=ar&id={hid}")
ids=sorted(membership,key=lambda x:int(x))
done=0; failed=[]
with ThreadPoolExecutor(max_workers=4) as ex:
    futs={ex.submit(one,i):i for i in ids}
    for fut in as_completed(futs):
        try:
            fut.result(); done+=1
        except Exception as e:
            failed.append((futs[fut],str(e)))
        if done%500==0: print("ones",done,"/",len(ids),"failed",len(failed),flush=True)
print("DONE ones",done,"failed",failed[:20],flush=True)
