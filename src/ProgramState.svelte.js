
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
        data: {}
    },
    applicationStore: {
        "RETRACT_PATH": [[0, 0, 5]],
        "DIP_PATH_1": [[0, 0, 0],[10, 0, 0],[10, 10, 0]],
        "DIP_PATH_2": [[0, 0, 0],[-10, 0, 0],[-10, -10, 0]],
    }
});

// TODO: write to this per-program store whenever we pause a program?
// the goal would be to resume programs by loading that state (eg, the t value for path playing)
const perProgramStore = {};

const statusChangeCallbacks = [];

// export const registerProgram = (programKey) => {
//     perProgramStore[programKey] = {};
// }

export const freezeCurrentProgramState = (programKey, programStateData) => {
    perProgramStore[programKey] = programStateData;
    console.log(perProgramStore);
}

export const loadPastState = (programKey) => {
    if (programKey in perProgramStore)
        return perProgramStore[programKey];
    else
        return undefined;
}

export const registerStatusChangeCallback = (callback) => statusChangeCallbacks.push(callback);

export const setStatus = (newStatus) => {
    // Send event about status change
    if (newStatus != programState.program.status) {
        statusChangeCallbacks.forEach(callback => callback(newStatus));
        programState.program.status = newStatus;
    }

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