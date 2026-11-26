import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'./tests',testMatch:'answer-access.spec.ts',workers:1,timeout:45000,
 use:{baseURL:'http://localhost:4178',headless:true,trace:'retain-on-failure'},
 webServer:{command:`"${process.execPath}" scripts/preview-answers-local.mjs`,env:{LOCAL_ANSWERS_PORT:'4178'},url:'http://localhost:4178/practice/sql',reuseExistingServer:false},
})
