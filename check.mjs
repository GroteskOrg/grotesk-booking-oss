import assert from 'node:assert/strict'
import {messages,slots,timeToMinutes,minutesToTime} from './schedule.js'
assert.deepEqual(Object.keys(messages.uk).sort(),Object.keys(messages.en).sort())
assert.ok(Object.values(messages.uk).every(s=>s.trim()))
assert.deepEqual(slots,['09:00','09:30','10:00','10:30'])
assert.equal(timeToMinutes('10:30'),630)
assert.equal(minutesToTime(1440),'23:59')
