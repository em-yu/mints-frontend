


export class Variable {

    constructor(name) {
        this.name = name;
    }

    toJSON() {
        return {
            "name": this.name
        };
    }

    fromJSON(jsonData) {
        this.name = jsonData.name;
    }
}

export class Path extends Variable {

    constructor(name) {
        super(name);
        // Format: [ [x, y, z], [x, y, z], ... ]
        this.points = [];
        this.type = "PATH";
    }

    addPoint(point) {
        this.points.push(point);
    }

    display() {
        // render path in three.js scene
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "PATH";
        data.points = this.points;
        return data;
    }

    fromJSON(jsonData) {
        super.fromJSON(jsonData);
        this.points = jsonData.points;
    }
}

export class Point extends Variable {

    constructor(name) {
        super(name);
        // Format: [x, y, z]
        this.type = "POINT";
        this.coordinates = [];
    }

    set(point) {
        this.coordinates = point;
    }

    display() {
        // render path in three.js scene
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "POINT";
        data.coordinates = this.coordinates;
        return data;
    }

    fromJSON(jsonData) {
        super.fromJSON(jsonData);
        this.coordinates = jsonData.coordinates;
    }
}

export class Value extends Variable {

    constructor(name) {
        super(name);
        this.type = "VALUE";
        this.value = 0;
    }

    set(value) {
        this.value = value;
    }

    display() {
        // render path in three.js scene
    }

    toJSON() {
        let data = super.toJSON();
        data.type = "VALUE";
        data.value = this.value;
        return data;
    }

    fromJSON(jsonData) {
        super.fromJSON(jsonData);
        this.value = jsonData.value;
    }
}

export function createVariable(type, name) {
    let variable;
    switch(type) {
        case "PATH":
            variable = new Path(name);
            break;
        case "POINT":
            variable = new Point(name);
            break;
        case "VALUE":
            variable = new Value(name);
            break;
    }
    return variable;
}