<script>
    import { applicationData } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import VariableCreate from "./VariableCreate.svelte";
    import VariableEdit from "./VariableEdit.svelte";

    let editVar = $state(undefined);

    function toggleVariableVisibility(variable) {
        console.log(variable);
        variable.toggleVisibility();
    }

    function editVariable(variable) {
        editVar = variable;
    }

    function deleteVariable(variable) {
        delete applicationData.variables[variable.ID];
    }

</script>


<style>
    .container {
        border-bottom: 1px white solid;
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

    <h2>Variables</h2>
    <div>
        {#each Object.values(applicationData.variables) as variable}
        <div class="var-button">
            <div>
                {variable.name} ({variable.type})
            </div>
            <div class="var-actions">
                <Button onclick={() => toggleVariableVisibility(variable)}>
                {#if variable.visible}
                    <i class="material-symbols-outlined">visibility</i>
                {:else}
                    <i class="material-symbols-outlined">visibility_off</i>
                {/if}
                </Button>
                <Button onclick={() => editVariable(variable)}>
                    <i class="material-symbols-outlined">edit</i>
                </Button>
                <Button onclick={() => deleteVariable(variable)}>
                    <i class="material-symbols-outlined">delete</i>
                </Button>
            </div>
        </div>
        {/each}
    </div>
    {#if editVar}
        <VariableEdit variable={editVar} onDone={() => {editVar = undefined;}}/>
    {:else}
        <VariableCreate/>
    {/if}



</div> 