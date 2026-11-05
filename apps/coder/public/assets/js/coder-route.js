(function () {
  "use strict";
  var match = window.location.pathname.match(/^\/c\/([^/]+)\/?$/);
  var route = match
    ? { type: "project", projectId: decodeURIComponent(match[1]) }
    : { type: "home", projectId: null };

  window.NuminationCoderRoute = route;
  window.dispatchEvent(new CustomEvent("numination:route", { detail: route }));
})();
