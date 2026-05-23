<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import JogUI from "./JogUI.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import { programState } from './ProgramState.svelte';
    import SVGLoader from './SVGLoader.svelte';


    let { variable, onDone = () => {} } = $props();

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

<style>
    .edit-controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
</style>

<h2>Edit - {variable.name}</h2>

<div class="edit-controls">
    <JogUI/>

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
    {:else if variable.type == "SEGMENTS"}
        <div>
            <!-- <Button onclick={addPoint}>Add point</Button> -->
             <SVGLoader variable={variable}/>

        </div>
    {:else}
        Variable type {variable.type} unknown.
    {/if}

    <Button onclick={onDone}>
        Done
    </Button>
</div>
