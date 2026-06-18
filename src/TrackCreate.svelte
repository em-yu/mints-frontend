<script>
    import { applicationData } from "./ProgramState.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import Button from "./ui-components/Button.svelte";
    import { Track, trackInterruptQueue, trackQueue } from "./Track.svelte";
    import { Value } from "./Variable.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import ScriptVariableEdit from "./ScriptVariableEdit.svelte";
    import SmallModal from "./ui-components/SmallModal.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";

    let { onDone = () => {} } = $props();

    let baseScript = $state(undefined);

    let playMode = $state("once");
    let repsCount = $state(1);
    let repsStartIdx = $state(0);
    let timingMode = $state("now");

    // let editArg = $state(undefined);

    let activePreset = $derived.by(() => {
        if (baseScript != undefined) {
            return baseScript.defaultPreset;
        }
        else {
            return undefined;
        }
    });

    // let activeVariables = $derived.by(() => {
    //     let vars = {};
    //     if (baseScript != undefined && activePreset != undefined) {
    //         for (let scriptArg of Object.values(baseScript.arguments)) {
    //             vars[scriptArg.name] = baseScript.getVariable(scriptArg.name, activePreset.args).copy();
    //         }
    //     }
    //     console.log(vars);
    //     return vars;
    // })

    function execute() {
        console.log("adding to the track list");
        let trackPreset = activePreset.copy();
        // let activeParams = {};
        if (playMode == "once") {
            let newTrack = new Track(baseScript, trackPreset);

            if (timingMode == "end") {
                trackQueue.push(newTrack);
            }
            else if (timingMode == "next") {
                trackQueue.unshift(newTrack);
            }
            else if (timingMode == "now") {
                trackInterruptQueue.push(newTrack);
            }
        }

        if (playMode == "repeat") {
            for (let i = 0; i < repsCount; i++) {
                trackQueue.push(new Track(baseScript, trackPreset));
            }
        }

        if (playMode == "increment") {
            for (let i = repsStartIdx; i < repsStartIdx + repsCount; i++) {
                let trackPresetI = trackPreset.copy();
                // let params = {};
                // for (let [key, val] of Object.entries(activeVariables)) {
                //     params[key] = val;
                // }
                trackPresetI.setArgValue("$t", new Value(i));
                // params["$t"] = new Value();
                // params["$t"].set(i);
                // params["$T"] = new Value();
                // params["$T"].set(repsCount);
                trackQueue.push(new Track(baseScript, trackPresetI));
            }
        }

        onDone();

    }

</script>

<style>
/* 
    .container {
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    .section {
        border-bottom: 1px solid white;
        padding: 10px 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        flex-shrink: 1;
    }

    .section.grow {
        flex-basis: auto;
        flex-shrink: 0;
    } */

</style>

<SmallModal
    label="New track"
    close={onDone}
    actions={{"add": execute}}
>
    <Parameter label="Script">
        <select bind:value={baseScript}>
        {#each Object.values(applicationData.scripts) as script}
            <option value={script}>{script.name}</option>
        {/each}
        </select>
    </Parameter>

    {#if baseScript != undefined}
    <Parameter label="Base preset">
        <select bind:value={activePreset}>
            {#each baseScript.getPresets() as preset}
                <option value={preset}>{preset.name}</option>
            {/each}
        </select>
    </Parameter>
    {/if}

    <Parameter label="Play mode">
        <!-- <select bind:value={playMode}>
        {#each ["once", "increment", "repeat"] as mode}
            <option value={mode}>{mode}</option>
        {/each}
        </select> -->
        <ToggleSelect options={["once", "increment", "repeat"]} bind:value={playMode}/>
    </Parameter>

    {#if playMode == "increment"}
        <Parameter label="start index">
            <input type="number" bind:value={repsStartIdx}/>
        </Parameter>
    {/if}

    {#if (playMode == "increment" || playMode == "repeat")}
        <Parameter label="reps">
            <input type="number" bind:value={repsCount}/>
        </Parameter>
    {/if}

    <Parameter label="Queueing mode">
        <!-- <select bind:value={timingMode}>
        {#each ["now", "next", "end"] as mode}
            <option value={mode}>{mode}</option>
        {/each}
        </select> -->
        <ToggleSelect options={["now", "next", "end"]} bind:value={timingMode}/>
    </Parameter>



</SmallModal>
<!-- 
<div class="container">
    <div class="section grow">
        <h3>Script</h3>
        <select bind:value={baseScript}>
            {#each Object.values(applicationData.scripts) as script}
                <option value={script}>{script.name}</option>
            {/each}
        </select>
    </div>
    {#if baseScript != undefined}
    <div class="section grow">
        <h3>Execution</h3>

        <Parameter label="Play mode">
            <select bind:value={playMode}>
            {#each ["once", "increment", "repeat"] as mode}
                <option value={mode}>{mode}</option>
            {/each}
            </select>
        </Parameter>

        {#if playMode == "increment"}
            <Parameter label="start index">
                <input type="number" bind:value={repsStartIdx}/>
            </Parameter>
        {/if}

        {#if (playMode == "increment" || playMode == "repeat")}
            <Parameter label="reps">
                <input type="number" bind:value={repsCount}/>
            </Parameter>
        {/if}

        <Parameter label="Queueing mode">
            <select bind:value={timingMode}>
            {#each ["now", "next", "end"] as mode}
                <option value={mode}>{mode}</option>
            {/each}
            </select>
        </Parameter>

        <Button onclick={execute}>
            Execute
        </Button>
    </div>
    <div class="section">
        <h3>Track variables</h3>
        <Parameter label="Base preset">
            <select bind:value={activePreset}>
                {#each baseScript.getPresets() as preset}
                    <option value={preset}>{preset.name}</option>
                {/each}
            </select>
        </Parameter>
        
    </div>
    {/if}

</div> -->