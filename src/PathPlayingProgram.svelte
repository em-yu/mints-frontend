<script>
    import { onDestroy, onMount } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import { send } from "./websocket.js";
    import { addValueToArray, programState, read } from "./ProgramState.svelte";
    import { initLine, addToScene, deleteFromScene, addSegmentinLine } from "./threeScene.js";

    let { playKey, ctrlProgram } = $props();

    // -- Transmit user input to control loop -- 
    // Pre-defined path positions
    function loadPath() {
        const pathPts = read(playKey);

        // preview
        if (pathPts != undefined && pathPts.length > 1) {
            for (let i = 0; i < pathPts.length - 1; i++) {
                let ptA = pathPts[i];
                let ptB = pathPts[i + 1];
                addSegmentinLine(pathObject, ptA, ptB, "#2495D1");
            }
        }

        console.log("sending path");
        // send to control program
        send({
            "event": "SET",
            "input_data": { "path": pathPts }
        })
    }

    let pathObject;

    onMount(() => {
        // Initialize 3D viewer primitives
        pathObject = initLine();
        addToScene(pathObject);

        send({
            "event": "SWITCH_PROGRAM",
            "input_data": ctrlProgram
        });

        loadPath();

    });

    onDestroy(() => {
        deleteFromScene(pathObject);
    });

</script>