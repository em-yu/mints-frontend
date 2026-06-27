<script>
    import { applicationData, getNextScriptUID, programState } from "./ProgramState.svelte";
    import ScriptEdit from "./ScriptEdit.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import SmallModal from "./ui-components/SmallModal.svelte";
    import { Script } from "./Script.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import JogUI from "./JogUI.svelte";
    import { onDestroy } from "svelte";

    let editScript = $state(undefined);

    let createModalOpen = $state(false);
    let newScriptName = $state("");

    let deleteCandidateScript = $state(undefined);

    function toggleVisibility(script) {
        script.toggleVisibility();
    }

    function createScript() {
        let script = new Script(newScriptName);
        script.setID(getNextScriptUID());
        applicationData.scripts[script.ID] = script;
        createModalOpen = false;
        editScript = script;
    }

    function edit(script) {
        editScript = script;
    }

    function deleteScript(script) {
        if (editScript == script)
            editScript = undefined;
        delete applicationData.scripts[script.ID];
    }

    onDestroy(() => {
        for (let script of Object.values(applicationData.scripts)) {
            script.hide();
        }
    })

</script>


<style>
    .container {
        padding: 10px;
        min-width: 200px;
        overflow: hidden;
        min-width: 300px;
        display: flex;
        flex-direction: column;
    }

    .ui-block-left {
        border-top: 4px solid #2495D1;
        border-right: 4px solid #2495D1;
        border-bottom: 4px solid #2495D1;
        border-radius: 0 10px 10px 0;
        margin-right: 5px;
        flex-grow: 2;
    }

    .ui-block {
        border: 4px solid #2495D1;
        border-radius: 10px;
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


<div class="container ui-block-left">
    <h2>Jog machine</h2>
    <JogUI switchActivated={true}/>

    <h2>Scripts</h2>
    <div>
        {#each Object.values(applicationData.scripts) as script}
        <div class="var-button">
            <div>
                {script.name}
            </div>
            <div class="var-actions">
                <IconButton onclick={() => toggleVisibility(script)}>
                {#if script.visible}
                    <i class="material-symbols-outlined">visibility</i>
                {:else}
                    <i class="material-symbols-outlined">visibility_off</i>
                {/if}
                </IconButton>
                <IconButton onclick={() => edit(script)}>
                    <i class="material-symbols-outlined">edit</i>
                </IconButton>
                <IconButton onclick={() => {deleteCandidateScript = script;}}>
                    <i class="material-symbols-outlined">delete</i>
                </IconButton>
            </div>
            {#if deleteCandidateScript == script}
            <SmallModal 
                label="Delete {script.name}?"
                close={() => deleteCandidateScript = undefined}
                actions={{"delete": () => deleteScript(script)}}
            />
            {/if}
        </div>
        {/each}
    </div>

    <Button onclick={() => createModalOpen = true}>Add script</Button>
    {#if createModalOpen}
        <!-- <ScriptCreate onDone={() => createModalOpen = false}/> -->
         <SmallModal
            label="Script" 
            close={() => createModalOpen = false}
            actions={{"add": createScript}}
        >
            <Parameter label="Name">
                <input bind:value={newScriptName}/>
            </Parameter>
         </SmallModal>
    {/if}
</div> 

{#if editScript}
<div class="container ui-block">
    <ScriptEdit script={editScript} onDone={() => {editScript = undefined;}}/>
</div>
<!-- {:else}
<div class="container ui-block">
    <ScriptCreate/>
</div> -->
{/if}