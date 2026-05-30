<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import JogUI from "./JogUI.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import { programState } from './ProgramState.svelte';
    import Parameter from './ui-components/Parameter.svelte';


    let { variable } = $props();

    let valueDimension = $state('');

    $effect(() => {
        if (!variable.visible) {
            untrack(() => variable.toggleVisibility());
        }

    });

    function addPoint() {
        let pt = [programState.machine.x, programState.machine.y, programState.machine.z];
        variable.addPoint(pt);
    }

    function setPoint() {
        let pt = [programState.machine.x, programState.machine.y, programState.machine.z];
        variable.set(pt);
    }

    function setValue() {
        console.log(valueDimension)
        if (valueDimension in programState.machine) {
            let v = programState.machine[valueDimension];
            
            variable.set(v);
        }
    }

</script>



<JogUI/>

{programState.machine.x} {programState.machine.y} {programState.machine.z}

{#if variable.type == "PATH"}
    <div>
        <Button onclick={addPoint}>Add point</Button>
        <Button>Remove point</Button>
    </div>
{:else if variable.type == "POINT"}
    <Button onclick={setPoint}>Set point</Button>
{:else if variable.type == "VALUE"}
    <div>
        <ToggleSelect options={["x", "y", "z"]} bind:value={valueDimension}/>
        <Button onclick={setValue}>Set</Button>
    </div>
{:else}
    Variable type {variable.type} unknown.
{/if}