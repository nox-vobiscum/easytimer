// Disc view (VIS-001): draws the state of the one authoritative timer as a disc beside the digits.
// It owns no clock, deadline, persistence or lifecycle. Overtime grows clockwise
// as a striped area until the circle is full. Two scales exist:
// - Hour (used everywhere in the app): one turn is always 60 minutes and every further hour is a ring around the
//   disc. The outer ring empties first and disappears, and the disc grows into its place. Above three
//   hours a thin ring in another colour counts down everything beyond them on its own scale.
// - Timebox: the full circle is the whole timebox, whatever its length. Not offered at present;
//   kept, with its tests, for a possible later choice.
const SVG = 'http://www.w3.org/2000/svg';
const OVERTIME = ['FINISHED', 'OVERTIME_PAUSED', 'OVERTIME_STOPPED'];
const PAUSED = ['PAUSED', 'OVERTIME_PAUSED'];
const share = value => Math.max(0, Math.min(1, value));
const HOUR = 3600000;
const LAYERED_HOURS = 3;
const GROW_MS = 900;
const SMALL_PX = 180;

function hourState(remainingMs, overtimeMs, totalMs, overtime) {
    const remaining = overtime || totalMs <= 0 ? 0 : remainingMs;
    const rings = Math.max(0, Math.min(LAYERED_HOURS, Math.ceil(remaining / HOUR)) - 1);
    const surplusMs = remaining - LAYERED_HOURS * HOUR;
    return {
        share: totalMs > 0 ? share((overtime ? overtimeMs : remaining) / HOUR) : 0,
        // From the inside out; the outermost ring is the one that is running.
        rings: Array.from({ length: rings }, (_, i) => share(remaining / HOUR - i - 1)),
        surplus: surplusMs > 0 ? { share: share(surplusMs / (totalMs - LAYERED_HOURS * HOUR)) } : null,
    };
}

export function discState(clock, totalMs, { wholeSeconds = false, hourScale = false } = {}) {
    const overtime = OVERTIME.includes(clock.status);
    // Matches the readout: remaining time rounds up, overtime rounds down.
    const remainingMs = wholeSeconds ? Math.ceil(clock.remainingMs / 1000) * 1000 : clock.remainingMs;
    const overtimeMs = wholeSeconds ? Math.floor(clock.overtimeMs / 1000) * 1000 : clock.overtimeMs;
    if (hourScale) return { overtime, paused: PAUSED.includes(clock.status), ...hourState(remainingMs, overtimeMs, totalMs, overtime) };
    return {
        overtime,
        paused: PAUSED.includes(clock.status),
        // Without a timebox there is nothing to compare with: the disc stays empty.
        share: totalMs > 0 ? share((overtime ? overtimeMs : remainingMs) / totalMs) : 0,
    };
}

function point(angle, radius) {
    const radians = (angle - 90) * Math.PI / 180;
    return `${(100 + radius * Math.cos(radians)).toFixed(2)} ${(100 + radius * Math.sin(radians)).toFixed(2)}`;
}
export function sectorPath(from, to, radius) {
    if (to - from < .05) return '';
    if (to - from > 359.95) return `M100 ${100 - radius}A${radius} ${radius} 0 1 1 99.99 ${100 - radius}Z`;
    return `M100 100L${point(from, radius)}A${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to, radius)}Z`;
}

function arcPath(from, to, radius) {
    if (to - from < .05) return '';
    if (to - from > 359.95) return `M100 ${100 - radius}A${radius} ${radius} 0 1 1 99.99 ${100 - radius}Z`;
    return `M${point(from, radius)}A${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to, radius)}`;
}
// Inner and outer radius of every part: disc, two hour rings, surplus ring. Absent rings have no width
// and sit on the rim, so a change of the number of rings can be drawn as one movement.
function hourLayout(level, radius, compact) {
    const gap = compact ? 4 : 2.5, hour = compact ? [0, 20, 15, 12][level] : [0, 16.5, 12.5, 11.5][level];
    const widths = [level > 0 ? hour : 0, level > 1 ? hour : 0, level > 2 ? hour / 2 : 0];
    let outer = radius;
    const rings = [];
    for (let i = 2; i >= 0; i--) {
        rings[i] = [outer - widths[i], outer];
        if (widths[i]) outer -= widths[i] + gap;
    }
    return [[0, outer], ...rings];
}
const blend = (from, to, part) => from.map((pair, i) => pair.map((value, j) => value + (to[i][j] - value) * part));

