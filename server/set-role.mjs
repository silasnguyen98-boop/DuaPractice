import { createStore } from './store.mjs'

const [email, role] = process.argv.slice(2)
if (!email || !['guest', 'plus', 'student', 'admin'].includes(role)) {
  console.error('Usage: node server/set-role.mjs <email> <guest|plus|student|admin>')
  process.exit(2)
}

const store = createStore(process.env.AUTH_DATABASE_PATH || './data/auth.sqlite')
try {
  let changes
  if(role==='student'){
    const account=store.db.prepare('SELECT id FROM users WHERE lower(email)=lower(?)').get(email)
    if(account){
      const result=store.updateUserRole(account.id,role)
      if(result.error)throw new Error(result.error)
      changes=1
    }else changes=0
  }else changes=store.setRole(email,role)
  if (!changes) {
    console.error('No account found for that email.')
    process.exitCode = 1
  } else {
    console.log(`Updated ${email} role to ${role}.`)
  }
} finally {
  store.close()
}