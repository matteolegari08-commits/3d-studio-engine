import { createForestEnvironment } from "./forest.js";

// Add new environment factories here as the engine grows.
export const environmentFactories = {
  forest: createForestEnvironment
};

export const environmentLabels = {
  forest: "Foresta"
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
