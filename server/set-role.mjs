import { createStore } from './store.mjs'

const [email, role] = process.argv.slice(2)
if (!email || !['guest', 'student', 'admin'].includes(role)) {
  console.error('Usage: node server/set-role.mjs <email> <guest|student|admin>')
  process.exit(2)
}

const store = createStore(process.env.AUTH_DATABASE_PATH || './data/auth.sqlite')
try {
  const changes = store.setRole(email, role)
  if (!changes) {
    console.error('No account found for that email.')
    process.exitCode = 1
  } else {
    console.log(`Updated ${email} role to ${role}.`)
  }
} finally {
  store.close()
}