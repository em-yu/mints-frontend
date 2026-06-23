

// TODO: don't fully export but use methods to read/write more safely from other scripts
// also, can we make this not a $state? currently we rely on the update mechanism to refresh machine position, but maybe we don't need to?
export const programState = $state({
    machine: {},
    program: {
        status: "UNDEFINED",
    //     // data: {}
    },
    // applicationStore: {
    //     "RETRACT_PATH": [["machine_x", "machine_y", 10]],
    //     "ENGAGE_PATH": [["machine_x", "machine_y", 10], ["machine_x", "machine_y", "machine_z"]],
    //     // "DIP_PATH_1": [[0, 0, 0],[10, 0, 0],[10, 10, 0]],
    //     // "DIP_PATH_1": [],
    //     "DIP_PATH_1": [[132.523193359375,70.279541015625,10],[132.523193359375,82.623291015625,10],[132.523193359375,82.623291015625,4.21875],[132.523193359375,90.396728515625,4.21875],[132.523193359375,90.396728515625,10.2734375],[132.523193359375,71.763916015625,10.2734375]],
    //     "DIP_PATH_2": [[0, 0, 0],[-10, 0, 0],[-10, -10, 0]],
    //     "Z_UP": 10,
    //     "Z_DOWN": 0
    // }
});

export const applicationData = $state({
    // "variables": {},
    "scripts": {},
    "name": "",
    // "sequence": [
        // program_1, program_2, ...
    // ],
    // "triggers": []
        // program_ID : [{ name: "human readable name", buttonLabel: "Button label", programs: [program_1, program_2, ...] }]
});

// export const dimensions = ["x", "y", "z"];
export const dimensions = ["x", "y", "z", "e"];

// let nextVarID = 0;
// export const getNextVariableUID = () => {
//     while (nextVarID in applicationData.variables) {
//         nextVarID++;
//     }
//     return nextVarID;
// }

// let nextProgID = 0;
// export const getNextProgramUID = () => {
//     while (nextProgID in applicationData.programs) {
//         nextProgID++;
//     }
//     return nextProgID;
// }

let nextScriptID = 0;
export const getNextScriptUID = () => {
    while (nextScriptID in applicationData.scripts) {
        nextScriptID++;
    }
    return nextScriptID;
}
