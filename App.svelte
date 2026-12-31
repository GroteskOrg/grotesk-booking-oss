<script>
  import {messages, slots} from './schedule.js'
  let language = 'en'
  let taken = []
  $: ui = messages[language]
</script>
<main>
  <select aria-label="Language" bind:value={language}>
    <option value="en">English</option><option value="uk">Українська</option>
  </select>
  <h1>{ui.title}</h1>
  <p>{ui.demo}</p>
  {#each slots as time}
    <button disabled={taken.includes(time)} on:click={() => taken = [...taken, time]}>
      {time} · {taken.includes(time) ? ui.taken : ui.book}
    </button>
  {/each}
  <button on:click={() => taken = []}>{ui.reset}</button>
</main>
<style>
  main {max-width:30rem;margin:8vh auto;font:18px system-ui;color:#173c36}
  button,select {padding:1rem;border:1px solid #558880;border-radius:.6rem;background:white}
  button {display:block;width:100%;margin:.6rem auto;font:inherit}
  button:enabled:hover {background:#d5f7eb;cursor:pointer}
</style>
