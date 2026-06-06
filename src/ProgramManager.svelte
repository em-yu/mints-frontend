<script>
    import ProgramCreate from "./ProgramCreate.svelte";
    import ProgramEdit from "./ProgramEdit.svelte";
    import ProgramExecutionEdit from "./ProgramExecutionEdit.svelte";
    import { applicationData } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";

    let newProgramName = $state("");
    let newProgramType = $state("PATH");

    let editProgram = $state(undefined);

    function openEditor(program) {
        editProgram = program;
    }

</script>


<style>

    .container {
        border-bottom: 1px white solid;
        padding: 10px;
    }

    /* .prog-button {
        padding: 5px;
        margin-bottom: 5px;
        border-bottom: 1px solid white;
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        gap: 5px;
    }

    .prog-actions {
        display: flex;
        flex-direction: row;
        gap: 2px;
    } */

</style>


<div class="container">

    <h2>Programs</h2>
    <!-- <div>
        {#each Object.values(applicationData.programs) as program}
        <div class="prog-button">
            <div>
                {program.name}
            </div>
            <div class="prog-actions">
                <Button onclick={() => openEditor(program)}>
                    <i class="material-icons">edit</i>
                </Button>
            </div>
        </div>
        {/each}
    </div>
    {#if editProgram}
        <ProgramEdit program={editProgram} onDone={() => {editProgram = undefined;}}/>
    {:else}
        <ProgramCreate/>
    {/if} -->

    <ProgramExecutionEdit/>

</div> 