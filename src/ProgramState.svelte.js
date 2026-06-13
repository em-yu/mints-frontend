

// TODO: don't fully export but use methods to read/write more safely from other scripts
// also, can we make this not a $state? currently we rely on the update mechanism to refresh machine position, but maybe we don't need to?
export const programState = $state({
    machine: {
        x: 0,
        y: 0,
        z: 0,
    },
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

export const dimensions = ["x", "y", "z"];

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

export const getVariablesByType = (type) => {
    // console.log()
    return Object.values(applicationData.variables).filter((variable) => variable.getOutputType() == type );
}

// TODO: we will need a way to indicate for non component programs, what imperative code they call to
// execute their logic (eg the interrupt programs here all use GO_TO program, but we could imagine different kinds in the future)

// Be careful with this because its effect depends on the current machine state..
export function interpretPoint(point) {
    let res = [];

    for (let i = 0; i < point.length; i++) {
        if (typeof point[i] == 'string') {
            let value = 0;
            if (point[i] == "machine_x")
                value = programState.machine.x;
            if (point[i] == "machine_y")
                value = programState.machine.y;
            if (point[i] == "machine_z")
                value = programState.machine.z;

            res.push(value);
        }
        else {
            res.push(point[i]);
        }
    }
    return res;
}

export function interpretProp(propKey) {
    if (typeof propKey == 'string' && propKey in programState.applicationStore)
        return programState.applicationStore[propKey];
    
    if (Array.isArray(propKey)) {
        let arrValue = [];
        propKey.forEach(key => {
            if (typeof key == 'string' && key in programState.applicationStore) {
                arrValue = arrValue.concat(programState.applicationStore[key]);
            }
        })
        return arrValue;
    }
    // todo: better error workflow
    console.error(`Property ${propKey} doesn't exist or can't be interpreted`);
}

export const write = (key, value) => {
    programState.applicationStore[key] = value;
}

export const addValueToArray = (key, value) => {
    // does it exist already?
    if (key in programState.applicationStore) {
        programState.applicationStore[key].push(value);
    }
    else {
        programState.applicationStore[key] = [value];
    }
}

export const read = (key) => {
    return programState.applicationStore[key];
}
