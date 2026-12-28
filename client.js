window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-terminal',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const namespace = 'mobileAdaptation';
    const touchQuery = '(any-pointer: coarse)';
    const keys = [
      ['ArrowLeft', 37, '←'], ['ArrowUp', 38, '↑'], ['ArrowDown', 40, '↓'], ['ArrowRight', 39, '→'],
      ['Tab', 9], ['Escape', 27, 'Esc'], ['Home', 36], ['End', 35], ['PageUp', 33, 'PgUp'],
      ['PageDown', 34, 'PgDn'], ['Delete', 46, 'Del'], ['Enter', 13],
    ];
    const letters = [...new Set('CLADZEURWABCDEFGHIJKLMNOPQRSTUVWXYZ')]
      .map(letter => [letter.toLowerCase(), letter.charCodeAt(0), letter]);
    const copy = {
      zh: { pin: '竖屏常驻', unpin: '取消常驻', bar: '终端快捷键，左右滑动查看更多', ctrl: '选择 Ctrl 组合键', cancel: '取消 Ctrl',
        ArrowLeft: '向左', ArrowUp: '向上', ArrowDown: '向下', ArrowRight: '向右' },
      en: { pin: 'Pin in portrait', unpin: 'Unpin', bar: 'Terminal shortcuts, swipe for more', ctrl: 'Choose a Ctrl shortcut', cancel: 'Cancel Ctrl',
        ArrowLeft: 'Left arrow', ArrowUp: 'Up arrow', ArrowDown: 'Down arrow', ArrowRight: 'Right arrow' },
    };
    const css = `
      .dmt-bar { display:flex; gap:4px; background:var(--dsw-alias-bg-base); border-top:1px solid var(--dsw-alias-border-l3);
        padding:4px max(4px,env(safe-area-inset-right)) max(4px,env(safe-area-inset-bottom)) max(4px,env(safe-area-inset-left));
        user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
      .dmt-keys { display:flex; gap:4px; min-width:0; overflow-x:auto; scrollbar-width:thin; overscroll-behavior-x:contain; }
      .dmt-keys[data-more] { mask-image:linear-gradient(to right, black calc(100% - 20px), transparent); }
      .dmt-bar button { flex:none; min-width:44px; min-height:44px; padding:0 6px; border:1px solid var(--dsw-alias-border-l3);
        border-radius:8px; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-l2);
        font:inherit; font-size:0.875rem; font-weight:500; touch-action:manipulation; cursor:pointer; }
      .dmt-bar .dmt-arrow { font-size:1.25rem; }
      .dmt-bar button:active { background:var(--dsw-alias-interactive-bg-hover); }
      .dmt-bar button:focus-visible,.dmt-bar button[aria-pressed=true] { outline:2px solid var(--dsw-alias-state-business-primary); outline-offset:-2px; }
      .dmt-bar button[aria-pressed=true] { font-weight:700; text-decoration:underline; }
    `;

    const pinKey = 'dsh.mobile.portraitSidebar';
    const sidebarCss = `
      /* One native scroll surface: no scroll-state handoff mid-swipe. */
      [data-sidebar-scrollport] {
        overflow-y:auto !important; overscroll-behavior-y:contain; touch-action:pan-y pinch-zoom;
        padding-bottom:max(24px,env(safe-area-inset-bottom)); scrollbar-width:thin !important;
      }
      [data-sidebar-scrollport]::-webkit-scrollbar { display:block !important; width:4px; }
      [data-sidebar-scrollport] :has(> [data-sidebar-list-area]) {
        height:auto !important; max-height:none !important;
      }
      [data-sidebar-scrollport] [data-sidebar-list-area] {
        overflow:visible !important; flex:none !important; padding-bottom:8px;
      }
      .dma-pin { display:flex; align-items:center; justify-content:center; gap:6px; min-height:44px;
        max-width:100%; padding:0 8px; border:0; border-radius:var(--dsw-radius-md); font:inherit;
        background:transparent; color:var(--dsw-alias-label-secondary); cursor:pointer; touch-action:manipulation; }
      .dma-pin[aria-pressed=true], .dma-pin:active { background:var(--dsw-alias-interactive-bg-hover);
        color:var(--dsw-alias-state-business-primary); }
      .dma-pin:focus-visible { outline:2px solid var(--dsw-alias-state-business-primary); outline-offset:-2px; }
      [data-dma-pinned][data-sidebar-drawer][data-sidebar-collapsed] {
        --dma-width:clamp(124px,34vw,260px); --dsh-frame-leading-clearance:0px !important;
        grid-template-columns:var(--dma-width) minmax(0,1fr) 0px !important; transition:none !important;
      }
      [data-dma-pinned][data-sidebar-drawer] > [data-sidebar-mask] + div {
        position:relative !important; grid-area:1 / 1 !important; width:100% !important;
        visibility:visible !important; transform:none !important; transition:none !important;
        z-index:auto !important; border-right:1px solid var(--dsw-alias-border-l3) !important;
      }
      [data-dma-pinned] [data-shortcut-modal=sidebar] {
        width:100% !important; --dsh-sidebar-inline-padding:4px; --dsh-sidebar-row-padding:4px;
        --dsh-sidebar-label-gap:3px;
      }
      [data-dma-pinned] > [data-shell-leading] { display:none !important; }
      @media (max-width:540px) {
        [data-dma-pinned] [data-sidebar-workspace-header] { flex-wrap:wrap; height:auto; min-height:36px; }
        [data-dma-pinned] .dma-pin { font-size:12px; padding:0 4px; gap:4px; }
      }
    `;

    function sidebarMode(drawer, closed, fullscreen) {
      if (!closed) return 'native';
      if (drawer) return 'dock';
      return fullscreen ? 'native' : 'expand';
    }

    // DSH's closed drawer stays mounted but inert. Borrow it only while pinned,
    // and don't re-hide it if the host opens the drawer or changes layouts.
    function dockSidebar(frame) {
      const column = frame.querySelector(':scope > [data-sidebar-mask] + div');
      const nav = column?.querySelector('[data-shortcut-modal=sidebar]');
      if (!nav || frame.hasAttribute('data-dma-pinned')) return;
      const role = nav.getAttribute('role');
      const inert = column.getAttribute('inert');
      frame.setAttribute('data-dma-pinned', '');
      column.removeAttribute('inert');
      nav.setAttribute('role', 'navigation');
      return () => {
        if (frame.getAttribute('data-dma-pinned') === '') frame.removeAttribute('data-dma-pinned');
        if (!frame.hasAttribute('data-sidebar-drawer') || !nav.hasAttribute('data-shortcut-modal')) return;
        if (nav.getAttribute('role') === 'navigation') {
          if (role === null) nav.removeAttribute('role');
          else nav.setAttribute('role', role);
        }
        if (inert !== null && frame.hasAttribute('data-sidebar-collapsed') && !column.hasAttribute('inert')) {
          column.setAttribute('inert', inert);
        }
      };
    }

    function watchSidebar(anchor, toggle) {
      const frame = anchor?.closest('[data-sidebar-drawer], :has(> [data-shell-bottom])');
      if (!frame) return;
      let restore;
      function sync() {
        const mode = sidebarMode(frame.hasAttribute('data-sidebar-drawer'),
          frame.hasAttribute('data-sidebar-collapsed'), frame.hasAttribute('data-rightbar-fullscreen'));
        if (mode === 'dock') {
          restore ??= dockSidebar(frame);
          return;
        }
        restore?.();
        restore = undefined;
        if (mode === 'expand') toggle();
      }
      // DSH measures its actual drawer breakpoint after rotation.
      const observer = new MutationObserver(sync);
      observer.observe(frame, { attributeFilter:['data-sidebar-collapsed', 'data-sidebar-drawer', 'data-rightbar-fullscreen'] });
      sync();
      return () => {
        observer.disconnect();
        restore?.();
      };
    }

    function Pin({ t, wide, useMediaQuery, toggle }) {
      const portrait = useMediaQuery('(orientation: portrait) and (max-width: 1023px)');
      const anchor = React.useRef(null);
      const [pinned, setPinned] = React.useState(() => {
        try { return localStorage.getItem(pinKey) === '1'; } catch { return false; }
      });
      function save(value) {
        setPinned(value);
        try { localStorage.setItem(pinKey, value ? '1' : '0'); } catch { /* Session only. */ }
      }
      React.useLayoutEffect(() => {
        if (!portrait || !pinned) return;
        return watchSidebar(anchor.current, toggle);
      }, [portrait, pinned, toggle]);
      if (!portrait) return h('style', null, sidebarCss);
      function press() {
        const frame = anchor.current.closest('[data-sidebar-drawer]');
        if (frame && !frame.hasAttribute('data-sidebar-collapsed')) toggle();
        if (!frame && pinned && wide) toggle();
        save(!pinned);
      }
      const label = t(pinned ? 'unpin' : 'pin');
      return h(React.Fragment, null, h('style', null, sidebarCss),
        h('button', { ref:anchor, type:'button', className:'dma-pin', 'aria-pressed':pinned,
          'aria-label':label, title:label, onClick:press },
          h('svg', { width:16, height:16, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor',
            strokeWidth:2, strokeLinecap:'round', strokeLinejoin:'round', 'aria-hidden':true },
            h('path', { d:'M6 3h12M8 3v7l-3 4v1h14v-1l-3-4V3M12 15v6' })), wide && label));
    }

    // The Client exposes no key-input service. Keep the sidebar xterm contract
    // here; never search for a substitute terminal when a tab loses focus.
    const terminalRoot = '[data-sidebar-terminal]';
    const inputSelector = `${terminalRoot} .xterm textarea[data-terminal-input]`;
    const legacyInputSelector = `${terminalRoot} .xterm textarea.xterm-helper-textarea`;
    function isTerminalInput(input) {
      return input?.isConnected && (input.matches(inputSelector) || input.matches(legacyInputSelector))
        && input.getClientRects().length > 0;
    }

    function watchTerminalFocus(bar, onChange) {
      let disposed = false;
      function sync() {
        if (disposed) return;
        const active = document.activeElement;
        if (!bar.current?.contains(active)) onChange(isTerminalInput(active) ? active : null);
      }
      // Wait for focus to finish moving, but never notify an unmounted bar.
      const onBlur = () => queueMicrotask(sync);
      document.addEventListener('focusin', sync);
      document.addEventListener('focusout', onBlur);
      sync();
      return () => {
        disposed = true;
        document.removeEventListener('focusin', sync);
        document.removeEventListener('focusout', onBlur);
      };
    }

    function activateShortcut(input, bar, item, ctrlKey) {
      if (bar?.contains(document.activeElement) && isTerminalInput(input)) input.focus({ preventScroll: true });
      if (document.activeElement !== input || !isTerminalInput(input)) return false;
      if (!item) return true; // Arm or cancel Ctrl without sending a key.
      // xterm translates keys for its current cursor mode and enforces disableStdin.
      const [key, keyCode] = item;
      const init = { key, keyCode, which: keyCode, code: ctrlKey ? `Key${key.toUpperCase()}` : key,
        ctrlKey, bubbles: true, cancelable: true };
      input.dispatchEvent(new KeyboardEvent('keydown', init));
      input.dispatchEvent(new KeyboardEvent('keyup', init));
      return true;
    }

    function watchViewport(input, node, onHidden) {
      const viewport = window.visualViewport;
      // Only reserve keyboard space that the host layout has not already removed.
      function fit() {
        if (!isTerminalInput(input)) { onHidden(); return; }
        if (!viewport || viewport.scale !== 1) { node.style.marginBottom = ''; return; }
        const bottom = node.getBoundingClientRect().bottom + (parseFloat(node.style.marginBottom) || 0);
        const inset = Math.max(0, Math.round(bottom - viewport.offsetTop - viewport.height));
        node.style.marginBottom = `${inset}px`;
      }
      const observer = new ResizeObserver(fit);
      observer.observe(input.closest(terminalRoot) ?? input);
      viewport?.addEventListener('resize', fit);
      viewport?.addEventListener('scroll', fit);
      fit();
      return () => {
        observer.disconnect();
        viewport?.removeEventListener('resize', fit);
        viewport?.removeEventListener('scroll', fit);
      };
    }

    function Bar({ t, useMediaQuery }) {
      const touch = useMediaQuery(touchQuery);
      const [input, setInput] = React.useState(null);
      const [ctrl, setCtrl] = React.useState(false);
      const bar = React.useRef(null);
      const strip = React.useRef(null);
      React.useLayoutEffect(() => {
        const node = strip.current;
        if (!node) return;
        const update = () => node.toggleAttribute('data-more', node.scrollWidth > node.clientWidth + node.scrollLeft + 1);
        const observer = new ResizeObserver(update);
        observer.observe(node);
        node.addEventListener('scroll', update);
        update();
        return () => {
          observer.disconnect();
          node.removeEventListener('scroll', update);
        };
      }, [input, ctrl]);
      React.useEffect(() => {
        function select(next) {
          setInput(next);
          setCtrl(false);
        }
        if (!touch) { select(null); return; }
        return watchTerminalFocus(bar, select);
      }, [touch]);

      React.useLayoutEffect(() => {
        if (!input) return;
        return watchViewport(input, bar.current, () => setInput(null));
      }, [input]);

      if (!input) return null;
      function press(item) {
        const accepted = activateShortcut(input, bar.current, item, ctrl);
        if (!accepted) setInput(null);
        setCtrl(accepted && !item && !ctrl);
      }
      return h('div', { ref: bar, className: 'dmt-bar', role: 'group', 'aria-label': t('bar'),
        onMouseDown: e => e.preventDefault() },
        h('style', null, css),
        h('button', { type: 'button', 'aria-pressed': ctrl, 'aria-label': t(ctrl ? 'cancel' : 'ctrl'),
          onClick: () => press(null) }, 'Ctrl'),
        h('div', { ref: strip, className: 'dmt-keys', key: String(ctrl) }, (ctrl ? letters : keys).map(item => {
          const [key, , label = key] = item;
          const arrow = key.startsWith('Arrow');
          return h('button', { key, type: 'button', className: arrow ? 'dmt-arrow' : undefined,
            'aria-label': ctrl ? `Ctrl+${label}` : arrow ? t(key) : key,
            onClick: () => press(item) }, label);
        })));
    }
    return {
      inject: ['slots', 'locale', 'layout', 'uiResponsive'],
      apply(ctx) {
        if (typeof matchMedia !== 'function' || !matchMedia(touchQuery).matches) return;
        ctx.effect(() => ctx.locale.register(namespace, copy));
        const toggle = () => ctx.layout.toggleSidebar();
        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action', id: 'mobile-portrait-pin', locale: namespace,
        }, props => h(Pin, { ...props, toggle })));
        ctx.slots.inject('shell.bottom', () => ctx.slots.register({
          name: 'shell.bottom', locale: namespace,
        }, Bar));
      },
    };
  },
});
