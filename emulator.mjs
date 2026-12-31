import {spawn} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'node:net'
import {setTimeout as delay} from 'node:timers/promises'

const jar = join(homedir(), '.cache/firebase/emulators/cloud-firestore-emulator-v1.19.8.jar')
if (createHash('sha256').update(readFileSync(jar)).digest('hex') !==
    '9d43599ed6151199e8d604dc87fac51218e49e5f3a48519b1ae560bbe5e3382d') throw Error('Unexpected emulator checksum')
const host = '127.0.0.1:8080'
const probe = createServer()
await new Promise((resolve,reject)=>{
  probe.once('error',reject)
  probe.listen(8080,'127.0.0.1',()=>probe.close(resolve))
})
const server = spawn('java',['-jar',jar,'--host','127.0.0.1','--port','8080','--project_id','demo-booking','--rules','firestore.rules'],{stdio:'inherit'})
process.once('SIGINT',()=>server.kill())
process.once('SIGTERM',()=>server.kill())
try {
  let ready = false
  for (let i=0; i<120; i++) {
    if (server.exitCode !== null) throw Error('Emulator exited')
    if (await fetch('http://'+host).catch(()=>null)) {
      ready = true
      break
    }
    await delay(250)
  }
  if (!ready || server.exitCode !== null) throw Error('Emulator failed to start')
  process.env.FIRESTORE_EMULATOR_HOST = host
  if (process.argv[2] === '--demo') {
    const {createServer} = await import('vite')
    const app = await createServer({server:{host:'127.0.0.1',port:5173,strictPort:true}})
    await app.listen()
    app.printUrls()
    await new Promise(resolve => server.once('exit',resolve))
    await app.close()
  } else {
    await import('./rules.mjs')
    await import('./browser.mjs')
  }
} finally {
  server.kill()
}

