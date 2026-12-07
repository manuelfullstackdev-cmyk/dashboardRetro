interface BsModalInstance {
  show(): void;
  hide(): void;
}

interface BsModalConstructor {
  getOrCreateInstance(element: Element, options?: Record<string, unknown>): BsModalInstance;
}

interface BsToastInstance {
  show(): void;
  hide(): void;
}

interface BsToastConstructor {
  new (element: Element, options?: { delay?: number; autohide?: boolean }): BsToastInstance;
}

interface BsOffcanvasInstance {
  show(): void;
  hide(): void;
}

interface BsOffcanvasConstructor {
  getOrCreateInstance(element: Element, options?: Record<string, unknown>): BsOffcanvasInstance;
  getInstance(element: Element): BsOffcanvasInstance | null;
}

interface BootstrapApi {
  Modal: BsModalConstructor;
  Toast: BsToastConstructor;
  Offcanvas?: BsOffcanvasConstructor;
}

interface Window {
  bootstrap?: BootstrapApi;
}
