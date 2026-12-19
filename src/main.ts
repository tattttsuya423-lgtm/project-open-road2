import {
  ArcRotateCamera,
  Color3,
  DirectionalLight,
  Engine,
  HemisphericLight,
  MeshBuilder,
  Scene,
  StandardMaterial,
  TransformNode,
  Vector3
} from "@babylonjs/core";
import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#game-canvas")!;
const statusEl = document.querySelector<HTMLElement>("#status")!;
const speedEl = document.querySelector<HTMLElement>("#speed")!;
const gearEl = document.querySelector<HTMLElement>("#gear")!;
const qualitySelect = document.querySelector<HTMLSelectElement>("#quality")!;
const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: true });
const scene = new Scene(engine);
scene.clearColor = new Color3(0.52, 0.72, 0.86).toColor4();

const camera = new ArcRotateCamera("chase-camera", -Math.PI / 2, 1.12, 10, new Vector3(0, 1, 0), scene);
camera.attachControl(canvas, true);
camera.lowerRadiusLimit = 5;
camera.upperRadiusLimit = 18;
camera.wheelPrecision = 80;

const hemi = new HemisphericLight("ambient", new Vector3(0, 1, 0), scene);
hemi.intensity = 0.72;
const sun = new DirectionalLight("sun", new Vector3(-0.4, -1, 0.3), scene);
sun.position = new Vector3(20, 35, -20);
sun.intensity = 0.9;

const mat = (name: string, color: Color3) => {
  const material = new StandardMaterial(name, scene);
  material.diffuseColor = color;
  return material;
};
const roadMat = mat("asphalt", new Color3(0.12, 0.14, 0.16));
const lineMat = mat("road-lines", new Color3(0.92, 0.91, 0.78));
const grassMat = mat("grass", new Color3(0.18, 0.42, 0.24));
const carMat = mat("car-paint", new Color3(0.05, 0.42, 0.9));
const glassMat = mat("glass", new Color3(0.08, 0.15, 0.2));
const tireMat = mat("rubber", new Color3(0.025, 0.03, 0.035));

const ground = MeshBuilder.CreateGround("ground", { width: 180, height: 500 }, scene);
ground.position.z = 100;
ground.material = grassMat;
const road = MeshBuilder.CreateGround("road", { width: 13, height: 500 }, scene);
road.position.y = 0.015;
road.position.z = 100;
road.material = roadMat;
const laneMarks: { position: Vector3 }[] = [];
for (let z = -145; z < 350; z += 12) {
  const stripe = MeshBuilder.CreateBox("lane-mark", { width: 0.18, height: 0.025, depth: 5 }, scene);
  stripe.position.set(0, 0.04, z);
  stripe.material = lineMat;
  laneMarks.push(stripe);
}
const roadEdges: { position: Vector3 }[] = [];
for (const x of [-7.2, 7.2]) {
  const edge = MeshBuilder.CreateBox("road-edge", { width: 0.35, height: 0.12, depth: 500 }, scene);
  edge.position.set(x, 0.06, 100);
  edge.material = lineMat;
  roadEdges.push(edge);
}

const car = new TransformNode("player-car", scene);
const body = MeshBuilder.CreateBox("car-body", { width: 1.9, height: 0.58, depth: 3.85 }, scene);
body.parent = car;
body.position.y = 0.76;
body.material = carMat;

