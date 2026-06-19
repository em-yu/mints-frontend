<script>
    import InputNumericalUI from "./InputNumericalUI.svelte";
import { applicationData } from "./ProgramState.svelte";
    import ScriptVariableEdit from "./ScriptVariableEdit.svelte";
    import { trackQueue, Track, trackInterruptQueue } from "./Track.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { variableTypes } from "./Variable.svelte";
    import VariableInputUI from "./VariableInputUI.svelte";

    let focusedScript = $state(undefined);

    let customTrack = $state(undefined);

    let selectedPreset = $state(undefined);

    // let selectedPreset = $derived.by(() => {
    //     if (focusedScript != undefined) {
    //         return focusedScript.defaultPreset;
    //     }
    //     else {
    //         return undefined;
    //     }
    // });

    function close() {
        focusedScript = undefined; 
        customTrack = undefined; 
        selectedPreset = undefined;
    }

    function customizeTrack(script) {
        focusedScript = script;
        customTrack = new Track(script, script.defaultPreset.copy());
        console.log(customTrack.preset.args);
    }

    function setPreset() {
        console.log(selectedPreset.name);
        // console.log(preset.args);
        // customTrack.preset = selectedPreset.copy();
        customTrack = new Track(focusedScript, selectedPreset.copy());
        console.log(customTrack.preset.args);
    }

    
    function addToQueue(track) {
        // console.log(track.preset.args);
        trackQueue.push(track);

        close();
    }

    function insertInQueue(track) {
        trackInterruptQueue.push(track);

        close();
    }

    function quickAppend(script) {
        let newTrack = new Track(script, script.defaultPreset.copy());
        addToQueue(newTrack);
    }

    function quickInsert(script) {
        let newTrack = new Track(script, script.defaultPreset.copy());
        insertInQueue(newTrack);
    }


</script>

<style>
    .pads-container {
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow: auto;
    }

    .script-pad {
        border: 1px solid white;
        padding: 10px;
        border-radius: 5px;
        display: flex;
        flex-direction: column;
        overflow: auto;
    }

    .pad-header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
    }

    .pad-actions {
        display: flex;
        flex-direction: row;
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

    /* .var-input {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        font-size: 0.8em;
    } */
</style>

<div class="pads-container">
{#each Object.values(applicationData.scripts) as script}
    <div class="script-pad">
        <div class="pad-header">
            {script.name}
            <div class="pad-actions">
                {#if focusedScript != script}
                    <IconButton onclick={() => {customizeTrack(script)}}>
                        <i class="material-symbols-outlined">arrow_drop_down</i>
                    </IconButton>
                {:else}
                    <IconButton onclick={() => {close()}}>
                        <i class="material-symbols-outlined">arrow_drop_up</i>
                    </IconButton>
                {/if}
                <IconButton onclick={() => {
                    if (focusedScript != script) quickInsert(script)
                    else insertInQueue(customTrack)
                    }}>
                    <i class="material-symbols-outlined">bolt</i>
                </IconButton>
                <IconButton onclick={() => {
                    if (focusedScript != script) quickAppend(script)
                    else addToQueue(customTrack)
                    }}>
                    <i class="material-symbols-outlined">low_priority</i>
                </IconButton>
            </div>
        </div>
        {#if focusedScript == script}
            {#if script.presets.length > 0}
                <Parameter label="Base preset">
                    <select bind:value={selectedPreset} onchange={setPreset}>
                        {#each script.getPresets() as preset}
                            <option value={preset}>{preset.name}</option>
                        {/each}
                    </select>
                </Parameter>
            {/if}

            <div class="arg-list">
                {#each Object.values(focusedScript.arguments) as argument}
                {@const argName = argument.name}
                <!-- {@const variable = customTrack.preset.args} -->
                <!-- {#each Object.entries(customTrack.preset.args) as [argName, variable]} -->
                <!-- <div class="var-input">
                    <div>
                        {argName} ({variable.type})
                    </div>
                    <div class="var-actions">
                    <InputNumericalUI bind:value={variable.value} type={variable.type} />
                    </div>
                </div> -->
                <div class="variable-container">
                    <div class="var-header">
                        <div>
                            {argName} ({argument.type})
                        </div>
                        <div class="var-actions">
                            <!-- <IconButton onclick={() => editVariable(argument)}>
                                <i class="material-symbols-outlined">edit</i>
                            </IconButton> -->
                            <!-- {#if activePreset.name == "default"}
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
                            {:else} -->
                                <!-- We are in a preset: give the option to create an override or clear an existing override -->
                                {#if customTrack.preset.args[argName] == undefined}
                                    <IconButton onclick={() => { 
                                        if (selectedPreset.args[argName] != undefined)
                                            customTrack.preset.args[argName] = selectedPreset.args[argName].copy();
                                        else
                                            customTrack.preset.args[argName] = focusedScript.defaultPreset.args[argName].copy();
                                        }}>
                                        <i class="material-symbols-outlined">add</i>
                                    </IconButton>
                                {:else}
                                    <IconButton onclick={() => { delete customTrack.preset.args[argName]; }}>
                                        <i class="material-symbols-outlined">close</i>
                                    </IconButton>
                                {/if}
                            <!-- {/if} -->
                        </div>
                    </div>
                    {#if customTrack.preset.args[argName] != undefined}
                        <div class="var-edit">
                            <VariableInputUI type={customTrack.preset.args[argName].type} variable={customTrack.preset.args[argName]}/>
                        </div>
                    {:else}
                        <div class="default-value">
                            default = 
                            {#if (selectedPreset.args[argName] != undefined)}
                                {selectedPreset.args[argName].print()}
                            {:else}
                                {focusedScript.defaultPreset.args[argName].value}
                            {/if}
                        </div>
                    {/if}
                </div>
                {/each}
            </div>
        {/if}
    </div>
{/each}
</div>