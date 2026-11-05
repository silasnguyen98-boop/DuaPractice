import {getBankingCourse} from './sqlBankingCourses'
import creditFixtures from './sqlCreditData.json' with {type:'json'}
import creditSchema from './sqlCreditSchema.json' with {type:'json'}
import retailBankingFixtures from './sqlRetailBankingData.json' with {type:'json'}
import retailBankingSchema from './sqlRetailBankingSchema.json' with {type:'json'}
import productFixtures from './sqlProductData.json' with {type:'json'}
import productSchema from './sqlProductSchema.json' with {type:'json'}
import marketingFixtures from './sqlMarketingData.json' with {type:'json'}
import marketingSchema from './sqlMarketingSchema.json' with {type:'json'}
import advancedFixtures from './sqlAdvancedData.json' with { type: 'json' }
import { sqlTables, sqlFixtures, type SqlLesson } from './sqlLessons'
const relations = [
  { tables: ['Customers','Orders'], text: 'Customers.CustomerID → Orders.CustomerID (có khóa thiếu/không khớp để luyện OUTER JOIN)' },
  { tables: ['Orders','OrderItems'], text: 'Orders.OrderID → OrderItems.OrderID (một đơn có nhiều dòng chi tiết)' },
  { tables: ['Products','OrderItems'], text: 'Products.ProductID → OrderItems.ProductID' },
  { tables: ['Regions','Customers'], text: 'Regions.RegionID → Customers.Region' },
]
export function getSqlDataset(lesson: SqlLesson) {
  const banking=getBankingCourse(lesson.datasetId)
  if(banking)return {id:banking.datasetId,title:'Bộ dữ liệu '+banking.subject+' · 9 bảng',tables:banking.fixtures[0].tables,relations:banking.schema.relations,units:banking.schema.conventions}
  if(lesson.datasetId==='credit')return {id:'credit',title:'Bộ dữ liệu Credit Analytics · 9 bảng',tables:creditFixtures[0].tables,relations:creditSchema.relations,units:creditSchema.conventions}
  if(lesson.datasetId==='retail-banking')return {id:'retail-banking',title:'Bộ dữ liệu Retail Banking · 8 bảng',tables:retailBankingFixtures[0].tables,relations:retailBankingSchema.relations,units:retailBankingSchema.conventions}
  if(lesson.datasetId==='product')return {id:'product',title:'Bộ dữ liệu Product Analytics · 9 bảng',tables:productFixtures[0].tables,relations:productSchema.relations,units:productSchema.conventions}
  if(lesson.datasetId==='marketing')return {id:'marketing',title:'Bộ dữ liệu Marketing · 11 bảng',tables:marketingFixtures[0].tables,relations:marketingSchema.relations,units:marketingSchema.conventions}
  const source = lesson.engine === 'sqlserver' ? advancedFixtures[0].tables : sqlTables
  const names = lesson.tables ?? source.map(table => table.name)
  const tables = source.filter(table => names.includes(table.name))
  return { id: (lesson.engine ?? 'sqlite') + names.join('-'), title: lesson.engine === 'sqlserver' ? 'Dữ liệu SQL nâng cao · sandbox' : 'Dữ liệu bán hàng · SQL Cơ bản', tables,
    relations: relations.filter(relation => relation.tables.every(name => names.includes(name))).map(relation => relation.text),
    units: (lesson.engine === 'sqlserver' ? 'Salary, Balance và các cột quý: VND; Stock: số lượng. ' : '') + 'Price, Cost, Revenue, UnitPrice: VND. Discount: tỷ lệ (0.1 = 10%). Ngày: YYYY-MM-DD. Status: Paid, Cancelled, Pending. Revenue là doanh thu đầu đơn; không tự trừ Discount lần nữa.' }
}
export function getSqlFixtures(lesson: SqlLesson) {
  const names = getSqlDataset(lesson).tables.map(table => table.name)
  return (getBankingCourse(lesson.datasetId)?.fixtures??(lesson.datasetId==='credit'?creditFixtures:lesson.datasetId==='retail-banking'?retailBankingFixtures:lesson.datasetId==='product'?productFixtures:lesson.datasetId==='marketing'?marketingFixtures:lesson.engine === 'sqlserver' ? advancedFixtures : sqlFixtures)).map(fixture => ({ ...fixture, tables: fixture.tables.filter(table => names.includes(table.name)) }))
}
const schemaCache = new Map<string, Record<string,string[]>>()
export function getSqlSchema(lesson: SqlLesson) {
  const dataset = getSqlDataset(lesson)
  if (!schemaCache.has(dataset.id)) schemaCache.set(dataset.id,Object.fromEntries(dataset.tables.map(table => [table.name,table.columns])))
  return schemaCache.get(dataset.id)!
}
