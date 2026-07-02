import { initLine, addToScene, deleteFromScene, addSegmentinLine, initSphere } from "./threeScene.js";
import { applicationData, programState } from "./ProgramState.svelte.js";

export class Variable {

    // We wrap these properties in $state() to enable svelte to reactively update the UI when they're changed
    constructor() {
        // this.name = $state(name);
        this.visible = $state(false);
        // this.ID = -1;
        this.value = $state(undefined);

        this.threeDisplayObject = undefined;
    }

    // setID(id) {
    //     this.ID = id;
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

    // The expression variable only has its own type (EXPRESSION) that is different from its output type
    // This class overrides this method
    // getOutputType() {
    //     return this.type;
    // }

    getValue() {
        // console.error("unimplemented!");
        return this.value;
    }

    copyValue() {
        return structuredClone($state.snapshot(this.value));
    }

    set(value) {
        this.value = value;
    }

    hide() {
        if (this.threeDisplayObject)
            deleteFromScene(this.threeDisplayObject);
    }

    toJSON() {
        return {
            // "name": this.name,
            // "ID": this.ID,
            "type": this.type,
            "value": this.value
        };
    }

    fromJSON(jsonData) {
        // this.name = jsonData.name;
        // this.ID = jsonData.ID;
        this.value = jsonData.value;

    }

    copy() {
        let copyOb = createVariable(this.type);
        copyOb.value = $state.snapshot(this.value);
        return copyOb;
    }
}

export class Path extends Variable {

    constructor() {
        super();
        // super(name);
        // Format: [ [x, y, z], [x, y, z], ... ]
        this.value = [];
        this.type = "PATH";
    }

    // getValue() {
    //     return this.points;
    // }

    addPoint(point) {
        this.value.push(point);
        this.display(); // not the most efficient, would be nice to just append the new point
    }

    removePoint() {
        this.value.pop();
        this.display();
    }

    display() {
        console.log("display path");
        // render path in three.js scene
        // console.log("display path");
        // Initialize 3D viewer primitives
        if (this.threeDisplayObject)
            deleteFromScene(this.threeDisplayObject);
        this.threeDisplayObject = initLine();
        addToScene(this.threeDisplayObject);

        // preview travel move
        // addSegmentinLine(pathObject, machinePos, pathPts[0], "#f5dd42");

        for (let i = 0; i < this.value.length - 1; i++) {
            let ptA = this.value[i];
            let ptB = this.value[i + 1];
            addSegmentinLine(this.threeDisplayObject, ptA, ptB, "#2495D1");
        }

        return this.threeDisplayObject;
    }

    // hide() {
    //     // delete three.js objects
    //     // console.log("hide path");
    //     if (this.pathObject)
    //         deleteFromScene(this.pathObject);
    // }

    // toJSON() {
    //     let data = super.toJSON();
    //     // data.type = "PATH";
    //     // data.value = this.value;
    //     return data;
    // }

    // fromJSON(jsonData) {
    //     super.fromJSON(jsonData);
    // }
}

export class Point extends Variable {

    constructor() {
        // super(name);
        super();
        // Format: [x, y, z]
        this.type = "POINT";
        this.value = [];

        for (let d of programState.dimensions) {
            this.value.push(programState.machine[d]);
        }
    }

    // getValue() {
    //     return this.coordinates;
    // }

    set(point) {
        this.value = point;
        this.display();
    }

    display() {
        // render path in three.js scene
        if (this.threeDisplayObject)
            deleteFromScene(this.threeDisplayObject);

        this.threeDisplayObject = initSphere({color: "#2495D1"});
        addToScene(this.threeDisplayObject);
        console.log(this.threeDisplayObject);
        if (this.value.length == 3)
            this.threeDisplayObject.position.set(...this.value);

        return this.threeDisplayObject;

    }

    print() {
        return "[" + this.value.map(v => v.toFixed(3)).join(", ") + "]";
    }

    // hide() {
    //     if (this.pointObject)
    //         deleteFromScene(this.pointObject);
    // }

    // toJSON() {
    //     let data = super.toJSON();
    //     // data.type = "POINT";
    //     data.coordinates = this.coordinates;
    //     return data;
    // }

    // fromJSON(jsonData) {
    //     super.fromJSON(jsonData);
    //     this.coordinates = jsonData.coordinates;
    // }
}

export class Value extends Variable {

    constructor(value = 0) {
        super();
        // super(name);
        this.type = "VALUE";
        this.value = value;
    }

    // getValue() {
    //     return this.value;
    // }



    display() {
        // render path in three.js scene
    }

    hide() {
    }

    print() {
        return Number.isInteger(this.value) ? this.value : this.value.toFixed(3);
    }

    // toJSON() {
    //     let data = super.toJSON();
    //     // data.type = "VALUE";
    //     data.value = this.value;
    //     return data;
    // }

    // fromJSON(jsonData) {
    //     super.fromJSON(jsonData);
    //     this.value = jsonData.value;
    // }
}

// export class PathSegments extends Variable {

//     constructor(name) {
//         super(name);
//         // Format: [ [[x, y, z], [x, y, z], ...], [...] ]
//         this.value = [];
//         this.type = "SEGMENTS";

//         this.threeDisplayObject = undefined;
//     }

