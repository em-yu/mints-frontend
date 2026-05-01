
import { programState, setStatus } from "./ProgramState.svelte.js";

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

function processResponse(d) {

  // console.log("received ");
  // console.log(d);

    if ("machine" in d) {
        if ("x" in d.machine)
            programState.machine.x = d.machine["x"];
        if ("y" in d.machine)
            programState.machine.y = d.machine["y"];
        if ("z" in d.machine)
            programState.machine.z = d.machine["z"];
    }

    if ("program" in d) {
        if ("status" in d.program) {
            // setStatus(d.program["status"]);
            let newStatus = d.program["status"];
            if (newStatus != programState.program.status) {
                programState.program.status = newStatus;
                if (newStatus == "FINISHED") {
                    // Execute resolve callback
                    if (actionResolveMap.has(d.program["action_ID"])) {
                        actionResolveMap.get(d.program["action_ID"])();
                        // Delete entry
                        actionResolveMap.delete(d.program["action_ID"]);
                    }
                }
            }

        }
        if ("data" in d.program)
            programState.program.data = d.program["data"]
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