// Disc view (VIS-001): draws the state of the one authoritative timer as a disc beside the digits.
// It owns no clock, deadline, persistence or lifecycle. The full circle is the whole timebox,
// not 60 minutes; overtime grows clockwise as a striped area until it equals the timebox.
const SVG = 'http://www.w3.org/2000/svg';
const OVERTIME = ['FINISHED', 'OVERTIME_PAUSED', 'OVERTIME_STOPPED'];
const PAUSED = ['PAUSED', 'OVERTIME_PAUSED'];
const share = value => Math.max(0, Math.min(1, value));

export function discState(clock, totalMs, { wholeSeconds = false } = {}) {
    const overtime = OVERTIME.includes(clock.status);
    // Matches the readout: remaining time rounds up, overtime rounds down.
    const remainingMs = wholeSeconds ? Math.ceil(clock.remainingMs / 1000) * 1000 : clock.remainingMs;
    const overtimeMs = wholeSeconds ? Math.floor(clock.overtimeMs / 1000) * 1000 : clock.overtimeMs;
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
    add(element, 'circle', { cx: 100, cy: 100, r: radius, class: 'disc-face' });
    if (!compact) {
        let quarters = '', others = '';
        for (let i = 0; i < 12; i++) {
            const quarter = i % 3 === 0;
            const tick = `M${point(i * 30, 84)}L${point(i * 30, quarter ? 90 : 87)}`;
            if (quarter) quarters += tick; else others += tick;
        }
        add(element, 'path', { d: quarters, class: 'disc-tick disc-tick-quarter' });
        add(element, 'path', { d: others, class: 'disc-tick' });
    }
    const area = add(element, 'path', { class: 'disc-area', fill: 'url(#disc-stripes)' });
    const edge = add(element, 'path', { class: 'disc-edge' });
    add(element, 'circle', { cx: 100, cy: 100, r: compact ? 7 : 4.5, class: 'disc-hub' });
    const pause = add(element, 'g', { class: 'disc-pause', transform: `translate(100 100) scale(${compact ? 1.5 : 1})` });
    add(pause, 'circle', { r: 24 });
    add(pause, 'path', { d: 'M-6.5-10v20M6.5-10v20' });

    let rendered = '';
    return Object.freeze({
        element,
        update(state) {
            const key = `${state.overtime}|${state.paused}|${state.share.toFixed(5)}`;
            if (key === rendered) return;
            rendered = key;
            const angle = 360 * (state.overtime ? state.share : 1 - state.share);
            element.dataset.overtime = String(state.overtime);
            element.dataset.paused = String(state.paused);
            area.setAttribute('d', state.overtime ? sectorPath(0, angle, radius - 1) : sectorPath(angle, 360, radius - 1));
            const partial = state.share > 0 && state.share < 1;
            edge.setAttribute('d', !partial ? '' : state.overtime
                ? `M100 100L${point(0, radius - 1)}M100 100L${point(angle, radius - 1)}`
                : `M100 100L${point(angle, compact ? radius : radius + 3)}`);
        },
    });
}
