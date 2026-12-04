// Pre-patch: intercepts resources.onReady so we can wrap the init() callback.
// Must be loaded AFTER resources.js but BEFORE game.js.
(function () {
  var _origOnReady = resources.onReady.bind(resources);
  resources.onReady = function (cb) {
    _origOnReady(function () {
      cb();
      // After original init() runs, fire christmas afterInit hook if registered.
      if (window._christmasAfterInit) window._christmasAfterInit();
    });
  };
})();
