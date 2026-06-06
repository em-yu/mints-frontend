<script>
    import { applicationData, programState } from "./ProgramState.svelte";
    import { CallbackAction, mainQueue, Action } from "./ActionQueue.js";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { onDestroy } from "svelte";

    let activeSequenceIdx = $state(-1);
    let activeProgram = $state(undefined);

    let running = $state(false);

    let uiArgs = $derived.by(() => {
        let val = {};
        applicationData.triggers.forEach(trigger => {
            let variable = applicationData.variables[trigger.path];
            if (variable.type == "EXPRESSION") {
                let requestedArguments = variable.getUIArguments();
                val[trigger.ID] = {}
                requestedArguments.forEach(arg => {
                    val[trigger.ID][arg.name] = arg.default;
                })
            }
        })
        return val;
    });


    // function start() {
    //     running = true;
    //     let firstProgramID = applicationData.sequence[0];
    //     let firstProgram = applicationData.programs[firstProgramID];
    //     activeSequenceIdx = 0;

    //     runProgram(firstProgram);

    // }

    // function stop() {
    //     running = false;
    //     if (activeProgram) {
    //         activeProgram.hide();
    //         // TODO: eventually, the program itself could define its "stop" actions
    //         // since the move that brings the machine back to its home position should be programmed in a way that avoids collisions
    //         let queue = activeProgram.getPauseActions(programState.machine);
    //         queue.push(new Action("GO_TO", {"target": [0, 0, 10]}));
    //         queue.push(new Action("GO_TO", {"target": [0, 0, 0]}));
    //         mainQueue.reset();

    //         mainQueue.concatenate(queue);
    //     }

    // }

    function handleKeyDown(e) {
        console.log(e.code);
        // if (e.code == "Space") {
        //     if (running) {
        //         stop();
        //     }
        //     else {
        //         start();
        //     }
        // }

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
    // function runProgram(program) {
    //     let queue = program.buildQueue();
    //     queue.unshift(new CallbackAction(
    //         () => {
    //             program.display();
    //         }
    //     ))
    //     queue.push(new CallbackAction(
    //         () => {
    //             program.hide();
    //             // switch to next program if there's any
    //             if (activeSequenceIdx < applicationData.sequence.length - 1) {
    //                 activeSequenceIdx += 1;
    //                 activeProgram = applicationData.programs[applicationData.sequence[activeSequenceIdx]];
    //             }
    //             else {
    //                 console.log("done with sequence!");
    //                 running = false;
    //                 activeProgram = undefined;
    //                 activeSequenceIdx = -1;
    //                 mainQueue.append(new Action("GO_TO", {"target": [0, 0, 10]}));
    //                 mainQueue.append(new Action("GO_TO", {"target": [0, 0, 0]}));
    //             }
    //         }
    //     ))
    //     mainQueue.concatenate(queue);

    //     activeProgram = program;

    // }

    function runTrigger(trigger) {
        // TODO: handle multiple programs..

        let queue = [];
        let interruptedProgram = activeProgram;

        // let pathsToExecute = trigger.paths.map(varId => applicationData.variables[varId]);
        console.log(applicationData.variables);
        console.log(trigger);
        let pathToExecute = applicationData.variables[trigger.path];

        console.log(pathToExecute);

        let compiledValue = pathToExecute.getValue(uiArgs[trigger.ID]);

        // for(const path of pathsToExecute) {
            // let triggeredProgram = applicationData.programs[triggeredProgramID];
            compiledValue.forEach(pt => {
                queue.push(new Action("GO_TO", {"target": pt}));
            });
            // let progQueue = triggeredProgram.buildQueue();
            // progQueue.unshift(new CallbackAction(
            //     () => {
            //         activeProgram = triggeredProgram;
            //         // TODO: maybe here we also handle showing/hiding prog specific UI
            //     }
            // ))
            // queue = queue.concat(progQueue);
        // }

        queue.unshift(new CallbackAction(
            () => {
                activeProgram = trigger
                pathToExecute.display(uiArgs[trigger.ID]);
            }
        ))

        console.log(queue);

        if (interruptedProgram != undefined) {
            let interruptedProgramPath = applicationData.variables[interruptedProgram.path];

            // TODO: pause and resume actions should be defined at the level of the application/machine

            // let pauseQueue = interruptedProgram.getPauseActions(programState.machine);
            // let resumeQueue = interruptedProgram.getResumeActions(programState.machine);

            // queue = pauseQueue.concat(queue, resumeQueue);

            queue.unshift(new CallbackAction(
                () => {
                    interruptedProgramPath.hide();

                    // interruptedProgram.hide();
                    // for(const triggeredProgramID of triggeredPrograms) {
                    //     let triggeredProgram = applicationData.programs[triggeredProgramID];
                    //     triggeredProgram.display();
                    // }
                }
            ));

            queue.push(new CallbackAction(
                () => {
                    console.log("resuming...");
                    interruptedProgramPath.display(uiArgs[interruptedProgram.ID]);
                    // for(const triggeredProgramID of triggeredPrograms) {
                    //     let triggeredProgram = applicationData.programs[triggeredProgramID];
                    //     triggeredProgram.hide();
                    // }
                    
                }
            ));

        }

        queue.push(new CallbackAction(
            () => {
                pathToExecute.hide();
                activeProgram = interruptedProgram;
            }
        ))
        

        if (interruptedProgram == undefined) {
            mainQueue.concatenate(queue);
        }
        else {
            mainQueue.insert(queue);
        }
    }



</script>

<style>
    .container {
        padding: 10px;
    }

    /* .main-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
    } */

    .program-triggers {
        margin-left: 10px;
        border-left: 1px solid white;
        padding: 0 10px;
    }
</style>

<!-- <svelte:window onkeydown={handleKeyDown} />  -->


<div class="container">
    <h2>Run - {applicationData.name}</h2>

    <!-- <div class="main-controls">
        <Button onclick={start} disabled={running}>Start</Button>
        <Button onclick={stop} disabled={!running}>Stop</Button>
    </div> -->

    <h3>Program sequence</h3>
    {#each applicationData.sequence as programID, index}
        <div class="program-row">
            <div>{index + 1} - {applicationData.programs[programID].name}</div>
        </div>
    {/each}

    {#if activeProgram != undefined}
    <h3>Running: {activeProgram.name}</h3>
    {:else}
    <h3>Idle</h3>
    {/if}

    
    <div class="program-triggers">
        {#each applicationData.triggers.filter(trigger => { return activeProgram != undefined ? trigger.origin == activeProgram.ID : trigger.origin == 0}) as trigger}
        <!-- {#each applicationData.triggers as trigger} -->
            <Button onclick={() => {runTrigger(trigger)}}>
                {trigger.name}
            </Button>
            {@const executedVariable = applicationData.variables[trigger.path]}
            {#if executedVariable.type == "EXPRESSION"}
                <h4>Input variables</h4>
                <!-- {#each executedVariable.getUIArguments() as argument} -->
                {#each Object.entries(uiArgs[trigger.ID]) as [argumentName, argumentValue]}
                    <!-- <div>{argument.name}</div> -->
                    <Parameter label={argumentName}>
                        <input type="number" onchange={(e) => {uiArgs[trigger.ID][argumentName] = parseFloat(e.target.value); console.log(uiArgs)}} value={argumentValue}/>
                    </Parameter>
                    <!-- <Parameter label={argument.name}>
                        <input type="number" onchange={(e) => {uiArgs[trigger.ID][argument.name] = parseFloat(e.target.value); console.log(uiArgs)}}/>
                    </Parameter> -->
                {/each}
            {/if}
            <!-- {#each trigger.programs as triggeredProgram, triggeredProgramIdx}
                <div>
                    {triggeredProgramIdx + 1} - {applicationData.programs[triggeredProgram].name}
                </div>
            {/each} -->
        {/each}
    </div>

</div>