import {initializeTestEnvironment, assertFails, assertSucceeds} from '@firebase/rules-unit-testing'
import {doc, setDoc, getDoc, deleteDoc} from 'firebase/firestore'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080') throw Error('Local emulator required')
const env = await initializeTestEnvironment({
  projectId:'demo-booking', firestore:{host:'127.0.0.1', port:8080, rules:readFileSync('firestore.rules','utf8')}
})
try {
  const ref = uid => doc(env.authenticatedContext(uid).firestore(),'slots','0900')
  const a = ref('alice'), b = ref('bob')
  await assertFails(setDoc(a,{owner:'bob'}))
  const results = await Promise.allSettled([setDoc(a,{owner:'alice'}),setDoc(b,{owner:'bob'})])
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
  const [winner,other] = results[0].status==='fulfilled' ? [a,b] : [b,a]
  await assertSucceeds(getDoc(winner))
  await assertFails(getDoc(other))
  await assertFails(deleteDoc(other))
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(),'slots','0900')))
} finally {
  await env.cleanup()
}
