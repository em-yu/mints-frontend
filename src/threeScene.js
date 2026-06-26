import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';


let backgroundColor = "rgb(17, 17, 17)";

let renderer, scene, camera;
let endEffectorGeometry;

let objectsToAdd = [];

export const initScene = (canvasDOM) => {
    renderer = new THREE.WebGLRenderer({
            canvas: canvasDOM,
            antialias: true
    });

    renderer.setClearColor(new THREE.Color( backgroundColor ));

    scene = new THREE.Scene();

    // camera = new THREE.OrthographicCamera();

    // camera.updateMatrix();


    let radius = 2;
    let geometry = new THREE.SphereGeometry( radius, 10, 10 );

    const material = new THREE.MeshBasicMaterial({color: 0x44aa88});
    endEffectorGeometry = new THREE.Mesh( geometry, material );
    scene.add( endEffectorGeometry );

    // const size = 100;
    const size = 180; // 7in
    const divisions = 10;
    const gridHelper = new THREE.GridHelper( size, divisions );
    gridHelper.rotateX(Math.PI/2);
    gridHelper.translateX(size * 0.5);
    gridHelper.translateZ(-size * 0.5);
    scene.add( gridHelper );

    camera = new THREE.PerspectiveCamera( 25, canvasDOM.clientWidth / canvasDOM.clientWidth, 1, 5000 );
    camera.position.set(size * 0.5, size * 0.5, -50);
    camera.up.set(0, 0, -1);
    camera.lookAt(size * 0.5, size * 0.5, 0);
    camera.updateMatrix();
    let controls = new OrbitControls( camera, renderer.domElement );
    controls.update();

    // Add all objects that were cached (TODO: beware of case where an object was added then deleted before the scene got created?)
    objectsToAdd.forEach((ob) => scene.add(ob));
    objectsToAdd = []; // reset array

    // renderer.render(scene, camera);

    renderer.setAnimationLoop( animate );
}

function animate() {
    // console.log("draw scene");
    renderer.render( scene, camera );

    // CanvasCapture.checkHotkeys();
}

export const resizeCanvas = (parentWidth, parentHeight) => {
    if (!renderer)
        return;

    renderer.setSize(parentWidth, parentHeight);
    camera.aspect = parentWidth / parentHeight;
    camera.updateProjectionMatrix();
}

export const updateEndEffectorPos = (x, y, z) => {

    if (endEffectorGeometry != undefined) {
        endEffectorGeometry.position.set(x, y, -z);
    }
}

export const addToScene = (ob) => {
    // If the scene itself isn't loaded yet, just store the object for now
    if (!scene)
        objectsToAdd.push(ob);
    else
        scene.add(ob);
}

export const deleteFromScene = (ob) => {
    if (ob instanceof THREE.Object3D) {
        ob.geometry.dispose();
        ob.material.dispose();

        ob.removeFromParent();
    }
}

const MAX_PATH_POINTS = 30000;

export const initLine = (width = 5.0, zOffset = 0.0) => {
    let pathLineGeometry = new LineSegmentsGeometry();
    pathLineGeometry.setPositions(new Float32Array( MAX_PATH_POINTS * 3 ));
    pathLineGeometry.setColors(new Float32Array( MAX_PATH_POINTS * 3 ));
    pathLineGeometry.instanceCount = 0; // Initialize a big empty array, but indicate that we draw nothing at first
    let pathLineMaterial = new LineMaterial( {
            color: 0xffffff, // set to white avoid influencing vertex colors
            linewidth: width,
            worldUnits: false,
            vertexColors: true,
        });

    pathLineMaterial.polygonOffset = true;
    pathLineMaterial.polygonOffsetFactor = zOffset; // Pushes mesh away from the camera by zOffset
    pathLineMaterial.polygonOffsetUnits = 1; 

    return new LineSegments2(pathLineGeometry, pathLineMaterial);
}

export const addSegmentinLine = (pathObject, positionA, positionB, color = 0xFF00FF) => {
    const pathLineGeometry = pathObject.geometry;

    const segmentsStartAttribute = pathLineGeometry.getAttribute( 'instanceStart'); // xyz
    const segmentsEndAttribute = pathLineGeometry.getAttribute( 'instanceEnd'); // xyz
    const segmentsColorStartAttribute = pathLineGeometry.getAttribute( 'instanceColorStart'); // xyz
    const segmentsColorEndAttribute = pathLineGeometry.getAttribute( 'instanceColorEnd'); // xyz
    
    let pathStartIdx = pathLineGeometry.instanceCount;
    let threeColor = new THREE.Color(color);
    // for (let i = 0; i < pathPoints.length - 1; i++) {
    segmentsStartAttribute.setXYZ(pathStartIdx, positionA[0], positionA[1], -positionA[2]);
    segmentsEndAttribute.setXYZ(pathStartIdx , positionB[0], positionB[1], -positionB[2]);
    segmentsColorStartAttribute.setXYZ(pathStartIdx, threeColor.r, threeColor.g, threeColor.b);
    segmentsColorEndAttribute.setXYZ(pathStartIdx, threeColor.r, threeColor.g, threeColor.b);

        // pathStartIdx += pathPoints.length - 1;
    // }
    pathLineGeometry.instanceCount += 2;

    segmentsStartAttribute.needsUpdate = true;
    segmentsEndAttribute.needsUpdate = true;
    segmentsColorStartAttribute.needsUpdate = true;
    segmentsColorEndAttribute.needsUpdate = true;

    pathLineGeometry.computeBoundingBox();

    pathObject.frustumCulled = false;
}

export const initSphere = ({radius = 0.5, color = 0x44aa88}) => {
    console.log(radius);
    console.log(color);
    let geometry = new THREE.SphereGeometry( radius, 10, 10 );

    const material = new THREE.MeshBasicMaterial({color: color});
    let ob = new THREE.Mesh( geometry, material );
    return ob;
    // scene.add( ob );
}