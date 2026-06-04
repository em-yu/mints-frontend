<script>
    import { applicationData, programState } from "./ProgramState.svelte";
    import { CallbackAction, mainQueue, Action } from "./ActionQueue.js";
    import Button from "./ui-components/Button.svelte";
    import { onDestroy } from "svelte";

    let activeSequenceIdx = $state(-1);
    let activeProgram = $state(undefined);

    let running = $state(false);



    function start() {
        running = true;
        let firstProgramID = applicationData.sequence[0];
        let firstProgram = applicationData.programs[firstProgramID];
        activeSequenceIdx = 0;

        runProgram(firstProgram);

    }

    function stop() {
        running = false;
        if (activeProgram) {
            activeProgram.hide();
            // TODO: eventually, the program itself could define its "stop" actions
            // since the move that brings the machine back to its home position should be programmed in a way that avoids collisions
            let queue = activeProgram.getPauseActions(programState.machine);
            queue.push(new Action("GO_TO", {"target": [0, 0, 10]}));
            queue.push(new Action("GO_TO", {"target": [0, 0, 0]}));
            mainQueue.reset();

            mainQueue.concatenate(queue);
        }

    }

    function handleKeyDown(e) {
        console.log(e.code);
        if (e.code == "Space") {
            if (running) {
                stop();
            }
            else {
                start();
            }
        }

        // Look if there's any relevant trigger
        if (activeProgram) {
            let activeTriggers = applicationData.triggers.filter(trigger => trigger.programID == activeProgram.ID);

            for (const trigger of activeTriggers) {
                if (trigger.keyPress == e.code) {
                    runTrigger(trigger.programs);
                }
            }
        }
        

        
    }

    // TODO: before building the queue, we first must:
    // - check if the program variables request any user input
    // - if yes, 
    //    halt queue
    //    display the appropriate user inputs
    //    build program queue and append upon clicking "done"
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
                    running = false;
                    activeProgram = undefined;
                    activeSequenceIdx = -1;
                    mainQueue.append(new Action("GO_TO", {"target": [0, 0, 10]}));
                    mainQueue.append(new Action("GO_TO", {"target": [0, 0, 0]}));
                }
            }
        ))
        mainQueue.concatenate(queue);

        activeProgram = program;

    }

    function runTrigger(triggeredPrograms) {
        // TODO: handle multiple programs..

        let queue = [];
        let interruptedProgram = activeProgram;

        for(const triggeredProgramID of triggeredPrograms) {
            let triggeredProgram = applicationData.programs[triggeredProgramID];
            let progQueue = triggeredProgram.buildQueue();
            progQueue.unshift(new CallbackAction(
                () => {
                    activeProgram = triggeredProgram;
                    // TODO: maybe here we also handle showing/hiding prog specific UI
                }
            ))
            queue = queue.concat(progQueue);
        }

        console.log(queue);

        let pauseQueue = interruptedProgram.getPauseActions(programState.machine);
        let resumeQueue = interruptedProgram.getResumeActions(programState.machine);

        queue = pauseQueue.concat(queue, resumeQueue);

        queue.unshift(new CallbackAction(
            () => {
                interruptedProgram.hide();
                for(const triggeredProgramID of triggeredPrograms) {
                    let triggeredProgram = applicationData.programs[triggeredProgramID];
                    triggeredProgram.display();
                }
            }
        ))


        queue.push(new CallbackAction(
            () => {
                console.log("resuming...");
                interruptedProgram.display();
                for(const triggeredProgramID of triggeredPrograms) {
                    let triggeredProgram = applicationData.programs[triggeredProgramID];
                    triggeredProgram.hide();
                }
                activeProgram = interruptedProgram;
            }
        ))

        mainQueue.insert(queue);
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

<svelte:window onkeydown={handleKeyDown} /> 

<div class="container">
    <h2>Run - {applicationData.name}</h2>

    <div class="main-controls">
        <Button onclick={start} disabled={running}>Start</Button>
        <Button onclick={stop} disabled={!running}>Stop</Button>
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