// Sculpted lower body, hood, bumpers and cabin give the prototype a more finished silhouette.
const hood = MeshBuilder.CreateBox("hood", { width: 1.72, height: 0.16, depth: 1.18 }, scene);
hood.parent = car;
hood.position.set(0, 1.02, 1.18);
hood.material = carMat;
const frontBumper = MeshBuilder.CreateBox("front-bumper", { width: 1.94, height: 0.2, depth: 0.22 }, scene);
frontBumper.parent = car;
frontBumper.position.set(0, 0.55, 1.94);
frontBumper.material = tireMat;
const rearBumper = MeshBuilder.CreateBox("rear-bumper", { width: 1.94, height: 0.2, depth: 0.22 }, scene);
rearBumper.parent = car;
rearBumper.position.set(0, 0.55, -1.94);
rearBumper.material = tireMat;
const cabin = MeshBuilder.CreateBox("car-cabin", { width: 1.48, height: 0.66, depth: 1.82 }, scene);
cabin.parent = car;
cabin.position.set(0, 1.34, -0.34);
cabin.material = glassMat;
const roof = MeshBuilder.CreateBox("roof", { width: 1.38, height: 0.12, depth: 1.12 }, scene);
roof.parent = car;
roof.position.set(0, 1.73, -0.34);
roof.material = carMat;
const headlightMat = mat("headlights", new Color3(0.85, 0.94, 1));
const tailMat = mat("tail-lights", new Color3(0.85, 0.06, 0.035));
for (const x of [-0.68, 0.68]) {
  const lamp = MeshBuilder.CreateBox("headlight", { width: 0.38, height: 0.16, depth: 0.06 }, scene);
  lamp.parent = car; lamp.position.set(x, 0.82, 1.97); lamp.material = headlightMat;
  const tail = MeshBuilder.CreateBox("tail-light", { width: 0.34, height: 0.15, depth: 0.06 }, scene);
  tail.parent = car; tail.position.set(x, 0.84, -1.97); tail.material = tailMat;
}
const wheelNodes: TransformNode[] = [];
const wheels: ReturnType<typeof MeshBuilder.CreateCylinder>[] = [];
for (const x of [-0.98, 0.98]) {
  for (const z of [-1.25, 1.28]) {
    const steeringPivot = new TransformNode("wheel-pivot", scene);
    steeringPivot.parent = car;
    steeringPivot.position.set(x, 0.43, z);
    const wheel = MeshBuilder.CreateCylinder("performance-tire", { diameter: 0.76, height: 0.3, tessellation: 28 }, scene);
    wheel.rotation.z = Math.PI / 2;
    wheel.parent = steeringPivot;
    wheel.material = tireMat;
    const rim = MeshBuilder.CreateCylinder("alloy-rim", { diameter: 0.42, height: 0.315, tessellation: 20 }, scene);
    rim.rotation.z = Math.PI / 2;
    rim.parent = steeringPivot;
    rim.material = mat("alloy", new Color3(0.48, 0.55, 0.62));
    wheelNodes.push(steeringPivot);
    wheels.push(wheel);
  }
}
car.position.z = -4;

// Roadside scenery: lightweight trees make the prototype feel less empty.
const sceneryMat = mat("tree-green", new Color3(0.12, 0.34, 0.18));
const trunkMat = mat("tree-trunk", new Color3(0.28, 0.18, 0.1));
const roadsideTrees: { trunk: { position: Vector3 }; crown: { position: Vector3 } }[] = [];
for (let z = -120; z < 360; z += 22) {
  for (const side of [-1, 1]) {
    const x = side * (11 + ((z / 22) % 3) * 2);
    const trunk = MeshBuilder.CreateCylinder("tree-trunk", { height: 2.4, diameter: 0.42 }, scene);
    trunk.position.set(x, 1.2, z);
    trunk.material = trunkMat;
    const crown = MeshBuilder.CreateSphere("tree-crown", { diameter: 3.2, segments: 6 }, scene);
    crown.position.set(x, 3.1, z);
    crown.material = sceneryMat;
    roadsideTrees.push({ trunk, crown });
  }
}

type TrafficState = {
  mesh: TransformNode;
  lane: number;
  targetLane: number;
  cruiseSpeed: number;
  nextLaneChange: number;
};
const trafficCars: TrafficState[] = [];
for (let i = 0; i < 4; i++) {
  const traffic = MeshBuilder.CreateBox("traffic-car", { width: 1.8, height: 1.1, depth: 3.4 }, scene);
  const lane = i % 2 === 0 ? -2.6 : 2.6;
  traffic.position.set(lane, 0.58, 24 + i * 34);
  const trafficMat = mat("traffic-paint-" + i, [new Color3(0.8, 0.2, 0.12), new Color3(0.9, 0.75, 0.12), new Color3(0.2, 0.65, 0.38), new Color3(0.55, 0.3, 0.75)][i]);
  traffic.material = trafficMat;
  trafficCars.push({
    mesh: traffic,
    lane,
    targetLane: lane,
    cruiseSpeed: 24 + i * 2.5,
    nextLaneChange: 9 + i * 3
  });
}

const input = { left: false, right: false, accelerate: false, brake: false };
const bindHold = (id: string, key: keyof typeof input) => {
  const button = document.querySelector<HTMLButtonElement>("#" + id)!;
  const down = (event: Event) => { event.preventDefault(); input[key] = true; };
  const up = () => { input[key] = false; };
  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointerleave", up);
  button.addEventListener("pointercancel", up);
};
bindHold("left", "left");
bindHold("right", "right");
bindHold("accelerate", "accelerate");
bindHold("brake", "brake");

const keyMap: Record<string, keyof typeof input> = {
  ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
  ArrowUp: "accelerate", w: "accelerate", ArrowDown: "brake", s: "brake"
};
window.addEventListener("keydown", (event) => { const key = keyMap[event.key]; if (key) input[key] = true; });
window.addEventListener("keyup", (event) => { const key = keyMap[event.key]; if (key) input[key] = false; });
window.addEventListener("blur", () => { Object.keys(input).forEach((key) => input[key as keyof typeof input] = false); });

