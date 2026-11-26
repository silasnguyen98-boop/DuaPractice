import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'./tests',testMatch:['team-battle.spec.ts','team-engagement.spec.ts','team-leaderboard.spec.ts'],workers:1,timeout:30000,
 use:{baseURL:'http://localhost:4176',headless:true,trace:'retain-on-failure'},
 webServer:{command:`"${process.execPath}" scripts/preview-team-battle-local.mjs`,env:{LOCAL_BATTLE_PORT:'4176'},url:'http://localhost:4176/team-battle',reuseExistingServer:false},
})
