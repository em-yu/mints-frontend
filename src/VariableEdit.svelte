<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import JogUI from "./JogUI.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import { programState } from './ProgramState.svelte';
    import SVGLoader from './SVGLoader.svelte';
    import ProceduralLines from './ProceduralLines.svelte';
    import Parameter from './ui-components/Parameter.svelte';
    import InputMachineUI from './InputMachineUI.svelte';
    import InputCodeUI from './InputCodeUI.svelte';


    let { variable, onDone = () => {} } = $props();

    // let newVarName = $state("");

    $effect(() => {
        if (!variable.visible) {
            untrack(() => variable.toggleVisibility());
        }

    });

    // onMount(() => {
    //     newVarName = variable.name;
    // });

    // function setName() {
    //     variable.nam
    // }


</script>

<style>
    .edit-controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
</style>

<h3>Edit - {variable.name}</h3>

<Parameter label="Name">
    <input bind:value={variable.name}/>
</Parameter>

<div class="edit-controls">
    {#if variable.type == "EXPRESSION"}
        <InputCodeUI variable={variable} />
    {:else}
        <InputMachineUI variable={variable} />
    {/if}

    <Button onclick={onDone}>
        Done
    </Button>
</div>
