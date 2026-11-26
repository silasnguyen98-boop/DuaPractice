/* Python execution stays in a disposable worker, separate from the page UI. */
let runtime;
let workDir;
self.onmessage = async ({data}) => {
 const {id,code,workbook,downloadOnly}=data;
 try {
  if(!runtime){
   self.postMessage({id,status:'Đang tải Python, pandas và openpyxl…'});
   importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
   runtime=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});
   await runtime.loadPackage(['pandas','micropip']);
   await runtime.runPythonAsync('import micropip\nawait micropip.install("openpyxl==3.1.5")');
   const response=await fetch('/excel-labs/runtime.py');if(!response.ok)throw new Error('Không tải được môi trường Excel.');
   await runtime.runPythonAsync(await response.text());
  }
  self.postMessage({id,status:'running'});
  let stdout='',stderr='';
  const append=(key,text)=>{if(key==='out')stdout=(stdout+text+'\n').slice(-40000);else stderr=(stderr+text+'\n').slice(-10000)};
  runtime.setStdout({batched:text=>append('out',text)});runtime.setStderr({batched:text=>append('err',text)});
  workDir='/work_'+id;runtime.FS.mkdir(workDir);runtime.FS.chdir(workDir);
  runtime.globals.set('_lab_spec_json',JSON.stringify(workbook));runtime.globals.set('_lab_code',code);
  if(downloadOnly)await runtime.runPythonAsync('prepare_workbook(json.loads(_lab_spec_json))');
  const result=downloadOnly?null:JSON.parse(await runtime.runPythonAsync('json.dumps(execute_exercise(_lab_code, json.loads(_lab_spec_json)), ensure_ascii=False)'));
  const filename=downloadOnly?'sales.xlsx':'report.xlsx';
  let file=null;
  if(runtime.FS.analyzePath(filename).exists){const bytes=runtime.FS.readFile(filename);if(bytes.length>10000000)throw new Error('File đầu ra vượt 10 MB.');file={name:filename,bytes}}
  self.postMessage({id,result,stdout,stderr,file},file?[file.bytes.buffer]:[]);
 }catch(e){self.postMessage({id,error:String(e?.message??e)})}
 finally{if(runtime&&workDir){try{runtime.FS.chdir('/');for(const name of runtime.FS.readdir(workDir)){if(name!=='.'&&name!=='..')runtime.FS.unlink(workDir+'/'+name)}runtime.FS.rmdir(workDir)}catch{/* A stopped worker discards its filesystem. */}workDir=null}}
};
