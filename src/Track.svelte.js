import { initLine, addToScene, deleteFromScene, addSegmentinLine } from './threeScene';
import { Action, CommandAction } from './ActionQueue';

export class Track {
    // constructor(script, preset) {
    constructor(script) {
        this.script = script;
        // this.preset = $state(preset);
        this.t = 0;
        this.commands = [];
        this.arguments = $state({});

        this.name = script.name;

        // if ("$t" in initArgs) {
        //     this.name = `${script.name} - ${initArgs["$t"].value}`;
        // }

        this.dirtyFlag = true;
        this.path = [];

        this.threeDisplayObject = undefined;
        // this.visible = false;

        // populate arguments from script, making a deep copy
        for (let scriptArg of Object.values(this.script.arguments)) {
            // console.log(scriptArg.name);
            // console.log(this.script.getVariable(scriptArg.name, initArgs));
            // console.log(initArgs);
            this.arguments[scriptArg.name] = this.script.getVariable(scriptArg.name).copy();
        }
    }

    getName() {
        return this.name;
    }

    loadPreset(preset) {
        Object.entries(preset.args).forEach(([key, value]) => {this.arguments[key] = value.copy()});
    }

    // getCurrentArgs() {
    //     let args = {};

    //     for (let argument of Object.values(this.script.arguments)) {
    //         args[argument.name] = this.script.getVariable(argument.name, this.arguments);
    //     }

    //     return args;
    // }

    // Returns cached version, unless the arguments were explicitly updated
    compute() {
        if (this.dirtyFlag) {
            this.path = this.script.execute(this.arguments);
            this.dirtyFlag = false;
        }
    }

    compile() {
        // this.compute();
        // return this.path.map(pt => new Action("GO_TO", {"target": pt}));
        this.script.compile(this.arguments);
        this.t = 0;
        this.commands = this.script.commands.map((command, commandIdx) => {
            // let commandCtxt = this.script.buildContext(this.preset.args);
            // console.log(commandCtxt);
            // let pt = command(commandCtxt);
            // return new Action("GO_TO", {"target": pt});
            let commandAction = new CommandAction("GO_TO", command, this);
            commandAction.addResolveCallback(() => {
                this.t = commandIdx + 1;
            })
            return commandAction;
        });
    }

    getPlayActions() {
        let actions = [];
        for (let idx = this.t; idx < this.commands.length; idx++) {
            actions.push(this.commands[idx]);
        }
        return actions;
    }

    getFirstPoint() {
        this.compute();
        return this.path[0];
    }


    // updateArgument(argName, variable) {
    //     this.dirtyFlag = true;
    //     this.arguments[argName] = variable;
    // }


    display(startPt=undefined, color="#2495D1") {
        // render path in three.js scene
        this.compute();
        let pts = this.path;

        if (this.threeDisplayObject)
            deleteFromScene(this.threeDisplayObject);
        this.threeDisplayObject = initLine();
        addToScene(this.threeDisplayObject);
    
        if (startPt != undefined) {
            // display travel move
            addSegmentinLine(this.threeDisplayObject, startPt, pts[0], "#e1cf08");
        }

        for (let i = 0; i < pts.length - 1; i++) {
            let ptA = pts[i];
            let ptB = pts[i + 1];
            addSegmentinLine(this.threeDisplayObject, ptA, ptB, color);
        }

        return this.threeDisplayObject;

    }

    hide() {
        if (this.threeDisplayObject)
            deleteFromScene(this.threeDisplayObject);
    }

}


export class InterruptedTrack {
    constructor(track, remainingActions) {
        this.originalTrack = track;
        this.resumeActions = remainingActions;

        this.name = track.name;
    }

    getName () {
        return this.originalTrack.name + " (resume)";
    }

    getFirstPoint() {
        return undefined;
    }

    play() {
        return this.resumeActions;
    }

    display() {
        return this.originalTrack.display();

    }

    hide() {
        this.originalTrack.hide();
    }

}

export const trackHistory = $state([]);
export const trackQueue = $state([]);
export const trackInterruptQueue = $state([]);