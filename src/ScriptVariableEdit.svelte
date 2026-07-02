<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import { programState } from './ProgramState.svelte';
    import Parameter from './ui-components/Parameter.svelte';
    import InputMachineUI from './InputMachineUI.svelte';
    import InputNumericalUI from './InputNumericalUI.svelte';
    import { createVariable } from './Variable.svelte';


    let { argument, preset, onDone } = $props();

    let editVarSrc = $state("Numerical");

    let variable = $derived.by(() => {
        if (argument.name in preset.args) {
            return preset.args[argument.name];
        }
        else {
            return createVariable(argument.type);
        }
    })

    let newValue = $derived.by(() => {
            return loadSavedValue();
    });

    $effect(() => {
        // If we change back to numerical, then we recompute the value because the machine mode overwrites it with potentially wrong values
        if (editVarSrc == "Numerical") {
            newValue = loadSavedValue();
        }
    })

    function loadSavedValue() {
        if (variable.type == "POINT") {
            let val = [];
            if (variable.value == undefined || variable.value.length != programState.dimensions.length) {
                for (let i = 0; i < programState.dimensions.length; i++) {
                    val.push(0);
                }
            }
            else {
                for (let i = 0; i < programState.dimensions.length; i++) {
                    val.push(variable.value[i]);
                }
            }
            return val;
        }

        if (variable.type == "PATH") {
            let val = [];
            for (let i = 0; i < programState.dimensions.length; i++) {
                val.push(0);
            }
            return val;
        }

        if (variable.type == "VALUE") {
            let val = variable.value;
            return val;
        }
    }

    // $effect(() => {
    //     if (!variable.visible) {
    //         untrack(() => variable.toggleVisibility());
    //     }

    // });


    function addPoint() {
        let pt = $state.snapshot(newValue);
        variable.addPoint(pt);
        updatePreset();
    }

    function removePoint() {
        variable.removePoint();
        updatePreset();
    }

    function setPoint() {
        let pt = $state.snapshot(newValue);
        variable.set(pt);
        updatePreset();
    }

    function setValue() {
        let v = $state.snapshot(newValue);
        variable.set(v);
        updatePreset();
    }

    function updatePreset() {
        preset.setArgValue(argument.name, variable);
    }


</script>

<style>
    .edit-controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
</style>

<h3>Editing {argument.name}</h3>

<!-- <Parameter label="Name">
    <input bind:value={variable.name}/>
</Parameter> -->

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

    {#if onDone}
    <Button onclick={onDone}>
        Done
    </Button>
    {/if}
</div>
