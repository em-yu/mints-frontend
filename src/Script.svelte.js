// Imported packages
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
// import TextToSVG from 'text-to-svg';
// import opentype from 'opentype.js'

import dearPlotterFont from "./DearPlotter_single_line.svg";
const parser = new DOMParser();
const dearPlotterFontSVG = parser.parseFromString(dearPlotterFont, "image/svg+xml");
const dearPlotterDefaultRescale = 1.0 / 750;
const dearPlotterDefaultSpaceSize = 450;
const dearPlotterDefaultLineSize = 850;

import { initLine, addToScene, deleteFromScene, addSegmentinLine } from './threeScene';
import { createVariable, Variable } from './Variable.svelte';
import { programState } from './ProgramState.svelte';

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

function norm(vector) {
    let normSq = 0;
    for (let x of vector) {
        normSq += x**2
    }

    return Math.sqrt(normSq);
}

function distance(A, B) {
    let vec = [];

    for (let i = 0; i < Math.min(A.length, B.length); i++) {
        vec.push(A[i] - B[i])
    }

    return norm(vec);
}

function add(a, b) {
  let res = [];
  for (let i = 0; i < a.length; i++) {
    res.push(a[i] + b[i]);
  }
  return res;
}

function subtract(a, b) {
    let res = [];
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    res.push(a[i] - b[i]);
  }
  return res;
}

function getGlyphPath(character, fontSize = 1) {
    let node = dearPlotterFontSVG.querySelector(`glyph[unicode="${character}"]`);
    let path = node.getAttribute("d");

    let xAdvance = parseFloat(node.getAttribute("horiz-adv-x")) * dearPlotterDefaultRescale * fontSize;

    let capHeight = parseFloat(dearPlotterFontSVG.querySelector("font-face").getAttribute("cap-height"));

    let segments = [];
    let currentSegment = [];

    for (let command of path.match(/([A-Z][\s\d\.-]+)/g)) {
        let cmdBlocks = command.split(" ");

        if (cmdBlocks[0] == 'M' || cmdBlocks[0] == 'L') {
            // Line or Move command
            let x = parseFloat(cmdBlocks[1]) * dearPlotterDefaultRescale * fontSize;
            let y = (capHeight - parseFloat(cmdBlocks[2])) * dearPlotterDefaultRescale * fontSize;

            // new segment at a M command, only if the current segment is not empty AND the travel move is significant (ie, not staying in place)
            if (cmdBlocks[0] == 'M' && currentSegment.length > 0 && (x != currentSegment[currentSegment.length - 1][0] || y != currentSegment[currentSegment.length - 1][1])) {
                // if (currentSegment.length > 0)
                segments.push(currentSegment);
                currentSegment = [];
            }
            
            currentSegment.push([x, y]);
        }
    }

    if (currentSegment.length > 0)
        segments.push(currentSegment);

    return [segments, xAdvance];
}

function getTextPath(txt, fontSize, maxWidth) {

    let segments = [];

    let nextWordOrigin = [0, 0];

    // for (let c of txt) {
    //     // Space special case:
    //     if (c == " ") {
    //         nextCharOrigin[0] += dearPlotterDefaultSpaceSize * dearPlotterDefaultRescale * fontSize;
    //     }
    //     else {
    //         let [glyphSegments, xAdvance] = getGlyphPath(c, fontSize);
    //         let translatedGlyphSegments = glyphSegments.map(segment => segment.map(pt => [pt[0] + nextCharOrigin[0], pt[1] + nextCharOrigin[1]]));

    //         segments.push(... translatedGlyphSegments);
    //         // TODO: figure out if we should go to next line..
    //         nextCharOrigin[0] += xAdvance;
    //     }
    // }

    // Word-wise conversion (to arrange on multiple lines)
    for (let word of txt.split(" ")) {
        let wordSegments = [];
        let wordCharXOffset = 0;
        for (let c of word) {
            // Space special case:
            // if (c == " ") {
            //     nextCharOrigin[0] += dearPlotterDefaultSpaceSize * dearPlotterDefaultRescale * fontSize;
            // }
            // else {
            let [glyphSegments, xAdvance] = getGlyphPath(c, fontSize);
            let translatedGlyphSegments = glyphSegments.map(segment => segment.map(pt => [pt[0] + wordCharXOffset, pt[1]]));

            wordSegments.push(... translatedGlyphSegments);
            // TODO: figure out if we should go to next line..
            wordCharXOffset += xAdvance;
            // }
        }

        // Now place the word on the page
        let wordPageCoord = [0, 0];
        // - can we add the word to the current line without going over maxWidth?
        let wordWidth = wordCharXOffset;
        if (nextWordOrigin[0] + wordWidth < maxWidth) {
            wordPageCoord[0] = nextWordOrigin[0];
            wordPageCoord[1] = nextWordOrigin[1];

            // next word will be offseted by width of current word + space size
            nextWordOrigin[0] += wordWidth + dearPlotterDefaultSpaceSize * dearPlotterDefaultRescale * fontSize;
        }
        else {
            // We have to go to the next line
            wordPageCoord[0] = 0;
            wordPageCoord[1] = nextWordOrigin[1] + dearPlotterDefaultLineSize * dearPlotterDefaultRescale * fontSize;

            nextWordOrigin[0] = wordWidth;
            nextWordOrigin[1] = wordPageCoord[1];
        }

        // Translate the word to the correct place on page
        let translatedWordSegments = wordSegments.map(segment => segment.map(pt => [pt[0] + wordPageCoord[0], pt[1] + wordPageCoord[1]]));
        segments.push(...translatedWordSegments);
    }

    return segments;
}


