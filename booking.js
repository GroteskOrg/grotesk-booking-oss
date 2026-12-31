import {initializeApp} from 'firebase/app'
import {collection, connectFirestoreEmulator, doc, getFirestore, onSnapshot, query, where, writeBatch} from 'firebase/firestore'

export function connectDemo(update, fail) {
  if (!['127.0.0.1','localhost'].includes(location.hostname)) throw Error('Loopback only')
  const uid = sessionStorage.getItem('demo-id') || crypto.randomUUID()
  sessionStorage.setItem('demo-id',uid)
  const db = getFirestore(initializeApp({projectId:'demo-booking'}))
  connectFirestoreEmulator(db,'127.0.0.1',8080,{mockUserToken:{sub:uid}})
  const owned = query(collection(db,'slots'),where('owner','==',uid))
  const watch = (source,field) => onSnapshot(source,{includeMetadataChanges:true},snapshot=>{
    if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
      update(field,snapshot.docs.map(d=>d.id))
    }
  },fail)
  const stopBusy = watch(collection(db,'busy'),'busy')
  const stopOwned = watch(owned,'mine')
  return {
    close() { stopBusy(); stopOwned() },
    async change(id,cancel) {
      const slot = doc(db,'slots',id)
      const marker = doc(db,'busy',id)
      const batch = writeBatch(db)
      if (cancel) {
        batch.delete(slot)
        batch.delete(marker)
      } else {
        batch.set(slot,{owner:uid})
        batch.set(marker,{taken:true})
      }
      await batch.commit()
    }
  }
}
