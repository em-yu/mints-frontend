import { applicationData } from "./ProgramState.svelte";
import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";
import { initLine, addToScene, deleteFromScene, addSegmentinLine, initSphere } from "./threeScene.js";

export const ExecutionMode = Object.freeze({
    Replace: 0,
    Append: 1,
    Insert: 2
});

export class Program {

    constructor(name) {
        this.name = name;
        this.variables = {};
        this.ID = -1;
    }

    setID(id) {
        this.ID = id;
    }

    registerVariable(name, type) {
        this.variables[name] = {
            "type": type,
            "address": undefined
        }
    }

    // registerArrayVariable(name, type) {
    //     this.variables[name] = {
    //         "type": type,
    //         "addresses": []
    //     }
    // }

    get(name, optUserInput = {}) {

        return this.getVariable(name).getValue(optUserInput);

    }

    getVariable(name) {
        if (!name in this.variables) {
            console.error(`Variable ${name} does not exist in program ${this.name}`);
            return;
        }

        let appDataAddress = this.variables[name].address;

        if (appDataAddress === undefined) {
            console.error(`Variable ${name} is undefined in program ${this.name}`);
            return;
        }

        if (!appDataAddress in applicationData.variables) {
            console.error(`Variable ${name} is undefined in application data`);
            return;
        }

        return applicationData.variables[appDataAddress];
    }

    set(name, appDataKey) {
        if (!name in this.variables) {
            console.error(`Variable ${name} does not exist in program ${this.name}`);
            return;
        }

        // TODO: type check?
        if (!appDataKey in applicationData.variables) {
            console.error(`Variable with key ${appDataKey} does not exist in current application data.`);
            return;
        }
        // console.log(applicationData.variables[appDataKey]);
        // console.log(this.variables)
        // console.log(name);
        if (applicationData.variables[appDataKey].getOutputType() != this.variables[name].type) {
            console.error(`Variable with key ${appDataKey} is of type ${applicationData.variables[appDataKey].getOutputType()}, cannot be used for type ${this.variables[name].type}.`);
            return;
        }

        this.variables[name].address = appDataKey;
    }

    execute(executionMode) {
        let programActions = this.buildQueue();

        programActions.unshift(new CallbackAction(onStart));
        programActions.push(new CallbackAction(onEnd));

        if (executionMode == ExecutionMode.Insert) {
            // programActions.push(new CallbackAction(() => {
            //     console.log("going back to " + prevProgramKey);
            //     switchProgram({
            //         program: prevProgramKey,
            //         type: 'resume'
            //     });
            // }))
            mainQueue.insert(programActions);
        }
        else if (executionMode == ExecutionMode.Append) {
            mainQueue.concatenate(programActions);
        }
        else if (executionMode == ExecutionMode.Replace) {
            mainQueue.reset();
            mainQueue.concatenate(programActions);
        }

    }

    onStart() {
        // display UI that lets us trigger other programs
        // display program 3D vis
    }

    onEnd() {
        // trigger another program? or just idle
        // hide 3D vis
    }

    // Abstract method, implemented in derived classes
    buildQueue() {
        console.error("unimplemented!");
    }

    getPauseActions() {
        return [];
    }

    getResumeActions() {
        return [];
    }


    toJSON() {
        return {
            name: this.name,
            ID: this.ID,
            variables: this.variables
        };
    }

    fromJSON(jsonData) {
        this.name = jsonData.name;
        this.ID = jsonData.ID;
        this.variables = jsonData.variables;
    }
}


export class ExecutePath extends Program {
    constructor(name) {
        super(name);

        this.registerVariable("path", "PATH");
    }


    // TODO: here we could pass the user input down to the expression variables
    buildQueue(optUserInput = {}) {
        let queue = [];
        // let pathPoints = [];

        // Read variables
        let path = this.get("path", optUserInput);

        path.forEach(pt => {
            queue.push(new Action("GO_TO", {"target": pt}));
        });

        return queue;
    }

    display() {
        console.log("display");
        this.getVariable("path").display();
    }

