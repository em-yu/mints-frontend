<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import { programState, dimensions } from './ProgramState.svelte';
    import Parameter from './ui-components/Parameter.svelte';
    import InputMachineUI from './InputMachineUI.svelte';
    import InputNumericalUI from './InputNumericalUI.svelte';
    import InputCodeUI from './InputCodeUI.svelte';
    import ScriptVariableManager from './ScriptVariableManager.svelte';
    import IconButton from './ui-components/IconButton.svelte';


    let { script, onDone = () => {} } = $props();

    let activePreset = $derived(script.defaultPreset);

    // $effect(() => {
    //     if (!script.visible) {
    //         untrack(() => script.toggleVisibility());
    //     }

    // });

    let showCodeUI = $state(true);

    function previewScript() {
        console.log(`previewing script ${script.name} with preset ${activePreset.name}`);
        script.display(activePreset.args);
    }



</script>

<style>
    .header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        font-weight: bold;
        font-size: 1.5em;
    }

    .edit-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
        overflow: hidden;
    }
</style>

<div class="header">
    <div>Editing: {script.name}</div>
    <IconButton onclick={onDone}>
        <i class="material-symbols-outlined">close</i>
    </IconButton>
</div>

<!-- <Parameter label="Name">
    <input bind:value={script.name}/>
</Parameter> -->


<div class="edit-controls">
    <ScriptVariableManager script={script} bind:activePreset={activePreset} preview={previewScript}/>
    {#if showCodeUI}
        <InputCodeUI script={script} preview={previewScript}/>
    {/if}

</div>
