<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import { send } from "./websocket.js";
    import { programs, programState, read } from "./ProgramState.svelte";
    import { initLine, addToScene, deleteFromScene, addSegmentinLine } from "./threeScene.js";
    import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";


    let { 
            pathPoints, 
            // interruptPrograms = []
        } = $props();

    let pathObject;

    let mainPathPoints = [];

    let programStatus = $state("");
    const DEFAULT_STATUS = "Executing path";

    // let retractZ = 5;

    onMount(() => {
        if (pathPoints)
            previewPath(pathPoints);
        // console.log(programKey);
        // Switch program => we don't need it anymore since we now set program key along with other parameters 
        // send({
        //     "event": "SWITCH_PROGRAM",
        //     "input_data": ctrlProgram
        // });
        
    });

    onDestroy(() => {
        deleteFromScene(pathObject);
        sendToSocket("PAUSE_PROGRAM");
    });

    $effect(() => {
        console.log(pathPoints);
        console.log("props changed");
        // Run init without tracking changes on the variables inside it
        // untrack(() => init());
        previewPath(pathPoints);

    });

    function init() {
        // TODO: wrap up program lifecycle logic instead of always repeating the pause/switch/start
        // Pause whatever is the current active program
        // sendToSocket("PAUSE_PROGRAM");
        // Read prior program state?
        // console.log(programState.program);



        loadPath();

        // if (autoPlayMode)
            // startPlay();
    }

    function sendToSocket(event) {
        send({
            "event": event
        })
    }

    // -- Transmit user input to control loop -- 
    // Pre-defined path positions
    function loadPath() {
        let segments2D = read(playKey);

        console.log(segments2D);

        // let machinePos = [programState.machine.x, programState.machine.y, programState.machine.z];

        // let pathPts = [];

        // Queue the motions
        let Z_UP = 10;
        let Z_DOWN = 0;

        programStatus = DEFAULT_STATUS;

        segments2D.forEach(segmentPts => {
            segmentPts.forEach((pt, idx) => {
                // Travel to first point
                if (idx == 0) {
                    // queue go to pt, Z_UP
                    let targetStart = [pt[0], pt[1], Z_UP];
                    mainQueue.append(new Action("GO_TO", {"target": targetStart}));
                    mainPathPoints.push(targetStart);
                }

                // queue go to pt, Z_DOWN
                let target = [pt[0], pt[1], Z_DOWN];

                mainQueue.append(new Action("GO_TO", {"target": target}));

                mainPathPoints.push(target);
                
                if (idx == segmentPts.length - 1) {
                    // queue go to pt, Z_UP
                    let targetEnd = [pt[0], pt[1], Z_UP];
                    mainQueue.append(new Action("GO_TO", {"target": targetEnd}));
                    mainPathPoints.push(targetEnd);
                }
            })
        })

        mainQueue.append(new CallbackAction(() => programStatus = "Done executing path."));
        // Note: just adding with then doesn't really work in cases where we rebuild the queue after an insertion
        // mainQueue.promiseTail.then(() => console.log("done with playing path"));

        // preview
        previewPath(mainPathPoints);
        
    }

    function previewPath(points, color="#2495D1") {
        if (points == undefined || points.length == 0)
            return;   

        console.log(points);

        // Initialize 3D viewer primitives
        if (pathObject)
            deleteFromScene(pathObject);
        pathObject = initLine();
        addToScene(pathObject);

        // preview travel move
        // addSegmentinLine(pathObject, machinePos, pathPts[0], "#f5dd42");

        for (let i = 0; i < points.length - 1; i++) {
            let ptA = points[i];
            let ptB = points[i + 1];
            addSegmentinLine(pathObject, ptA, ptB, color);
        }
    }





</script>

<style>
    /* .program-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
    } */
</style>

<div>
    Status: {programStatus}
</div>
<!-- <div class="program-controls">
    {#each interruptPrograms as program}
        <Button onclick={() => executeInterruptProgram(program)}>
            {program.label}
        </Button>
    {/each}
</div> -->