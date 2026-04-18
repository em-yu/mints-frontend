

export const programState = $state({
    machine: {
        x: 0,
        y: 0,
        z: 0,
    },
    program: {
        action: "JOG",
        status: "UNDEFINED",
        data: {}
    },
    applicationStore: {}
});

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