// One presentation-only header shared by the app and standalone information pages.
const labels = {
    en: { home:'Home', mode:'Mode', quick:'Quick Timer', session:'Event Timer', stopwatch:'Stopwatch', planner:'Event Editor', editorSubtitle:'Manage events and Event Templates', exportRundown:'Export Rundown', language:'Language', theme:'Appearance', de:'German', en:'English', light:'Light', dark:'Dark', system:'System', signals:'Signals', audienceOpen:'Audience View open', about:'About', faq:'FAQ', imprint:'Imprint', privacy:'Privacy', information:'Information', openMenu:'Open preferences', closeMenu:'Close preferences' },
    de: { home:'Startseite', mode:'Modus', quick:'Quick-Timer', session:'Event-Timer', stopwatch:'Stoppuhr', planner:'Event-Editor', editorSubtitle:'Events und Event-Templates verwalten', exportRundown:'Rundown exportieren', language:'Sprache', theme:'Darstellung', de:'Deutsch', en:'Englisch', light:'Hell', dark:'Dunkel', system:'System', signals:'Signale', audienceOpen:'Publikumsansicht offen', about:'Über', faq:'FAQ', imprint:'Impressum', privacy:'Datenschutz', information:'Informationen', openMenu:'Einstellungen öffnen', closeMenu:'Einstellungen schließen' },
};
// Mode icons share the redrawn outer shape of the brand stopwatch. Defined once for Home, menu and picker.
const clock = '<path d="M344.2 154.3A153.5 153.5 0 1 1 296.3 130.9" fill="none" stroke="currentColor" stroke-width="38" stroke-linecap="round"/><path d="M223 58h77a21 21 0 0 1 0 42h-15v20h-49v-20h-13a21 21 0 0 1 0-42Z" fill="currentColor" stroke="none"/>';
// Three ordered phases (180, 112 and 68 degrees) with equally wide separators.
const phases = '<g fill="currentColor" stroke="none"><path d="M261 166.7A112 112 0 0 1 261 390.3Z"/><path d="M247 283.2V390.3A112 112 0 0 1 147.7 243.1Z" fill-opacity=".62"/><path d="M247 268.1L153 230.1A112 112 0 0 1 247 166.7Z" fill-opacity=".34"/></g>';
const modeIcons = {
    quick: ['34 35 440 440', `${clock}<path d="M254 278.5V170.5A108 108 0 1 1 160.5 332.5Z" fill="currentColor" fill-opacity=".75" stroke="none"/>`],
    session: ['34 35 440 440', `${clock}${phases}`],
    stopwatch: ['34 35 440 440', `${clock}<path d="M273.8 258.7L324.7 207.8M234.2 298.3L214.4 318.1" fill="none" stroke="currentColor" stroke-width="32"/><circle cx="254" cy="278.5" r="24" fill="none" stroke="currentColor" stroke-width="24"/>`],
    editor: ['24 40 470 470', `<g transform="translate(45.7 0) scale(.82)">${clock}${phases}</g><path d="M108 448H284" fill="none" stroke="currentColor" stroke-width="20"/><g fill="currentColor" stroke="none"><circle cx="108" cy="448" r="34"/><circle cx="196" cy="448" r="34"/><circle cx="284" cy="448" r="34"/></g><path d="M352 448h76M390 410v76" fill="none" stroke="currentColor" stroke-width="30"/>`],
};
let instance;
export function mountApplicationHeader() {
    if (instance) return instance;
    const template = document.createElement('template'); template.innerHTML = headerMarkup;
    document.getElementById('application-header').replaceWith(template.content);
    document.querySelectorAll('[data-mode-icon]').forEach(icon => {
        const [viewBox, shape] = modeIcons[icon.dataset.modeIcon];
        icon.setAttribute('viewBox', viewBox); icon.innerHTML = shape;
    });
    const menu = document.getElementById('preferences');
    const trigger = document.getElementById('menu-toggle');
    const container = document.getElementById('preferences-menu');
    const brand = document.querySelector('header .brand');
    let open = false, language = 'en';
    const setOpen = (next, restoreFocus = false) => {
        const focusWasInside = menu.contains(document.activeElement);
        open = Boolean(next); menu.hidden = !open;
        trigger.setAttribute('aria-expanded', String(open));
        const label = labels[language][open ? 'closeMenu' : 'openMenu'];
        trigger.setAttribute('aria-label', label); trigger.title = label;
        if (restoreFocus || (!open && focusWasInside)) trigger.focus({ preventScroll:true });
    };
    trigger.addEventListener('click', () => setOpen(!open));
    document.addEventListener('click', event => { if (open && !container.contains(event.target)) setOpen(false); });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && open) {
            event.preventDefault(); event.stopImmediatePropagation(); setOpen(false, true);
        }
    });
    instance = {
        get open() { return open; }, setOpen,
        // The logo leads Home like the menu entry. Opening it in a new tab stays with the browser.
        bindBrand(onHome) {
            brand.addEventListener('click', event => {
                if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (brand.hasAttribute('href')) onHome();
            });
        },
        // Without a target it is plain text: no pointer, no focus stop, no announced link.
        setBrandActive(active) {
            if (active) brand.setAttribute('href', './'); else brand.removeAttribute('href');
        },
        bindPreferences(onLanguage, onTheme) {
            menu.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => onLanguage(button.dataset.language)));
            menu.querySelectorAll('[data-theme]').forEach(button => button.addEventListener('click', () => onTheme(button.dataset.theme)));
        },
        renderPreferences(nextLanguage, theme) {
            language = nextLanguage;
            const copy = labels[language];
            brand.setAttribute('aria-label', `easyTimer – ${copy.home}`);
            menu.querySelectorAll('[data-copy]').forEach(el => { el.textContent = copy[el.dataset.copy]; });
            menu.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', copy[el.dataset.label]));
            for (const kind of ['language', 'theme']) menu.querySelectorAll(`[data-${kind}]`).forEach(button => {
                const value = button.dataset[kind];
                button.setAttribute('aria-pressed', String(value === (kind === 'language' ? language : theme)));
                button.setAttribute('aria-label', copy[value]); button.title = copy[value];
            });
            const label = copy[open ? 'closeMenu' : 'openMenu'];
            trigger.setAttribute('aria-label', label); trigger.title = label;
        },
    };
    return instance;
}
const headerMarkup = `
  <header>
    <a class="brand" href="./">
      <span class="brand-mark" aria-hidden="true">
        <img class="brand-logo brand-logo-standard" src="assets/branding/stopwatch-header-standard-96.png" width="32" height="32" alt="">
        <img class="brand-logo brand-logo-dark" src="assets/branding/stopwatch-header-dark-96.png" width="32" height="32" alt="">
      </span>
      <span class="brand-name">easyTimer<span class="brand-dot">.</span></span>
    </a>
  <span id="audience-chip" class="audience-chip" data-copy="audienceOpen" hidden>Audience View open</span>
  <div id="preferences-menu" class="preferences-menu">
    <button id="menu-toggle" class="menu-toggle" type="button" aria-expanded="false" aria-controls="preferences" aria-label="Open preferences" title="Open preferences">
      <svg class="menu-icon menu-icon-open" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M4 7h16M4 12h16M4 17h16"/>
      </svg>
      <svg class="menu-icon menu-icon-close" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="m6 6 12 12M18 6 6 18"/>
      </svg>
    </button>
    <div id="preferences" class="preferences" hidden>
      <button id="open-home" class="menu-home" type="button" data-copy="home">Home</button>
      <div id="mode-heading" class="menu-label" data-copy="mode">Mode</div>
      <div class="mode-choices" role="group" aria-labelledby="mode-heading">
        <button id="open-quick" class="mode-choice" type="button" aria-pressed="true">
          <svg class="navigation-icon" data-mode-icon="quick" aria-hidden="true" focusable="false"></svg>
          <span data-copy="quick">Quick Timer</span>
        </button>
        <button id="open-session" class="mode-choice" type="button" aria-pressed="false">
          <svg class="navigation-icon" data-mode-icon="session" aria-hidden="true" focusable="false"></svg>
          <span data-copy="session">Event Timer</span>
        </button>
        <button id="open-stopwatch" class="mode-choice mode-choice-wide" type="button" aria-pressed="false">
          <svg class="navigation-icon" data-mode-icon="stopwatch" aria-hidden="true" focusable="false"></svg>
          <span data-copy="stopwatch">Stopwatch</span>
        </button>
      </div>
      <div class="planner-navigation">
        <button id="open-planner" type="button">
          <svg class="navigation-icon" data-mode-icon="editor" aria-hidden="true" focusable="false"></svg>
          <span class="editor-copy"><span data-copy="planner">Event Editor</span><span class="editor-subtitle" data-copy="editorSubtitle">Manage events and Event Templates</span></span>
          <svg class="planner-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6"/></svg>
        </button>
      </div>
      <button id="export-rundown" class="menu-export" type="button" hidden>
        <svg class="action-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/></svg>
        <span data-copy="exportRundown">Export Rundown</span>
      </button>
      <p id="export-feedback" class="menu-export-note" role="status" hidden></p>
      <div class="menu-settings">
      <div class="menu-setting"><div class="menu-label" data-copy="language">Language</div>
      <div class="switch" role="group" data-label="language">
        <button type="button" data-language="de">DE</button>
        <button type="button" data-language="en">EN</button>
      </div>
      </div>
      <div class="menu-setting"><div class="menu-label" data-copy="theme">Theme</div>
      <div class="switch" role="group" data-label="theme">
        <button type="button" data-theme="light" aria-label="Light" title="Light">
          <svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
          </svg>
        </button>
        <button type="button" data-theme="dark" aria-label="Dark" title="Dark">
          <svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M20.5 15.1A8.5 8.5 0 0 1 8.9 3.5 8.5 8.5 0 1 0 20.5 15.1Z"/>
          </svg>
        </button>
        <button type="button" data-theme="system" aria-label="System" title="System">
          <svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>
          </svg>
        </button>
      </div>
      </div>
      </div>
      <button id="open-signals" class="menu-signals" type="button" hidden>
        <svg class="navigation-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15ZM10 21h4"/></svg>
        <span class="editor-copy"><span data-copy="signals">Signals</span><span id="signals-summary" class="editor-subtitle"></span></span>
        <svg class="planner-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6"/></svg>
      </button>
      <div class="menu-label" data-copy="information">Information</div>
      <nav class="menu-information" aria-label="Information" data-label="information">
        <a href="about.html" data-information="about" data-copy="about">About</a>
        <a href="faq.html" data-information="faq" data-copy="faq">FAQ</a>
        <a href="imprint.html" data-information="imprint" data-copy="imprint">Imprint</a>
        <a href="privacy.html" data-information="privacy" data-copy="privacy">Privacy</a>
      </nav>
    </div>
  </div>
  </header>
`;
