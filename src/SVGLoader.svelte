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

        svgShape.children.forEach((child) => {
            if (child instanceof paper.Path) {
                console.log(child);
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

                    // Last pt
                    if (idx == child.segments.length) {
                        let lastPt = [x, y, penUp];
                        toolpathPoints.push(lastPt);
                    }
                })
            }

        });

        console.log(toolpathPoints);
        write(loadKey, toolpathPoints);



    })

</script>

<div id="paper-canvas-container" style="display: none" >
    <canvas id="viewer" bind:this={canvasDOM}></canvas>
</div>