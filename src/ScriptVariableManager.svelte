<script>
    import { applicationData } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import ScriptVariableCreate from "./ScriptVariableCreate.svelte";
    import ScriptVariableEdit from "./ScriptVariableEdit.svelte";

    let { script, activePreset = $bindable(), preview = () => {} } = $props();

    let scriptArguments = $derived(Object.values(script.arguments));

    // activePreset = $derived(script.defaultPreset); // default preset to start
    let editArg = $state(undefined);

    function toggleVariableVisibility(variable) {
        console.log(variable);
        variable.toggleVisibility();
    }

    function editVariable(argument) {
        // editVar = activePreset.args[argument.name];
        editArg = argument;
    }

    function deleteVariable(argument) {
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
        padding: 10px;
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

</style>


<div class="container">

    <h2>Script variables</h2>
    <Parameter label="Preset">
        <select bind:value={activePreset}>
            {#each script.getPresets() as preset}
                <option value={preset}>{preset.name}</option>
            {/each}
        </select>
    </Parameter>
    <div>
        {#each scriptArguments as argument}
        <div class="var-button">
            <div>
                {argument.name} ({argument.type})
            </div>
            <div class="var-actions">
                <!-- <Button onclick={() => toggleVariableVisibility(variable)}>
                {#if variable.visible}
                    <i class="material-icons">visibility</i>
                {:else}
                    <i class="material-icons">visibility_off</i>
                {/if}
                </Button> -->
                <Button onclick={() => editVariable(argument)}>
                    <i class="material-icons">edit</i>
                </Button>
                <Button onclick={() => deleteVariable(argument)}>
                    <i class="material-icons">delete</i>
                </Button>
            </div>
        </div>
        {/each}
    </div>
    {#if editArg}
        <ScriptVariableEdit preset={activePreset} argument={editArg} onDone={() => {editArg = undefined; preview();}}/>
    {:else}
        <ScriptVariableCreate script={script} onupdate={refreshArgumentsView}/>
    {/if}



</div> 