//     // getValue() {
//     //     return this.segments;
//     // }

//     display() {
//         // render path in three.js scene
//         // Initialize 3D viewer primitives
//         if (this.threeDisplayObject)
//             deleteFromScene(this.threeDisplayObject);
//         this.threeDisplayObject = initLine();
//         addToScene(this.threeDisplayObject);

//         for (let s = 0; s < this.value.length; s++) {
//             for (let i = 0; i < this.value[s].length - 1; i++) {
//                 let ptA = this.value[s][i];
//                 let ptB = this.value[s][i + 1];
//                 addSegmentinLine(this.threeDisplayObject, [ptA[0], ptA[1], 0], [ptB[0], ptB[1], 0], "#2495D1");
//             }
//         }

//         return this.threeDisplayObject;
//     }

//     // hide() {
//     //     // delete three.js objects
//     //     // console.log("hide path");
//     //     if (this.pathObject)
//     //         deleteFromScene(this.pathObject);
//     // }

//     // toJSON() {
//     //     let data = super.toJSON();
//     //     // data.type = "SEGMENTS";
//     //     data.segments = this.segments;
//     //     return data;
//     // }

//     // fromJSON(jsonData) {
//     //     super.fromJSON(jsonData);
//     //     this.segments = jsonData.segments;
//     // }
// }

// import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';

// export class ExpressionVariable extends Variable {

//     constructor(name) {
//         super(name);
//         this.expression = `console.error("${name} unimplemented");`;
//         this.arguments = []; // format: [{name: "userDefinedVarName", key: varID, src: "data" OR "ui", default: some_value}]
//         this.type = "EXPRESSION";
//         this.outputType = undefined;

//         this.threeDisplayObject = undefined;
//     }

//     // I guess there is a risk of infinite recursion here?
//     // Like if one variable depends on another, that depends on another...
//     // Maybe we don't allow derived variables to be used as arguments
//     getValue(userInputArgs = {}) {
//         // Evaluate expression
//         let allArgs = this.arguments.map(arg => arg.name).concat(["ImprovedNoise"])
//         let fn = new Function(...allArgs, this.expression);
//         console.log(userInputArgs);

//         // Read the current values of each argument
//         let argumentValues = [];
//         for (const arg of this.arguments) {
//             if (arg.src == "data") {
//                 let varValue = applicationData.variables[arg.key].getValue(userInputArgs);
//                 argumentValues.push(varValue);
//             }
//             else if (arg.src == "ui") {
//                 let varValue = arg.default;
//                 if (arg.name in userInputArgs) {
//                     varValue = userInputArgs[arg.name];
//                     console.log(varValue);
//                 }
//                 argumentValues.push(varValue);
//             }
//             else {
//                 argumentValues.push(arg.default);
//                 console.error(`Variable source ${arg.src} is unknown.`);
//             }
//         }
//         let allArgsValue = argumentValues.concat([ImprovedNoise]);
//         let res = fn(...allArgsValue);

//         return res;
//     }

//     getOutputType() {
//         return this.outputType;
//     }

//     getUIArguments() {
//         let args = this.arguments.filter(arg => arg.src == "ui");
//         // also add all arguments of "expression" type arguments..
//         for (let arg of this.arguments) {
//             if (arg.src == "data") {
//                 let argValue = applicationData.variables[arg.key];
//                 console.log(argValue);
//                 if (argValue.type == "EXPRESSION") {
//                     let childArgs = argValue.getUIArguments();
//                     args = args.concat(childArgs);
//                 }
//             }

//         }
//         return args;
//     }

//     display(userInputArgs = {}) {
//         // render path in three.js scene
//         // dirty implementation:
//         if (this.outputType != undefined) {
//             this.hide();
//             console.log(this.outputType);
//             let outVar = createVariable(this.outputType, this.name);
//             let value = this.getValue(userInputArgs);
//             if (value != undefined) {
//                 outVar.set(value);
//                 // console.log("display output");
//                 // console.log(value);
//                 this.threeDisplayObject = outVar.display();
//             }
//         }

//     }



//     toJSON() {
//         let data = super.toJSON();
//         data.expression = this.expression;
//         data.arguments = this.arguments;
//         data.outputType = this.outputType;
//         return data;
//     }

//     fromJSON(jsonData) {
//         super.fromJSON(jsonData);
//         this.arguments = jsonData.arguments;
//         this.expression = jsonData.expression;
//         this.outputType = jsonData.outputType;
//     }
// }

export const variableTypes = Object.freeze({
    // "PATH": Path,
    "POINT": Point,
    "VALUE": Value,
    // "SEGMENTS": PathSegments,
    // "EXPRESSION": ExpressionVariable
})

export function createVariable(type) {
    let VariableClass = variableTypes[type];
    let variable = new VariableClass();
    // switch(type) {
    //     case "PATH":
    //         variable = new Path(name);
    //         break;
    //     case "POINT":
    //         variable = new Point(name);
    //         break;
    //     case "VALUE":
    //         variable = new Value(name);
    //         break;
    //     case "SEGMENTS":
    //         variable = new PathSegments(name);
    //         break;
    //     case "EXPRESSION":
    //         variable = new ExpressionVariable(name)
    // }
    return variable;
}