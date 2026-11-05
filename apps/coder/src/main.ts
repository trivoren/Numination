export type CoderRoute = {
  type: "home" | "project";
  projectId: string | null;
};

const match = window.location.pathname.match(/^\/c\/([^/]+)\/?$/);

const route: CoderRoute = match
  ? {
      type: "project",
      projectId: decodeURIComponent(match[1])
    }
  : {
      type: "home",
      projectId: null
    };

declare global {
  interface Window {
    NuminationCoderRoute: CoderRoute;
  }
}

window.NuminationCoderRoute = route;
window.dispatchEvent(
  new CustomEvent("numination:route", { detail: route })
);