const imports = [
    {name: "ImprovedNoise", value: ImprovedNoise}, 
    // {name: "TextToSVG", value: TextToSVG}, 
    // {name: "font", value: font}, 
    // {name: "opentype", value: opentype},
    {name: "getGlyphPath", value: getGlyphPath},
    {name: "getTextPath", value: getTextPath},
    {name: "norm", value: norm}, 
    {name: "distance", value: distance}, 
    {name: "add", value: add},
    {name: "subtract", value: subtract}
    // {name: "Marker", value: Marker}
];

// const buffer = fetch('/fonts/ReliefSingleLine-Regular_svg.otf').then(res => res.arrayBuffer());
// const buffer = fetch('/fonts/DearPlotter-technical_pen-leather-2026_Nov_06_12_06_06-5623903335 (1).ttf').then(res => res.arrayBuffer());
// // let font;
// buffer.then(data => {
//     let font = opentype.parse(data);
//     console.log(font);
//     imports.push({name: "font", value: font});
// });

export class Preset {
    constructor(name) {
        this.name = name;
        this.args = $state({}); // dictionary with keys as the argument name, and values as the corresponding variable object
    }

    setArgValue(argName, value) {
        this.args[argName] = value;
    }

    clearArg(argName) {
        delete this.args[argName];
    }

    copy() {
        let copyPreset = new Preset(this.name);
        copyPreset.fromJSON(this.toJSON());
        return copyPreset;
    }

