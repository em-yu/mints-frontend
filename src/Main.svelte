<script>
    import { motionPrograms, programState, read, uiComponents, parsePoint } from "./ProgramState.svelte.js";
    import Button from "./ui-components/Button.svelte";
    import Viewer from "./Viewer.svelte";
    import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";


    const buttonPlugBoard = {
        "load": {
            "Play Main Drawing": "play_main",
            "Record Dipping": "record_dip",
        }
    }


    let activeProgramKey = $state("load");
    let activeProgram = $derived(motionPrograms[activeProgramKey]);

    function switchProgram(newProgram) {
        console.log("switch to " + newProgram);
        activeProgramKey = newProgram;
    }

    // This works somewhat but it is unsatisfactory to have this code be in Main
    // The best would be to somehow trigger the correct component to get mounted
    // Maybe the actions themselves need to be triggering what component is active
    // Because we could imagine switching component upon an action finishing
    // eg: the case where we have an interrupt + jog
    function executeInterruptProgram(program) {
        let interruptActions = [];
        let toolpathPoints = [];
        program.programs.forEach((programKey) => {
            let actionData = motionPrograms[programKey].props;
            let points = read(actionData.playKey);
            // interruptActions.push(new CallbackAction(() => {programStatus = actionData.label}));
            points.forEach((point) => {
                let targetPoint = parsePoint(point);
                toolpathPoints.push(targetPoint);
                interruptActions.push(new Action("GO_TO", {"target": targetPoint}));
            })
        });

        // previewPath(toolpathPoints, "#f5dd42");

        // interruptActions.push(new CallbackAction(() => {
        //     programStatus = DEFAULT_STATUS;
        //     previewPath(mainPathPoints);
        // }));


        mainQueue.insert(interruptActions);
    }
    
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
        <!-- {#each activeProgram.components as ob} -->
        <activeProgram.component {...activeProgram.props}/>
        <!-- {/each} -->

        {#each activeProgram.uiComponents as programKey}
        {@const uiOb = uiComponents[programKey]}
            <h3>{uiOb.label}</h3>
            <uiOb.component {...uiComponents[programKey].props}/>
        {/each}

        {#each activeProgram.switchPrograms as ob}
            <Button onclick={() => switchProgram(ob.program)}>
                {ob.label}
            </Button>
        {/each}

        {#each activeProgram.interruptPrograms as program}
        <Button onclick={() => executeInterruptProgram(program)}>
            {program.label}
        </Button>
    {/each}

        <!-- {#if (activeProgramKey in buttonPlugBoard)}
        <h2>Programs</h2>
        {#each Object.entries(buttonPlugBoard[activeProgramKey]) as [key, value]}
            <Button onclick={() => { switchProgram(value); }}>
            {key}
            </Button>
        {/each}
        {/if} -->

    </div> 

    <Viewer/>

</main>



