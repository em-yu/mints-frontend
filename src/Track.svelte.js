import { initLine, addToScene, deleteFromScene, addSegmentinLine } from './threeScene';
import { Action, CommandAction } from './ActionQueue';
import { programState } from './ProgramState.svelte';

export const QueueMode = Object.freeze({
    QUEUE: 0,
    INSERT: 1,
    REPLACE: 2
})

export class Track {
    // constructor(script, preset) {
    constructor(script) {
        this.script = script;
        // this.preset = $state(preset);
        this.t = -1;
        this.commands = [];
        this.arguments = $state({});
        this.queueMode = QueueMode.QUEUE;

        this.compileContext = undefined;

        this.name = script.name;

        this.previewing = $state(false);

        this.interruptCallback = () => {};

        // if ("$t" in initArgs) {
        //     this.name = `${script.name} - ${initArgs["$t"].value}`;
        // }

        this.dirtyFlag = true;
        this.path = [];

        this.executionLog = [];

        this.threeDisplayObjectPast = undefined;
        this.threeDisplayObjectFuture = undefined;
        this.threeDisplayObjectPreview = undefined;
        // this.visible = false;

        // populate arguments from script, making a deep copy
        for (let scriptArg of Object.values(this.script.arguments)) {
            // console.log(scriptArg.name);
            // console.log(this.script.getVariable(scriptArg.name, initArgs));
            // console.log(initArgs);
            this.arguments[scriptArg.name] = this.script.getVariable(scriptArg.name).copy();
        }
    }

    // getName() {
    //     return this.name;
    // }

    setQueueMode(mode) {
        this.queueMode = mode;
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
    // compute() {
    //     if (this.dirtyFlag) {
    //         this.path = this.script.execute(this.arguments);
    //         this.dirtyFlag = false;
    //     }
    // }

    compile() {
        // this.compute();
        // return this.path.map(pt => new Action("GO_TO", {"target": pt}));
        

        // Save a copy of the compile arguments
        this.compileContext = this.script.compile(this.script.buildContext(this.arguments));

        // Reset display object
        // this.threeDisplayObjectPast = initLine(10.0);
        // addToScene(this.threeDisplayObjectPast);

        this.t = 0;
        this.executionLog = [];
        this.executionLog.push({
            "currentPt": Object.values(programState.machine),
            "argsNextPt": this.script.buildContext(this.arguments),
            "time": Date.now(),
            "t": this.t
        })
        this.commands = this.script.commands.map((command, commandIdx) => {
            let commandAction = new CommandAction("GO_TO", command, this);
            commandAction.addCancelCallback(this.interruptCallback);
            commandAction.addCancelCallback(() => {
                let currPt = Object.values(programState.machine);

                // Update display
                this.addSegmentToPastDisplay(this.executionLog[commandIdx].currentPt, currPt);
            });
            commandAction.addResolveCallback(() => {
                this.t = commandIdx + 1;

                let currPt = Object.values(programState.machine);

                // Update display
                this.addSegmentToPastDisplay(this.executionLog[commandIdx].currentPt, currPt);

                // Unless we're at the last point, log state for next command
                if (commandIdx < this.script.commands.length - 1) {
                    this.executionLog.push({
                        "currentPt": currPt,
                        "argsNextPt": this.script.buildContext(this.arguments),
                        "time": Date.now(),
                        "t": this.t
                    })
                }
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

    // getFirstPoint() {
    //     this.compute();
    //     return this.path[0];
    // }


    // updateArgument(argName, variable) {
    //     this.dirtyFlag = true;
    //     this.arguments[argName] = variable;
    // }


    // Track display:
    // - display already drawn points (grey)
    // - display currently planned future points (blue)
    // - would be awesome to also display a preview of a proposed parameter change (yellow)
    display() {
        // this.displayPast();
        // Toggle visibility of display object on/off
    }


    displayPast() {

        if (this.threeDisplayObjectPast)
            deleteFromScene(this.threeDisplayObjectPast);
        this.threeDisplayObjectPast = initLine();
        addToScene(this.threeDisplayObjectPast);
    

        for (let i = 0; i < this.executionLog.length - 1; i++) {
            let ptA = this.executionLog[i].currentPt;
            let ptB = this.executionLog[i + 1].currentPt;
            addSegmentinLine(this.threeDisplayObjectPast, ptA, ptB, "#a7a7a7");
        }
    }

    addSegmentToPastDisplay(ptA, ptB) {
        if (this.threeDisplayObjectPast == undefined) {
            this.threeDisplayObjectPast = initLine(10.0);
            addToScene(this.threeDisplayObjectPast);
        }
        addSegmentinLine(this.threeDisplayObjectPast, ptA, ptB, "#a7a7a7");
    }

    displayPreview(previewArgs, color) {
        // render path in three.js scene
        // this.compute();
        // let pts = this.path;

        if (previewArgs == undefined) {
            // use the default context
            previewArgs = this.arguments;
        }

        this.previewing = true;

        // let ctxt = this.compileContext;
        // if (this.compileContext == undefined) {
        //     ctxt = this
        // }

        if (this.threeDisplayObjectPreview)
            deleteFromScene(this.threeDisplayObjectPreview);
        this.threeDisplayObjectPreview = initLine(5.0, 10.0);
        addToScene(this.threeDisplayObjectPreview);

        // console.log(this.compileContext);
        // console.log($state.snapshot(previewArgs));
        let path = this.script.executeRangeNow(previewArgs, this.compileContext, this.t == -1 ? 0 : this.t);

        for (let i = 0; i < path.length - 1; i++) {
            let ptA = path[i];
            let ptB = path[i + 1];
            addSegmentinLine(this.threeDisplayObjectPreview, ptA, ptB, color);
        }
    }

    hide() {
        if (this.threeDisplayObjectPast) {
            deleteFromScene(this.threeDisplayObjectPast);
            this.threeDisplayObjectPast = undefined;
        }

        this.hidePreview();
    }

    hidePreview() {
        this.previewing = false;
        if (this.threeDisplayObjectPreview) {
            deleteFromScene(this.threeDisplayObjectPreview);
            this.threeDisplayObjectPreview = undefined;
        }
    }

    export() {
        let exportData = {};

        exportData.script = this.script.ID;
        // exportData.scriptCode = this.script.fn;
        exportData.log = this.executionLog;
        exportData.compileContext = this.compileContext;
        exportData.queueMode = this.queueMode;

        return exportData;
    }

}


import { writable } from 'svelte/store';

export const trackHistory = $state([]);
export const trackQueue = $state([]);
export let playBarIdx = writable(-1);
// export let playingTrack = $state(undefined);
export const trackInterruptQueue = $state([]);