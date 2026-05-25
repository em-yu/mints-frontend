import { applicationData } from "./ProgramState.svelte";
import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";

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

    get(name) {
        if (!name in this.variables) {
            console.error(`Variable ${name} does not exist in program ${this.name}`);
            return;
        }

        let appDataAddress = this.variables[name].address;

        if (!appDataAddress) {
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

        if (applicationData.variables[appDataKey].type != this.variables[name].type) {
            console.error(`Variable with key ${appDataKey} is of type ${applicationData.variables[appDataKey].type}, cannot be used for type ${this.variables[name].type}.`);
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


    buildQueue() {
        let queue = [];
        // let pathPoints = [];

        // Read variables
        let path = this.get("path");

        path.forEach(pt => {
            queue.push(new Action("GO_TO", {pt}));
        });

        return queue;
    }

}


export class DrawSegments2D extends Program {
    constructor(name) {
        super(name);

        this.registerVariable("segments2D", "SEGMENTS");
        this.registerVariable("zUp", "VALUE");
        this.registerVariable("zDown", "VALUE");
    }


    buildQueue() {
        let queue = [];
        // let pathPoints = [];

        // Read variables
        let segments2D = this.get("segments2D");
        let zUp = this.get("zUp");
        let zDown = this.get("zDown");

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

        queue.push(new Action("GO_TO", {"target": [positionWhenPaused.x, positionWhenPaused.y, get("zUp")]}));

        return queue;
    }

    getResumeActions(positionWhenPaused) {
        let queue = [];

        queue.push(new Action("GO_TO", {"target": [positionWhenPaused.x, positionWhenPaused.y, get("zUp")]}));
        queue.push(new Action("GO_TO", {"target": [positionWhenPaused.x, positionWhenPaused.y, get("zDown")]}));

        return queue;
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