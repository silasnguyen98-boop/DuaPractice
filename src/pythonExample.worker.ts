type Runtime = {
  loadPackagesFromImports: (code: string) => Promise<void>
  loadPackage: (packages: string[]) => Promise<void>
  runPythonAsync: (code: string) => Promise<unknown>
  setStdout: (options: { batched: (text: string) => void }) => void
  setStderr: (options: { batched: (text: string) => void }) => void
}
const workerScope = globalThis as unknown as {
  importScripts: (url: string) => void
  loadPyodide: (options: { indexURL: string }) => Promise<Runtime>
  postMessage: (message: unknown) => void
  onmessage: ((event: MessageEvent<string>) => void) | null
}
let runtime: Promise<Runtime> | undefined
workerScope.onmessage = async event => {
  const lines: string[] = []
  try {
    workerScope.postMessage({ status: 'Đang chuẩn bị Python...' })
    if (!runtime) {
      workerScope.importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js')
      runtime = workerScope.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/' }).catch(error => { runtime = undefined; throw error })
    }
    const py = await runtime
    const code = event.data
    workerScope.postMessage({ status: 'Đang tải thư viện và chạy code...' })
    if (/(?:^|\n)\s*(?:import\s+seaborn\b|from\s+seaborn\b)/.test(code)) {
      await py.loadPackage(['micropip', 'numpy', 'pandas', 'scipy', 'matplotlib'])
      const wheel = new URL('/python-wheels/seaborn-0.13.2-py3-none-any.whl', globalThis.location.origin).href
      await py.runPythonAsync(`import micropip\nawait micropip.install(${JSON.stringify(wheel)}, deps=False)`)
    }
    if (/(?:^|\n)\s*(?:import\s+openpyxl\b|from\s+openpyxl\b)/.test(code)) {
      await py.loadPackage(['micropip'])
      const wheels = ['et_xmlfile-2.0.0-py3-none-any.whl', 'openpyxl-3.1.5-py2.py3-none-any.whl'].map(name => new URL('/python-wheels/' + name, globalThis.location.origin).href)
      await py.runPythonAsync(`import micropip\nawait micropip.install(${JSON.stringify(wheels)}, deps=False)`)
    }
    const hasInteractivePlots = /(?:^|\n)\s*(?:import\s+plotly\b|from\s+plotly\b)/.test(code)
    if (hasInteractivePlots) {
      await py.loadPackage(['micropip', 'numpy', 'pandas'])
      const wheels = ['packaging-24.2-py3-none-any.whl', 'tenacity-9.0.0-py3-none-any.whl', 'plotly-5.24.1-py3-none-any.whl'].map(name => new URL('/python-wheels/' + name, globalThis.location.origin).href)
      await py.runPythonAsync(`import micropip\nawait micropip.install(${JSON.stringify(wheels)}, deps=False)`)
    }
    await py.loadPackagesFromImports(code)
    const hasPlots = /(?:^|\n)\s*(?:import\s+matplotlib|from\s+matplotlib)/.test(code)
    if (hasPlots) {
      await py.loadPackage(['matplotlib'])
      await py.runPythonAsync('import matplotlib\nmatplotlib.use("Agg")\nimport matplotlib.pyplot as __example_plt\n__example_plt.close("all")')
    }
    py.setStdout({ batched: text => lines.push(text) })
    py.setStderr({ batched: text => lines.push(text) })
    await py.runPythonAsync(`__example_scope = {"__name__": "__main__"}\nexec(compile(${JSON.stringify(code)}, "example.py", "exec"), __example_scope)`)
    let plots: string[] = []
    if (hasPlots) {
      const output = await py.runPythonAsync(`
import io as __example_io, base64 as __example_base64, json as __example_json
__example_images = []
for __example_number in __example_plt.get_fignums():
    __example_buffer = __example_io.BytesIO()
    __example_plt.figure(__example_number).savefig(__example_buffer, format="png", bbox_inches="tight", dpi=120)
    __example_images.append(__example_base64.b64encode(__example_buffer.getvalue()).decode("ascii"))
__example_json.dumps(__example_images)
`)
      plots = JSON.parse(String(output)) as string[]
    }
    let interactivePlots: string[] = []
    if (hasInteractivePlots) {
      const html = await py.runPythonAsync(`
import json as __example_json
from plotly.graph_objs import Figure as __example_Figure
__example_figures = {id(value): value for value in __example_scope.values() if isinstance(value, __example_Figure)}
__example_json.dumps([figure.to_html(full_html=True, include_plotlyjs="cdn", config={"responsive": True}) for figure in __example_figures.values()])
`)
      interactivePlots = JSON.parse(String(html)) as string[]
    }
    workerScope.postMessage({ interactivePlots, output: lines.join('\n') || 'Code đã chạy. Dùng print() để hiển thị giá trị.', plots })
  } catch (error) { workerScope.postMessage({ error: error instanceof Error ? error.message : String(error), output: lines.join('\n') }) }
}
