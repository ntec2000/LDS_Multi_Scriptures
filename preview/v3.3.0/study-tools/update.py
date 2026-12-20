"""One update cycle; run after the authorized provider exports feed.json."""
import argparse
import json
from pathlib import Path
import sync

p=argparse.ArgumentParser()
p.add_argument('feed')
p.add_argument('--db',default='study.sqlite')
p.add_argument('--output',default='published.json')
p.add_argument('--limit',type=int,default=10)
a=p.parse_args()
db=sync.connect(a.db)
print({'newRevisions':sync.ingest(db,json.loads(Path(a.feed).read_text(encoding='utf-8')))})
print(sync.translate_pending(db,limit=a.limit))
print(sync.publish(db,a.output))
