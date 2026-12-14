import { createForestEnvironment } from "./forest.js";
import { createDesertEnvironment } from "./desert.js";

// Add new environment factories and their display settings here.
export const environmentFactories = {
  forest: createForestEnvironment,
  desert: createDesertEnvironment
};

export const environmentLabels = {
  forest: "Foresta",
  desert: "Deserto"
};

export const environmentAtmospheres = {
  forest: {
    background: 0x91a99d,
    fogColor: 0x91a99d,
    fogNear: 25,
    fogFar: 68,
    skyLight: 0xdce9e0,
    groundLight: 0x4c5540,
    sunLight: 0xffd5a0
  },
  desert: {
    background: 0xe7bd83,
    fogColor: 0xe7bd83,
    fogNear: 38,
    fogFar: 105,
    skyLight: 0xffedcf,
    groundLight: 0x80613f,
    sunLight: 0xffdf9e
  }
};

export function createEnvironment(name, context) {
  const factory = environmentFactories[name];
  if (!factory) {
    throw new Error(`Unknown environment: ${name}`);
  }

  // Each environment gets its own group so it can be replaced cleanly.
  const root = new context.THREE.Group();
  factory({ ...context, scene: root });
  context.scene.add(root);
  return root;
}
