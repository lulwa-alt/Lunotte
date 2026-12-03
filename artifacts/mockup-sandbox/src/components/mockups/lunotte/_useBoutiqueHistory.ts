import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type EntryPayload = { colour?: string; quantity?: number; galleryIndex?: number };
type BoutiqueEntry = {
  __lunotteBoutique: true;
  index: number;
  view: string;
  scrollY: number;
  payload?: EntryPayload;
};

const marker = "__lunotteBoutique";
const isEntry = (value: unknown): value is BoutiqueEntry =>
  !!value && typeof value === "object" && (value as BoutiqueEntry)[marker] === true;

function pageFromUrl(isValidView: (view: string) => boolean): string {
  const page = new URL(window.location.href).searchParams.get("page");
  return page && isValidView(page) ? page : "home";
}

function withPage(view: string): string {
  const url = new URL(window.location.href);
  url.searchParams.set("page", view);
  return `${url.pathname}${url.search}${url.hash}`;
}

export function useBoutiqueHistory(
  isValidView: (view: string) => boolean,
  restorePayload: (payload: EntryPayload | undefined) => void,
) {
  const restoreRef = useRef(restorePayload);
  restoreRef.current = restorePayload;
  const initial = useRef<BoutiqueEntry | null>(null);
  if (!initial.current) {
    const existing = history.state;
    if (isEntry(existing) && isValidView(existing.view)) {
      initial.current = existing;
    } else {
      const view = pageFromUrl(isValidView);
      initial.current = { __lunotteBoutique: true, index: 0, view, scrollY: 0 };
      history.replaceState(initial.current, "", withPage(view));
    }
  }
  const [view, setView] = useState(initial.current.view);
  const [locationVersion, setLocationVersion] = useState(0);
  const [scrollTarget, setScrollTarget] = useState<number | null>(initial.current.scrollY);
  const currentView = useRef(view);
  currentView.current = view;

  const replaceEntry = useCallback((payload?: EntryPayload) => {
    const active = history.state;
    if (!isEntry(active)) return;
    const next = { ...active, view: currentView.current, scrollY: window.scrollY, payload };
    history.replaceState(next, "", withPage(next.view));
  }, []);

  const navigate = useCallback((nextView: string) => {
    if (!isValidView(nextView)) return;
    const active = history.state;
    const previousIndex = isEntry(active) ? active.index : 0;
    const previousView = currentView.current;
    if (isEntry(active)) {
      history.replaceState({ ...active, view: previousView, scrollY: window.scrollY }, "", withPage(previousView));
    }
    const next: BoutiqueEntry = {
      __lunotteBoutique: true,
      index: previousIndex + 1,
      view: nextView,
      scrollY: 0,
    };
    history.pushState(next, "", withPage(nextView));
    currentView.current = nextView;
    setView(nextView);
    setScrollTarget(0);
    setLocationVersion((version) => version + 1);
  }, [isValidView]);

  const back = useCallback(() => {
    const active = history.state;
    if (isEntry(active) && active.index > 0) {
      window.history.back();
      return;
    }
    const fallback: BoutiqueEntry = {
      __lunotteBoutique: true,
      index: 0,
      view: "shop-all",
      scrollY: 0,
    };
    history.replaceState(fallback, "", withPage("shop-all"));
    currentView.current = "shop-all";
    setView("shop-all");
    restoreRef.current(undefined);
    setScrollTarget(0);
    setLocationVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    if (initial.current?.payload) restoreRef.current(initial.current.payload);
    const onPopState = (event: PopStateEvent) => {
      if (isEntry(event.state) && isValidView(event.state.view)) {
        currentView.current = event.state.view;
        setView(event.state.view);
        restoreRef.current(event.state.payload);
        setScrollTarget(Math.max(0, event.state.scrollY || 0));
        setLocationVersion((version) => version + 1);
        return;
      }
      const fallback: BoutiqueEntry = {
        __lunotteBoutique: true,
        index: 0,
        view: "shop-all",
        scrollY: 0,
      };
      history.replaceState(fallback, "", withPage("shop-all"));
      currentView.current = "shop-all";
      setView("shop-all");
      restoreRef.current(undefined);
      setScrollTarget(0);
      setLocationVersion((version) => version + 1);
    };
    const saveScroll = () => {
      const active = history.state;
      if (isEntry(active)) history.replaceState({ ...active, scrollY: window.scrollY }, "");
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("scroll", saveScroll, { passive: true });
    window.addEventListener("pagehide", saveScroll);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("scroll", saveScroll);
      window.removeEventListener("pagehide", saveScroll);
    };
  }, [isValidView]);

  useLayoutEffect(() => {
    if (scrollTarget === null) return;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      window.scrollTo(0, scrollTarget);
      secondFrame = window.requestAnimationFrame(() => window.scrollTo(0, scrollTarget));
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [locationVersion, scrollTarget]);

  return { view, navigate, back, replaceEntry };
}
