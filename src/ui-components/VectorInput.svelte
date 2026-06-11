<script>
	// import { createEventDispatcher } from 'svelte';

	// const dispatch = createEventDispatcher();

    let { update = () => {}, values = [], labels = [], min = -10, max = 10, step = 0.1, disabled = false } = $props();


    function handleChange(idx, value) {
        values[idx] = parseFloat(value);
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
        /* font-size: 0.9em; */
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
    <!-- {#each Object.entries(values) as [key, value]} -->
    {#each values as value, idx}
        {@const dim = labels[idx]}
        <div class="dim">
            <label for="vector-{dim}">{dim}</label>
            <input 
                class:loading={disabled}
                disabled={disabled}
                onchange={(e) => {handleChange(idx, e.target.value)}}
                value={value}
                type="number" 
                {min} {max} {step}
                id="vector-{dim}"
            >
        </div>
    {/each}
</div>