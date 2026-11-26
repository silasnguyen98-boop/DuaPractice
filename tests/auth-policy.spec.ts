import { test, expect } from '@playwright/test'
import { canUseAction, routeAccess } from '../src/authPolicy'
import { parseRoute } from '../src/routeModel'

for (const path of ['/practice/python', '/practice/sql']) test(`basic practice requires login and allows guests: ${path}`, () => {
  const action = routeAccess(parseRoute(path))!
  expect(action).toBe('basic-practice')
  expect(canUseAction(null, action)).toBe(false)
  for (const role of ['guest', 'student', 'admin']) expect(canUseAction({ role }, action)).toBe(true)
})
for (const path of ['/practice/python-thinking', '/practice/python-data-analyst', '/practice/python-visualization', '/practice/sql-advanced']) test(`other practice still requires enrollment: ${path}`, () => {
  const action = routeAccess(parseRoute(path))!
  expect(action).toBe('practice')
  expect(canUseAction({ role: 'guest' }, action)).toBe(false)
  expect(canUseAction({ role: 'student' }, action)).toBe(true)
})

test('written solutions require Plus or above unless a lesson purchase is checked by the server',()=>{
 expect(canUseAction({role:'guest'},'view-answer')).toBe(false)
 for(const role of ['plus','student','admin'])expect(canUseAction({role},'view-answer')).toBe(true)
})