    toJSON() {
        let data = {"name": this.name};

        let argsData = {};
        for (let [key, value] of Object.entries(this.args)) {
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

const commandMacroRegex = /^\s*\$goto\(\s*/gm;


export class Script {

    constructor(name) {
        this.name = name;
        this.fn = `console.error("${name} unimplemented");\n$goto([self.$x, self.$y, self.$z])`;
        this.arguments = {}; // format: [{name: "userDefinedVarName", type: variableTypes.POINT | variableTypes.VALUE |...}]
        this.defaultPreset = new Preset("default");
        this.presets = [];

        this.threeDisplayObject = undefined;
        this.visible = false;
        this.ID = -1;
    }

    setID(id) {
        this.ID = id;
    }

    getVariable(argName, inputArgs = {}) {
        let variable = this.defaultPreset.args[argName];
        if (argName in inputArgs) {
            variable = inputArgs[argName];
            // console.log(varValue);
        }
        return variable;
    }

    buildContext(inputArgs = {}, overrideMachineState=undefined) {
        let context = {};
        // Read the current values of each argument
        // let argumentValues = [];

        // Input arguments
        for (const arg of Object.values(this.arguments)) {
            context[arg.name] = this.getVariable(arg.name, inputArgs).copyValue();
            // argumentValues.push(this.getVariable(arg.name, inputArgs).value);
        }

        // Imports
        imports.forEach((im) => {
            context[im.name] = im.value;
        });

        // let allArgs = Object.values(this.arguments).map(arg => arg.name).concat(imports.map(arg => arg.name));
        // let allArgsValue = argumentValues.concat(imports.map(arg => arg.value));
        
        // Add machine position values for each axis
        for (let axis of programState.dimensions) {
            if (overrideMachineState != undefined) {
                context["$" + axis] = overrideMachineState[axis];

            }
            else {
                context["$" + axis] = programState.machine[axis];
            }
        }

        return context;
    }

    compile(startCtxt) {

        // let startCtxt = this.buildContext(inputArgs);
        let startArgsName = Object.keys(startCtxt);
        let startArgsValue = Object.values(startCtxt);

        // compile function by replacing macros
        let compiledScriptBody = this.fn;

        let nextMacroMatch = commandMacroRegex.exec(compiledScriptBody);
        // console.log(nextMacroMatch);

        while (nextMacroMatch != null) {
            // console.log(nextMacroMatch);
            let firstGroupCharIdx = nextMacroMatch.index + nextMacroMatch[0].length;

            let innerOpenParenthesesCount = 0;
            let parsedCharIdx = firstGroupCharIdx;

            let lastGroupCharIdx = firstGroupCharIdx;
            while (parsedCharIdx < compiledScriptBody.length) {
                if (compiledScriptBody[parsedCharIdx] == ")") {
                    if (innerOpenParenthesesCount == 0) {
                        lastGroupCharIdx = parsedCharIdx;
                        break;
                    }
                    else {
                        innerOpenParenthesesCount -= 1;
                    }
                }

                if (compiledScriptBody[parsedCharIdx] == "(") {
                    innerOpenParenthesesCount += 1;
                }

                parsedCharIdx++;
            }

            // console.log(translatedScriptText.substring(firstGroupCharIdx, lastGroupCharIdx));

            compiledScriptBody = compiledScriptBody.slice(0, nextMacroMatch.index)
                                    + "commands.push(function fn(self) { return "
                                    + compiledScriptBody.slice(firstGroupCharIdx, lastGroupCharIdx)
                                    + "}"
                                    + compiledScriptBody.slice(lastGroupCharIdx, compiledScriptBody.length);

            nextMacroMatch = commandMacroRegex.exec(compiledScriptBody);

        }


        // Add header and footer
        compiledScriptBody = "let commands = [];\n" + compiledScriptBody + "\nreturn commands;\n";

        // console.log(startArgsName);
        // console.log(startArgsValue);

        // console.log(allArgsValue);
        let fn = new Function(...startArgsName, compiledScriptBody);
        this.commands = fn(...startArgsValue);

        console.log(this.commands);

        return startCtxt;
    }

    executeNextCommand(inputArgs = {}) {
        if (this.commands.length == 0)
            return;
        let nextCommand = this.commands.shift();
        let commandCtxt = this.buildContext(inputArgs);
        let pt = nextCommand(commandCtxt);

        // let pt = fnWithContext();
        return pt;
    }

    executeRangeNow(inputArgs = {}, compileContext = undefined, startIdx = 0, endIdx = -1) {
        // Evaluate expression

        // console.log($state.snapshot(inputArgs));

        // If no context was explicitly provided, we assume that we want to build it right now
        if (compileContext == undefined) {
            compileContext = this.buildContext(inputArgs);
        }

        this.compile(compileContext);

        // Execute the whole path right now
        // - we must update and store machine state, as if the machine was playing..
        let simulatedMachineState = {};
        for (let dim of programState.dimensions) {
            simulatedMachineState[dim] = programState.machine[dim];
        }

        let path = [];

        if (endIdx == -1)
            endIdx = this.commands.length;

        for (let i = startIdx; i < endIdx; i++) {
            let commandCtxt = this.buildContext(inputArgs, simulatedMachineState);
            let pt = this.commands[i](commandCtxt);
            for (let dimIdx = 0; dimIdx < programState.dimensions.length; dimIdx++) {
                simulatedMachineState[programState.dimensions[dimIdx]] = pt[dimIdx];
            }

            path.push(pt);
        }

        // let path = this.commands.map(command => {
        //     let commandCtxt = this.buildContext(inputArgs, simulatedMachineState);
        //     let pt = command(commandCtxt);
        //     for (let dimIdx = 0; dimIdx < dimensions.length; dimIdx++) {
        //         simulatedMachineState[dimensions[dimIdx]] = pt[dimIdx];
        //     }
        //     return pt;
        // })

        // // Read the current values of each argument
        // let argumentValues = [];
        // for (const arg of Object.values(this.arguments)) {
            
        //     argumentValues.push(this.getVariable(arg.name, inputArgs).value);
        // }
        // let allArgs = Object.values(this.arguments).map(arg => arg.name).concat(imports.map(arg => arg.name));
        // let allArgsValue = argumentValues.concat(imports.map(arg => arg.value));
        
        // // Add machine position values for each axis
        // for (let axis of dimensions) {
        //     allArgs.push("$" + axis);
        //     allArgsValue.push(programState.machine[axis]);
        // }
        // // console.log(allArgsValue);
        // let fn = new Function(...allArgs, this.fn);
        // let path = fn(...allArgsValue);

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

        this.defaultPreset.clearArg(argName);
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
        let pts = this.executeRangeNow(inputArgs);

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