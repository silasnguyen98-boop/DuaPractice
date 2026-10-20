import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createStore} from './store.mjs'
import {validateResource} from './resource-model.mjs'

test('guide migration preserves existing resources and accepts new guide links after restart', () => {
  const dir = mkdtempSync(join(tmpdir(), 'guide-migration-')), file = join(dir, 'auth.sqlite')
  const db = new DatabaseSync(file)
  db.exec(`CREATE TABLE resources (id TEXT PRIMARY KEY,title TEXT,description TEXT,category TEXT CHECK(category IN ('dataset','cheatsheet','book','other')),source TEXT,view_url TEXT,download_url TEXT,visible INTEGER,sort_order INTEGER,created_at INTEGER,updated_at INTEGER);
    INSERT INTO resources VALUES('existing','Saved book','Keep description','book','Author','https://example.org/book','',0,3,123,456)`)
  db.close()
  let store = createStore(file)
  try {
    const old = store.listResources({admin:true}).resources[0]
    assert.deepEqual(old, {id:'existing',title:'Saved book',description:'Keep description',category:'book',source:'Author',viewUrl:'https://example.org/book',downloadUrl:'',visible:false,sortOrder:3,createdAt:123,updatedAt:456})
    const value = validateResource({title:'New guide',description:'Steps',category:'guide',source:'DUA Edu',viewUrl:'https://example.org/guide',downloadUrl:'',visible:true,sortOrder:0})
    const id = store.saveResource(value)
    store.close(); store = createStore(file)
    assert.equal(store.listResources({admin:true}).total, 2)
    assert.equal(store.listResources({category:'guide'}).resources[0].id, id)
    assert.deepEqual(store.listResources({category:'book',admin:true}).resources[0], old)
    assert.ok(store.db.prepare("SELECT name FROM sqlite_master WHERE name='resources_listing'").get())
  } finally {store.close(); rmSync(dir,{recursive:true,force:true})}
})
