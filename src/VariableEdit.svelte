<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import { programState, dimensions } from './ProgramState.svelte';
    import Parameter from './ui-components/Parameter.svelte';
    import InputMachineUI from './InputMachineUI.svelte';
    import InputNumericalUI from './InputNumericalUI.svelte';


    let { variable, onDone = () => {} } = $props();

    let editVarSrc = $state("Numerical");

    let newValue = $derived.by(() => {
        if (variable.type == "POINT") {
            let val = [];
            if (variable.value == undefined || variable.value.length != dimensions.length) {
                for (let i = 0; i < dimensions.length; i++) {
                    val.push(0);
                }
            }
            else {
                for (let i = 0; i < dimensions.length; i++) {
                    val.push(variable.value[i]);
                }
            }
            return val;
        }

        if (variable.type == "PATH") {
            let val = [];
            for (let i = 0; i < dimensions.length; i++) {
                val.push(0);
            }
            return val;
        }

        if (variable.type == "VALUE") {
            let val = variable.value;
            return val;
        }
    });

    $effect(() => {
        if (!variable.visible) {
            untrack(() => variable.toggleVisibility());
        }

    });


    function addPoint() {
        let pt = $state.snapshot(newValue);
        variable.addPoint(pt);
    }

    function removePoint() {
        variable.removePoint();
    }

    function setPoint() {
        let pt = $state.snapshot(newValue);
        variable.set(pt);
    }

    function setValue() {
        let v = $state.snapshot(newValue);
        variable.set(v);
    }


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

<Parameter label="Source">
    <ToggleSelect options={["Machine", "Numerical"]} bind:value={editVarSrc}/>
</Parameter>

<div class="edit-controls">
    {#if editVarSrc == "Numerical"}
        <InputNumericalUI type={variable.type} bind:value={newValue} />
    {:else if editVarSrc == "Machine"}
        <InputMachineUI type={variable.type} bind:value={newValue} />
    {/if}


    {#if variable.type == "PATH"}
        <div>
            Path points:
            {#each variable.value as pt, idx}
            <div>
                pt {idx}:{' '}
                {#each pt as coord}
                    {coord.toFixed(2)}{' '}
                {/each}
            </div>
            {/each}
        </div>
        <div>
            <Button onclick={addPoint}>Add point</Button>
            <Button onclick={removePoint}>Remove last point</Button>
        </div>
    {:else if variable.type == "POINT"}
        <Button onclick={setPoint}>Set point</Button>
    {:else if variable.type == "VALUE"}
        <Button onclick={setValue}>Set</Button>
    {:else}
        Variable type {variable.type} unknown.
    {/if}

    <Button onclick={onDone}>
        Done
    </Button>
</div>
