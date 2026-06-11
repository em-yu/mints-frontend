
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';


class Frame {
    constructor(idx) {
        this.idx = idx;
    }
}

class MoveTo extends Frame {
    constructor(idx, target) {
        super(idx);
        this.target = target;
    }
}

class Marker extends Frame {
    constructor(idx, label) {
        super(idx);
        this.label = label;
    }
}

const imports = [
    {name: "ImprovedNoise", value: ImprovedNoise}, 
    {name: "MoveTo", value: MoveTo}, 
    {name: "Marker", value: Marker}
];


export class Script {

    constructor(name) {
        this.name = name;
        this.script = `console.error("${name} unimplemented");`;
        this.arguments = []; // format: [{name: "userDefinedVarName", default: some_value}]

        this.threeDisplayObject = undefined;
    }

    execute(inputArgs = {}) {
        // Evaluate expression

        console.log(inputArgs);

        // Read the current values of each argument
        let argumentValues = [];
        for (const arg of this.arguments) {
            // if (arg.src == "data") {
            //     let varValue = applicationData.variables[arg.key].getValue(userInputArgs);
            //     argumentValues.push(varValue);
            // }
            // else 
            // if (arg.src == "ui") {
            let varValue = arg.default;
            if (arg.name in inputArgs) {
                varValue = inputArgs[arg.name];
                console.log(varValue);
            }
            argumentValues.push(varValue);
            // }
            // else {
            //     argumentValues.push(arg.default);
            //     console.error(`Variable source ${arg.src} is unknown.`);
            // }
        }
        let allArgs = this.arguments.map(arg => arg.name).concat(imports.map(arg => arg.name))
        let fn = new Function(...allArgs, this.expression);
        let allArgsValue = argumentValues.concat(imports.map(arg => arg.value));
        let frames = fn(...allArgsValue);

        return frames;
    }

    getUIArguments() {
        let args = this.arguments.filter(arg => arg.src == "ui");
        // also add all arguments of "expression" type arguments..
        for (let arg of this.arguments) {
            if (arg.src == "data") {
                let argValue = applicationData.variables[arg.key];
                console.log(argValue);
                if (argValue.type == "EXPRESSION") {
                    let childArgs = argValue.getUIArguments();
                    args = args.concat(childArgs);
                }
            }

        }
        return args;
    }

    preview(inputArgs = {}) {
        // render path in three.js scene
        let frames = this.getValue(inputArgs);

        if (this.threeDisplayObject)
            deleteFromScene(this.threeDisplayObject);
        this.threeDisplayObject = initLine();
        addToScene(this.threeDisplayObject);
        
        let pts = [];
        for (let frame of frames) {
            if (frame.type == "POINT") {
                pts.push(frame.value);
            }
        }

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



    toJSON() {
        let data = {};
        data.name = name;
        data.script = this.script;
        data.arguments = this.arguments;
        return data;
    }

    fromJSON(jsonData) {
        this.name = jsonData.name
        this.arguments = jsonData.arguments;
        this.script = jsonData.script;
    }
}