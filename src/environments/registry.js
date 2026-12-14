import { createForestEnvironment } from "./forest.js";

// Add new environment factories here as the engine grows.
export const environmentFactories = {
  forest: createForestEnvironment
};

export function createEnvironment(name, context) {
  const factory = environmentFactories[name];
  if (!factory) {
    throw new Error(`Unknown environment: ${name}`);
  }
  return factory(context);
}
