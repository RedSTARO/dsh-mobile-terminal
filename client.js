window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-terminal',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const namespace = 'mobileAdaptation';
    // Some hybrid clients report a fine pointer even with a touchscreen.
    // Release the single bottom slot on mouse-only clients, including after a change.
    function watchTouch(media, mount) {
      let unmount;
      function sync() {
        if (media.matches || globalThis.navigator?.maxTouchPoints > 0) {
          unmount ??= mount();
        } else {
          unmount?.();
          unmount = undefined;
        }
      }
      sync();
      media.addEventListener?.('change', sync);
      return () => {
        media.removeEventListener?.('change', sync);
        return unmount?.();
      };
    }
    const keys = [
      ['ArrowLeft', 37], ['ArrowUp', 38], ['ArrowDown', 40], ['ArrowRight', 39],
      ['Tab', 9], ['Escape', 27, 'Esc'], ['Home', 36], ['End', 35], ['PageUp', 33, 'PgUp'],
      ['PageDown', 34, 'PgDn'], ['Delete', 46, 'Del'], ['Enter', 13],
    ];
    const letters = [...new Set('CLADZEURWABCDEFGHIJKLMNOPQRSTUVWXYZ')]
      .map(letter => [letter.toLowerCase(), letter.charCodeAt(0), letter]);
    const directions = { ArrowLeft: 180, ArrowUp: -90, ArrowDown: 90, ArrowRight: 0 };
    function Arrow({ direction }) {
      return h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M1.5 8h13M9 2.5 14.5 8 9 13.5', transform: `rotate(${directions[direction]} 8 8)`,
          stroke: 'currentColor', strokeWidth: 1.3, strokeLinejoin: 'round' }));
    }
    const copy = {
      zh: { pin: '竖屏常驻', unpin: '取消常驻', bar: '终端快捷键，左右滑动查看更多', ctrl: '选择 Ctrl 组合键', cancel: '取消 Ctrl',
        ArrowLeft: '向左', ArrowUp: '向上', ArrowDown: '向下', ArrowRight: '向右' },
      en: { pin: 'Pin in portrait', unpin: 'Unpin', bar: 'Terminal shortcuts, swipe for more', ctrl: 'Choose a Ctrl shortcut', cancel: 'Cancel Ctrl',
        ArrowLeft: 'Left arrow', ArrowUp: 'Up arrow', ArrowDown: 'Down arrow', ArrowRight: 'Right arrow' },
    };
    const css = `
      .dmt-bar { display:flex; gap:4px; min-width:0; box-sizing:border-box; background:var(--dsw-alias-bg-base);
        border-top:0.5px solid var(--dsw-alias-border-l3);
        padding:4px max(6px,env(safe-area-inset-right)) max(4px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left));
        user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
      .dmt-keys { display:flex; gap:4px; min-width:0; overflow-x:auto; scrollbar-width:thin;
        overscroll-behavior-x:contain; scroll-padding-inline:16px; }
      .dmt-keys[data-more]:not(:focus-within) {
        mask-image:linear-gradient(to right, currentColor calc(100% - 16px), transparent);
      }
      .dmt-bar button { box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; flex:none;
        min-width:44px; min-height:44px; padding:0 10px; border:0.5px solid transparent; border-radius:var(--dsw-radius-md);
        color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-1);
        box-shadow:inset 0 0 0 0.5px var(--dsw-alias-border-l3);
        font:inherit; font-size:14px; line-height:22px; touch-action:manipulation; cursor:pointer; }
      @media (hover:hover) {
        .dmt-bar button:not([aria-pressed=true]):hover { background:var(--dsw-alias-interactive-bg-hover); }
        .dmt-bar button[aria-pressed=true]:hover { background:var(--dsw-alias-button-primary-hover); }
      }
      .dmt-bar button:not([aria-pressed=true]):active { background:var(--dsw-alias-interactive-bg-active); }
      .dmt-bar button[aria-pressed=true] { background:var(--dsw-alias-button-primary-fill);
        color:var(--dsw-alias-label-primary-foreground); box-shadow:none; }
      .dmt-bar button:focus-visible { outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary)); outline-offset:-2px; }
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
      /* Use the sidebar's own row and paint insets, including in the pinned drawer. */
      .dma-pin { display:flex; align-items:center; flex:1; box-sizing:border-box; gap:var(--dsh-sidebar-label-gap,6px);
        min-height:44px; width:100%; min-width:0; padding:0 calc(var(--dsh-sidebar-row-padding,12px) - var(--dsh-sidebar-paint-inset,3px));
        border:0; border-inline:var(--dsh-sidebar-paint-inset,3px) solid transparent; border-radius:var(--dsw-radius-md);
        background:transparent; background-clip:padding-box; font:inherit; font-size:14px; line-height:22px;
        color:var(--dsw-alias-label-primary); cursor:pointer; touch-action:manipulation; }
      .dma-pin svg { flex:none; }
      .dma-pin span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .dma-pin.dma-rail { flex:none; justify-content:center; width:36px; min-height:36px; padding:0; border:0; }
      .dma-pin[aria-pressed=true] { background-color:var(--dsw-alias-button-ghost-active-fill); }
      @media (hover:hover) {
        .dma-pin:hover { background-color:var(--dsw-alias-interactive-bg-hover); }
        .dma-pin[aria-pressed=true]:hover { background-color:var(--dsw-alias-button-ghost-active-hover); }
      }
      .dma-pin:active { background-color:var(--dsw-alias-interactive-bg-active); }
      .dma-pin:focus-visible { outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary)); outline-offset:-2px; }
      [data-dma-pinned][data-sidebar-drawer][data-sidebar-collapsed] {
        --dma-width:clamp(124px,34vw,260px); --dsh-frame-leading-clearance:0px !important;
        grid-template-columns:var(--dma-width) minmax(0,1fr) 0px !important; transition:none !important;
      }
      [data-dma-pinned][data-sidebar-drawer] > [data-sidebar-mask] + div {
        position:relative !important; grid-area:1 / 1 !important; width:100% !important;
        visibility:visible !important; transform:none !important; transition:none !important;
        z-index:auto !important; border-right:0.5px solid var(--dsw-alias-border-l3) !important;
      }
      [data-dma-pinned] [data-shortcut-modal=sidebar] {
        width:100% !important; --dsh-sidebar-inline-padding:4px; --dsh-sidebar-row-padding:4px;
        --dsh-sidebar-label-gap:3px;
      }
      [data-dma-pinned] > [data-shell-leading] { display:none !important; }
      @media (max-width:540px) {
        [data-dma-pinned] [data-sidebar-workspace-header] { flex-wrap:wrap; height:auto; min-height:36px; }
        [data-dma-pinned] .dma-pin { font-size:12px; }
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
        h('button', { ref:anchor, type:'button', className:wide?'dma-pin':'dma-pin dma-rail', 'aria-pressed':pinned,
          'aria-label':label, title:label, onClick:press },
          h('svg', { width:16, height:16, viewBox:'0 0 16 16', stroke:'currentColor',
            strokeLinejoin:'round', 'aria-hidden':true },
            h('path', { fill:pinned?'currentColor':'none', d:'M10 1.7 13.2 4 11 8.1l.5 3.5-.8 1.1L2.5 7l.8-1.1 3.5-.6Z' }),
            h('path', { strokeWidth:1.3, d:'M6.6 9.8 3.6 14.2' })), wide && h('span', null, label)));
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

    function shortcutEvent(type, init) {
      const event = new KeyboardEvent(type, init);
      // Some engines ignore legacy fields in KeyboardEventInit. xterm uses
      // keyCode to distinguish arrows and control letters, not just key/code.
      if (event.keyCode !== init.keyCode) {
        try { Object.defineProperty(event, 'keyCode', { value: init.keyCode }); }
        catch { return null; }
      }
      return event;
    }

    function activateShortcut(input, bar, item, ctrlKey) {
      if (bar?.contains(document.activeElement) && isTerminalInput(input)) {
        // Keep keyboard focus on Ctrl. Returning to xterm here would queue a
        // focus reset and dismiss the letters before one can be selected.
        if (!item) return true;
        input.focus({ preventScroll: true });
      }
      if (document.activeElement !== input || !isTerminalInput(input)) return false;
      if (!item) return true; // Arm or cancel Ctrl without sending a key.
      // xterm translates keys for its current cursor mode and enforces disableStdin.
      const [key, keyCode] = item;
      const init = { key, keyCode, which: keyCode, code: ctrlKey ? `Key${key.toUpperCase()}` : key,
        ctrlKey, bubbles: true, cancelable: true };
      const down = shortcutEvent('keydown', init);
      const up = shortcutEvent('keyup', init);
      if (!down || !up) return false;
      input.dispatchEvent(down);
      input.dispatchEvent(up);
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

    function Bar({ t }) {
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
        return watchTerminalFocus(bar, select);
      }, []);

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
          const arrow = Object.hasOwn(directions, key);
          return h('button', { key, type: 'button',
            'aria-label': ctrl ? `Ctrl+${label}` : arrow ? t(key) : key,
            onClick: () => press(item) }, arrow ? h(Arrow, { direction:key }) : label);
        })));
    }
    return {
      inject: ['slots', 'locale', 'layout', 'uiResponsive'],
      apply(ctx) {
        if (typeof matchMedia !== 'function') return;
        const toggle = () => ctx.layout.toggleSidebar();
        function* mount() {
          yield ctx.locale.register(namespace, copy);
          yield ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
            name: 'sidebar.footer.action', id: 'mobile-portrait-pin', locale: namespace,
          }, props => h(Pin, { ...props, toggle })));
          yield ctx.slots.inject('shell.bottom', () => ctx.slots.register({
            name: 'shell.bottom', locale: namespace,
          }, Bar));
        }
        ctx.effect(() => watchTouch(matchMedia('(any-pointer: coarse)'), () => ctx.effect(mount)));
      },
    };
  },
});
