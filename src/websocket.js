
import { machineState } from "./MachineState.svelte";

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

  console.log("received ");
  console.log(d);

  if ("X" in d && "Y" in d && "Z" in d) {
    machineState.x = d["X"];
    machineState.y = d["Y"];
    machineState.z = d["Z"];
  }

}

websocket.addEventListener("message", ({ data }) => {
    console.log(data);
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