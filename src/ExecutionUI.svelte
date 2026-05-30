<script>
    import { applicationData, programState } from "./ProgramState.svelte";
    import { CallbackAction, mainQueue } from "./ActionQueue.js";
    import Button from "./ui-components/Button.svelte";

    let activeSequenceIdx = $state(-1);
    let activeProgram = $state(undefined);


    $effect(() => {
        // applicationData.sequence
    })

    function start() {
        let firstProgramID = applicationData.sequence[0];
        let firstProgram = applicationData.programs[firstProgramID];
        activeSequenceIdx = 0;

        runProgram(firstProgram);

    }

    function stop() {
        program.hide();
        mainQueue.reset();
    }

    function runProgram(program) {
        let queue = program.buildQueue();
        queue.unshift(new CallbackAction(
            () => {
                program.display();
            }
        ))
        queue.push(new CallbackAction(
            () => {
                program.hide();
                // switch to next program if there's any
                if (activeSequenceIdx < applicationData.sequence.length - 1) {
                    activeSequenceIdx += 1;
                    activeProgram = applicationData.programs[applicationData.sequence[activeSequenceIdx]];
                }
                else {
                    console.log("done with sequence!");
                    activeProgram = undefined;
                    activeSequenceIdx = -1;
                }
            }
        ))
        mainQueue.concatenate(queue);

        activeProgram = program;

    }

    function runTrigger(triggeredPrograms) {
        // TODO: handle multiple programs..

        let triggeredProgram = applicationData.programs[triggeredPrograms[0]];

        let queue = triggeredProgram.buildQueue();
        console.log(queue);

        let interruptedProgram = activeProgram;
        let pauseQueue = interruptedProgram.getPauseActions(programState.machine);
        let resumeQueue = interruptedProgram.getResumeActions(programState.machine);

        queue = pauseQueue.concat(queue, resumeQueue);

        queue.unshift(new CallbackAction(
            () => {
                interruptedProgram.hide();
                triggeredProgram.display();
            }
        ))


        queue.push(new CallbackAction(
            () => {
                console.log("resuming...");
                interruptedProgram.display();
                triggeredProgram.hide();
                activeProgram = interruptedProgram;
            }
        ))

        mainQueue.insert(queue);
        activeProgram = triggeredProgram;
    }



</script>

<style>
    .container {
        padding: 10px;
    }

    .main-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
    }

    .program-triggers {
        margin-left: 10px;
        border-left: 1px solid white;
        padding: 0 10px;
    }
</style>

<div class="container">
    <h2>Run - {applicationData.name}</h2>

    <div class="main-controls">
        <Button onclick={start}>Start</Button>
        <Button onclick={stop}>Stop</Button>
    </div>

    <h3>Program sequence</h3>
    {#each applicationData.sequence as programID, index}
        <div class="program-row">
            <div>{index + 1} - {applicationData.programs[programID].name}</div>
        </div>
    {/each}

    {#if activeProgram != undefined}
    <h3>Running: {activeProgram.name}</h3>
    
    <div class="program-triggers">
        {#each applicationData.triggers.filter(trigger => trigger.programID == activeProgram.ID) as trigger}
            <Button onclick={() => {runTrigger(trigger.programs)}}>
                {trigger.buttonLabel}
            </Button>
            <!-- {#each trigger.programs as triggeredProgram, triggeredProgramIdx}
                <div>
                    {triggeredProgramIdx + 1} - {applicationData.programs[triggeredProgram].name}
                </div>
            {/each} -->
        {/each}
    </div>
    {/if}
</div>