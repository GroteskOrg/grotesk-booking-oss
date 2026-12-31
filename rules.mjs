import {initializeTestEnvironment, assertFails, assertSucceeds} from '@firebase/rules-unit-testing'
import {doc, setDoc, getDoc, deleteDoc, writeBatch} from 'firebase/firestore'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080') throw Error('Local emulator required')
const env = await initializeTestEnvironment({
  projectId:'demo-booking', firestore:{host:'127.0.0.1', port:8080, rules:readFileSync('firestore.rules','utf8')}
})
try {
  const account = uid => env.authenticatedContext(uid).firestore()
  const a = account('alice'), b = account('bob')
  const slot = db => doc(db,'slots','0900')
  const busy = db => doc(db,'busy','0900')
  const reserve = (db,owner) => writeBatch(db).set(slot(db),{owner}).set(busy(db),{taken:true}).commit()
  const release = db => writeBatch(db).delete(slot(db)).delete(busy(db)).commit()
  await assertFails(reserve(a,'bob'))
  await assertFails(setDoc(slot(a),{owner:'alice'}))
  await assertFails(setDoc(busy(a),{taken:true}))
  const results = await Promise.allSettled([reserve(a,'alice'),reserve(b,'bob')])
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
  const [winner,other] = results[0].status==='fulfilled' ? [a,b] : [b,a]
  await assertSucceeds(getDoc(slot(winner)))
  assert.deepEqual((await getDoc(busy(other))).data(),{taken:true})
  await assertFails(getDoc(slot(other)))
  await assertFails(release(other))
  await assertFails(deleteDoc(slot(winner)))
  await assertFails(getDoc(busy(env.unauthenticatedContext().firestore())))
  await assertSucceeds(release(winner))
  assert.equal((await getDoc(busy(other))).exists(),false)
} finally {
  await env.cleanup()
}
