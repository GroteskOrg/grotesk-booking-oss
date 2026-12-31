<script>
  import {onMount} from 'svelte'
  import {messages, slots} from './schedule.js'
  import {connectDemo} from './booking.js'

  let language = $state('en')
  let ui = $derived(messages[language])
  let records = $state({busy:null, mine:null})
  let pending = $state('')
  let status = $state('loading')
  let demo

  onMount(() => {
    const fail = () => { status = 'error' }
    try {
      demo = connectDemo((field, values) => {
        records[field] = values
        if (status === 'loading' && records.busy && records.mine) status = ''
      }, fail)
      return () => demo.close()
    } catch {
      fail()
    }
  })

  function stateOf(id) {
    if (!records.busy || !records.mine) return 'loading'
    if (records.mine.includes(id)) return 'mine'
    return records.busy.includes(id) ? 'taken' : 'free'
  }

  async function change(id, cancel) {
    if (pending) return
    pending = id
    status = ''
    try {
      await demo.change(id, cancel)
    } catch (error) {
      status = error.code === 'permission-denied' ? 'conflict' : 'error'
    } finally {
      pending = ''
    }
  }
</script>
<main lang={language}>
  <select aria-label="Language" bind:value={language}>
    <option value="en">English</option><option value="uk">Українська</option>
  </select>
  <h1>{ui.title}</h1>
  <p>{ui.demo}</p>
  {#each slots as time}
    {@const id = time.replace(':','')}
    {@const state = stateOf(id)}
    <button data-state={state} disabled={!!pending || state === 'taken' || state === 'loading' || status === 'error'}
      onclick={() => change(id, state === 'mine')}>
      {time} · {pending === id ? ui.pending : ui[state]}
    </button>
  {/each}
  <p role="status">{status ? ui[status] : ''}</p>
</main>
<style>
  main {max-width:30rem;margin:8vh auto;font:18px system-ui;color:#173c36}
  button,select {padding:1rem;border:1px solid #558880;border-radius:.6rem;background:white}
  button {display:block;width:100%;margin:.6rem auto;font:inherit}
  button[data-state="mine"] {background:#173c36;color:white}
  button:enabled:hover {border-color:#173c36;cursor:pointer;outline:2px solid #558880}
</style>
