<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import { applicationData, getVariablesByType, programState } from './ProgramState.svelte';

    let programToAdd = $state(undefined);

    function addProgram() {
        if (programToAdd)
            applicationData.execution.sequence.push(programToAdd.ID);
    }

    $effect(() => {
        console.log($state.snapshot(applicationData));
    })


</script>

<style>
    .edit-controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .program-row {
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
    }

    .program-triggers {
        margin-left: 10px;
        border-left: 1px solid white;
        padding: 0 10px;
    }

    .add-row {
        padding-top: 5px;
        border-top: 1px solid white;
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: baseline;
    }

</style>

<h3>Execution</h3>

<div class="edit-controls">

    <!-- Ordered list that can be edited -->
    {#each applicationData.sequence as programID, index}
        <div class="program-row">
            <div>{index + 1} - {applicationData.programs[programID].name}</div>
            <div class="prog-actions">
                <!-- <Button onclick={() => {}}>
                    <i class="material-icons">arrow_circle_right</i>
                </Button> -->
            </div>
        </div>
        <div class="program-triggers">
            {#each applicationData.triggers.filter(trigger => trigger.programID == programID) as trigger}
                <div>
                    {trigger.name} ({trigger.buttonLabel})
                </div>
                {#each trigger.programs as triggeredProgram, triggeredProgramIdx}
                    <div>
                        {triggeredProgramIdx + 1} - {applicationData.programs[triggeredProgram].name}
                    </div>
                {/each}
            {/each}
        </div>
    {/each}

    <div class="add-row">
        <select bind:value={programToAdd}>
            {#each Object.values(applicationData.programs) as program}
                <option value={program}>{program.name}</option>
            {/each}
        </select>
        <Button onclick={addProgram}>Add program</Button>
    </div>

</div>
