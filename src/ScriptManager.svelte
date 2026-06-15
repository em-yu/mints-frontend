<script>
    import { applicationData } from "./ProgramState.svelte";
    import ScriptCreate from "./ScriptCreate.svelte";
    import ScriptEdit from "./ScriptEdit.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    // import VariableCreate from "./VariableCreate.svelte";
    // import VariableEdit from "./VariableEdit.svelte";

    let editScript = $state(undefined);

    function toggleVisibility(script) {
        script.toggleVisibility();
    }

    function edit(script) {
        editScript = script;
    }

    function deleteScript(script) {
        delete applicationData.scripts[script.ID];
    }

</script>


<style>
    .container {
        /* border-bottom: 1px white solid; */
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

    <h2>Scripts</h2>
    <div>
        {#each Object.values(applicationData.scripts) as script}
        <div class="var-button">
            <div>
                {script.name}
            </div>
            <div class="var-actions">
                <Button onclick={() => toggleVisibility(script)}>
                {#if script.visible}
                    <i class="material-icons">visibility</i>
                {:else}
                    <i class="material-icons">visibility_off</i>
                {/if}
                </Button>
                <Button onclick={() => edit(script)}>
                    <i class="material-icons">edit</i>
                </Button>
                <Button onclick={() => deleteScript(script)}>
                    <i class="material-icons">delete</i>
                </Button>
            </div>
        </div>
        {/each}
    </div>
    {#if editScript}
        <ScriptEdit script={editScript} onDone={() => {editScript = undefined;}}/>
    {:else}
        <ScriptCreate/>
    {/if}



</div> 