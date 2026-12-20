import copy
import json
import tempfile
import unittest
from pathlib import Path
import sync

class ArchiveTest(unittest.TestCase):
    def setUp(self):
        self.db=sync.connect(':memory:')
        # Original synthetic test data, not a copied Scripture Central article.
        self.item={'series':'knowhy','number':1,'title':'Fixture only',
          'url':'https://scripturecentral.org/knowhy/test-fixture',
          'permission':{'translateAndRedistribute':True,'reference':'synthetic test fixture'},
          'blocks':[{'id':'p1','type':'paragraph','en':'Test paragraph.'}]}
    def translated(self, source):
        return {'titleKo':'검사 자료','blocks':[{'id':b['id'],'ko':b.get('officialKo','검사 문단.')} for b in source['blocks']]}
    def test_idempotent_and_revision_history(self):
        self.assertEqual(sync.ingest(self.db,[self.item]),1)
        self.assertEqual(sync.ingest(self.db,[self.item]),0)
        self.item['blocks'][0]['en']='Changed fixture.'
        self.assertEqual(sync.ingest(self.db,[self.item]),1)
        self.assertEqual(self.db.execute('select count(*) from revisions').fetchone()[0],2)
    def test_failed_update_retains_old_publication_and_retries(self):
        sync.ingest(self.db,[self.item]);sync.translate_pending(self.db,self.translated)
        self.item['title']='Changed fixture';sync.ingest(self.db,[self.item])
        def fail(_): raise TimeoutError()
        self.assertEqual(sync.translate_pending(self.db,fail)['failed'],1)
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/'published.json';sync.publish(self.db,path)
            self.assertEqual(json.loads(path.read_text(encoding='utf-8'))['articles'][0]['title'],'Fixture only')
        self.assertEqual(sync.translate_pending(self.db,self.translated)['draft'],1)
    def test_approval_requires_exact_revision(self):
        sync.ingest(self.db,[self.item]);sync.translate_pending(self.db,self.translated)
        digest=self.db.execute('select digest from revisions').fetchone()[0]
        sync.approve(self.db,'knowhy',1,digest)
        self.assertEqual(self.db.execute('select status from revisions').fetchone()[0],'reviewed')
        with self.assertRaises(ValueError):sync.approve(self.db,'knowhy',1,'unknown')
    def test_official_scripture_cannot_be_retranslated(self):
        self.item['blocks']=[{'id':'s1','type':'scripture','en':'Synthetic quotation',
          'officialKo':'검사 전용 문자열','officialUrl':'https://www.churchofjesuschrist.org/study/scriptures?lang=kor'}]
        sync.source_check(self.item)
        bad=self.translated(self.item);bad['blocks'][0]['ko']='Changed'
        with self.assertRaises(ValueError):sync.validate_translation(self.item,bad)
    def test_permission_and_complete_feed_validation(self):
        bad=copy.deepcopy(self.item);bad['number']=2;bad['permission']={}
        with self.assertRaises(ValueError):sync.ingest(self.db,[self.item,bad])
        self.assertEqual(self.db.execute('select count(*) from revisions').fetchone()[0],0)
    def test_missing_paragraph_rejected(self):
        with self.assertRaises(ValueError):sync.validate_translation(self.item,{'titleKo':'제목','blocks':[]})
    def test_table_geometry_and_image_credit_preserved(self):
        self.item['blocks']=[{'id':'t','type':'table','en':'Test table','rows':[[{'en':'Test','colspan':2,'header':True}]]},
          {'id':'i','type':'image','src':'media/test.png','altEn':'Test','captionEn':'Caption','credit':'Original test fixture'}]
        sync.source_check(self.item)
        result={'titleKo':'검사','blocks':[{'id':'t','ko':'검사 표','rows':[[{'ko':'검사'}]]},{'id':'i','altKo':'검사','captionKo':'설명'}]}
        sync.validate_translation(self.item,result)
        table=sync.translated_block(self.item['blocks'][0],result['blocks'][0])
        self.assertEqual(table['rows'][0][0]['colspan'],2)
        self.assertEqual(sync.translated_block(self.item['blocks'][1],result['blocks'][1])['credit'],'Original test fixture')
        result['blocks'][0]['rows']=[]
        with self.assertRaises(ValueError):sync.validate_translation(self.item,result)

if __name__=='__main__': unittest.main()
