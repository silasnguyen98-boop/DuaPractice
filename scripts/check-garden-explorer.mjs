import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import ts from 'typescript'
const source=await readFile(new URL('../src/gardenAnimalNavigation.ts',import.meta.url),'utf8')
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}})
const {createFarmNavigation}=await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
const nav=createFarmNavigation({width:600,height:450,animalWidth:40,animalHeight:48,obstacles:[{left:250,top:130,right:350,bottom:280}]})
const start={x:100,y:220},destination={x:500,y:220},route=nav.route(start,destination)
assert.ok(route.length>1,'Route must walk around the plot, not through it')
let current=start
for(const next of route){assert.ok(nav.clear(current,next),'Every segment must clear pet-sized obstacles');current=next}
assert.deepEqual(current,destination)
assert.deepEqual(nav.route({x:100,y:350},{x:500,y:350}),[{x:500,y:350}])
assert.deepEqual(nav.route({x:300,y:200},destination),[],'Starting inside a blocked object must not teleport through it')
const nearObject=nav.route(start,{x:300,y:200})
assert.ok(nearObject.length>0)
assert.ok(nav.clear(nearObject.at(-1),nearObject.at(-1)),'A blocked destination stops at a safe reachable point')
assert.deepEqual(createFarmNavigation({width:200,height:200,animalWidth:40,animalHeight:48,obstacles:[{left:0,top:0,right:200,bottom:200}]}).route({x:70,y:70},{x:150,y:150}),[])
console.log('PASS: direct travel, obstacle detour with pet clearance, blocked start/destination, completely blocked map.')

const ground=createFarmNavigation({width:600,height:450,animalWidth:40,animalHeight:84,groundTop:144,obstacles:[]})
assert.ok(ground.points.every(p=>p.y>=236),'Entire companion stays below the sky/grass boundary')
assert.equal(ground.clear({x:300,y:250},{x:300,y:100}),false,'Keyboard movement cannot cross the horizon')
const edge=ground.route({x:300,y:350},{x:300,y:10})
assert.ok(edge.length>0&&edge.every(p=>p.y>=236),'A sky click routes only to reachable ground')
console.log('PASS: sky clicks, route points and keyboard segments cannot enter sky.')
const routeSource=await readFile(new URL('../src/routeModel.ts',import.meta.url),'utf8')
const compiled=ts.transpileModule(routeSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
const {parseRoute,routePath}=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`)
for(const path of ['/pet-room','/pet-room/','/tiem-tra-dua','/tiem-tra-dua/']){
 assert.equal(parseRoute(path).section,'pet-room')
 assert.equal(routePath(parseRoute(path)),'/tiem-tra-dua')
}
console.log('PASS: old and new tea-room routes resolve to the canonical public URL.')
