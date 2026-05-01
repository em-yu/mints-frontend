import { executeAction, cancelAction } from './websocket.js';
// import { registerStatusChangeCallback } from './ProgramState.svelte.js';

let ACTION_ID = 0;

function assignID() {
    ACTION_ID++;
    return ACTION_ID;
}


class Action {
    
    constructor(programKey, initProps) {
        this.programKey = programKey;
        this.initProps = initProps;
        this.ID = assignID();

        this.cancelCallback = () => {};
    }


    execute() {
        let promise = new Promise((resolve, reject) => {
            executeAction(this, resolve);
            this.cancelCallback = () => {
                reject(new Error("Cancelled by user"));
            }
        });

        return promise;
    }

    cancel() {
        cancelAction(this.ID);
        this.cancelCallback();
    }

}

// TODO: figure out what's the conceptual difference between single actions and action queue
export class ActionQueue {

    constructor() {
        this.actions = []
        this.currentAction = undefined;
        this.resolveCallbacks = [];

        this._resolveAll;
    }

    addToQueue(programKey, initProps) {
        this.actions.push(new Action(programKey, initProps));
    }

    execute() {
        return new Promise((resolve, reject) => {
            this._resolveAll = resolve;
            this.executeNextAction();
        })
    }

    pause() {
        // Cancel current execution
        this.currentAction.cancel();
        // Put action back on pile for when we resume
        this.actions.unshift(this.currentAction);
        // does it matter if we just never resolve some promises?
    }

    // This one must be called when the current action status changes to "finished"
    executeNextAction() {
        // console.log("calling execute new action");
        if (this.actions.length > 0) {
            let nextAction = this.actions.shift();
            this.currentAction = nextAction;
            nextAction.execute()
                .then(res => {
                    this.executeNextAction();
                })
                .catch(() => console.log("caught cancelled promise"));
        }
        else {
            this._resolveAll();

            this.resolveCallbacks.forEach(fn => fn());
        }

    }

    registerResolveCallback(fn) {
        this.resolveCallbacks.push(fn);
    }

}

class MetaQueue {
    constructor() {
        // this.actionQueues = [];
        this.promiseTail = Promise.resolve();
        this.activeQueue = undefined;
    }

    append(actionQueue, debugMsg="") {
        console.log("registering " + debugMsg);
        this.promiseTail = this.promiseTail.then(() => {
            console.log("executing " + debugMsg);
            this.activeQueue = actionQueue;
            return actionQueue.execute();
        })
    }

    insert(actionQueue) {
        this.activeQueue.pause();

        // Execute inserted action queue
        // then rest of the queues
        this.promiseTail = actionQueue.execute()
            .then(() => this.activeQueue.execute());
            
    }
}

export const programQueue = new MetaQueue();