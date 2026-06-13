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


    let { script, onDone = () => {} } = $props();

    let activePreset = $derived(script.defaultPreset);

    // $effect(() => {
    //     if (!script.visible) {
    //         untrack(() => script.toggleVisibility());
    //     }

    // });

    function previewScript() {
        console.log(`previewing script ${script.name} with preset ${activePreset.name}`);
        script.display(activePreset.args);
    }



</script>

<style>
    .edit-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
    }
</style>

<h3>Edit - {script.name}</h3>

<!-- <Parameter label="Name">
    <input bind:value={script.name}/>
</Parameter> -->


<div class="edit-controls">
    <ScriptVariableManager script={script} bind:activePreset={activePreset} preview={previewScript}/>
    <InputCodeUI script={script} preview={previewScript}/>


</div>
<Button onclick={onDone}>
    Done
</Button>