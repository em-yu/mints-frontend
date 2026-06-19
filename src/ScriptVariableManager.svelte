<script>
    import { applicationData, dimensions } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import SmallModal from "./ui-components/SmallModal.svelte";
    import { variableTypes } from "./Variable.svelte.js";
    import { Preset } from "./Script.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import VectorInput from "./ui-components/VectorInput.svelte";
    import VariableInputUI from "./VariableInputUI.svelte";

    let { script, activePreset = $bindable(), preview = () => {}} = $props();

    let scriptArguments = $derived(Object.values(script.arguments));

    let availablePresets = $derived(script.getPresets());

    // activePreset = $derived(script.defaultPreset); // default preset to start
    let editArg = $state(undefined);

    let createPresetOpen = $state(false);
    let newPresetName = $state("");

    let createVariableOpen = $state(false);
    let newVarName = $state("");
    let newVarType = $state("VALUE");

    let deleteCandidateVariable = $state(undefined);

    function toggleVariableVisibility(variable) {
        console.log(variable);
        variable.toggleVisibility();
    }

    function createPreset() {
        script.presets.push(new Preset(newPresetName));
        createPresetOpen = false;
        availablePresets = script.getPresets();
    }

    function createVariable() {
        createVariableOpen = false;
        editArg = script.createArgument(newVarName, newVarType);
        refreshArgumentsView();
    }

    function editVariable(argument) {
        // editVar = activePreset.args[argument.name];
        editArg = argument;
    }

    function deleteVariable(argument) {
        deleteCandidateVariable = undefined;
        script.deleteArgument(argument.name);
        // applicationData.scripts[script.ID] = script;
        // console.log(applicationData);
        // also delete it from all presets

        refreshArgumentsView();
    }

    function refreshArgumentsView() {
        // trigger UI refresh of the arguments
        scriptArguments = Object.values(script.arguments);
    }

</script>


<style>
    .container {
        display: flex;
        flex-direction: column;
    }

    .arg-list {
        overflow: scroll;
    }

    .variable-container {
        padding-bottom: 10px;
        font-size: 0.9em;
        border-bottom: 1px solid 
    }

    .var-header {
        /* padding: 5px; */
        /* margin-bottom: 5px; */
        /* border-bottom: 1px solid white; */
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        gap: 5px;
    }

    .var-actions {
        display: flex;
        flex-direction: row;
        gap: 2px;
    }

    .default-value {
        color: rgb(103, 103, 103);
    }

</style>


<div class="container">

    <h3>Presets</h3>
    <Parameter label="Editing preset">
        <select bind:value={activePreset}>
            {#each availablePresets as preset}
                <option value={preset}>{preset.name}</option>
            {/each}
        </select>
    </Parameter>
    <Button onclick={() => {createPresetOpen = true;}}>
        Add
    </Button>
    {#if createPresetOpen}
        <SmallModal 
            label="Preset" 
            close={() => {createPresetOpen = false;}}
            actions={{"add": createPreset}}
        >
            <Parameter label="Name">
                <input bind:value={newPresetName}/>
            </Parameter>
            
        </SmallModal>
    {/if}

    <!-- {#if editArg}
        <ScriptVariableEdit preset={activePreset} argument={editArg} onDone={() => {editArg = undefined; preview();}}/>
    {:else} -->
        <h3>Variables</h3>
        <div class="arg-list">
            {#each scriptArguments as argument}
            <div class="variable-container">
                <div class="var-header">
                    <div>
                        {argument.name} ({argument.type})
                    </div>
                    <div class="var-actions">
                        <!-- <IconButton onclick={() => editVariable(argument)}>
                            <i class="material-symbols-outlined">edit</i>
                        </IconButton> -->
                        {#if activePreset.name == "default"}
                            <IconButton onclick={() => { deleteCandidateVariable = argument; }}>
                                <i class="material-symbols-outlined">delete</i>
                            </IconButton>
                            {#if deleteCandidateVariable && deleteCandidateVariable.name == argument.name}
                            <SmallModal 
                                label="Delete {argument.name}?"
                                close={() => deleteCandidateVariable = undefined}
                                actions={{"delete": () => deleteVariable(argument)}}
                            />
                            {/if}
                        {:else}
                            <!-- We are in a preset: give the option to create an override or clear an existing override -->
                             {#if activePreset.args[argument.name] == undefined}
                                <IconButton onclick={() => { activePreset.args[argument.name] = script.defaultPreset.args[argument.name].copy(); }}>
                                    <i class="material-symbols-outlined">add</i>
                                </IconButton>
                             {:else}
                                <IconButton onclick={() => { delete activePreset.args[argument.name]; }}>
                                    <i class="material-symbols-outlined">close</i>
                                </IconButton>
                             {/if}
                        {/if}
                    </div>
                </div>
                {#if activePreset.args[argument.name] != undefined}
                    <div class="var-edit">
                        <VariableInputUI type={argument.type} variable={activePreset.args[argument.name]}/>
                    </div>
                {:else}
                    <div class="default-value">
                        default = {script.defaultPreset.args[argument.name].print()}
                    </div>
                {/if}
            </div>
            {/each}
        </div>
        <Button onclick={() => {createVariableOpen = true;}}>
            Declare
        </Button>
        {#if createVariableOpen}
            <SmallModal 
                label="Declare variable"
                close={() => createVariableOpen = false}
                actions={{"add": createVariable}}
                >
                <Parameter label="Name">
                    <input bind:value={newVarName}/>
                </Parameter>
                <Parameter label="Type">
                    <select bind:value={newVarType}>
                        {#each Object.keys(variableTypes) as type}
                            <option>{type}</option>
                        {/each}
                    </select>
                </Parameter>
            </SmallModal>
        {/if}
    <!-- {/if} -->






</div> 