<script>
    import { programState, read, uiComponents, interpretPoint, interpretProp } from "./ProgramState.svelte.js";
    import Button from "./ui-components/Button.svelte";
    import Viewer from "./Viewer.svelte";
    import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";
    import { motionPrograms } from "./MotionPrograms.js";


    let activeProgramKey = $state("procedural_lines");
    // let activeProgramKey = $state("load");
    let activeProgram = $derived(motionPrograms[activeProgramKey]);
    let interpretedProps = $state({});

    function switchProgram(program) {
        let prevProgramKey = activeProgramKey;
        activeProgramKey = program.program;
        console.log("switch to " + activeProgramKey);
        let props = {};
        for (const [key, value] of Object.entries(activeProgram.props)) {
            props[key] = interpretProp(value);
        }
        console.log(props);
        if (activeProgram.executor) {
            let ExecutorClass = activeProgram.executor;
            let executor = new ExecutorClass(props);
            let actions = executor.buildQueue();

            if (program.type == "insert") {
                actions.push(new CallbackAction(() => {
                    console.log("going back to " + prevProgramKey);
                    switchProgram({
                        program: prevProgramKey,
                        type: 'resume'
                    });
                }))
                mainQueue.insert(actions);
            }
            else if (program.type == "append") {
                mainQueue.concatenate(actions);
            }
            else if (program.type == "replace") {
                mainQueue.reset();
                mainQueue.concatenate(actions);
            }

            interpretedProps = executor.getProps();
            console.log(interpretedProps);
        }
        

    }

    // This works somewhat but it is unsatisfactory to have this code be in Main for the interrupts but not for the other types of programs
    // The best would be to somehow trigger the correct component to get mounted

    // Maybe we reverse it: the actions themselves trigger what component is active, instead of components queuing actions
    // Because we could imagine switching component upon an action finishing
    // eg: the case where we have an interrupt + jog
    // Probably I want to pull the action queuing logic from within the components mount method?
    // Perhaps it needs to be managed by Main? in switchProgram or smth?
    // Keep components to be purely responsible for synchronous logic within programs (like jogging interaction, or saving data)
    // function executeInterruptProgram(program) {
    //     let interruptActions = [];
    //     let toolpathPoints = [];
    //     program.programs.forEach((programKey) => {
    //         let actionData = motionPrograms[programKey].props;
    //         let points = read(actionData.playKey);
    //         // interruptActions.push(new CallbackAction(() => {programStatus = actionData.label}));
    //         points.forEach((point) => {
    //             let targetPoint = parsePoint(point);
    //             toolpathPoints.push(targetPoint);
    //             interruptActions.push(new Action("GO_TO", {"target": targetPoint}));
    //         })
    //     });

    //     // TODO: ideally we want the points to be displayed, but this isn't possible from Main
    //     // previewPath(toolpathPoints, "#f5dd42");

    //     // interruptActions.push(new CallbackAction(() => {
    //     //     programStatus = DEFAULT_STATUS;
    //     //     previewPath(mainPathPoints);
    //     // }));


    //     mainQueue.insert(interruptActions);
    // }
    
</script>

<style>

main {
    background-color: rgb(17, 17, 17);
    color: white;
    height: 100%;
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: row;
}

.control-bar {
    display: flex;
    flex-direction: column;
    gap: 5px;
    color: inherit;
    background-color: inherit;
    padding: 20px;
    min-width: 300px;
}

</style>

<main>
    <div class="control-bar">
        <!-- <h1>Motion Programming UI</h1> -->

        <h2>State</h2>
        <div>
            position = [ {programState.machine.x.toFixed(3)}, {programState.machine.y.toFixed(3)}, {programState.machine.z.toFixed(3)} ]
        </div>

        <div>
            program status = {programState.program.status}
        </div>


        <h2>Program commands</h2>
        <!-- <div>
            Key = {activeProgramKey}
        </div> -->

        <activeProgram.ui {...activeProgram.props} {...interpretedProps}/>

<!-- 
        {#each activeProgram.uiComponents as programKey}
        {@const uiOb = uiComponents[programKey]}
            <h3>{uiOb.label}</h3>
            <uiOb.component {...uiComponents[programKey].props}/>
        {/each} -->

        {#each activeProgram.switchPrograms as program}
            <Button onclick={() => switchProgram(program)}>
                {program.label}
            </Button>
        {/each}

        {#each activeProgram.interruptPrograms as program}
        <Button onclick={() => executeInterruptProgram(program)}>
            {program.label}
        </Button>
    {/each}

    </div> 

    <Viewer/>

</main>



