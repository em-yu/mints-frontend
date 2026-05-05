<script>
    import JogUI from './JogUI.svelte';
    import { onDestroy, onMount } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import { addValueToArray, programState, read } from "./ProgramState.svelte";
    import { initLine, addToScene, deleteFromScene, addSegmentinLine } from "./threeScene.js";

    let { saveKey, switchProgram = () => {} } = $props();

    // let saveKey = "DIP_PATH";


    // -- State visualization -- 
    let pathObject;

    let dlAnchorElem;

    function formatArray(arr) {
        if (arr == undefined)
            return "[]";
        // $inspect(arr);
        let s = ""
        for (let i = 0; i < arr.length; i++) {
            s += `[ ${arr[i][0]}, ${arr[i][1]}, ${arr[i][2]} ]`;
            s += i < arr.length - 1 ? ",<br/>" : "";
        }
        return s;
    }


    // -- Program state management interactions (program loop) -- 
    function saveCurrentPosition() {
        const currentPosition = programState.machine;
        // warning: make sure to make a copy of the position to save it
        addValueToArray(saveKey, [currentPosition.x, currentPosition.y, currentPosition.z]);

        // Update viewer
        const pathPts = read(saveKey)
        if (pathPts.length > 1) {
            console.log(read(saveKey));
            let ptA = pathPts[pathPts.length - 2];
            let ptB = pathPts[pathPts.length - 1];
            addSegmentinLine(pathObject, ptA, ptB);
        }
    }
    function getFileName() {
        return `${new Date().toISOString()}_${saveKey}`;
    }

    function exportPath() {
        let data = read(saveKey);
        let dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data));
        dlAnchorElem.setAttribute("href",     dataStr     );
        dlAnchorElem.setAttribute("download", `${getFileName()}_path.json`);
        dlAnchorElem.click();
    }


    onMount(() => {
        console.log("PathMaking mount");
        console.log(read(saveKey));

        // Initialize 3D viewer primitives
        pathObject = initLine();
        addToScene(pathObject);

        // Update viewer
        const pathPts = read(saveKey);
        if (pathPts != undefined && pathPts.length > 1) {
            for (let i = 0; i < pathPts.length - 1; i++) {
                let ptA = pathPts[i];
                let ptB = pathPts[i + 1];
                addSegmentinLine(pathObject, ptA, ptB);
            }
        }
    });

    onDestroy(() => {
        deleteFromScene(pathObject);
    });

</script>

<JogUI/>

<div>Add current position to path:</div>

<div>
    path = <br/>
        {@html formatArray(read(saveKey))} <br/>
</div>

<Button onclick={() => saveCurrentPosition()}>
    add point
</Button>

<Button onclick={() => exportPath()}>
    export path
</Button>

<a id="downloadAnchorElem" style="display:none" bind:this={dlAnchorElem}>
download
</a>