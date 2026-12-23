function createSceneLoader(importer) {
  let pending = null;

  return function loadScene() {
    if (!pending) {
      pending = Promise.resolve()
        .then(importer)
        .catch(error => {
          pending = null;
          throw error;
        });
    }

    return pending;
  };
}

export const loadCoreScene =
  createSceneLoader(
    () => import("./CoreScene.jsx")
  );

export const loadSculptureScene =
  createSceneLoader(
    () => import("./SculptureScene.jsx")
  );

export const loadPhysicsPlayground =
  createSceneLoader(
    () => import("./PhysicsPlayground.jsx")
  );

export const SCENE_LOADERS =
  Object.freeze({
    core: loadCoreScene,
    sculpture: loadSculptureScene,
    physics: loadPhysicsPlayground,
  });

export function preloadScene(name) {
  const loader = SCENE_LOADERS[name];

  if (!loader) {
    return Promise.reject(
      new Error(
        `Unknown scene: ${name}`
      )
    );
  }

  return loader();
}
