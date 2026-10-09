
import { programState, applicationData } from "./ProgramState.svelte.js";
import { Script } from "./Script.svelte.js";

const websocket = new WebSocket("ws://localhost:8001/");

let connected = false;

const connectionPromise = new Promise((resolve, reject) => {
websocket.onopen = () => {
    console.log("connected");
    connected = true;
    resolve(websocket);


};
websocket.onerror = error => {
    console.error(error);
    // criticalErrorMessage.set("Can't connect to websocket server.")

}

websocket.onclose = () => {
    console.error("Websocket connection closed!"); 
    // criticalErrorMessage.set("Websocket connection was closed.");
}
});

export function testStart() {
    send({"event": "TEST_START"});
}

function processResponse(d) {

//   console.log("received ");
//   console.log(d);

    if ("type" in d && d["type"] == "TEST_START") {
        send({"event": "TEST_STOP"});
        return;
    }

    if ("type" in d) {
        if (d["type"] == "INIT_APP_DATA") {
            loadApplicationData(d.data);
        }
        else if (d["type"] == "UPDATE_MACHINE_STATE") {
            if ("machine" in d["data"]) {
                let machineData = d.data.machine;

                // Note: we need to set the entire attribute to trigger Svelte state update
                programState.machine = machineData;

                programState.dimensions = Object.keys(machineData);
                // if ("x" in machineData)
                //     programState.machine.x = machineData["x"];
                // if ("y" in machineData)
                //     programState.machine.y = machineData["y"];
                // if ("z" in machineData)
                //     programState.machine.z = machineData["z"];
            }

            if ("program" in d["data"]) {
                if ("status" in d.data.program) {
                    let newStatus = d.data.program["status"];
                    programState.program.status = newStatus;
                    // if (newStatus != programState.program.status) {
                    if (newStatus == "FINISHED") {
                        // Execute resolve callback
                        if (actionResolveMap.has(d.data.program["action_ID"])) {
                            actionResolveMap.get(d.data.program["action_ID"])();
                            // Delete entry
                            actionResolveMap.delete(d.data.program["action_ID"]);
                        }
                    }
                    // }

                }
                // if ("data" in d.program)
                //     programState.program.data = d.program["data"]
            }
        }
    }

    

}

websocket.addEventListener("message", ({ data }) => {
    // console.log(data);
    const d = JSON.parse(data);
    processResponse(d);
});

export const send = (message) => {
    connectionPromise
        .then(() => {
            console.log("sent message to websocket: " + JSON.stringify(message));
            websocket.send(JSON.stringify(message, function(k, v) { return v === undefined ? null : v; }));
        })
        .catch(() => {
            console.error("Websocket couldn't connect, can't send message.")
        })

}

const actionResolveMap = new Map();

export const executeAction = (action, resolveCallback) => {
    send({
        "event": "EXECUTE_PROGRAM",
        "program_key": action.programKey,
        "init_data": action.initProps,
        "action_ID": action.ID
    });

    actionResolveMap.set(action.ID, resolveCallback);

}

export const cancelAction = (actionID) => {
    send({
        "event": "PAUSE_PROGRAM",
        "action_ID": actionID
    });
    actionResolveMap.delete(actionID);
}

export function saveApplicationData(fileName="test") {
    send({
        "event": "SAVE_APP_DATA",
        "fileName": fileName,
        "data": {
            // "variables": Object.values(applicationData.variables).map(variable => variable.toJSON()),
            // "programs": Object.values(applicationData.programs).map(program => program.toJSON()),
            "name": fileName,
            "scripts": Object.values(applicationData.scripts).map(script => script.toJSON())
            // "sequence": applicationData.sequence,
            // "triggers": Object.values(applicationData.triggers)
        }
    });
}

const loadApplicationData = (data) => {
    console.log(data);
    // applicationData.variables = {};
    // applicationData.programs = {};
    applicationData.scripts = {};
    applicationData.name = data.name;
    
    // data.variables.forEach(variableData => {
    //     let variable = createVariable(variableData.type, variableData.name);
    //     variable.fromJSON(variableData);
    //     applicationData.variables[variable.ID] = variable;
    // })

    data.scripts.forEach(scriptData => {
        let script = new Script(scriptData.name);
        script.fromJSON(scriptData);
        applicationData.scripts[script.ID] = script;
    })

    // console.log(applicationData);

    // applicationData.sequence = data.sequence;

    // applicationData.triggers = data.triggers
    // data.triggers.forEach(triggerData => {
    //     console.log(triggerData);
    //     applicationData.triggers[triggerData.programID] = triggerData;
    // })
}