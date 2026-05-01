<script>
    import { onMount } from "svelte";

    import { write } from "./ProgramState.svelte";

    // import { SVG } from '@svgdotjs/svg.js'
    import svgDrawing from "./input/drawing_1.svg";
    import paper from 'paper';
    import { tool } from "paper/dist/paper-core";

    let { loadKey, scale } = $props();

    // const svgPts = SVG().svg(svgDrawing);
    // console.log(svgPts.find("path"));

    // svgPts.find("path").forEach((path) => console.log(path.array()));

    let canvasDOM;

    let penDown = 0;
    let penUp = 5;

    onMount(() => {
        console.log(svgDrawing);
        let project = paper.setup(canvasDOM).project;
        // console.log(project);
        let svgShape = project.importSVG(svgDrawing, {expandShapes: true});
        // console.log(svgShape);

        // TODO: handle pen up etc
        let toolpathPoints = [];

        let segments = [];

        svgShape.children.forEach((child) => {
            if (child instanceof paper.Path) {
                console.log(child);
                let segmentPts = [];
                child.segments.forEach((segment, idx) => {
                    let x = segment.point.x * scale;
                    let y = segment.point.y * scale;
                    // First pt
                    if (idx == 0) {
                        let firstPt = [x, y, penUp];
                        toolpathPoints.push(firstPt);
                    }

                    let pt3D = [x, y, penDown];
                    toolpathPoints.push(pt3D);

                    segmentPts.push([x, y]);

                    // Last pt
                    if (idx == child.segments.length) {
                        let lastPt = [x, y, penUp];
                        toolpathPoints.push(lastPt);
                    }
                });

                segments.push(segmentPts);
            }

        });

        // Test: huge procedural set of segments for stress testing
        // let segmentCount = 10;
        // let max = 20;
        // for (let i = 0; i < segmentCount; i++) {
        //     let ptA = [Math.random() * max, Math.random() * max];
        //     let ptB = [Math.random() * max, Math.random() * max];
        //     segments.push([ptA, ptB]);
        // }

        // let length = 50;
        // let divisions = 5;
        // let longSegment = [];
        // for (let i = 0; i < divisions; i++) {
        //     longSegment.push([i * length / divisions, 0]);
        // }
        // segments.push(longSegment);

        // console.log(toolpathPoints);
        // write(loadKey, toolpathPoints);
        write(loadKey, segments);

    })

</script>

<div id="paper-canvas-container" style="display: none" >
    <canvas id="viewer" bind:this={canvasDOM}></canvas>
</div>