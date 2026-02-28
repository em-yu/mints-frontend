<script>
	// import { createEventDispatcher } from 'svelte';

	// const dispatch = createEventDispatcher();

    let { update = () => {}, values = {}, min = -10, max = 10, step = 0.1, disabled = false } = $props();


    function handleChange(key, value) {
        values[key] = parseFloat(value);
        update();
    }

</script>

<style>
    .container {
        display: flex;
        gap: 5px;
    }

    .dim {
        display: flex;
        flex-direction: column;
        font-size: 0.8em;
    }

    label {
        margin-bottom: 0.2em;
    }

    input {
        background-color: inherit;
        color: inherit;
        padding: 0.1em;
    }

</style>

<div class="container">
    {#each Object.entries(values) as [key, value]}
        <div class="dim">
            <label for="vector-{key}">{key}</label>
            <input 
                class:loading={disabled}
                disabled={disabled}
                onchange={(e) => {handleChange(key, e.target.value)}}
                value={value}
                type="number" 
                {min} {max} {step}
                id="vector-{key}"
            >
        </div>
    {/each}
</div>