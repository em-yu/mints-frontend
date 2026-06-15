
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import { initLine, addToScene, deleteFromScene, addSegmentinLine } from './threeScene';
import { createVariable, Variable } from './Variable.svelte';

// class Frame {
//     constructor(idx) {
//         this.idx = idx;
//     }
// }

// class MoveTo extends Frame {
//     constructor(idx, target) {
//         super(idx);
//         this.target = target;
//     }
// }

// class Marker extends Frame {
//     constructor(idx, label) {
//         super(idx);
//         this.label = label;
//     }
// }

const imports = [
    {name: "ImprovedNoise", value: ImprovedNoise}, 
    // {name: "MoveTo", value: MoveTo}, 
    // {name: "Marker", value: Marker}
];

export class Preset {
    constructor(name) {
        this.name = name;
        this.args = {}; // dictionary with keys as the argument name, and values as the corresponding variable object
    }

    setArgValue(argName, value) {
        this.args[argName] = value;
    }

    clearArg(argName) {
        delete this.args[argName];
    }

    toJSON() {
        let data = {"name": this.name};

        let argsData = {};
        for (let [key, value] of Object.entries(this.args)) {
            console.log(value);
            argsData[key] = value.toJSON();
        }

        data["args"] = argsData;
        return data;
    }

    fromJSON(data) {
        this.name = data.name;
        this.args = {};
        for (let [key, value] of Object.entries(data.args)) {
            this.args[key] = createVariable(value.type);
            this.args[key].fromJSON(value);
        }
    }
}


export class Script {

    constructor(name) {
        this.name = name;
        this.fn = `console.error("${name} unimplemented");\nreturn [];`;
        this.arguments = []; // format: [{name: "userDefinedVarName", type: variableTypes.POINT | variableTypes.VALUE |...}]
        this.defaultPreset = new Preset("default");
        this.presets = [];

        this.threeDisplayObject = undefined;
        this.visible = false;
        this.ID = -1;
    }

    setID(id) {
        this.ID = id;
    }

    getVariable(argName, inputArgs) {
        let variable = this.defaultPreset.args[argName];
        if (argName in inputArgs) {
            variable = inputArgs[argName];
            // console.log(varValue);
        }
        return variable;
}

    execute(inputArgs = {}) {
        // Evaluate expression

        console.log(inputArgs);

        // Read the current values of each argument
        let argumentValues = [];
        for (const arg of Object.values(this.arguments)) {
            // if (arg.src == "data") {
            //     let varValue = applicationData.variables[arg.key].getValue(userInputArgs);
            //     argumentValues.push(varValue);
            // }
            // else 
            // if (arg.src == "ui") {
            // let varValue = this.defaultPreset.args[arg.name].value;
            // if (arg.name in inputArgs) {
            //     varValue = inputArgs[arg.name].value;
            //     // console.log(varValue);
            // }
            
            argumentValues.push(this.getVariable(arg.name, inputArgs).value);
            // }
            // else {
            //     argumentValues.push(arg.default);
            //     console.error(`Variable source ${arg.src} is unknown.`);
            // }
        }
        let allArgs = Object.values(this.arguments).map(arg => arg.name).concat(imports.map(arg => arg.name))
        let fn = new Function(...allArgs, this.fn);
        let allArgsValue = argumentValues.concat(imports.map(arg => arg.value));
        let path = fn(...allArgsValue);

        return path;
    }

    getPresets() {
        return [this.defaultPreset].concat(this.presets);
    }

    createArgument(argName, argType) {
        this.arguments[argName] = {"name": argName, "type": argType};

        // Initialize value in default preset
        this.defaultPreset.setArgValue(argName, createVariable(argType));

        return this.arguments[argName];
    }

    deleteArgument(argName) {
        delete this.arguments[argName];

        for (let preset of this.presets) {
            preset.clearArg(argName);
        }
    }

    // getUIArguments() {
    //     let args = this.arguments.filter(arg => arg.src == "ui");
    //     // also add all arguments of "expression" type arguments..
    //     for (let arg of this.arguments) {
    //         if (arg.src == "data") {
    //             let argValue = applicationData.variables[arg.key];
    //             console.log(argValue);
    //             if (argValue.type == "EXPRESSION") {
    //                 let childArgs = argValue.getUIArguments();
    //                 args = args.concat(childArgs);
    //             }
    //         }

    //     }
    //     return args;
    // }

    toggleVisibility() {
        this.visible = !this.visible;
        if (this.visible) {
            this.display();
        }
        else {
            this.hide();
        }
    }

    display(inputArgs = {}) {
        // render path in three.js scene
        let pts = this.execute(inputArgs);

        if (this.threeDisplayObject)
            deleteFromScene(this.threeDisplayObject);
        this.threeDisplayObject = initLine();
        addToScene(this.threeDisplayObject);
        
        // let pts = [];
        // for (let pt of path) {
        //     // if (frame.type == "POINT") {
        //         pts.push(frame.value);
        //     // }
        // }

        for (let i = 0; i < pts.length - 1; i++) {
            let ptA = pts[i];
            let ptB = pts[i + 1];
            addSegmentinLine(this.threeDisplayObject, ptA, ptB, "#2495D1");
        }

        return this.threeDisplayObject;


        // dirty implementation:
    //     if (this.outputType != undefined) {
    //         this.hide();
    //         console.log(this.outputType);
    //         let outVar = createVariable(this.outputType, this.name);
    //         let value = this.getValue(userInputArgs);
    //         if (value != undefined) {
    //             outVar.set(value);
    //             // console.log("display output");
    //             // console.log(value);
    //             this.threeDisplayObject = outVar.display();
    //         }
    //     }

    }

    hide() {
        if (this.threeDisplayObject)
            deleteFromScene(this.threeDisplayObject);
    }



    toJSON() {
        let data = {};
        data.name = this.name;
        data.fn = this.fn;
        data.arguments = Object.values(this.arguments);
        data.defaultPreset = this.defaultPreset.toJSON();
        data.presets = this.presets.map(preset => preset.toJSON());
        data.ID = this.ID;
        return data;
    }

    fromJSON(jsonData) {
        this.name = jsonData.name
        this.arguments = {};
        this.ID = jsonData.ID;
        for (let argument of jsonData.arguments) {
            this.arguments[argument.name] = argument;
        }
        this.fn = jsonData.fn;
        this.defaultPreset.fromJSON(jsonData.defaultPreset);
        this.presets = jsonData.presets.map(presetData => {
            let preset = new Preset(presetData.name);
            preset.fromJSON(presetData);
            // preset.args = presetData.args;
            return preset;
        })
    }
}