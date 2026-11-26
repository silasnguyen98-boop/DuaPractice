import contextlib,importlib.util,io,unittest
from unittest.mock import patch
from pathlib import Path
spec=importlib.util.spec_from_file_location('sync',Path(__file__).with_name('sync-clock-https.py'));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class ClockTests(unittest.TestCase):
 def run_case(self,remote,now,check=False,disagree=False):
  def sample(url):return {'source':url,'remote':remote+(m.SOURCES.index(url)*100 if disagree else 0),'at':1000}
  with patch.object(m,'sample',side_effect=sample),patch.object(m.time,'monotonic',return_value=1000),patch.object(m.time,'time',return_value=now),patch.object(m.time,'clock_settime') as write,patch.object(m.sys,'argv',['sync']+(['--check'] if check else [])),contextlib.redirect_stdout(io.StringIO()):
   result=m.main();return result,write.call_count
 def test_forward_quorum(self):self.assertEqual(self.run_case(2000,1000),(0,1))
 def test_small_offset(self):self.assertEqual(self.run_case(1001,1000),(0,0))
 def test_check_only(self):self.assertEqual(self.run_case(2000,1000,True),(0,0))
 def test_disagreement(self):self.assertEqual(self.run_case(2000,1000,disagree=True),(1,0))
 def test_never_step_back(self):self.assertEqual(self.run_case(1000,2000),(1,0))
unittest.main()
