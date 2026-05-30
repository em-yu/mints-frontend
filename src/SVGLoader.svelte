<script>
    import { onMount } from "svelte";
    import Parameter from "./ui-components/Parameter.svelte";

    import { write } from "./ProgramState.svelte";

    // import { SVG } from '@svgdotjs/svg.js'
    // import svgDrawing from "./input/drawing_1.svg";
    import paper from 'paper';

    let { variable } = $props();

    // const svgPts = SVG().svg(svgDrawing);
    // console.log(svgPts.find("path"));

    // svgPts.find("path").forEach((path) => console.log(path.array()));

    let canvasDOM;
    let project;

    let files = $state();
    let scale = $state(1);

    // let penDown = 0;
    // let penUp = 5;

    onMount(() => {
        project = paper.setup(canvasDOM).project;
    })

    function load() {
        console.log(files);

        let file = files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.readAsText(file, 'UTF-8');
        reader.onload = (({ target }) => {
            console.log(target.result);

            let svgShape = project.importSVG(target.result, {expandShapes: true});
            console.log(svgShape);

            // TODO: handle pen up etc
            let toolpathPoints = [];

            let segments = [];

            console.log(scale);

            svgShape.children.forEach((child) => {
                if (child instanceof paper.Path) {
                    console.log(child);
                    let segmentPts = [];
                    child.segments.forEach((segment, idx) => {
                        let x = segment.point.x * scale;
                        let y = segment.point.y * scale;

                        console.log([x, y]);

                        segmentPts.push([x, y]);

                    });

                    segments.push(segmentPts);
                }

            });

            variable.segments = segments;
            console.log(variable);
            variable.display();
        });

        return;
        
        // console.log(project);
        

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
        // write(writeKey, segments);

    }

</script>

<div id="paper-canvas-container" style="display: none" >
    <canvas id="viewer" bind:this={canvasDOM}></canvas>
</div>

<h2>Load SVG</h2>
<Parameter label="SVG">
    <input type="file" onchange={load} bind:files/>
</Parameter>
<Parameter label="Scale">
    <input type="number" step="0.1" min="0.1" bind:value={scale}/>
</Parameter>