    hide() {
        this.getVariable("path").hide();
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "ExecutePath";
        return data;
    }

}


export class DrawSegments2D extends Program {
    constructor(name) {
        super(name);

        this.registerVariable("segments2D", "SEGMENTS");
        this.registerVariable("zUp", "VALUE");
        this.registerVariable("zDown", "VALUE");

        this.threeOb = undefined;
    }

    display() {
        if (this.threeOb)
            deleteFromScene(this.threeOb);
        this.threeOb = initLine();
        addToScene(this.threeOb);

        let segments2D = this.get("segments2D");
        let zUp = this.get("zUp");
        let zDown = this.get("zDown");

        segments2D.forEach((segmentPts, segmentIdx) => {
            for (let i = 0; i < segmentPts.length - 1; i++) {

                let ptA = segmentPts[i];
                let ptB = segmentPts[i + 1];

                if (i == 0) {
                    addSegmentinLine(this.threeOb, [ptA[0], ptA[1], zUp], [ptA[0], ptA[1], zDown], "#e1cf08");
                }
                addSegmentinLine(this.threeOb, [ptA[0], ptA[1], zDown], [ptB[0], ptB[1], zDown], "#2495D1");

                if (i + 1 == segmentPts.length - 1) {
                    addSegmentinLine(this.threeOb, [ptB[0], ptB[1], zDown], [ptB[0], ptB[1], zUp], "#e1cf08");
                }
            }

            if (segmentIdx < segments2D.length - 1) {
                // Travel move
                let ptA = segments2D[segmentIdx][segments2D[segmentIdx].length - 1];
                let ptB = segments2D[segmentIdx + 1][0];
                addSegmentinLine(this.threeOb, [ptA[0], ptA[1], zUp], [ptB[0], ptB[1], zUp], "#e1cf08");
            }
        });
    }

    hide() {
        if (this.threeOb)
            deleteFromScene(this.threeOb);
    }


    buildQueue(optUserInput = {}) {
        let queue = [];
        // let pathPoints = [];

        // Read variables
        let segments2D = this.get("segments2D", optUserInput);
        let zUp = this.get("zUp", optUserInput);
        let zDown = this.get("zDown", optUserInput);

        console.log(segments2D);

        segments2D.forEach(segmentPts => {
            segmentPts.forEach((pt, idx) => {
                // Travel to first point
                if (idx == 0) {
                    // queue go to pt, Z_UP
                    let targetStart = [pt[0], pt[1], zUp];
                    queue.push(new Action("GO_TO", {"target": targetStart}));
                    // pathPoints.push(targetStart);
                }

                // queue go to pt, Z_DOWN
                let target = [pt[0], pt[1], zDown];

                // pathPoints.push(target);
                queue.push(new Action("GO_TO", {"target": target}));
                
                if (idx == segmentPts.length - 1) {
                    // queue go to pt, Z_UP
                    let targetEnd = [pt[0], pt[1], zUp];
                    // pathPoints.push(targetEnd);
                    queue.push(new Action("GO_TO", {"target": targetEnd}));
                }
            })
        });

        return queue;
    }

    getPauseActions(positionWhenPaused) {
        let queue = [];

        queue.push(new Action("GO_TO", {"target": [positionWhenPaused.x, positionWhenPaused.y, this.get("zUp")]}));

        return queue;
    }

    getResumeActions(positionWhenPaused) {
        let queue = [];

        queue.push(new Action("GO_TO", {"target": [positionWhenPaused.x, positionWhenPaused.y, this.get("zUp")]}));
        queue.push(new Action("GO_TO", {"target": [positionWhenPaused.x, positionWhenPaused.y, positionWhenPaused.z]}));

        return queue;
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "DrawSegments2D";
        return data;
    }

}


export const ProgramType = Object.freeze({
    ExecutePath: {
        label: "Execute Path",
        value: ExecutePath
    },
    DrawSegments2D: {
        label: "Draw Segments",
        value: DrawSegments2D
    }
})


export const createProgram = (type, name) => {
    let ProgramClass = type.value;
    console.log(type);
    let program = new ProgramClass(name);
    return program;
}