export function createDiscView(doc, { compact = false } = {}) {
    const radius = compact ? 90 : 80;
    const add = (parent, name, attributes) => {
        const node = doc.createElementNS(SVG, name);
        for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
        parent.append(node);
        return node;
    };
    const element = doc.createElementNS(SVG, 'svg');
    element.setAttribute('viewBox', compact ? '6 6 188 188' : '0 0 200 200');
    // The digits beside the disc carry the accessible time.
    element.setAttribute('aria-hidden', 'true');
    element.setAttribute('focusable', 'false');
    element.classList.add('disc');
    // One main and one Nano disc exist, each in its own document, so the id stays unique.
    const pattern = add(add(element, 'defs', {}), 'pattern', { id: 'disc-stripes', width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    add(pattern, 'rect', { width: 3, height: 9, class: 'disc-stripe' });
    const rings = [0, 1, 2].map(i => {
        const group = add(element, 'g', { class: i === 2 ? 'disc-ring disc-surplus' : 'disc-ring' });
        return {
            group, track: add(group, 'circle', { cx: 100, cy: 100, class: 'disc-ring-track' }),
            arc: add(group, 'path', { class: 'disc-ring-area' }), edge: add(group, 'path', { class: 'disc-edge' }),
        };
    });
    const face = add(element, 'circle', { cx: 100, cy: 100, r: radius, class: 'disc-face' });
    if (!compact) {
        let quarters = '', others = '';
        for (let i = 0; i < 12; i++) {
            const quarter = i % 3 === 0;
            const tick = `M${point(i * 30, 84)}L${point(i * 30, quarter ? 90 : 87)}`;
            if (quarter) quarters += tick; else others += tick;
        }
        add(element, 'path', { d: quarters, class: 'disc-tick disc-tick-quarter' });
        add(element, 'path', { d: others, class: 'disc-tick' });
        const hours = add(element, 'g', { class: 'disc-hours' });
        add(hours, 'path', { d: [0, 90, 180, 270].map(angle => `M${point(angle, 84)}L${point(angle, 88)}`).join(''), class: 'disc-tick disc-tick-hour' });
        for (const [text, x, y] of [['60', 100, 5], ['45', 195.5, 100], ['30', 100, 195.5], ['15', 4.5, 100]]) add(hours, 'text', { x, y, class: 'disc-number' }).textContent = text;
    }
    const area = add(element, 'path', { class: 'disc-area', fill: 'url(#disc-stripes)' });
    const edge = add(element, 'path', { class: 'disc-edge' });
    add(element, 'circle', { cx: 100, cy: 100, r: compact ? 7 : 4.5, class: 'disc-hub' });
    const pause = add(element, 'g', { class: 'disc-pause', transform: `translate(100 100) scale(${compact ? 1.5 : 1})` });
    add(pause, 'circle', { r: 24 });
    add(pause, 'path', { d: 'M-6.5-10v20M6.5-10v20' });

    const Observer = compact ? null : doc.defaultView?.ResizeObserver;
    if (Observer) new Observer(([entry]) => { element.dataset.small = String(entry.contentRect.width < SMALL_PX); }).observe(element);
    let state = null, level = null, from = null, layout = null, began = null, frame = 0;
    const calm = () => doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    function paint() {
        const radius = layout[0][1], angle = 360 * (state.overtime ? state.share : 1 - state.share);
        face.setAttribute('r', radius.toFixed(2));
        area.setAttribute('d', state.overtime ? sectorPath(0, angle, radius - 1) : sectorPath(angle, 360, radius - 1));
        const partial = state.share > 0 && state.share < 1;
        edge.setAttribute('d', !partial ? '' : state.overtime
            ? `M100 100L${point(0, radius - 1)}M100 100L${point(angle, radius - 1)}`
            : `M100 100L${point(angle, compact ? radius : radius + (level ? 0 : 3))}`);
        [state.rings[0] ?? 0, state.rings[1] ?? 0, state.surplus?.share ?? 0].forEach((part, i) => {
            const { group, track, arc, edge: hand } = rings[i], [inner, outer] = layout[i + 1], width = outer - inner;
            group.style.display = width < .3 ? 'none' : '';
            const start = 360 * (1 - part), middle = (inner + outer) / 2;
            for (const node of [track, arc]) node.style.strokeWidth = width.toFixed(2);
            track.setAttribute('r', middle.toFixed(2));
            arc.setAttribute('d', arcPath(start, 360, middle));
            hand.setAttribute('d', part > 0 && part < 1 ? `M${point(start, inner)}L${point(start, outer)}` : '');
        });
    }
    function grow(now) {
        frame = 0;
        began ??= now;
        const part = Math.min(1, (now - began) / GROW_MS);
        layout = blend(from, hourLayout(level, radius, compact), 1 - (1 - part) ** 3);
        if (part < 1) frame = doc.defaultView.requestAnimationFrame(grow);
        paint();
    }
    function updateHours(next) {
        const nextLevel = next.surplus ? 3 : next.rings.length;
        const view = doc.defaultView;
        state = next;
        if (nextLevel !== level) {
            const moves = level !== null && !calm();
            level = nextLevel;
            if (frame) view.cancelAnimationFrame(frame);
            frame = 0;
            if (moves) { from = layout; began = null; frame = view.requestAnimationFrame(grow); }
            else layout = hourLayout(level, radius, compact);
        }
        paint();
    }
    function leaveHours() {
        if (frame) doc.defaultView.cancelAnimationFrame(frame);
        frame = 0; level = null; state = null;
        face.setAttribute('r', radius);
    }

    let rendered = '';
    return Object.freeze({
        element,
        update(next) {
            const hours = Boolean(next.rings);
            const key = [next.overtime, next.paused, next.share.toFixed(5), ...hours ? ['hour', ...next.rings.map(part => part.toFixed(5)), next.surplus?.share.toFixed(5)] : []].join('|');
            if (key === rendered) return;
            rendered = key;
            element.dataset.overtime = String(next.overtime);
            element.dataset.paused = String(next.paused);
            element.dataset.scale = hours ? 'hour' : 'timebox';
            if (hours) { updateHours(next); return; }
            if (level !== null) leaveHours();
            const angle = 360 * (next.overtime ? next.share : 1 - next.share);
            area.setAttribute('d', next.overtime ? sectorPath(0, angle, radius - 1) : sectorPath(angle, 360, radius - 1));
            const partial = next.share > 0 && next.share < 1;
            edge.setAttribute('d', !partial ? '' : next.overtime
                ? `M100 100L${point(0, radius - 1)}M100 100L${point(angle, radius - 1)}`
                : `M100 100L${point(angle, compact ? radius : radius + 3)}`);
        },
    });
}
