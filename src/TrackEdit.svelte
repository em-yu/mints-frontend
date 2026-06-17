<script>
    import { applicationData } from "./ProgramState.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import Button from "./ui-components/Button.svelte";
    import { Track, trackInterruptQueue, trackQueue } from "./Track.svelte";
    import { Value } from "./Variable.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import ScriptVariableEdit from "./ScriptVariableEdit.svelte";

    // let { onDone = () => {} } = $props();

    let {track} = $props();

    let baseScript = $state(undefined);



    let editArg = $state(undefined);

    let activePreset = $derived.by(() => {
        if (baseScript != undefined) {
            return baseScript.defaultPreset;
        }
        else {
            return undefined;
        }
    });

    let activeVariables = $derived.by(() => {
        let vars = {};
        if (baseScript != undefined && activePreset != undefined) {
            for (let scriptArg of Object.values(baseScript.arguments)) {
                vars[scriptArg.name] = baseScript.getVariable(scriptArg.name, activePreset.args).copy();
            }
        }
        console.log(vars);
        return vars;
    })


</script>

<style>

    .container {
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    .var-button {
        padding: 5px;
        margin-bottom: 5px;
        border-bottom: 1px solid white;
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

    .section {
        border-bottom: 1px solid white;
        padding: 10px 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        flex-shrink: 1;
    }

    /* .section.grow {
        flex-basis: auto;
        flex-shrink: 0;
    } */

    .arg-list {
        overflow: scroll;
    }

</style>

<div class="container">
    <!-- <div class="section grow">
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
    </div> -->
    <div class="section">
        <h3>Track variables</h3>
        <Parameter label="Base preset">
            <select bind:value={activePreset}>
                {#each track.script.getPresets() as preset}
                    <option value={preset}>{preset.name}</option>
                {/each}
            </select>
        </Parameter>
        <h3>Overrides</h3>
        <div class="arg-list">
            {#each Object.entries(activeVariables) as [argName, variable]}
            <div class="var-button">
                <div>
                    {argName} ({variable.type})
                </div>
                <div class="var-actions">
                    <!-- <Button onclick={() => toggleVariableVisibility(variable)}>
                    {#if variable.visible}
                        <i class="material-symbols-outlined">visibility</i>
                    {:else}
                        <i class="material-symbols-outlined">visibility_off</i>
                    {/if}
                    </Button> -->
                    <IconButton onclick={() => {editArg = variable}}>
                        <i class="material-symbols-outlined">edit</i>
                    </IconButton>
                    <!-- <Button onclick={() => deleteVariable(argument)}>
                        <i class="material-symbols-outlined">delete</i>
                    </Button> -->
                </div>
            </div>
            {/each}
        </div>
        {#if editArg}
            <ScriptVariableEdit preset={activePreset} argument={editArg} onDone={() => {editArg = undefined; preview();}}/>
        {/if}
    </div>
    <!-- {/if} -->

</div>