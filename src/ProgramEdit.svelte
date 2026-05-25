<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import { getVariablesByType, programState } from './ProgramState.svelte';
    import Parameter from './ui-components/Parameter.svelte';
    import { Key } from 'paper/dist/paper-core';


    let { program, onDone = () => {} } = $props();


    // $effect(() => {
    //     if (!variable.visible) {
    //         untrack(() => variable.toggleVisibility());
    //     }

    // });

    let programVariablesValues = $state({});

    $effect(() => {
        Object.entries(program.variables).forEach(([key, value]) => {
            programVariablesValues[key] = value.address;
        })
    })

    function apply() {
        console.log(programVariablesValues);

        Object.entries(programVariablesValues).forEach(([key, value]) => {
            program.set(key, value);
        });

        console.log(program);

        onDone();
    }


</script>

<style>
    .edit-controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
</style>

<h2>Edit - {program.name}</h2>

<div class="edit-controls">

    {#each Object.entries(program.variables) as [varName, progVar]}
    <Parameter label={varName}>
        <select bind:value={programVariablesValues[varName]}>
            {#each getVariablesByType(progVar.type) as variable}
                <option value={variable.ID}>{variable.name}</option>
            {/each}
        </select>
    </Parameter>

    {/each}


    <Button onclick={apply}>
        Apply
    </Button>
</div>
