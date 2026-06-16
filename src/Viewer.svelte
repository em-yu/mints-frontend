<script>
    import * as THREE from 'three';
    import { CanvasCapture } from 'canvas-capture';
    import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
    import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
    import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
    import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';

    import { onMount } from 'svelte';

    import { programState } from './ProgramState.svelte';
    import { initScene, resizeCanvas, updateEndEffectorPos } from './threeScene.js';

    // import fragmentShader from './shaders/fragment.glsl';
    // import vertexShader from './shaders/vertex.glsl';

    let backgroundColor = "rgb(17, 17, 17)";


    let canvasDOM;
    let canvasContainerDOM;
    // let dimensionsNeedUpdate = true;
    let viewportWidth = $state(0);
    let viewportHeight = $state(0);

    // let renderer, scene, camera;
    // let endEffectorGeometry;
    // let geometry, material;

    // $: viewportWidth, viewportHeight, dimensionsNeedUpdate = true;

    let dimensionsNeedUpdate = true;

    onMount(() => {
        // renderer = new THREE.WebGLRenderer({
        //     canvas: canvasDOM,
        //     antialias: true
        // });

        // Capture
        // CanvasCapture.init(
        //     document.getElementById('viewer'),
        // );

        // CanvasCapture.bindKeyToPNGSnapshot('o', {dpi: 300, name: "viewer_3d"}); 

        initScene(canvasDOM);

        // renderer.setClearColor(new THREE.Color( backgroundColor ));


        // scene = new THREE.Scene();

        // camera = new THREE.PerspectiveCamera( 25, canvasDOM.clientWidth / canvasDOM.clientWidth, 0.1, 1000 );
        // // camera = new THREE.OrthographicCamera();
        // camera.position.set(50, 50, 30);
        // camera.up.set(0, 0, 1);
        // camera.lookAt(0, 0, 0);
        // // camera.updateMatrix();
        // let controls = new OrbitControls( camera, renderer.domElement );
        // controls.update();

        // let radius = 0.5;
        // let geometry = new THREE.SphereGeometry( radius, 10, 10 );

        // const material = new THREE.MeshBasicMaterial({color: 0x44aa88});
        // endEffectorGeometry = new THREE.Mesh( geometry, material );
        // scene.add( endEffectorGeometry );

        // const size = 100;
        // const divisions = 10;
        // const gridHelper = new THREE.GridHelper( size, divisions );
        // gridHelper.rotateX(Math.PI/2);
        // scene.add( gridHelper );

        // // renderer.render(scene, camera);

        // renderer.setAnimationLoop( animate );

    });

    $effect(() => {
        resizeCanvasToDisplaySize();
        
        if ('x' in programState.machine && 'y' in programState.machine && 'z' in programState.machine)
            updateEndEffectorPos(programState.machine.x, programState.machine.y, programState.machine.z);

    });

    // function animate() {
    //     // console.log("draw scene");
    //     renderer.render( scene, camera );

    //     CanvasCapture.checkHotkeys();
    // }


    function resizeCanvasToDisplaySize() {
        // TODO: prevent running it if the viewport size is not actually changed
        let parentWidth = viewportWidth;
        let parentHeight = viewportHeight;

        // console.log("resizing");

        if (!canvasDOM || !canvasContainerDOM)
            return;

        resizeCanvas(parentWidth, parentHeight)

    }



</script>

<style>

    #canvas-container {
        background-color: rgb(37, 37, 37);
        height: 100%;
        overflow: hidden;
        width: 100%;
        /* display: flex; */
    }


</style>



<div id="canvas-container" bind:this={canvasContainerDOM} bind:clientWidth={viewportWidth} bind:clientHeight={viewportHeight}>
    <canvas id="viewer" bind:this={canvasDOM}></canvas>
</div>