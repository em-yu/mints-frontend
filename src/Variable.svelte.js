import { initLine, addToScene, deleteFromScene, addSegmentinLine, initSphere } from "./threeScene.js";


export class Variable {

    // We wrap these properties in $state() to enable svelte to reactively update the UI when they're changed
    constructor(name) {
        this.name = $state(name);
        this.visible = $state(false);
        this.ID = -1;
    }

    setID(id) {
        this.ID = id;
    }

    toggleVisibility() {
        this.visible = !this.visible;
        if (this.visible) {
            this.display();
        }
        else {
            this.hide();
        }
    }

    get() {
        console.error("unimplemented!");
    }

    display() {
        console.error("unimplemented!");
    }

    hide() {
        console.error("unimplemented!");
    }

    toJSON() {
        return {
            "name": this.name,
            "ID": this.ID
        };
    }

    fromJSON(jsonData) {
        this.name = jsonData.name;
        this.ID = jsonData.ID;
    }
}

export class Path extends Variable {

    constructor(name) {
        super(name);
        // Format: [ [x, y, z], [x, y, z], ... ]
        this.points = [];
        this.type = "PATH";

        this.pathObject = undefined;
    }

    get() {
        return this.points;
    }

    addPoint(point) {
        this.points.push(point);
        this.display(); // not the most efficient, would be nice to just append the new point
    }

    display() {
        console.log("display path");
        // render path in three.js scene
        // console.log("display path");
        // Initialize 3D viewer primitives
        if (this.pathObject)
            deleteFromScene(this.pathObject);
        this.pathObject = initLine();
        addToScene(this.pathObject);

        // preview travel move
        // addSegmentinLine(pathObject, machinePos, pathPts[0], "#f5dd42");

        for (let i = 0; i < this.points.length - 1; i++) {
            let ptA = this.points[i];
            let ptB = this.points[i + 1];
            addSegmentinLine(this.pathObject, ptA, ptB, "#2495D1");
        }
    }

    hide() {
        // delete three.js objects
        // console.log("hide path");
        if (this.pathObject)
            deleteFromScene(this.pathObject);
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "PATH";
        data.points = this.points;
        return data;
    }

    fromJSON(jsonData) {
        super.fromJSON(jsonData);
        this.points = jsonData.points;
    }
}

export class Point extends Variable {

    constructor(name) {
        super(name);
        // Format: [x, y, z]
        this.type = "POINT";
        this.coordinates = [];
        
        this.pointObject = undefined;
    }

    get() {
        return this.coordinates;
    }

    set(point) {
        this.coordinates = point;
        this.display();
    }

    display() {
        // render path in three.js scene
        if (this.pointObject)
            deleteFromScene(this.pointObject);

        this.pointObject = initSphere({color: "#2495D1"});
        addToScene(this.pointObject);
        console.log(this.pointObject);
        if (this.coordinates.length == 3)
            this.pointObject.position.set(...this.coordinates);
    }

    hide() {
        if (this.pointObject)
            deleteFromScene(this.pointObject);
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "POINT";
        data.coordinates = this.coordinates;
        return data;
    }

    fromJSON(jsonData) {
        super.fromJSON(jsonData);
        this.coordinates = jsonData.coordinates;
    }
}

export class Value extends Variable {

    constructor(name) {
        super(name);
        this.type = "VALUE";
        this.value = 0;
    }

    get() {
        return this.value;
    }

    set(value) {
        this.value = value;
    }

    display() {
        // render path in three.js scene
    }

    hide() {
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "VALUE";
        data.value = this.value;
        return data;
    }

    fromJSON(jsonData) {
        super.fromJSON(jsonData);
        this.value = jsonData.value;
    }
}

export class PathSegments extends Variable {

    constructor(name) {
        super(name);
        // Format: [ [[x, y, z], [x, y, z], ...], [...] ]
        this.segments = [];
        this.type = "SEGMENTS";

        this.pathObject = undefined;
    }

    get() {
        return this.segments;
    }

    // addPoint(point) {
    //     this.points.push(point);
    //     this.display(); // not the most efficient, would be nice to just append the new point
    // }

    display() {
        // render path in three.js scene
        // console.log("display path");
        // Initialize 3D viewer primitives
        if (this.pathObject)
            deleteFromScene(this.pathObject);
        this.pathObject = initLine();
        addToScene(this.pathObject);

        for (let s = 0; s < this.segments.length - 1; s++) {
            for (let i = 0; i < this.segments[s].length - 1; i++) {
                let ptA = this.segments[s][i];
                let ptB = this.segments[s][i + 1];
                addSegmentinLine(this.pathObject, [ptA[0], ptA[1], 0], [ptB[0], ptB[1], 0], "#2495D1");
            }
        }

    }

    hide() {
        // delete three.js objects
        // console.log("hide path");
        if (this.pathObject)
            deleteFromScene(this.pathObject);
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "SEGMENTS";
        data.segments = this.segments;
        return data;
    }

    fromJSON(jsonData) {
        super.fromJSON(jsonData);
        this.segments = jsonData.segments;
    }
}

export function createVariable(type, name) {
    let variable;
    switch(type) {
        case "PATH":
            variable = new Path(name);
            break;
        case "POINT":
            variable = new Point(name);
            break;
        case "VALUE":
            variable = new Value(name);
            break;
        case "SEGMENTS":
            variable = new PathSegments(name);
            break;
    }
    return variable;
}