let speed = 0;
let steering = 0;
let cockpit = false;
let cameraTarget = new Vector3(0, 1, 0);
document.querySelector("#camera-button")!.addEventListener("click", () => {
  cockpit = !cockpit;
  camera.radius = cockpit ? 1.15 : 10;
  camera.beta = cockpit ? 1.42 : 1.12;
  camera.alpha = cockpit ? -Math.PI / 2 : -Math.PI / 2;
  cameraTarget = cockpit ? new Vector3(0, 1.3, 0.8) : new Vector3(0, 1, 0);
});

qualitySelect.addEventListener("change", () => {
  const quality = qualitySelect.value;
  engine.setHardwareScalingLevel(quality === "low" ? 1.5 : quality === "high" ? 0.8 : 1);
  // Shadow rendering is intentionally disabled in this lightweight mobile prototype.
});

let elapsed = 0;
engine.runRenderLoop(() => {
  const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
  elapsed += dt;
  if (input.accelerate) speed += 24 * dt;
  else speed -= 7 * dt;
  if (input.brake) speed -= 42 * dt;
  speed = Math.max(0, Math.min(speed, 62));
  const steerInput = Number(input.right) - Number(input.left);
  steering += (steerInput - steering) * Math.min(1, dt * 7);
  const cornering = steering * Math.min(speed / 22, 1);
  car.rotation.y = -cornering * 0.42;
  // Subtle suspension travel and body roll make acceleration and cornering feel less static.
  car.position.y = 0.035 + Math.sin(elapsed * 10) * Math.min(speed / 90, 0.018);
  car.rotation.z = -cornering * 0.055 - (input.brake ? 0.018 : 0) + (input.accelerate ? 0.008 : 0);
  car.rotation.x = (input.accelerate ? -0.012 : 0) + (input.brake ? 0.035 : 0);
  for (let i = 0; i < wheelNodes.length; i++) {
    if (i === 2 || i === 3) wheelNodes[i].rotation.y = -steering * 0.32;
    wheels[i].rotation.x += speed * dt * 0.72;
  }
  car.position.x += steering * speed * dt * 0.22;
  car.position.x = Math.max(-5.2, Math.min(5.2, car.position.x));
  car.position.z += speed * dt * 0.18;

  // Keep the road and scenery looping around the player for an endless-road prototype.
  ground.position.z = car.position.z + 100;
  road.position.z = car.position.z + 100;
  for (const edge of roadEdges) edge.position.z = car.position.z + 100;
  for (const mark of laneMarks) {
    if (mark.position.z < car.position.z - 30) mark.position.z += 500;
  }
  for (const tree of roadsideTrees) {
    if (tree.trunk.position.z < car.position.z - 60) {
      tree.trunk.position.z += 500;
      tree.crown.position.z += 500;
    }
  }

  for (const traffic of trafficCars) {
    const mesh = traffic.mesh;
    // Simple lane-following traffic: smooth lane changes and relative-speed movement.
    if (elapsed >= traffic.nextLaneChange) {
      const playerIsNearby = Math.abs(mesh.position.z - car.position.z) < 14;
      if (!playerIsNearby) {
        traffic.targetLane = traffic.targetLane < 0 ? 2.6 : -2.6;
      }
      traffic.nextLaneChange = elapsed + 12;
    }
    mesh.position.x += (traffic.targetLane - mesh.position.x) * Math.min(1, dt * 0.7);
    mesh.position.z += (traffic.cruiseSpeed - speed) * dt * 0.18;
    if (mesh.position.z < car.position.z - 25) mesh.position.z += 180;
    if (mesh.position.z > car.position.z + 190) mesh.position.z -= 180;
    const dx = Math.abs(mesh.position.x - car.position.x);
    const dz = Math.abs(mesh.position.z - car.position.z);
    if (dx < 1.55 && dz < 2.2 && speed > 4) {
      speed *= 0.94;
      statusEl.textContent = "接触を検知";
    }
  }
  if (statusEl.textContent === "接触を検知" && elapsed % 2 > 1) statusEl.textContent = "走行中";
  speedEl.textContent = Math.round(speed * 3.6) + " km/h";
  gearEl.textContent = speed < 0.5 ? "N" : speed < 8 ? "1" : speed < 16 ? "2" : speed < 25 ? "3" : speed < 36 ? "4" : speed < 48 ? "5" : "6";
  camera.setTarget(car.position.add(cameraTarget));
  scene.render();
});

window.addEventListener("resize", () => engine.resize());
statusEl.textContent = "走行準備OK";
