export default defineNuxtPlugin(() => {
  if (!import.meta.client) return;

  const router = useRouter();
  let isPopState = false;
  let lastDepth = window.history.length;

  window.addEventListener(
    'popstate',
    () => {
      isPopState = true;
    },
    { passive: true }
  );

  router.beforeEach((to, from) => {
    const toDepth = to.path.split('/').filter(Boolean).length;
    const fromDepth = from.path.split('/').filter(Boolean).length;
    const goingBack =
      isPopState ||
      window.history.length < lastDepth ||
      toDepth < fromDepth;

    document.documentElement.dataset.navDir = goingBack ? 'back' : 'forward';
    isPopState = false;
    lastDepth = window.history.length;
  });

  router.afterEach(() => {
    requestAnimationFrame(() => {
      const viewport = document.querySelector('.mobile-content-viewport') as HTMLElement | null;
      if (viewport && document.documentElement.dataset.navDir !== 'back') {
        viewport.scrollTo({ top: 0, behavior: 'auto' });
      }
    });
  });
});
