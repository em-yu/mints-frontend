<script>
    import { onMount } from "svelte";

    import { write } from "./ProgramState.svelte";

    // let { writeKey, width, height } = $props();
    let { variable, width = 220, height = 150 } = $props();

    onMount(() => {

        let segments = [];


        // Test: huge procedural set of segments for stress testing
        // let segmentCount = 20;
        // for (let i = 0; i < segmentCount; i++) {
        //     let ptA = [Math.random() * width, Math.random() * height];
        //     let ptB = [Math.random() * width, Math.random() * height];
        //     segments.push([ptA, ptB]);
        // }

        // Grid of random segments
        // let cellDim = 10; // mm
        // let rowCount = Math.floor(height / cellDim);
        // let colCount = Math.floor(width / cellDim);

        // for (let rowIdx = 0; rowIdx < rowCount; rowIdx++) {
        //     for (let colIdx = 0; colIdx < colCount; colIdx++) {
        //         let cellCenterX = colIdx * cellDim + 0.5 * cellDim;
        //         let cellCenterY = rowIdx * cellDim + 0.5 * cellDim;
        //         let randomAngle = Math.random() * 2 * Math.PI;
        //         let randomVec = [cellDim * 0.5 * Math.cos(randomAngle), cellDim * 0.5 * Math.sin(randomAngle)];
        //         let ptA = [cellCenterX - randomVec[0], cellCenterY - randomVec[1]];
        //         let ptB = [cellCenterX + randomVec[0], cellCenterY + randomVec[1]];
        //         segments.push([ptA, ptB]);
        //     }
        // }

        let rowHeight = 10; // mm
        let cellHeight = 20; // mm
        let cellWidth = 10; // mm
        let marginTop = 20;
        let marginLeft = 20;
        let rowCount = Math.floor(height / rowHeight);
        let colCount = Math.floor(width / cellWidth);

        for (let rowIdx = 0; rowIdx < rowCount; rowIdx++) {
            let zigZag = [];
            // Draw a zig zag shape for the whole row
            for (let colIdx = 0; colIdx < colCount; colIdx++) {
                let ptA = [marginLeft + colIdx * cellWidth, marginTop + rowIdx * rowHeight];
                let ptB = [marginLeft + colIdx * cellWidth + 0.5 * cellWidth, marginTop + rowIdx * rowHeight + cellHeight];
                zigZag.push(ptA);
                zigZag.push(ptB);
            }
            segments.push(zigZag);
        }


        // let length = 50;
        // let divisions = 5;
        // let longSegment = [];
        // for (let i = 0; i < divisions; i++) {
        //     longSegment.push([i * length / divisions, 0]);
        // }
        // segments.push(longSegment);

        // console.log(toolpathPoints);
        // write(loadKey, toolpathPoints);
        variable.segments = segments;
        console.log(variable);
        variable.display();

    })

</script>

<!-- <div id="paper-canvas-container" >
    <canvas id="viewer" bind:this={canvasDOM}></canvas>
</div> -->