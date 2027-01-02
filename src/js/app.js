import { mountApplicationHeader } from './header.mjs?v=112';
import { createTimer, formatOvertime, formatTime, timeBudget, transition, adjustmentError } from './timer.mjs?v=54';
import { transitionSession, sessionRemaining, hasSessionProgress } from './session.mjs?v=54';
import { timeVisualState, formatTimerReadout } from './time-visuals.mjs?v=54';
import { CLEANUP_GRACE_MS, createRecovery, isLegacyEventRecord } from './recovery.mjs?v=56';
import { eventState, quickState, summarizeTimers } from './saved-timers.mjs';
import { startEligibilityReason } from './editor-domain.mjs';
import { createEditorActiveTimerLock, EDITOR_ACTIVE_TIMER_LOCK } from './editor-active-lock.mjs';
import { createEditorRuntimeBridge } from './editor-runtime-bridge.mjs';
import { createEditorStoreWriter } from './editor-storage-lock.mjs';
import {
    EDITOR_STORAGE_KEY,
    applyStartedSessionActionInRecord,
    createEditorStore,
    isFirstStartTransitionInRecord,
    validateEditorStoreRecord,
} from './editor-storage.mjs';
import { createNativeEditorTemplateIntegration } from './editor-template-integration.mjs';
import {
    createNativePlannerService,
    createNativePlannedExecutionService,
    createNativeExecutionWorkshopNotesService,
} from './editor-planner-service.mjs';
import { createNativeSessionLaunchService } from './editor-launch-service.mjs';
import { createNativeImportService } from './editor-native-import.mjs';
import { createNativeEditorWorkspace, startUnavailableMessage } from './editor-workspace.mjs';
import { createEditorDraftRecoveryStore } from './editor-draft-recovery.mjs';
import { createNativeTemplateDraftRecoveryService, createNativeEventDraftRecoveryService } from './editor-template-draft-recovery-service.mjs';
import { createFacilitatorPanel } from './facilitator-panel.mjs';
import { createNanoView } from './nano-view.mjs';
import { createDiscView, discState } from './disc-view.mjs';
import { createAudienceHost, audienceTimer } from './audience-view.mjs';
import { SIGNALS_KEY, SIGNAL_MS, bindSignalDialog, createSignalSound, expirySignal, markSignalText, parseSignalPreferences, showSignal, signalSummary, signalWanted } from './signals.mjs';
import { createStopwatchStore, STOPWATCH_STORAGE_KEY } from './stopwatch.mjs';
import { createStopwatchView } from './stopwatch-view.mjs';

const applicationHeader = mountApplicationHeader();
const copy = {
    en: {
        about: 'About', faq: 'FAQ', imprint: 'Imprint', privacy: 'Privacy', information: 'Information',
        planner: 'Event Editor', mode: 'Mode', editorSubtitle: 'Create & manage rundowns', exportRundown: 'Export Rundown', exportFailed: 'The download could not be prepared. Please try again.',
        signals: 'Signals', signalsNote: 'A hint when a time runs out. The text next to the timer always says so too.', signalVisual: 'Visual signal', signalVisualHelp: 'Coloured frame for a few seconds', signalAudio: 'Sound', signalAudioHelp: 'Plays once when you turn it on',
        signalOn: 'On', signalOff: 'Off', signalWhich: 'Which sound', soundBowl: 'Singing bowl', soundTwo: 'Two tones', soundWood: 'Wood', signalVolume: 'Volume', signalWhen: 'When?', signalQuick: 'Quick Timer runs out', signalPhase: 'A phase ends', signalPhaseHelp: 'also with an automatic change', signalEvent: 'The event ends', signalNone: 'Both signals are off. The text next to the timer stays.',
        soundUnlock: 'Turn on sound', soundUnlockHelp: 'Your browser needs one click',
        audienceOpen: 'Audience View open', audienceBlocked: 'Your browser blocked the window. Allow pop-ups for easyTimer and try again.',
        showDisc: 'Show time as a disc', showDigits: 'Show digits only',
        clockOnly: 'Show clock-only view', clockControls: 'Show timer controls',
        home: 'Home', homeHeading: 'Timing is everything.', homeIntroduction: 'Apparently.', homeExplanation: 'Timeboxes and events, right in your browser. No sign-up.', homeActions: 'Timer and planning options', homeQuickDescription: 'Set a duration and start a countdown.', homeSessionDescription: 'Run events with multiple timed activities.', homeEditorDescription: 'Prepare events and create reusable Event Templates.', homeStopwatchDescription: 'Measure elapsed time.', homeAbout: 'What is easyTimer?', stopwatch: 'Stopwatch', notAvailable: 'Not yet available',
        quick: 'Quick Timer', session: 'Event Timer', chooseWorkshop: 'Select an Event or Event Template', backQuick: 'Back to Quick Timer',
        workshopTemplate: 'Event or Event Template', createRundown: 'Open Event Editor', pickerContext: 'Choose what to open in the Event Timer.', pickerEditorSubtitle: 'Prepare events and Event Templates',
        templateEntity: 'Event Templates', plannedEntity: 'Planned events', activeEntity: 'Active in Timer', suspendedEntity: 'Suspended events', completedEntity: 'Completed events',
        launchTemplate: 'Start Event', activateExecution: 'Start Event', resumeExecution: 'Resume in Timer', openActive: 'Back to Timer', openArchive: 'View archive',
        editTemplate: 'Edit Event Template', editPlanned: 'Edit planned event',
        clockError: 'The device clock is earlier than the saved Event history. Check the date and time, then try again. The Event and its progress are unchanged.',
        eventElsewhere: 'An event is open in another tab. Switch to that tab, or suspend the event there first.',
        nativeActionFailed: 'The selected action could not be completed safely. Refresh the list and try again.',
        manual: 'Manual', automatic: 'Automatic', endsAutomatically: 'Rundown ends automatically',
        runNote: 'Start Event opens the Rundown in the timer. Press Start there to begin the countdown.',
        pageReloadNote: 'The Event Timer can recover an active event after reload.',
        prepare: 'Start Event', reloadTemplates: 'Refresh list', chooseTemplate: 'Select …',
        emptyTemplates: 'No events or Event Templates yet. Prepare an Event Template in the Event Editor.', loadTemplatesError: 'Events and Event Templates could not be loaded. Saved data is unchanged. Refresh the list to try again.',
        next: 'Next phase', complete: 'Finish Rundown',
        stopWorkshop: 'Stop and reset timer', stopOvertime: 'Stop overtime', workshopComplete: 'Rundown finished', overtimeStopped: 'Overtime stopped',
        OVERTIME_PAUSED: 'Overtime paused', phaseExpired: 'Phase time elapsed', phaseOvertime: 'Phase overtime', finalOvertime: 'Event overtime',
        workshopRemaining: 'Event time remaining', phaseCount: (n, total) => `Phase ${n} of ${total}`, upNext: 'Next Phase',
        switchConfirm: 'Leave this timer and discard its run progress? The destination will not start automatically.',
        switchToQuickConfirm: 'End the current Rundown and switch to Quick Timer? The current event progress will be discarded.',
        switchToSessionConfirm: 'Leave the current Quick Timer and open Event Timer? The current Quick Timer progress will be discarded.',
        replaceQuickConfirm: 'Replace the current Quick Timer with the selected Rundown? The current Quick Timer progress will be discarded. The Rundown will remain Ready until you start it.',
        replaceSessionConfirm: 'Replace the current Rundown with the selected Rundown? The current event progress will be discarded. The replacement will remain Ready until you start it.',
        stopWorkshopConfirm: 'Stop and reset the timer to phase 1, clearing phase progress and overtime?', cancel: 'Cancel',
        nativeExitHeading: 'Leave this event', suspendExecution: 'Suspend & save', retainExecution: 'Keep Rundown and reset progress', discardExecution: 'Discard Event', archiveExecution: 'Complete Event and archive',
        suspendHelp: 'Saves the event and its progress so you can resume it later.', retainHelp: 'Keeps the event and its latest Rundown as Planned. Timer progress, results and Event and Phase Notes are discarded.', discardHelp: 'Deletes the event, including its Rundown, progress, results and notes. Its source Event Template is unchanged.', archiveHelp: 'Keeps the completed event in a read-only archive with its results and Event and Phase Notes.',
        legacyRecoveryHeading: 'Old Event Timer recovery', legacyRecoveryBody: 'This event was saved in an older format and cannot be resumed. It will remain stored until you explicitly discard it.', legacyRecoveryDiscard: 'Discard old Event Timer recovery', legacyRecoveryKeep: 'Keep it for now',
        countdown: 'Countdown', light: 'Light', dark: 'Dark', system: 'System', theme: 'Appearance', language: 'Language',
        de: 'German', en: 'English', duration: 'Timebox', resetTimebox: 'Reset timebox to 00:00',
        start: 'Start', pause: 'Pause', resume: 'Resume', stop: 'Stop',
        swStart: 'Start', swLap: 'Lap', swStop: 'Stop', swReset: 'Reset', swLaps: 'Laps', swColumnNumber: 'Lap number', swColumnLapTime: 'Lap time', swColumnTotal: 'Total time', swNoLaps: 'No lap times yet.', swShowLaps: 'Show laps', swHideLaps: 'Hide laps',
        swAnnounceLap: 'Lap {n}: {time}', swNoteRunning: 'Running', swNoteStopped: 'Stopped',
        savedState: { RUNNING: 'Running', PAUSED: 'Paused', FINISHED: 'Time is up' },
        savedElsewhere: { RUNNING: 'Running in another tab', PAUSED: 'Paused in another tab', FINISHED: 'Time is up in another tab' },
        savedMany: (count, running) => !running ? `${count} open` : running === count ? `${count} running` : `${running} running · ${count - running} more`,
        savedManyElsewhere: count => `${count} in other tabs`,
        savedOpen: 'Open', savedDetails: 'Details', savedWarning: 'Check recovery', savedLegacy: 'Old format',
        savedQuickHeading: 'Open Quick Timers', savedClose: 'Close', savedDiscard: 'Discard',
        savedDiscardConfirm: 'Discard this Quick Timer? This cannot be undone.', savedEmpty: 'There are no open Quick Timers left.',
        savedUnreadable: 'Some saved timer data cannot be read.', savedDiscardUnreadable: 'Discard unreadable data',
        savedDiscardUnreadableConfirm: 'Discard the unreadable timer data? This cannot be undone.',
        savedChanged: 'This timer was used in the meantime and is still here. Check it again before you discard it.',
        savedClock: 'The device clock is earlier than a saved timer. Check the date and time, then try again. The saved timer is unchanged.',
        savedEventError: 'The saved event could not be opened safely. Stored data was not overwritten. Reload the page and try again.',
        replaceEventConfirm: name => `The event “${name}” is still open. It will be suspended with its progress, and you can resume it later. Continue?`,
        swUnreadable: 'The saved stopwatch data could not be read. The stopwatch starts again from zero.',
        swUnsaved: 'The latest change could not be saved on this device. It is shown here but will be lost on reload. Earlier saved laps are kept.',
        READY: 'Ready', RUNNING: 'Running', PAUSED: 'Paused', FINISHED: "Time’s up", newRun: 'Start again', overtime: 'Overtime',
        openMenu: 'Open preferences', closeMenu: 'Close preferences',
        preset: minutes => `Add ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`,
        addDuration: 'Add to Timebox', extendRemaining: 'Extend remaining time', extendBudget: 'Extend Timebox',
        total: 'Timebox', planned: 'Planned', limit: 'The Timebox cannot exceed 99:59:59.',
        addTime: seconds => `Add ${seconds} seconds`,
        adjustmentShortcut: 'Click or Enter/Space adds time. Hold Shift while clicking or pressing Enter/Space to subtract.',
        invalidAdjustment: 'This time adjustment is not valid.',
        fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen', expand: 'Expand view', exitExpanded: 'Exit expanded view',
    },
    de: {
        about: 'Über', faq: 'FAQ', imprint: 'Impressum', privacy: 'Datenschutz', information: 'Informationen',
        planner: 'Event-Editor', mode: 'Modus', editorSubtitle: 'Rundowns erstellen & verwalten', exportRundown: 'Rundown exportieren', exportFailed: 'Der Download konnte nicht vorbereitet werden. Bitte erneut versuchen.',
        signals: 'Signale', signalsNote: 'Ein Hinweis, wenn eine Zeit abläuft. Der Text beim Timer zeigt es immer an.', signalVisual: 'Sichtbares Signal', signalVisualHelp: 'Farbiger Rahmen für ein paar Sekunden', signalAudio: 'Ton', signalAudioHelp: 'Beim Einschalten hörst du ihn einmal',
        signalOn: 'An', signalOff: 'Aus', signalWhich: 'Welcher Ton', soundBowl: 'Klangschale', soundTwo: 'Zwei Töne', soundWood: 'Holz', signalVolume: 'Lautstärke', signalWhen: 'Wann?', signalQuick: 'Quick-Timer abgelaufen', signalPhase: 'Phase zu Ende', signalPhaseHelp: 'auch beim automatischen Wechsel', signalEvent: 'Event zu Ende', signalNone: 'Beide Signale sind aus. Der Text beim Timer bleibt.',
        soundUnlock: 'Ton aktivieren', soundUnlockHelp: 'Der Browser braucht einmal deinen Klick',
        audienceOpen: 'Publikumsansicht offen', audienceBlocked: 'Der Browser hat das Fenster blockiert. Erlaube Pop-ups für easyTimer und versuche es noch einmal.',
        showDisc: 'Zeit als Scheibe anzeigen', showDigits: 'Nur Ziffern anzeigen',
        clockOnly: 'Nur die Uhr anzeigen', clockControls: 'Timer-Bedienung anzeigen',
        home: 'Startseite', homeHeading: 'Timing is everything.', homeIntroduction: 'Apparently.', homeExplanation: 'Timeboxes und Events direkt im Browser. Ohne Anmeldung.', homeActions: 'Timer- und Planungsoptionen', homeQuickDescription: 'Zeit einstellen und direkt loslegen.', homeSessionDescription: 'Events mit mehreren Zeitabschnitten durchführen.', homeEditorDescription: 'Events vorbereiten und wiederverwendbare Event-Templates erstellen.', homeStopwatchDescription: 'Verstrichene Zeit messen.', homeAbout: 'Was ist easyTimer?', stopwatch: 'Stoppuhr', notAvailable: 'Noch nicht verfügbar',
        quick: 'Quick-Timer', session: 'Event-Timer', chooseWorkshop: 'Event oder Event-Template auswählen', backQuick: 'Zurück zum Quick-Timer',
        workshopTemplate: 'Event oder Event-Template', createRundown: 'Event-Editor öffnen', pickerContext: 'Wähle, was du im Event-Timer öffnen möchtest.', pickerEditorSubtitle: 'Events und Event-Templates vorbereiten',
        templateEntity: 'Event-Templates', plannedEntity: 'Geplante Events', activeEntity: 'Im Timer aktiv', suspendedEntity: 'Unterbrochene Events', completedEntity: 'Abgeschlossene Events',
        launchTemplate: 'Event starten', activateExecution: 'Event starten', resumeExecution: 'Im Timer fortsetzen', openActive: 'Zurück zum Timer', openArchive: 'Archiv ansehen',
        editTemplate: 'Event-Template bearbeiten', editPlanned: 'Geplantes Event bearbeiten',
        clockError: 'Die Gerätezeit liegt vor dem gespeicherten Eventverlauf. Datum und Uhrzeit prüfen und erneut versuchen. Event und Fortschritt bleiben unverändert.',
        eventElsewhere: 'Ein Event ist in einem anderen Tab geöffnet. Wechsle dorthin oder unterbrich es dort zuerst.',
        nativeActionFailed: 'Die gewählte Aktion konnte nicht sicher abgeschlossen werden. Bitte die Liste aktualisieren und erneut versuchen.',
        manual: 'Manuell', automatic: 'Automatisch', endsAutomatically: 'Rundown endet automatisch',
        runNote: 'Event starten öffnet den Rundown im Timer. Erst Starten im Timer beginnt den Countdown.',
        pageReloadNote: 'Der Event-Timer kann ein aktives Event nach dem Neuladen wiederherstellen.',
        prepare: 'Event starten', reloadTemplates: 'Liste aktualisieren', chooseTemplate: 'Auswählen …',
        emptyTemplates: 'Noch keine Events oder Event-Templates vorhanden. Im Event-Editor kannst du ein Event-Template vorbereiten.', loadTemplatesError: 'Events und Event-Templates konnten nicht geladen werden. Gespeicherte Daten bleiben unverändert. Aktualisiere die Liste, um es erneut zu versuchen.',
        next: 'Nächste Phase', complete: 'Rundown beenden',
        stopWorkshop: 'Timer stoppen und zurücksetzen', stopOvertime: 'Überzeit stoppen', workshopComplete: 'Rundown beendet', overtimeStopped: 'Überzeit gestoppt',
        OVERTIME_PAUSED: 'Überzeit pausiert', phaseExpired: 'Phasenzeit abgelaufen', phaseOvertime: 'Phasenüberzeit', finalOvertime: 'Event-Überzeit',
        workshopRemaining: 'Event-Restzeit', phaseCount: (n, total) => `Phase ${n} von ${total}`, upNext: 'Nächste Phase',
        switchConfirm: 'Diesen Timer verlassen und seinen Fortschritt verwerfen? Der Zielmodus startet nicht automatisch.',
        switchToQuickConfirm: 'Aktuellen Rundown beenden und zum Quick-Timer wechseln? Der Fortschritt dieses Events wird verworfen.',
        switchToSessionConfirm: 'Aktuellen Quick-Timer verlassen und den Event-Timer öffnen? Der Fortschritt des Quick-Timers wird verworfen.',
        replaceQuickConfirm: 'Aktuellen Quick-Timer durch den ausgewählten Rundown ersetzen? Der Fortschritt des Quick-Timers wird verworfen. Der Rundown bleibt bereit, bis du ihn startest.',
        replaceSessionConfirm: 'Aktuellen Rundown durch den ausgewählten Rundown ersetzen? Der Fortschritt dieses Events wird verworfen. Der neue Rundown bleibt bereit, bis du ihn startest.',
        stopWorkshopConfirm: 'Timer stoppen, zu Phase 1 zurückkehren und Phasenfortschritt sowie Überzeit zurücksetzen?', cancel: 'Abbrechen',
        nativeExitHeading: 'Dieses Event verlassen', suspendExecution: 'Unterbrechen & speichern', retainExecution: 'Rundown behalten und Fortschritt zurücksetzen', discardExecution: 'Event verwerfen', archiveExecution: 'Event abschließen und archivieren',
        suspendHelp: 'Speichert das Event und seinen Fortschritt. Du kannst es später fortsetzen.', retainHelp: 'Behält das Event mit seinem aktuellen Rundown als Geplant. Timerfortschritt, Ergebnisse sowie Event- und Phasen-Notizen werden verworfen.', discardHelp: 'Löscht das Event samt Rundown, Fortschritt, Ergebnissen und Notizen. Sein Event-Template bleibt unverändert.', archiveHelp: 'Behält das abgeschlossene Event im schreibgeschützten Archiv mit seinen Ergebnissen sowie Event- und Phasen-Notizen.',
        legacyRecoveryHeading: 'Alte Event-Timer-Wiederherstellung', legacyRecoveryBody: 'Dieses Event wurde in einem älteren Format gespeichert und kann nicht fortgesetzt werden. Es bleibt gespeichert, bis du es ausdrücklich verwirfst.', legacyRecoveryDiscard: 'Alte Event-Timer-Wiederherstellung verwerfen', legacyRecoveryKeep: 'Vorerst behalten',
        countdown: 'Countdown', light: 'Hell', dark: 'Dunkel', system: 'System', theme: 'Darstellung', language: 'Sprache',
        de: 'Deutsch', en: 'Englisch', duration: 'Timebox', resetTimebox: 'Timebox auf 00:00 zurücksetzen',
        start: 'Starten', pause: 'Pausieren', resume: 'Fortsetzen', stop: 'Stoppen',
        swStart: 'Starten', swLap: 'Runde', swStop: 'Stoppen', swReset: 'Zurücksetzen', swLaps: 'Runden', swColumnNumber: 'Runden\u00ADnummer', swColumnLapTime: 'Rundenzeit', swColumnTotal: 'Gesamtzeit', swNoLaps: 'Noch keine Rundenzeiten.', swShowLaps: 'Runden anzeigen', swHideLaps: 'Runden ausblenden',
        swAnnounceLap: 'Runde {n}: {time}', swNoteRunning: 'Läuft', swNoteStopped: 'Gestoppt',
        savedState: { RUNNING: 'Läuft', PAUSED: 'Pausiert', FINISHED: 'Abgelaufen' },
        savedElsewhere: { RUNNING: 'Läuft in anderem Tab', PAUSED: 'Pausiert in anderem Tab', FINISHED: 'Abgelaufen in anderem Tab' },
        savedMany: (count, running) => !running ? `${count} offen` : `${running} ${running === 1 ? 'läuft' : 'laufen'}${running === count ? '' : ` · ${count - running} ${count - running === 1 ? 'weiterer' : 'weitere'}`}`,
        savedManyElsewhere: count => `${count} in anderen Tabs`,
        savedOpen: 'Öffnen', savedDetails: 'Details', savedWarning: 'Wiederherstellung prüfen', savedLegacy: 'Altes Format',
        savedQuickHeading: 'Offene Quick-Timer', savedClose: 'Schließen', savedDiscard: 'Verwerfen',
        savedDiscardConfirm: 'Diesen Quick-Timer verwerfen? Das lässt sich nicht rückgängig machen.', savedEmpty: 'Es gibt keine offenen Quick-Timer mehr.',
        savedUnreadable: 'Einige gespeicherte Timerdaten sind nicht lesbar.', savedDiscardUnreadable: 'Nicht lesbare Daten verwerfen',
        savedDiscardUnreadableConfirm: 'Die nicht lesbaren Timerdaten verwerfen? Das lässt sich nicht rückgängig machen.',
        savedChanged: 'Dieser Timer wurde inzwischen verwendet und ist noch da. Prüfe ihn noch einmal, bevor du ihn verwirfst.',
        savedClock: 'Die Gerätezeit liegt vor einem gespeicherten Timer. Datum und Uhrzeit prüfen und erneut versuchen. Der gespeicherte Timer bleibt unverändert.',
        savedEventError: 'Das gespeicherte Event konnte nicht sicher geöffnet werden. Gespeicherte Daten wurden nicht überschrieben. Lade die Seite neu und versuche es erneut.',
        replaceEventConfirm: name => `Das Event „${name}“ ist noch offen. Es wird mit seinem Fortschritt unterbrochen, und du kannst es später fortsetzen. Weiter?`,
        swUnreadable: 'Die gespeicherten Stoppuhr-Daten konnten nicht gelesen werden. Die Stoppuhr beginnt wieder bei null.',
        swUnsaved: 'Die letzte Änderung konnte auf diesem Gerät nicht gespeichert werden. Sie wird hier angezeigt, geht aber beim Neuladen verloren. Früher gespeicherte Runden bleiben erhalten.',
        READY: 'Bereit', RUNNING: 'Läuft', PAUSED: 'Pausiert', FINISHED: 'Zeit abgelaufen', newRun: 'Erneut starten', overtime: 'Überzeit',
        openMenu: 'Einstellungen öffnen', closeMenu: 'Einstellungen schließen',
        preset: minutes => `${minutes} ${minutes === 1 ? 'Minute' : 'Minuten'} hinzufügen`,
        addDuration: 'Timebox ergänzen', extendRemaining: 'Restzeit verlängern', extendBudget: 'Timebox verlängern',
        total: 'Timebox', planned: 'Geplant', limit: 'Die Timebox darf 99:59:59 nicht überschreiten.',
        addTime: seconds => `${seconds} Sekunden hinzufügen`,
        adjustmentShortcut: 'Klick oder Enter/Leertaste ergänzt Zeit. Mit gedrückter Umschalttaste beim Klicken oder bei Enter/Leertaste wird Zeit abgezogen.',
        invalidAdjustment: 'Diese Zeitanpassung ist nicht gültig.',
        fullscreen: 'Vollbild', exitFullscreen: 'Vollbild verlassen', expand: 'Ansicht vergrößern', exitExpanded: 'Vergrößerte Ansicht verlassen',
    },
};
const $ = id => document.getElementById(id);
function readPreference(key, fallback, allowed) {
    try { const value = localStorage.getItem(key); return allowed.includes(value) ? value : fallback; }
    catch { return fallback; }
}
function savePreference(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Preferences remain usable when storage is unavailable. */ }
}
let language = readPreference('easyTimerLanguage', navigator.language?.startsWith('de') ? 'de' : 'en', ['de', 'en']);
const INFORMATION_ORIGIN_KEY = 'easyTimerInformationOrigin.v1';
// Native navigation retains the Editor's existing beforeunload draft warning.
document.querySelectorAll('[data-information]').forEach(link => link.addEventListener('click', event => {
    if (nativeExit || pickerBusy || pickerPending) { event.preventDefault(); return; }
    link.href = `${link.dataset.information}.html?lang=${language}`;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // Only navigation metadata: runtime identity and ownership remain in recovery.
    try { sessionStorage.setItem(INFORMATION_ORIGIN_KEY, JSON.stringify({ view: plannerOpen ? 'editor' : homeOpen ? (stopwatchOpen ? 'stopwatch' : 'home') : mode })); }
    catch { /* Returning can still use ordinary view/runtime recovery. */ }
}));
let theme = readPreference('easyTimerTheme', 'system', ['light', 'dark', 'system']);
const DEFAULT_QUICK_DURATION = 0;
let timer = createTimer(DEFAULT_QUICK_DURATION);
let mode = 'quick';
let homeOpen = false;
// The stopwatch is a Home-level destination: it shares Home's guards and never owns a Quick Timer or Event run.
let stopwatchOpen = false;
let run = null;
let quickDurationMs = timer.durationMs;
let pickerOpen = false;
let pickerWorkspace = null;
let pickerMessage = '';
let pickerPending = null;
let pickerBusy = false;
let pickerLoad = null;
let pickerNeedsRefresh = false;
const development = location.origin === 'http://localhost:8000' && globalThis.easyTimerDevelopment?.enabled === true ? globalThis.easyTimerDevelopment : null;
const editorWriter = createEditorStoreWriter({ getStorage: () => localStorage, locks: navigator.locks });
const editorActiveLock = createEditorActiveTimerLock({ locks: navigator.locks });
const editorBridge = createEditorRuntimeBridge({ writer: editorWriter, activeLock: editorActiveLock });
const editorTemplateIntegration = createNativeEditorTemplateIntegration({ writer: editorWriter });
const editorPlannerService = createNativePlannerService({ integration: editorTemplateIntegration });
let navigationWorkspaceRead = Promise.resolve();
function readNavigationWorkspace(isCurrent) {
    const read = navigationWorkspaceRead.then(() => isCurrent() ? editorPlannerService.loadWorkspace() : null);
    // Keep the barrier until the writer's lock request settles, even when the view has left.
    navigationWorkspaceRead = read.then(() => {}, () => {});
    return read;
}
const editorPlannedExecutionService = createNativePlannedExecutionService({ writer: editorWriter });
const editorLaunchService = createNativeSessionLaunchService({
    writer: editorWriter,
    runtimeBridge: editorBridge,
});
const editorImportService = createNativeImportService({ writer: editorWriter });
const workshopNotesService = createNativeExecutionWorkshopNotesService({ writer: editorWriter });
// Companion views are display/input surfaces of this one runtime; they own no timer state.
let facilitatorPanel = null;
let discView = null;
let timeView = readPreference('easyTimerTimeView', 'digits', ['digits', 'disc']);
let nanoView = null;
let audienceHost = null;
// Independent of Quick Timer and Event runtime records: one measurement per browser profile.
const stopwatchView = createStopwatchView({
    store: createStopwatchStore({
        storage: { getItem: key => localStorage.getItem(key), setItem: (key, value) => localStorage.setItem(key, value) },
        locks: navigator.locks,
    }),
    getCopy: () => copy[language],
    root: document.getElementById('stopwatch-view'),
});
// One status strip per tile: tone, text and at most one action. Unchanged strips are left alone.
const homeStripSignatures = {};
function renderHomeStrip(tile, strip) {
    const signature = JSON.stringify([strip, language]);
    if (homeStripSignatures[tile] === signature) return;
    homeStripSignatures[tile] = signature;
    const node = document.getElementById(`home-${tile}-strip`);
    node.hidden = strip === null;
    node.dataset.tone = strip?.tone ?? '';
    document.getElementById(`home-${tile}-note`).textContent = strip?.text ?? '';
    const action = document.getElementById(`home-${tile}-open`);
    if (!action) return;
    action.hidden = !strip?.action;
    action.textContent = strip?.action ?? '';
}
function renderStopwatchTile() {
    const status = stopwatchView.summary();
    renderHomeStrip('stopwatch', status === 'ZERO' ? null : {
        tone: status === 'RUNNING' ? 'running' : 'idle',
        text: copy[language][status === 'RUNNING' ? 'swNoteRunning' : 'swNoteStopped'],
    });
}
// Another tab changed the measurement while Home is showing its status.
window.addEventListener('storage', event => {
    if ((event.key === null || event.key === STOPWATCH_STORAGE_KEY) && homeOpen && !stopwatchOpen) renderStopwatchTile();
});
const editorEventDraftRecovery = createNativeEventDraftRecoveryService({
    store: createEditorDraftRecoveryStore(localStorage),
});
const editorTemplateDraftRecovery = createNativeTemplateDraftRecoveryService({
    store: createEditorDraftRecoveryStore(localStorage),
    createId: () => crypto.randomUUID(),
});
let nativeRuntime = null;
// App handoff progress only; uncertain source/target snapshots remain in the Bridge.
let nativeExit = null;
const VIEW_KEY = 'easyTimerView.v1';
// Tab-scoped: only the tab that shows the event resumes it on reload. Every other tab announces it on Home.
const EVENT_TAB_KEY = 'easyTimerEventTab.v1';
let savedView = null, savedEventTab = null;
try { savedView = sessionStorage.getItem(VIEW_KEY); savedEventTab = sessionStorage.getItem(EVENT_TAB_KEY); }
catch { /* Without tab storage every visit starts on Home. */ }
let eventTabFailed = false;
// Tabs opened before this marker existed are recognised by their saved Event view.
if (savedEventTab === '1' || (savedEventTab === null && savedView === 'session')) {
    for (let attempt = 0; attempt < 4; attempt++) {
        try {
            const adopted = await editorBridge.adoptPersistedActive({ observedAt: Date.now() });
            if (adopted.outcome === 'adopted') {
                nativeRuntime = { record: adopted.record, pending: false, blocked: false };
                mode = 'session'; run = adopted.runtime.run; timer = adopted.runtime.clock; pickerOpen = false;
            }
            eventTabFailed = false;
            break;
        } catch (cause) {
            eventTabFailed = true;
            // Another tab's write or this tab's previous document can hold a lock for a moment.
            if (cause?.message !== 'lockBusy') break;
            await new Promise(done => setTimeout(done, 60));
        }
    }
}
const inactiveRecovery = {
    restored: null, error: null, candidates: [], unreadable: [], clockAnomaly: false, duplicate: false, cleanupPending: false,
    touch() {},
    async refreshAvailability() {},
    save() { return true; },
    async recover() { throw new Error('RECOVERY_UNAVAILABLE'); },
    async discard() { throw new Error('RECOVERY_UNAVAILABLE'); },
    async discardUnreadable() { throw new Error('RECOVERY_UNAVAILABLE'); },
    async refresh() {},
    close() {},
};
const RUNTIME_PREFIX = 'easyTimerRuntime.v1.', RUNTIME_CONTEXT_KEY = 'easyTimerRuntimeContext.v1';
// An event in the old storage format cannot be resumed. This tab leaves it alone and Home announces it.
function ownContext(key) {
    const context = sessionStorage.getItem(key);
    return key === RUNTIME_CONTEXT_KEY && context && isLegacyEventRecord(localStorage.getItem(RUNTIME_PREFIX + context)) ? null : context;
}
function createAppRecovery(freshContext = false) {
    return createRecovery({
        storage: { getItem: key => localStorage.getItem(key), setItem: (key, value) => localStorage.setItem(key, value),
            removeItem: key => localStorage.removeItem(key), key: index => localStorage.key(index), get length() { return localStorage.length; } },
        // A native exit must not overwrite an unrelated previous legacy context.
        // Existing records remain available on Home.
        tabs: { getItem: key => freshContext ? null : ownContext(key), setItem: (key, value) => sessionStorage.setItem(key, value), removeItem: key => sessionStorage.removeItem(key) },
        locks: navigator.locks,
    });
}
let recovery = nativeRuntime ? inactiveRecovery : await createAppRecovery();
function adoptRecovered(restored) {
    homeOpen = false;
    if (restored.run) {
        const current = transitionSession(restored.run, restored.clock, { type: 'TICK' }, Date.now());
        mode = 'session'; run = current.run; timer = current.clock;
        quickDurationMs = restored.quickDurationMs;
    } else {
        mode = 'quick'; run = null; timer = transition(restored, { type: 'TICK' }, Date.now());
        quickDurationMs = timer.durationMs;
    }
    pickerOpen = false;
}
if (!nativeRuntime && recovery.restored) adoptRecovered(recovery.restored);
let recoveryFeedback = '';
let limitExceeded = false;
let expanded = false;
let fullscreenRequested = false;
let fullscreenRequestId = 0;
let plannerOpen = false;
let navigationRevision = 0;
let clockOnly = false;
let restoringView = true;
let lastView;
let lastEventTab;
function rememberView() {
    if (restoringView) return;
    const eventTab = nativeRuntime ? '1' : '0';
    if (eventTab !== lastEventTab) {
        lastEventTab = eventTab;
        try { sessionStorage.setItem(EVENT_TAB_KEY, eventTab); }
        catch { /* A reload then shows the event on Home instead. */ }
    }
    const view = plannerOpen ? 'editor' : homeOpen ? (stopwatchOpen ? 'stopwatch' : 'home') : mode;
    if (view === lastView) return;
    lastView = view;
    try { sessionStorage.setItem(VIEW_KEY, view); }
    catch { /* View persistence is optional; runtime recovery has its own safeguards. */ }
}
const recoveryCopy = {
    en: { heading: 'Timer recovery',
        start: 'Start', total: 'Timebox', unknownStart: 'Start time not recorded', saved: 'Saved',
        error: 'Timer recovery is unavailable or saved data could not be trusted. You can keep using the timer; do not rely on recovery.',
        recheck: 'Recheck without writing',
        nativeError: 'This event can no longer be changed safely. Reload to retry; stored data was not overwritten.',
        handoffError: 'The action for this event is saved, but the timer handoff could not finish. Do not repeat the exit; reload or retry the handoff.',
        exitUncertain: 'The action for this event could not be confirmed. Keep this timer open until the saved state has been checked; do not repeat the exit.',
        active: 'This timer is already in use in another tab. Switch to that tab or start a new timer here.' },
    de: { heading: 'Timer wiederherstellen',
        start: 'Start', total: 'Timebox', unknownStart: 'Startzeit nicht erfasst', saved: 'Gespeichert',
        error: 'Die Timer-Wiederherstellung ist nicht verfügbar oder gespeicherte Daten sind nicht verlässlich. Du kannst den Timer weiter nutzen; verlasse dich nicht auf die Wiederherstellung.',
        recheck: 'Ohne Schreiben erneut prüfen',
        nativeError: 'Dieses Event kann nicht mehr sicher geändert werden. Lade die Seite zum Wiederholen neu; gespeicherte Daten wurden nicht überschrieben.',
        handoffError: 'Das Beenden oder Unterbrechen ist gespeichert, aber die Timer-Übergabe ist nicht abgeschlossen. Nicht erneut beenden; neu laden oder die Übergabe wiederholen.',
        exitUncertain: 'Das Beenden oder Unterbrechen konnte nicht bestätigt werden. Diesen Timer bis zur Prüfung des gespeicherten Zustands geöffnet lassen; nicht erneut beenden.',
        active: 'Dieser Timer wird bereits in einem anderen Tab verwendet. Wechsle dorthin oder starte hier einen neuen Timer.' },
};
let recoverySignature = '';
let legacyRecoveryRecord = null;
function renderRecovery() {
    // Warnings about the timer in use. Timers from other tabs and visits are announced on Home, never here.
    const visible = Boolean(recoveryFeedback || (recovery.error && !homeOpen));
    const signature = JSON.stringify([language, visible, recovery.error, recoveryFeedback, Boolean(nativeExit), Boolean(nativeExit?.busy)]);
    if (signature === recoverySignature) return;
    recoverySignature = signature;
    const t = recoveryCopy[language];
    $('runtime-recovery').hidden = !visible;
    $('recovery-heading').textContent = t.heading;
    $('native-recheck').hidden = !nativeExit || nativeExit.busy;
    $('native-recheck').textContent = t.recheck;
    const feedback = recoveryFeedback === 'CLOCK_ANOMALY' ? copy[language].clockError
        : recoveryFeedback === 'NATIVE_HANDOFF_ERROR' ? t.handoffError
            : recoveryFeedback === 'NATIVE_EXIT_UNCERTAIN' ? t.exitUncertain
            : recoveryFeedback === 'NATIVE_RUNTIME_ERROR' ? t.nativeError : t.error;
    if ($('recovery-feedback').textContent !== feedback) $('recovery-feedback').textContent = feedback;
}

// --- Started timers of other tabs and earlier visits, announced in the Home tiles ---
let savedEvent = null; // { run, clock, elsewhere } | { warning: 'clock' | 'error' } | null
let homeWasVisible = false;
let homeRefresh = null;
let homeRefreshAgain = false;
let savedTimerBusy = false;
let savedDialog = null; // { kind: 'quick' | 'event', message }
let savedDialogSignature = '';
// Exactly what the open list shows. Discarding compares the stored timer with it.
let shownTimers = new Map();
let cleanupTimer = null;
function homeVisible() { return homeOpen && !stopwatchOpen && !plannerOpen; }
async function readSavedEvent() {
    let runtime;
    // Reads without the write lock on purpose: looking at Home must never make another tab's event write fail.
    try { runtime = createEditorStore(() => localStorage).load().activeRuntime; }
    catch { return { warning: 'error' }; }
    // An event that was only opened, never started, stays in the event list without a marker.
    if (runtime === null || runtime.attemptId === null) return null;
    if (Date.now() < runtime.savedAt && ['RUNNING', 'FINISHED'].includes(runtime.clock.status)) return { warning: 'clock' };
    let elsewhere = false;
    try { elsewhere = (await navigator.locks.query()).held.some(lock => lock.name === EDITOR_ACTIVE_TIMER_LOCK); }
    catch { /* Advisory only; opening claims the real lock. */ }
    return { run: runtime.run, clock: runtime.clock, elsewhere };
}
// Expired Quick Timers are hidden at once and removed after a short grace period.
function scheduleCleanup() {
    if (cleanupTimer !== null || !recovery.cleanupPending) return;
    cleanupTimer = setTimeout(async () => { cleanupTimer = null; await recovery.refresh(); scheduleCleanup(); }, CLEANUP_GRACE_MS + 500);
}
function refreshHomeTimers() {
    if (homeRefresh) { homeRefreshAgain = true; return homeRefresh; }
    homeRefresh = (async () => {
        do {
            homeRefreshAgain = false;
            const [event] = await Promise.all([readSavedEvent(), recovery.refresh()]);
            savedEvent = event;
        } while (homeRefreshAgain);
    })().finally(() => { homeRefresh = null; renderHomeTimers(); scheduleCleanup(); });
    return homeRefresh;
}
function quickEntries() {
    const now = Date.now();
    return recovery.candidates.filter(record => record.mode === 'quick')
        .map(record => ({ record, state: quickState(record.clock, now), elsewhere: record.activeElsewhere === true }))
        .filter(entry => entry.state !== null)
        .sort((a, b) => b.record.savedAt - a.record.savedAt);
}
function quickTrouble() { return Boolean(recovery.error || recovery.unreadable.length || recovery.clockAnomaly); }
function legacyEvents() {
    return recovery.candidates.filter(record => record.mode === 'session' && hasSessionProgress(record.run, record.clock));
}
function homeStrip(summary) {
    if (!summary) return null;
    const t = copy[language];
    return {
        tone: summary.running ? 'running' : 'idle',
        text: summary.kind === 'single' ? t.savedState[summary.state] : summary.kind === 'elsewhere' ? t.savedElsewhere[summary.state]
            : summary.kind === 'many' ? t.savedMany(summary.count, summary.running) : t.savedManyElsewhere(summary.count),
        action: summary.action ? t.savedOpen : null,
    };
}
function renderHomeTimers() {
    if (!homeVisible()) return;
    const t = copy[language];
    renderHomeStrip('quick', homeStrip(summarizeTimers(quickEntries()))
        ?? (quickTrouble() ? { tone: 'warning', text: t.savedWarning, action: t.savedDetails } : null));
    const event = savedEvent === null ? null
        : savedEvent.warning ? { tone: 'warning', text: t.savedWarning, action: t.savedDetails }
        : homeStrip(summarizeTimers([{ state: eventState(savedEvent.run, savedEvent.clock, Date.now(), true), elsewhere: savedEvent.elsewhere }]));
    renderHomeStrip('session', event ?? (legacyEvents().length ? { tone: 'warning', text: t.savedLegacy, action: t.savedDetails } : null));
    renderSavedTimersDialog();
}
function savedTimerItem({ record, state, elsewhere }) {
    const t = copy[language], r = recoveryCopy[language];
    const item = document.createElement('li');
    const text = document.createElement('div');
    const name = document.createElement('strong');
    const detail = document.createElement('span');
    name.id = `saved-timer-${record.contextId}`; detail.id = `${name.id}-detail`;
    name.textContent = (elsewhere ? t.savedElsewhere : t.savedState)[state];
    const start = record.startedAt == null ? `${r.unknownStart} · ${r.saved} ${new Date(record.savedAt).toLocaleString(language)}`
        : `${r.start} ${new Date(record.startedAt).toLocaleString(language)}`;
    detail.textContent = `${start} · ${r.total} ${formatTime(record.clock.durationMs + record.clock.adjustmentMs)}`;
    text.append(name, detail); item.append(text);
    if (!elsewhere) for (const [action, label] of [['open', t.savedOpen], ['discard', t.savedDiscard]]) {
        const button = document.createElement('button');
        button.type = 'button'; button.textContent = label; button.disabled = savedTimerBusy;
        button.dataset.savedAction = action; button.dataset.savedId = record.contextId;
        button.setAttribute('aria-describedby', `${name.id} ${detail.id}`);
        item.append(button);
    }
    return item;
}
function renderSavedTimersDialog() {
    if (!savedDialog) return;
    const t = copy[language];
    const quick = savedDialog.kind === 'quick';
    const entries = quick ? quickEntries() : [];
    const unreadable = quick && recovery.unreadable.length > 0;
    const signature = JSON.stringify([language, savedDialog, savedTimerBusy, unreadable, recovery.error, recovery.clockAnomaly,
        entries.map(entry => [entry.record.contextId, entry.record.savedAt, entry.state, entry.elsewhere])]);
    if (signature === savedDialogSignature) return;
    savedDialogSignature = signature;
    $('saved-timers-title').textContent = quick ? t.savedQuickHeading : t.session;
    const messages = [savedDialog.message];
    if (quick) {
        if (recovery.error) messages.push(recoveryCopy[language].error);
        if (recovery.clockAnomaly) messages.push(t.savedClock);
        if (unreadable) messages.push(t.savedUnreadable);
        if (!entries.length && !messages.some(Boolean)) messages.push(t.savedEmpty);
    }
    const message = [...new Set(messages.filter(Boolean))].join(' ');
    $('saved-timers-message').hidden = !message;
    $('saved-timers-message').textContent = message;
    const list = $('saved-timers-list');
    const focused = list.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
    list.hidden = !entries.length;
    list.replaceChildren(...entries.map(savedTimerItem));
    shownTimers = new Map(entries.map(entry => [entry.record.contextId, entry.record]));
    $('saved-timers-unreadable').hidden = !unreadable;
    $('saved-timers-unreadable').disabled = savedTimerBusy;
    $('saved-timers-unreadable').textContent = t.savedDiscardUnreadable;
    $('saved-timers-close').textContent = t.savedClose;
    // Rebuilding the list must not drop keyboard focus out of the dialog.
    if (focused) ([...list.querySelectorAll('button:not(:disabled)')].find(button => button.dataset.savedAction === focused.savedAction
        && button.dataset.savedId === focused.savedId) ?? $('saved-timers-close')).focus({ preventScroll: true });
}
function openSavedTimersDialog(kind, message = '') {
    savedDialog = { kind, message };
    renderSavedTimersDialog();
    if (!$('saved-timers-dialog').open) $('saved-timers-dialog').showModal();
    ($('saved-timers-list').querySelector('button') ?? $('saved-timers-close')).focus({ preventScroll: true });
}
async function withSavedTimer(action) {
    if (savedTimerBusy || nativeExit || nativeRuntime || !homeVisible()) return;
    savedTimerBusy = true;
    renderSavedTimersDialog();
    try { await action(); }
    finally { savedTimerBusy = false; renderSavedTimersDialog(); }
}
function openSavedQuick(contextId) {
    return withSavedTimer(async () => {
        const revision = navigationRevision;
        try {
            adoptRecovered(await recovery.recover(contextId, () => homeVisible() && navigationRevision === revision));
        } catch (cause) {
            await refreshHomeTimers();
            if (homeVisible()) openSavedTimersDialog('quick', cause.message === 'CONTEXT_ACTIVE' ? recoveryCopy[language].active
                : cause.message === 'CLOCK_ANOMALY' ? copy[language].savedClock : recoveryCopy[language].error);
            return;
        }
        navigationRevision += 1; recoveryFeedback = ''; limitExceeded = false;
        $('saved-timers-dialog').close();
        updatePresentation();
        $('primary').focus({ preventScroll: true });
    });
}
function openSavedEvent() {
    return withSavedTimer(async () => {
        const revision = navigationRevision;
        try {
            const adopted = await editorBridge.adoptPersistedActive({ observedAt: Date.now() });
            // The visitor may have moved on, or the owner may have ended the event meanwhile.
            if (adopted.outcome !== 'adopted' || !homeVisible() || navigationRevision !== revision) {
                await releaseUninstalledActiveLock(); await refreshHomeTimers(); return;
            }
            await enterNativeRecord(adopted.record);
        } catch (cause) {
            await releaseUninstalledActiveLock();
            await refreshHomeTimers();
            if (homeVisible()) openSavedTimersDialog('event', cause.message === 'lockBusy' ? recoveryCopy[language].active
                : cause.message === 'CLOCK_ANOMALY' ? copy[language].clockError : copy[language].savedEventError);
            return;
        }
        $('primary').focus({ preventScroll: true });
    });
}
$('home-quick-open').addEventListener('click', () => {
    const entries = quickEntries();
    if (entries.length === 1 && !entries[0].elsewhere && !quickTrouble()) void openSavedQuick(entries[0].record.contextId);
    else openSavedTimersDialog('quick');
});
$('home-session-open').addEventListener('click', () => {
    if (savedEvent?.warning) openSavedTimersDialog('event', copy[language][savedEvent.warning === 'clock' ? 'clockError' : 'savedEventError']);
    else if (savedEvent) void openSavedEvent();
    else if (legacyEvents().length) openLegacyRecoveryDialog(legacyEvents()[0]);
});
$('saved-timers-list').addEventListener('click', event => {
    const { savedAction: action, savedId: contextId } = event.target.closest('button')?.dataset ?? {};
    if (action === 'open') void openSavedQuick(contextId);
    else if (action === 'discard') {
        const shown = shownTimers.get(contextId);
        if (window.confirm(copy[language].savedDiscardConfirm)) void discardSavedQuick(contextId, shown);
    }
});
function discardSavedQuick(contextId, shown) {
    return withSavedTimer(async () => {
        savedDialog.message = '';
        try { await recovery.discard(contextId, shown); }
        catch (cause) {
            if (savedDialog) savedDialog.message = cause.message === 'CONTEXT_ACTIVE' ? recoveryCopy[language].active
                : cause.message === 'RECORD_CHANGED' ? copy[language].savedChanged : recoveryCopy[language].error;
        }
        await refreshHomeTimers();
    });
}
$('saved-timers-unreadable').addEventListener('click', () => {
    if (window.confirm(copy[language].savedDiscardUnreadableConfirm)) void withSavedTimer(async () => {
        savedDialog.message = '';
        try { await recovery.discardUnreadable(); }
        catch { if (savedDialog) savedDialog.message = recoveryCopy[language].error; }
        await refreshHomeTimers();
    });
});
// The event arrives late: a dialog that was reopened meanwhile keeps its content.
$('saved-timers-dialog').addEventListener('close', () => { if (!$('saved-timers-dialog').open) { savedDialog = null; savedDialogSignature = ''; } });
// Other tabs announce their changes through storage; a closed tab only becomes visible on return.
window.addEventListener('storage', event => {
    if (homeVisible() && (event.key === null || event.key === EDITOR_STORAGE_KEY || event.key.startsWith(RUNTIME_PREFIX))) void refreshHomeTimers();
});
for (const [target, type] of [[window, 'focus'], [window, 'pageshow'], [document, 'visibilitychange']]) {
    target.addEventListener(type, () => { if (homeVisible() && !document.hidden) void refreshHomeTimers(); });
}
// A running timer can expire while Home is open. Display only.
setInterval(() => { if (!document.hidden) renderHomeTimers(); }, 1000);

function openLegacyRecoveryDialog(record) {
    legacyRecoveryRecord = record;
    $('legacy-recovery-title').textContent = copy[language].legacyRecoveryHeading;
    $('legacy-recovery-message').textContent = copy[language].legacyRecoveryBody;
    $('legacy-recovery-keep').textContent = copy[language].legacyRecoveryKeep;
    $('legacy-recovery-discard').textContent = copy[language].legacyRecoveryDiscard;
    const dialog = $('legacy-recovery-dialog');
    if (!dialog.open) dialog.showModal();
    $('legacy-recovery-keep').focus({ preventScroll: true });
}
$('legacy-recovery-discard').addEventListener('click', async () => {
    const record = legacyRecoveryRecord;
    $('legacy-recovery-discard').disabled = true;
    try {
        await recovery.discard(record.contextId, record);
        $('legacy-recovery-dialog').close();
        await refreshHomeTimers();
        $('home-session').focus({ preventScroll: true });
    } catch (error) {
        $('legacy-recovery-dialog').close();
        await refreshHomeTimers();
        openSavedTimersDialog('event', error.message === 'CONTEXT_ACTIVE' ? recoveryCopy[language].active : recoveryCopy[language].error);
    } finally { $('legacy-recovery-discard').disabled = false; }
});
$('native-recheck').addEventListener('click', async () => {
    const result = await continueNativeExecutionExit();
    if (result.status === 'exited') $('home-heading').focus({ preventScroll: true });
    else { render(); $('recovery-feedback').focus({ preventScroll: true }); }
});
const planner = createNativeEditorWorkspace({
    root: $('planner'),
    plannerService: editorPlannerService,
    readNavigationWorkspace,
    plannedExecutionService: editorPlannedExecutionService,
    launchService: editorLaunchService,
    importService: editorImportService,
    templateRecovery: editorTemplateDraftRecovery,
    eventRecovery: editorEventDraftRecovery,
    language,
    onClose: ({ focus } = {}) => {
        navigationRevision += 1;
        plannerOpen = false;
        document.body.classList.remove('planner-open');
        $('planner').hidden = true;
        if (focus === 'home') installHomeState();
        updatePresentation();
        $(focus === 'home' ? 'home-heading' : focus === 'timer' ? 'primary' : 'menu-toggle').focus({ preventScroll: true });
        refreshReturningPicker();
    },
    onRequest: requestNativeWorkspaceAction,
    onRecheck: recheckNativeWorkspaceAction,
    onRecord: record => {
        if (pickerOpen && record && record.revision !== pickerWorkspace?.revision) pickerNeedsRefresh = true;
        if (!nativeRuntime) return;
        if (record === null) { blockNativeRuntime(); render(); return; }
        if (nativeRuntime.pending || nativeRuntime.blocked || nativeExit) throw new Error('nativeRuntimeBusy');
        try { installNativeRecord(record); }
        catch (error) { blockNativeRuntime(); render(); throw error; }
    },
});
/* The Workspace owns its close guard; the App owns only surrounding navigation. */
function closePublicWorkspace() {
    if (!planner.close()) return false;
    navigationRevision += 1;
    plannerOpen = false;
    document.body.classList.remove('planner-open');
    $('planner').hidden = true;
    updatePresentation();
    $('menu-toggle').focus({ preventScroll: true });
    return true;
}
function installHomeState() {
    if (nativeRuntime || nativeExit) throw new Error('nativeRuntimeBusy');
    if (mode === 'quick' && timer) quickDurationMs = timer.durationMs;
    recovery.save(null);
    mode = 'quick'; run = null; timer = createTimer(quickDurationMs); pickerOpen = false;
    homeOpen = true; stopwatchOpen = false; limitExceeded = false;
    setMenuOpen(false);
}
function hasCurrentTimerProgress() {
    return Boolean(timer && (mode === 'session' ? hasSessionProgress(run, timer) : timer.status !== 'READY'));
}
async function openHome() {
    if (nativeExit || nativeRuntime || pickerBusy || pickerPending) {
        render();
        (pickerPending ? $('picker-recheck') : $('recovery-feedback')).focus({ preventScroll: true });
        return;
    }
    dispatch({ type: 'TICK' });
    if (hasCurrentTimerProgress() && !window.confirm(copy[language].switchConfirm)) return;
    if (plannerOpen && !closePublicWorkspace()) return;
    navigationRevision += 1;
    installHomeState();
    const exiting = exitPresentationForWorkspace();
    if (exiting) await exiting;
    updatePresentation();
    $('home-heading').focus({ preventScroll: true });
}
// Same guards and confirmation as Home: an Event run blocks navigation, and
// leaving a started Quick Timer needs the usual confirmation. Nothing is written to the timer records
// beyond what leaving to Home already does.
async function openStopwatch() {
    if (nativeExit || nativeRuntime || pickerBusy || pickerPending) {
        render();
        (pickerPending ? $('picker-recheck') : $('recovery-feedback')).focus({ preventScroll: true });
        return;
    }
    dispatch({ type: 'TICK' });
    if (hasCurrentTimerProgress() && !window.confirm(copy[language].switchConfirm)) return;
    if (plannerOpen && !closePublicWorkspace()) return;
    navigationRevision += 1;
    installHomeState();
    stopwatchOpen = true;
    const exiting = exitPresentationForWorkspace();
    if (exiting) await exiting;
    updatePresentation();
    stopwatchView.focusHeading();
}
const landscape = matchMedia('(orientation: landscape)');
const coarsePointer = matchMedia('(any-pointer: coarse)');
function isSmartphone() {
    // Screen dimensions distinguish phones from tablet split views; viewport size alone cannot.
    const shortSide = Math.min(screen.width, screen.height);
    return coarsePointer.matches && shortSide > 0 && shortSide < 600;
}

function updateClockView() {
    const available = isSmartphone() && landscape.matches && !homeOpen && !plannerOpen && !pickerOpen && !facilitatorPanel?.open;
    if (!available) clockOnly = false;
    document.body.classList.toggle('clock-only', clockOnly);
    const button = $('clock-view-toggle');
    button.hidden = !available;
    button.setAttribute('aria-label', copy[language][clockOnly ? 'clockControls' : 'clockOnly']);
    button.setAttribute('aria-pressed', String(clockOnly));
    if (!available && document.activeElement === button) {
        (!plannerOpen && !pickerOpen && !$('primary').hidden ? $('primary') : $('menu-toggle')).focus({ preventScroll: true });
    }
}

function setClockOnly(active) {
    clockOnly = active;
    if (active) setMenuOpen(false);
    updateClockView();
    if (!$('clock-view-toggle').hidden) $('clock-view-toggle').focus({ preventScroll: true });
}

function setMenuOpen(open, restoreFocus = false) {
    applicationHeader.setOpen(open, restoreFocus);
}

function updatePresentation() {
    const phone = isSmartphone();
    if (phone && (expanded || document.fullscreenElement)) {
        fullscreenRequestId += 1;
        fullscreenRequested = false;
        expanded = false;
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
    const roomPresentation = !phone && (Boolean(document.fullscreenElement) || expanded);
    document.body.dataset.device = phone ? 'smartphone' : 'desktop-tablet';
    $('fullscreen').hidden = phone || homeOpen || plannerOpen || pickerOpen;
    if (phone && document.activeElement === $('fullscreen')) $('menu-toggle').focus({ preventScroll: true });
    document.body.classList.toggle('presentation', !homeOpen && !plannerOpen && !pickerOpen && (roomPresentation || (phone && landscape.matches)));
    document.body.classList.toggle('room-presentation', roomPresentation);
    render();
}

async function toggleFullscreen() {
    if (isSmartphone() || plannerOpen || pickerOpen) return;
    const requestId = ++fullscreenRequestId;
    if (document.fullscreenElement) {
        fullscreenRequested = false;
        await document.exitFullscreen().catch(() => {});
    } else if (expanded) {
        fullscreenRequested = false;
        expanded = false;
    } else {
        fullscreenRequested = true;
        let timeout;
        try {
            if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) throw new Error('Fullscreen unavailable');
            const request = document.documentElement.requestFullscreen();
            // Some browsers expose the API but never settle its request.
            request.then(() => {
                if (requestId === fullscreenRequestId && document.fullscreenElement && fullscreenRequested) { expanded = false; updatePresentation(); }
            }, () => {});
            const entered = await Promise.race([
                request.then(() => true),
                new Promise(resolve => { timeout = setTimeout(() => resolve(false), 1200); }),
            ]);
            if (requestId !== fullscreenRequestId) return;
            expanded = !entered && !document.fullscreenElement;
        } catch {
            if (requestId === fullscreenRequestId) expanded = true;
        } finally {
            clearTimeout(timeout);
        }
    }
    if (requestId !== fullscreenRequestId) return;
    updatePresentation();
    $('fullscreen').focus({ preventScroll: true });
}

function activeNativeExecution() {
    return nativeRuntime?.record.executions.find(entry => entry.execution.lifecycle === 'active')?.execution ?? null;
}
function activeBinding(record) {
    const valid = validateEditorStoreRecord(record);
    const runtime = valid.activeRuntime;
    if (!runtime) throw new Error('invalidActiveRuntimeBinding');
    const entry = valid.executions.find(item => item.execution.id === runtime.executionId);
    if (!entry || entry.execution.lifecycle !== 'active'
        || entry.execution.runtimeRevision !== runtime.runtimeRevision
        || (entry.execution.attempt?.id ?? null) !== runtime.attemptId
        || (entry.execution.attempt !== null && entry.execution.attempt.runtimeRunId !== runtime.run.runId)) {
        throw new Error('invalidActiveRuntimeBinding');
    }
    return { record: valid, execution: entry.execution, runtime };
}
function blockNativeRuntime() {
    if (nativeRuntime) nativeRuntime.blocked = true;
    recoveryFeedback = 'NATIVE_RUNTIME_ERROR';
}
function installNativeRecordWithAuthority(record, confirmedSessionAction = false) {
    if (nativeExit) throw new Error('nativeExitPending');
    if (!nativeRuntime || !editorActiveLock.held) throw new Error('invalidActiveRuntimeBinding');
    const next = activeBinding(record);
    const current = activeBinding(nativeRuntime.record);
    const attemptChanged = next.runtime.attemptId !== current.runtime.attemptId;
    if (next.execution.id !== current.execution.id
        || (attemptChanged && !isFirstStartTransitionInRecord(current.record, next.record))
        || next.runtime.run.runId !== current.runtime.run.runId) throw new Error('invalidActiveRuntimeBinding');
    if (next.record.revision < current.record.revision) {
        if (next.execution.revision > current.execution.revision
            || next.runtime.runtimeRevision > current.runtime.runtimeRevision) throw new Error('nativeRecordConflict');
        return { status: 'stale' };
    }
    if (next.record.revision === current.record.revision) {
        if (JSON.stringify(next.record) !== JSON.stringify(current.record)) throw new Error('nativeRecordConflict');
        return { status: 'unchanged' };
    }
    if (next.execution.revision < current.execution.revision
        || next.runtime.runtimeRevision < current.runtime.runtimeRevision) throw new Error('nativeRecordConflict');
    if (next.runtime.runtimeRevision === current.runtime.runtimeRevision) {
        if (JSON.stringify(next.runtime) !== JSON.stringify(current.runtime)) {
            if (!confirmedSessionAction) throw new Error('nativeRecordConflict');
        } else {
            nativeRuntime.record = structuredClone(next.record);
            mode = 'session'; pickerOpen = false;
            return { status: 'record' };
        }
    }
    if (next.runtime.savedAt < current.runtime.savedAt) throw new Error('nativeRecordConflict');
    nativeRuntime.record = structuredClone(next.record);
    run = structuredClone(next.runtime.run);
    timer = structuredClone(next.runtime.clock);
    mode = 'session'; pickerOpen = false;
    return { status: 'runtime' };
}

export function installNativeRecord(record) {
    return installNativeRecordWithAuthority(record);
}

function installConfirmedSessionAction(record, sourceRecord, options) {
    const expected = applyStartedSessionActionInRecord(sourceRecord, options);
    if (JSON.stringify(record) !== JSON.stringify(expected)) throw new Error('nativeRecordConflict');
    return installNativeRecordWithAuthority(record, true);
}

export async function enterNativeRecord(record) {
    if (nativeExit || nativeRuntime) throw new Error('nativeEntryPending');
    if (!editorActiveLock.held) throw new Error('activeLockRequired');
    const next = activeBinding(record);
    // The lifecycle write is already authoritative. Local handoff must never
    // repeat it; remove only this tab's current Quick recovery association.
    if (mode === 'quick' && timer) quickDurationMs = timer.durationMs;
    const recoveryCleared = recovery.save(null);
    recovery.close();
    recovery = inactiveRecovery;
    nativeRuntime = { record: structuredClone(next.record), pending: false, blocked: false };
    run = structuredClone(next.runtime.run);
    timer = structuredClone(next.runtime.clock);
    // An event that kept running shows its real time at once, not the time of its last write.
    if (['RUNNING', 'FINISHED'].includes(timer.status)) ({ run, clock: timer } = transitionSession(run, timer, { type: 'TICK' }, Date.now()));
    mode = 'session'; pickerOpen = false; homeOpen = false; limitExceeded = false;
    navigationRevision += 1;
    recoveryFeedback = recoveryCleared ? '' : 'NATIVE_HANDOFF_ERROR';
    setMenuOpen(false);
    updatePresentation();
    return { status: 'entered', executionId: next.execution.id };
}

function matchesNativeExit(exit) {
    const runtime = nativeRuntime?.record.activeRuntime;
    return nativeRuntime === exit.owner && runtime?.executionId === exit.executionId
        && runtime.attemptId === exit.attemptId && runtime.run.runId === exit.runtimeRunId
        && runtime.runtimeRevision === exit.runtimeRevision && run?.runId === exit.runtimeRunId;
}

async function finishNativeExit(exit) {
    try {
        if (!exit.detached) {
            if (!matchesNativeExit(exit) || !editorActiveLock.held) throw new Error('nativeExitIdentity');
            // Re-read under the existing Store lock before giving up local authority.
            const current = await editorWriter.read();
            if (!matchesNativeExit(exit) || !editorActiveLock.held) throw new Error('nativeExitIdentity');
            const selected = record => record.executions.find(entry => entry.execution.id === exit.executionId) ?? null;
            if (current.activeRuntime !== null
                || JSON.stringify(selected(current)) !== JSON.stringify(selected(exit.confirmed))) {
                throw new Error('nativeExitConflict');
            }
            nativeRuntime = null;
            run = null;
            timer = createTimer(quickDurationMs);
            pickerOpen = false;
            exit.detached = true;
        }
        if (!exit.released) {
            if (editorActiveLock.held) await editorActiveLock.release();
            if (editorActiveLock.held) throw new Error('activeLockRequired');
            exit.released = true;
        }
        recovery.close();
        recovery = await createAppRecovery(true);
        if (recovery.error) throw new Error('RECOVERY_UNAVAILABLE');
        mode = 'quick';
        limitExceeded = false;
        navigationRevision += 1;
        recoveryFeedback = '';
        nativeExit = null;
        homeOpen = true;
        render();
        return { status: 'exited', persisted: true };
    } catch (error) {
        // Persistence is final. A cleanup retry may never repeat the lifecycle write.
        recoveryFeedback = 'NATIVE_HANDOFF_ERROR';
        render();
        return { status: 'handoffFailed', persisted: true, code: error.message };
    }
}

// Native lifecycle entry points keep the confirmed Store record authoritative.
export async function exitNativeExecution(options) {
    if (nativeExit || nativeRuntime?.pending || nativeRuntime?.blocked) return { status: 'error', code: 'nativeExitPending' };
    const execution = activeNativeExecution();
    const runtime = nativeRuntime?.record.activeRuntime;
    const methods = { suspend: 'suspendActive', retainPlan: 'retainExecutionPlan', discard: 'discardExecution', complete: 'completeExecution' };
    if (!execution || !runtime || !options || !Object.hasOwn(methods, options.intent)
        || options.executionId !== execution.id || options.attemptId !== runtime.attemptId
        || options.runtimeRunId !== runtime.run.runId || run?.runId !== runtime.run.runId
        || !editorActiveLock.held || plannerOpen) return { status: 'error', code: 'nativeExitIdentity' };
    let notes;
    try { notes = structuredClone(options.workshopNotes); }
    catch { return { status: 'error', code: 'invalidNotes' }; }
    const exit = nativeExit = {
        owner: nativeRuntime, executionId: execution.id, attemptId: runtime.attemptId,
        runtimeRunId: runtime.run.runId, runtimeRevision: runtime.runtimeRevision,
        confirmed: null, detached: false, released: false, busy: true,
    };
    render();
    try {
        const common = { executionId: execution.id, expectedAggregateRevision: nativeRuntime.record.revision,
            expectedExecutionRevision: execution.revision, expectedRuntimeRevision: execution.runtimeRevision,
            expectedAttemptId: runtime.attemptId, expectedRunId: runtime.run.runId };
        const args = options.intent === 'suspend'
            ? { ...common, suspendedAt: Date.now(), workshopNotes: notes }
            : { ...common, expectedLifecycle: 'active', ...(options.intent === 'complete'
                ? { completedAt: Date.now(), workshopNotes: notes } : {}) };
        exit.confirmed = await editorBridge[methods[options.intent]](args);
        return await finishNativeExit(exit);
    } catch (error) {
        if (error.message === 'lockRequest') {
            recoveryFeedback = 'NATIVE_EXIT_UNCERTAIN'; render();
            // The request can fail before its callback or after persistence.
            // Let the Bridge distinguish those cases without retrying a write.
            try {
                const result = await editorBridge.reconcilePendingOperation();
                if (result.outcome === 'target') {
                    exit.confirmed = result.record;
                    return await finishNativeExit(exit);
                }
                if (result.outcome !== 'source') return { status: 'uncertain', persisted: null, code: 'conflict' };
            } catch (cause) {
                if (cause.message !== 'noPendingOperation') return { status: 'uncertain', persisted: null, code: cause.message };
            }
            nativeExit = null; recoveryFeedback = ''; render();
            return { status: 'error', persisted: false, code: 'lockRequest' };
        }
        if (['storageUnconfirmed', 'storageReadback'].includes(error.message)) {
            recoveryFeedback = 'NATIVE_EXIT_UNCERTAIN';
            render();
            return { status: 'uncertain', persisted: null, code: error.message };
        }
        nativeExit = null;
        if (error.message === 'CLOCK_ANOMALY') recoveryFeedback = 'CLOCK_ANOMALY';
        render();
        return { status: 'error', persisted: false, code: error.message };
    } finally { exit.busy = false; }
}

export async function continueNativeExecutionExit() {
    const exit = nativeExit;
    if (!exit || exit.busy) return { status: 'error', code: 'nativeExitPending' };
    exit.busy = true;
    try {
        if (!exit.confirmed) {
            if (!matchesNativeExit(exit)) return { status: 'uncertain', code: 'nativeExitIdentity' };
            const result = await editorBridge.reconcilePendingOperation();
            if (result.outcome === 'source') {
                nativeExit = null; recoveryFeedback = ''; render();
                return { status: 'source', persisted: false };
            }
            if (result.outcome !== 'target') return { status: 'uncertain', persisted: null, code: 'conflict' };
            exit.confirmed = result.record;
        }
        return await finishNativeExit(exit);
    } catch (error) {
        return { status: 'uncertain', persisted: null, code: error.message };
    } finally { exit.busy = false; }
}
async function persistNativeAction(action, occurredAt) {
    if (!nativeRuntime || nativeRuntime.pending || nativeRuntime.blocked) return;
    if (!editorActiveLock.held) { blockNativeRuntime(); render(); return; }
    nativeRuntime.pending = true;
    render();
    try {
        const execution = activeNativeExecution();
        if (!execution) throw new Error('executionNotFound');
        const common = {
            executionId: execution.id,
            expectedAggregateRevision: nativeRuntime.record.revision,
            expectedExecutionRevision: execution.revision,
            expectedRuntimeRevision: execution.runtimeRevision,
        };
        let record;
        if (action.type === 'PRIMARY' && execution.attempt === null) {
            const current = transitionSession(run, timer, { type: 'TICK' }, occurredAt);
            if (current.clock.status !== 'READY') throw new Error('invalidSessionAction');
            record = await editorBridge.startReady({
                ...common,
                attemptId: crypto.randomUUID(),
                startedAt: occurredAt,
            });
        } else {
            if (execution.attempt === null) throw new Error('invalidAttempt');
            const current = transitionSession(run, timer, { type: 'TICK' }, occurredAt);
            let actionType = action.type;
            if (actionType === 'NEXT' && current.run.currentIndex !== run.currentIndex) {
                // The deadline passed before this click was handled and already ended the displayed phase.
                run = current.run; timer = current.clock;
                return;
            }
            if (actionType === 'PRIMARY') {
                actionType = current.clock.status === 'READY' ? 'START'
                    : ['RUNNING', 'FINISHED'].includes(current.clock.status) ? 'PAUSE' : 'RESUME';
            }
            const sessionAction = {
                ...common,
                expectedAttemptId: execution.attempt.id,
                expectedRunId: execution.attempt.runtimeRunId,
                actionType,
                occurredAt,
            };
            const sourceRecord = structuredClone(nativeRuntime.record);
            record = await editorBridge.applySessionAction(sessionAction);
            installConfirmedSessionAction(record, sourceRecord, sessionAction);
        }
        if (action.type === 'PRIMARY' && execution.attempt === null) installNativeRecord(record);
        recoveryFeedback = '';
    } catch {
        blockNativeRuntime();
    } finally {
        nativeRuntime.pending = false;
        render();
    }
}
function dispatchNative(action) {
    if (!nativeRuntime) return;
    if (nativeExit && (action.type !== 'TICK' || nativeExit.confirmed)) return;
    if (!editorActiveLock.held) {
        blockNativeRuntime();
        render();
        return;
    }
    if (action.type === 'TICK') {
        const before = { run, clock: timer };
        const current = transitionSession(run, timer, action, Date.now());
        run = current.run; timer = current.clock;
        signalExpiry(before);
        render();
        return;
    }
    if (action.type === 'STOP_WORKSHOP') {
        recoveryFeedback = 'NATIVE_RUNTIME_ERROR';
        render();
        return;
    }
    return persistNativeAction(action, Date.now());
}
function dispatch(action) {
    if (homeOpen && action.type === 'TICK') return;
    if (nativeExit && !nativeRuntime) return;
    if (action.type !== 'TICK') endSignal();
    if (nativeRuntime) return dispatchNative(action);
    const before = { run: mode === 'session' ? run : null, clock: timer };
    if (mode === 'session' && run) {
        const next = transitionSession(run, timer, action, Date.now());
        run = next.run; timer = next.clock;
        recovery.save(timer, action.type, run, quickDurationMs);
    } else if (timer) {
        timer = transition(timer, action, Date.now());
        recovery.save(timer, action.type);
    }
    if (action.type === 'TICK') signalExpiry(before);
    render();
}
function pickerSelection(value) {
    const [kind] = value.split(':', 1);
    const id = value.slice(kind.length + 1);
    const entity = kind === 'template'
        ? pickerWorkspace?.templates.find(item => item.id === id)
        : pickerWorkspace?.executions.find(item => item.execution.id === id && item.execution.lifecycle === kind);
    const plan = kind === 'template' ? entity?.plan : kind === 'planned' ? entity?.execution.currentPlan : null;
    return { kind, id, entity, plan, reason: plan ? startEligibilityReason(plan) : null };
}
function renderPicker() {
    const t = copy[language];
    const select = $('session-template');
    const selected = select.value;
    select.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = ''; placeholder.textContent = t.chooseTemplate; select.append(placeholder);
    const groups = [
        ['template', t.templateEntity, pickerWorkspace?.templates ?? [], item => item.plan.name],
        ['planned', t.plannedEntity, pickerWorkspace?.executions.filter(item => item.execution.lifecycle === 'planned') ?? [], item => item.execution.currentPlan.name],
        ['active', t.activeEntity, pickerWorkspace?.executions.filter(item => item.execution.lifecycle === 'active') ?? [], item => item.execution.currentPlan.name],
        ['suspended', t.suspendedEntity, pickerWorkspace?.executions.filter(item => item.execution.lifecycle === 'suspended') ?? [], item => item.execution.currentPlan.name],
        ['completed', t.completedEntity, pickerWorkspace?.executions.filter(item => item.execution.lifecycle === 'completed') ?? [], item => item.execution.currentPlan.name],
    ];
    for (const [kind, label, entries, name] of groups) {
        if (!entries.length) continue;
        const group = document.createElement('optgroup'); group.label = label;
        for (const entry of entries) {
            const entity = kind === 'template' ? entry : entry.execution;
            const option = document.createElement('option'); option.value = `${kind}:${entity.id}`;
            option.textContent = name(entry); group.append(option);
        }
        select.append(group);
    }
    select.value = selected;
    select.disabled = pickerBusy || pickerPending !== null;
    const { kind: selectedKind, entity, plan, reason } = pickerSelection(select.value);
    $('prepare-session').disabled = !entity || pickerBusy || pickerPending !== null;
    $('prepare-session').textContent = reason !== null ? selectedKind === 'template' ? t.editTemplate : t.editPlanned
        : selectedKind === 'template' ? t.launchTemplate
        : selectedKind === 'planned' ? t.activateExecution
            : selectedKind === 'suspended' ? t.resumeExecution
                : selectedKind === 'active' ? t.openActive
                    : selectedKind === 'completed' ? t.openArchive : t.prepare;
    $('picker-recheck').hidden = pickerPending === null;
    $('picker-recheck').disabled = pickerBusy;
    $('picker-recheck').textContent = recoveryCopy[language].recheck;
    $('session-picker-note').hidden = reason !== null;
    select.setAttribute('aria-describedby', reason === null ? 'session-picker-note' : 'session-feedback');
    $('session-feedback').textContent = reason === null ? t[pickerMessage] || '' : startUnavailableMessage(language, reason, plan);
}
function loadNativeWorkspace() {
    const expectedNavigationRevision = navigationRevision;
    if (pickerLoad?.revision === expectedNavigationRevision) return pickerLoad.promise;
    const isCurrent = () => expectedNavigationRevision === navigationRevision && pickerOpen && !plannerOpen;
    pickerNeedsRefresh = true;
    const promise = readNavigationWorkspace(isCurrent).catch(() => null).then(result => {
        if (!isCurrent()) return false;
        pickerNeedsRefresh = false;
        pickerWorkspace = result?.status === 'success' ? result.workspace : null;
        pickerMessage = !pickerWorkspace ? 'loadTemplatesError'
            : pickerWorkspace.templates.length || pickerWorkspace.executions.length ? '' : 'emptyTemplates';
        render();
        return true;
    }).finally(() => {
        if (pickerLoad?.promise === promise) pickerLoad = null;
    });
    pickerLoad = { revision: expectedNavigationRevision, promise };
    return promise;
}

function refreshReturningPicker() {
    if (pickerOpen && !plannerOpen && pickerNeedsRefresh) void loadNativeWorkspace();
}

const nativeActionError = code => ({ status: 'error', error: {
    type: ['conflict', 'activeExecutionExists', 'lockBusy'].includes(code) ? 'conflict' : 'unexpected', code,
} });

async function approveNativeEntry() {
    if (nativeExit || nativeRuntime) return false;
    dispatch({ type: 'TICK' });
    const progress = timer && timer.status !== 'READY';
    return !progress || window.confirm(copy[language].replaceQuickConfirm);
}

async function releaseUninstalledActiveLock() {
    if (!nativeRuntime && editorActiveLock.held) await editorActiveLock.release();
}

async function acceptActivation(result) {
    if (result.status === 'ready') {
        await enterNativeRecord(result.record);
        return { status: 'entered' };
    }
    if (result.status === 'uncertain') {
        return { status: 'uncertain', ticket: {
            kind: 'activation', executionId: result.executionId, runtimeRunId: result.runtimeRunId,
        } };
    }
    await releaseUninstalledActiveLock();
    return result.status === 'partial' ? { status: 'partial' } : nativeActionError(result.error?.code ?? 'nativeActionFailed');
}

// Only one event can be in the Timer. An open one that this tab does not show is suspended with its
// progress before another event starts, and only after confirmation.
async function suspendOpenEvent(record) {
    const open = record.activeRuntime === null ? null
        : record.executions.find(entry => entry.execution.id === record.activeRuntime.executionId)?.execution;
    if (!open) return { status: 'ready', record };
    if (!window.confirm(copy[language].replaceEventConfirm(open.currentPlan.name))) return { status: 'cancelled' };
    const adopted = await editorBridge.adoptPersistedActive({ observedAt: Date.now() });
    if (adopted.outcome !== 'adopted' || adopted.record.revision !== record.revision) {
        await releaseUninstalledActiveLock(); return nativeActionError('conflict');
    }
    const execution = adopted.record.executions.find(entry => entry.execution.id === open.id).execution;
    try {
        const suspended = await editorBridge.suspendActive({
            executionId: execution.id, expectedAggregateRevision: adopted.record.revision,
            expectedExecutionRevision: execution.revision, expectedRuntimeRevision: execution.runtimeRevision,
            expectedAttemptId: adopted.record.activeRuntime.attemptId, expectedRunId: adopted.record.activeRuntime.run.runId,
            suspendedAt: Date.now(), workshopNotes: structuredClone(execution.workshopNotes),
        });
        await releaseUninstalledActiveLock();
        return { status: 'ready', record: suspended };
    } catch (error) {
        if (['storageUnconfirmed', 'storageReadback', 'lockRequest'].includes(error.message)) {
            return { status: 'uncertain', ticket: { kind: 'lifecycle', action: 'suspendOpen', executionId: execution.id } };
        }
        throw error;
    }
}

async function requestNativeWorkspaceAction({ kind, record, entity }) {
    try {
        if (kind === 'launchTemplate' || kind === 'activateExecution') {
            const plan = kind === 'launchTemplate' ? entity.plan : entity.execution.currentPlan;
            const reason = startEligibilityReason(plan);
            if (reason !== null) return { status: 'error', error: { type: 'validation', code: reason } };
        }
        if (kind === 'launchTemplate') {
            if (!await approveNativeEntry()) return { status: 'cancelled' };
            const room = await suspendOpenEvent(record);
            if (room.status !== 'ready') return room;
            record = room.record;
            const result = await editorLaunchService.launchTemplateToReady({
                templateId: entity.id, expectedAggregateRevision: record.revision,
            });
            if (result.status === 'uncertain' && result.stage === 'planning') {
                return { status: 'uncertain', ticket: {
                    kind: 'planObservation', executionId: result.executionId,
                    sourceTemplateId: entity.id, expectedPlan: structuredClone(entity.plan),
                } };
            }
            if (result.status === 'partial') {
                await releaseUninstalledActiveLock(); return { status: 'partial', record: result.plannedRecord };
            }
            return acceptActivation(result.status === 'uncertain' ? result.activation : result);
        }
        if (kind === 'activateExecution') {
            if (!await approveNativeEntry()) return { status: 'cancelled' };
            const room = await suspendOpenEvent(record);
            if (room.status !== 'ready') return room;
            record = room.record;
            const execution = entity.execution;
            return acceptActivation(await editorLaunchService.activatePlanned({
                executionId: execution.id,
                expectedAggregateRevision: record.revision,
                expectedExecutionRevision: execution.revision,
                expectedRuntimeRevision: execution.runtimeRevision,
            }));
        }
        if (kind === 'resumeExecution') {
            if (!await approveNativeEntry()) return { status: 'cancelled' };
            const room = await suspendOpenEvent(record);
            if (room.status !== 'ready') return room;
            record = room.record;
            const execution = entity.execution;
            const options = {
                executionId: execution.id,
                expectedAggregateRevision: record.revision,
                expectedExecutionRevision: execution.revision,
                expectedRuntimeRevision: execution.runtimeRevision,
                expectedAttemptId: execution.attempt?.id ?? null,
                expectedRunId: execution.attempt?.runtimeRunId ?? null,
                resumedAt: Date.now(),
                ...(execution.attempt === null ? { runtimeRunId: crypto.randomUUID() } : {}),
            };
            try {
                const resumed = await editorBridge.resumeSuspended(options);
                await enterNativeRecord(resumed);
                return { status: 'entered' };
            } catch (error) {
                if (['storageUnconfirmed', 'storageReadback', 'lockRequestUnconfirmed'].includes(error.message)) {
                    return { status: 'uncertain', ticket: { kind: 'resume', executionId: execution.id } };
                }
                await releaseUninstalledActiveLock();
                return nativeActionError(error.message);
            }
        }
        if (kind === 'showActive') {
            if (nativeRuntime && activeNativeExecution()?.id === entity.execution.id) return { status: 'entered' };
            if (nativeRuntime) return nativeActionError('activeExecutionExists');
            if (!await approveNativeEntry()) return { status: 'cancelled' };
            const adopted = await editorBridge.adoptPersistedActive({ observedAt: Date.now() });
            if (adopted.outcome !== 'adopted' || adopted.runtime.executionId !== entity.execution.id) {
                await releaseUninstalledActiveLock();
                return nativeActionError('invalidActiveRuntimeBinding');
            }
            await enterNativeRecord(adopted.record);
            return { status: 'entered' };
        }
        if (['retainPlan', 'discardExecution', 'completeExecution'].includes(kind)) {
            if (mode === 'quick' && hasCurrentTimerProgress()
                && !window.confirm(copy[language].switchConfirm)) return { status: 'cancelled' };
            const execution = entity.execution;
            const common = {
                executionId: execution.id, expectedLifecycle: 'suspended',
                expectedAggregateRevision: record.revision,
                expectedExecutionRevision: execution.revision,
                expectedRuntimeRevision: execution.runtimeRevision,
                expectedAttemptId: execution.attempt?.id ?? null,
                expectedRunId: execution.attempt?.runtimeRunId ?? null,
            };
            const method = kind === 'retainPlan' ? 'retainExecutionPlan'
                : kind === 'discardExecution' ? 'discardExecution' : 'completeExecution';
            const options = kind === 'completeExecution'
                ? { ...common, completedAt: Date.now(), workshopNotes: structuredClone(execution.workshopNotes) }
                : common;
            try {
                const confirmed = await editorBridge[method](options);
                return { status: nativeRuntime ? 'success' : 'home', record: confirmed };
            } catch (error) {
                if (['storageUnconfirmed', 'storageReadback', 'lockRequest'].includes(error.message)) {
                    return { status: 'uncertain', ticket: { kind: 'lifecycle', action: kind, executionId: execution.id } };
                }
                return nativeActionError(error.message);
            }
        }
        return nativeActionError('invalidAction');
    } catch (error) {
        await releaseUninstalledActiveLock();
        return nativeActionError(error.message);
    }
}

async function recheckNativeWorkspaceAction(ticket) {
    try {
        if (ticket.kind === 'planObservation') {
            const observed = await editorLaunchService.observeExecution(ticket.executionId);
            const execution = observed.execution;
            const exact = observed.status === 'observed' && observed.lifecycle === 'planned'
                && execution.revision === 1 && execution.runtimeRevision === 0
                && execution.source?.kind === 'template' && execution.source.id === ticket.sourceTemplateId
                && execution.attempt === null
                && JSON.stringify(execution.currentPlan) === JSON.stringify(ticket.expectedPlan)
                && JSON.stringify(execution.workshopNotes) === JSON.stringify({ rundown: '', phases: [] });
            return exact ? { status: 'partial', record: observed.record } : { status: 'uncertain', ticket };
        }
        if (ticket.kind === 'activation') {
            const result = await editorLaunchService.reconcilePendingActivation({
                executionId: ticket.executionId, runtimeRunId: ticket.runtimeRunId,
            });
            if (result.status === 'ready') {
                await enterNativeRecord(result.record); return { status: 'entered' };
            }
            if (result.status === 'partial') {
                await releaseUninstalledActiveLock(); return { status: 'source', record: result.record };
            }
            return { status: 'uncertain', ticket };
        }
        if (['resume', 'lifecycle'].includes(ticket.kind)) {
            const result = await editorBridge.reconcilePendingOperation();
            if (result.outcome === 'conflict') return { status: 'uncertain', ticket };
            if (ticket.action === 'suspendOpen') {
                // Either way nothing was started; the refreshed list shows what is stored.
                await releaseUninstalledActiveLock();
                return { status: 'source', record: result.record };
            }
            if (result.outcome === 'source') {
                if (ticket.kind === 'resume') await releaseUninstalledActiveLock();
                return { status: 'source', record: result.record };
            }
            if (ticket.kind === 'resume') {
                await enterNativeRecord(result.record); return { status: 'entered' };
            }
            return { status: nativeRuntime ? 'confirmed' : 'home', record: result.record };
        }
        return nativeActionError('invalidPendingOperation');
    } catch (error) {
        return { status: 'uncertain', ticket, error: { type: 'unexpected', code: error.message } };
    }
}
function exitPresentationForWorkspace() {
    fullscreenRequestId += 1;
    fullscreenRequested = false;
    expanded = false;
    return document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : null;
}
async function switchMode(nextMode) {
    if (nativeExit || pickerBusy || pickerPending) {
        render(); $('picker-recheck').focus({ preventScroll: true }); return;
    }
    if (nativeRuntime && nextMode !== 'session') {
        recoveryFeedback = 'NATIVE_RUNTIME_ERROR'; render();
        $('recovery-feedback').focus({ preventScroll: true });
        return;
    }
    dispatch({ type: 'TICK' });
    if (nextMode === mode) {
        if (plannerOpen && !closePublicWorkspace()) { dispatch({ type: 'TICK' }); return; }
        homeOpen = false;
        setMenuOpen(false); updatePresentation();
        (pickerOpen ? $('session-picker-heading') : $('primary')).focus({ preventScroll: true });
        refreshReturningPicker();
        return;
    }
    const hasProgress = timer && (mode === 'session' ? hasSessionProgress(run, timer) : timer.status !== 'READY');
    const confirmation = mode === 'session' ? copy[language].switchToQuickConfirm : copy[language].switchToSessionConfirm;
    if (hasProgress && !window.confirm(confirmation)) { dispatch({ type: 'TICK' }); return; }
    if (plannerOpen && !closePublicWorkspace()) { dispatch({ type: 'TICK' }); return; }
    navigationRevision += 1;
    const switchingRevision = navigationRevision;
    if (mode === 'quick') quickDurationMs = timer.durationMs;
    mode = nextMode; run = null; homeOpen = false; limitExceeded = false;
    recovery.save(null);
    pickerOpen = nextMode === 'session';
    timer = pickerOpen ? null : createTimer(quickDurationMs);
    if (pickerOpen) {
        const loading = loadNativeWorkspace();
        if (development) await loading;
        if (navigationRevision !== switchingRevision) return;
    }
    setMenuOpen(false);
    const exiting = exitPresentationForWorkspace();
    if (exiting) await exiting;
    if (navigationRevision !== switchingRevision) return;
    updatePresentation();
    (pickerOpen ? $('session-picker-heading') : $('primary')).focus({ preventScroll: true });
}
// One serialized write per note action: Store writes share nativeRuntime.pending with
// timer actions, so aggregate revisions never race. Timer state is never touched.
async function saveFacilitatorNotes(mutate) {
    // A timer write normally settles within milliseconds; wait briefly instead of failing at once.
    for (let attempt = 0; attempt < 40 && nativeRuntime?.pending; attempt++) await new Promise(done => setTimeout(done, 50));
    const owner = nativeRuntime;
    if (!owner || owner.pending || owner.blocked || nativeExit || !editorActiveLock.held) return { status: 'error' };
    const execution = activeNativeExecution();
    const runtime = owner.record.activeRuntime;
    if (!execution || !runtime) return { status: 'error' };
    let workshopNotes;
    try { workshopNotes = mutate(structuredClone(execution.workshopNotes), execution.currentPlan); }
    catch { return { status: 'error' }; }
    owner.pending = true;
    render();
    try {
        const draft = {
            executionId: execution.id, expectedLifecycle: 'active',
            expectedAggregateRevision: owner.record.revision,
            expectedExecutionRevision: execution.revision,
            expectedRuntimeRevision: execution.runtimeRevision,
            expectedAttemptId: execution.attempt?.id ?? null,
            expectedRunId: runtime.run.runId,
            workshopNotes,
        };
        let result = await workshopNotesService.saveDraft(draft);
        if (result.status === 'uncertain') {
            // Read back once without writing; an unresolved outcome stops further writes.
            const checked = await workshopNotesService.reconcileSave(result.reconciliation);
            if (checked.status === 'absent') return { status: 'error' };
            if (checked.status !== 'confirmed') { blockNativeRuntime(); return { status: 'uncertain' }; }
            result = checked;
        } else if (result.status !== 'success') return { status: 'error' };
        if (nativeRuntime !== owner) return { status: 'uncertain' };
        try { installNativeRecord(result.record); }
        catch { blockNativeRuntime(); return { status: 'uncertain' }; }
        return { status: 'saved' };
    } catch {
        return { status: 'error' };
    } finally {
        owner.pending = false;
        render();
    }
}
const SIDE_PANEL_MIN_WIDTH = 760;
function facilitatorLayout() {
    if (!facilitatorPanel?.open) return 'closed';
    return !isSmartphone() && innerWidth >= SIDE_PANEL_MIN_WIDTH ? 'side' : 'overlay';
}
function renderFacilitatorPanel() {
    const execution = nativeRuntime ? activeNativeExecution() : null;
    facilitatorPanel.update(execution && run && timer ? {
        available: Boolean(!nativeExit && mode === 'session' && !homeOpen && !plannerOpen && !pickerOpen && !clockOnly),
        execution, run,
        readout: { time: $('time').textContent, status: $('status').textContent, visualState: $('time').dataset.visualState },
    } : null, language);
    const layout = facilitatorLayout();
    document.body.dataset.facilitator = layout;
    document.body.dataset.facilitatorWidth = facilitatorPanel.width;
    // The full-viewport Panel is modal for pointer and keyboard; the timer keeps running.
    const covered = layout === 'overlay';
    for (const node of [document.querySelector('header'), $('preferences-menu'), $('runtime-recovery'), document.querySelector('main'), document.querySelector('.bottom-dock'), document.querySelector('footer')]) {
        if (node && node.inert !== covered) node.inert = covered;
    }
}
// The disc is derived from the same clock as the digits. Reduced motion steps once per second.
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
function currentDisc() {
    return discState(timer, timeBudget(timer).totalMs, { wholeSeconds: calmMotion.matches, hourScale: true });
}
function renderTimeView() {
    const disc = timeView === 'disc';
    document.body.classList.toggle('disc-view', disc);
    const label = copy[language][disc ? 'showDigits' : 'showDisc'];
    if ($('time-view').title !== label) {
        $('time-view').title = label;
        $('time-view').setAttribute('aria-label', label);
        $('time-view-icon').setAttribute('d', disc ? 'M3 7h18v10H3ZM7 10v4M11 10v4M14 10.5v.1M14 13.5v.1M17 10v4' : 'M12 3a9 9 0 1 0 9 9h-9ZM15 3.5A9 9 0 0 1 20.5 9H15Z');
    }
    if (!disc) return;
    if (!discView) {
        discView = createDiscView(document);
        $('time').before(discView.element);
    }
    discView.update(currentDisc());
}
$('time-view').addEventListener('click', () => {
    timeView = timeView === 'disc' ? 'digits' : 'disc';
    savePreference('easyTimerTimeView', timeView);
    dispatch({ type: 'TICK' });
    render();
});
// Signals react to a time that runs out by itself. Any timer action ends a running signal.
let signalPreferences = parseSignalPreferences(readStoredSignals());
let signal = null, signalId = 0, signalTimeout = null;
const signalSound = createSignalSound({ onChange: () => { if (!restoringView) render(); } });
function readStoredSignals() {
    try { return localStorage.getItem(SIGNALS_KEY); } catch { return null; }
}
function endSignal() {
    signalSound.hush();
    clearTimeout(signalTimeout); signal = null;
}
function signalExpiry(before) {
    const kind = expirySignal(before, { clock: timer, run: mode === 'session' ? run : null });
    if (!kind || !signalWanted(signalPreferences, kind)) return;
    if (signalPreferences.audio) signalSound.play(signalPreferences.sound, signalPreferences.volume);
    if (!signalPreferences.visual) return;
    signal = { kind, id: ++signalId };
    clearTimeout(signalTimeout);
    signalTimeout = setTimeout(() => { signal = null; render(); }, SIGNAL_MS);
}
function renderSignals() {
    if (signal && (homeOpen || pickerOpen || !timer)) endSignal();
    showSignal($('signal'), signal);
    markSignalText($('current-phase'), signal, signal?.kind === 'phase-next');
    markSignalText($('status'), signal, signal?.kind !== 'phase-next');
    $('signals-summary').textContent = signalSummary(signalPreferences, language);
    // Browsers keep sound off until the first click after a reload. Ask once instead of staying silent.
    $('sound-unlock').hidden = !(signalPreferences.audio && signalSound.supported && !signalSound.ready && !signalSound.unlocking && timer?.status === 'RUNNING');
}
const renderSignalDialog = bindSignalDialog({
    dialog: $('signals-dialog'), sound: signalSound, getPreferences: () => signalPreferences,
    setPreferences: next => {
        signalPreferences = next;
        savePreference(SIGNALS_KEY, JSON.stringify(next));
        if (!next.visual) { clearTimeout(signalTimeout); signal = null; }
        render();
    },
});
$('open-signals').hidden = false;
$('open-signals').addEventListener('click', () => {
    setMenuOpen(false, true);
    renderSignalDialog();
    $('signals-dialog').showModal();
});
for (const type of ['click', 'keydown']) document.addEventListener(type, () => { if (signalPreferences.audio) signalSound.unlock(); }, true);
window.addEventListener('storage', event => {
    if (event.key !== SIGNALS_KEY && event.key !== null) return;
    signalPreferences = parseSignalPreferences(readStoredSignals());
    renderSignalDialog(); render();
});
// The Audience View gets display fields only. The stored Event also contains notes, which stay here.
function audienceSnapshot() {
    const shown = timer && !homeOpen && !pickerOpen && !nativeExit?.confirmed;
    return {
        theme, language, timeView,
        signals: signalPreferences.visual ? { quick: signalPreferences.quick, phase: signalPreferences.phase, event: signalPreferences.event } : null,
        timer: shown ? audienceTimer(timer, mode === 'session' ? run : null) : null,
    };
}
function nanoToken() {
    return [mode, run?.runId ?? '', activeNativeExecution()?.id ?? '', navigationRevision,
        $('primary').dataset.action ?? '', run?.currentIndex ?? '', run?.stage ?? ''].join('|');
}
// One more minute is as valid just after the expiry as just before it, so this token leaves out the
// primary action: a click that meets the end of the timebox still counts.
const NANO_EXTENSION_MS = 60000;
function nanoExtendToken() {
    return ['extend', mode, navigationRevision].join('|');
}
// Nano displays the main view's already-derived state, so labels and eligibility stay identical.
function nanoSnapshot() {
    if (!timer || homeOpen || pickerOpen || nativeExit?.confirmed) return { active: false, theme };
    const t = copy[language];
    const session = mode === 'session' && run;
    const reachable = !plannerOpen && !document.querySelector('dialog[open]');
    const control = (button, label, icon) => ({
        hidden: button.hidden || !reachable, disabled: button.disabled, action: button.dataset.action ?? null,
        label, ariaLabel: button.getAttribute('aria-label'), icon,
    });
    const phase = session && run.stage !== 'COMPLETED' ? run.phases[run.currentIndex].title : null;
    return {
        active: true, theme, mode, token: nanoToken(),
        context: session ? phase ?? t.workshopComplete : t.countdown,
        contextTitle: session ? `${run.name} · ${phase ?? t.workshopComplete}` : t.countdown,
        time: $('time').textContent, timeLabel: $('time').getAttribute('aria-label') ?? $('time').textContent,
        visualState: $('time').dataset.visualState, status: $('status').textContent,
        disc: timeView === 'disc' ? currentDisc() : null, signal,
        primary: control($('primary'), $('primary-label').textContent, $('primary-icon').getAttribute('d')),
        extend: session || timer.status === 'READY' ? null : {
            hidden: !reachable, disabled: Boolean(adjustmentError(timer, NANO_EXTENSION_MS)), action: null,
            label: '+1 min', ariaLabel: t.addTime(NANO_EXTENSION_MS / 1000), token: nanoExtendToken(),
        },
        next: session ? control($('next'), $('next-label').textContent, $('next-icon').getAttribute('d')) : null,
    };
}
function renderCompanions() {
    if (facilitatorPanel) renderFacilitatorPanel();
    if (nanoView) {
        $('nano-view').hidden = !nanoView.supported || isSmartphone();
        nanoView.update(nanoSnapshot(), language);
    }
    renderSignals();
    if (audienceHost) {
        $('audience-view').hidden = !audienceHost.supported || isSmartphone();
        audienceHost.update(language);
        $('audience-chip').hidden = !audienceHost.isOpen;
    }
}
// Nano commands run the main control's handler only if the state they were shown for still holds.
function nanoCommand(kind, token) {
    dispatch({ type: 'TICK' });
    render();
    if (!nanoView?.isOpen || token !== (kind === 'extend' ? nanoExtendToken() : nanoToken()) || homeOpen || pickerOpen || plannerOpen || document.querySelector('dialog[open]')) return;
    if (kind === 'extend') {
        if (timer?.status !== 'READY') adjustQuickTimer(NANO_EXTENSION_MS);
        return;
    }
    const button = $(kind === 'next' ? 'next' : 'primary');
    if (button.hidden || button.disabled) return;
    if (kind === 'next') activateNext(false); else activatePrimary();
}
function tickRunning() {
    if (timer && ['RUNNING', 'FINISHED'].includes(timer.status)) dispatch({ type: 'TICK' });
}
function render() {
    renderMain();
    renderCompanions();
}
function renderMain() {
    rememberView();
    if (!homeOpen && !nativeRuntime && !nativeExit) recovery.save(timer, null, mode === 'session' ? run : null, quickDurationMs);
    renderRecovery();
    const t = copy[language];
    const session = mode === 'session' && run;
    development?.updateAccount?.({ language, fullscreen: Boolean(document.fullscreenElement) || expanded, mobileLandscape: isSmartphone() && landscape.matches, clockOnly,
        canChange: () => planner.canChangeAccount(), closeMenu: () => setMenuOpen(false),
        openSetup: () => openEditor(),
    });
    document.body.dataset.mode = homeOpen ? 'home' : mode;
    document.body.classList.toggle('home-open', homeOpen);
    document.body.classList.toggle('picker-open', pickerOpen);
    if (!homeOpen) stopwatchOpen = false;
    $('home-view').hidden = !homeOpen || plannerOpen || stopwatchOpen;
    $('stopwatch-view').hidden = !homeOpen || plannerOpen || !stopwatchOpen;
    if (homeOpen && stopwatchOpen && !plannerOpen) stopwatchView.show(); else stopwatchView.hide();
    renderStopwatchTile();
    if (homeVisible()) { renderHomeTimers(); if (!homeWasVisible && !restoringView) void refreshHomeTimers(); }
    homeWasVisible = homeVisible();
    $('timer-view').hidden = homeOpen;
    $('session-picker').hidden = !pickerOpen || plannerOpen;
    if (homeOpen && !stopwatchOpen) $('open-home').setAttribute('aria-current', 'page');
    else $('open-home').removeAttribute('aria-current');
    $('open-quick').setAttribute('aria-pressed', String(!homeOpen && mode === 'quick'));
    $('open-session').setAttribute('aria-pressed', String(!homeOpen && mode === 'session'));
    $('open-stopwatch').setAttribute('aria-pressed', String(homeOpen && stopwatchOpen));
    $('open-stopwatch').disabled = Boolean(nativeRuntime || nativeExit || pickerBusy || pickerPending);
    $('home-stopwatch').disabled = $('open-stopwatch').disabled;
    $('open-home').disabled = Boolean(nativeRuntime || nativeExit || pickerBusy || pickerPending);
    applicationHeader.setBrandActive(!nativeRuntime && !nativeExit);
    $('open-quick').disabled = Boolean(nativeRuntime || nativeExit || pickerBusy || pickerPending);
    $('open-session').disabled = Boolean(nativeExit);
    $('open-planner').disabled = Boolean(nativeExit || pickerBusy || pickerPending);
    $('export-rundown').hidden = true;
    if (!session) { $('export-feedback').hidden = true; $('export-feedback').textContent = ''; }
    else if (!$('export-feedback').hidden) $('export-feedback').textContent = t.exportFailed;
    $('session-context').hidden = !session;
    planner.setLanguage(language);
    $('planner').setAttribute('aria-label', t.planner);
    const fullscreen = Boolean(document.fullscreenElement);
    const fullscreenLabel = fullscreen ? t.exitFullscreen : expanded ? t.exitExpanded : document.fullscreenEnabled ? t.fullscreen : t.expand;
    $('fullscreen').title = fullscreenLabel;
    $('fullscreen').setAttribute('aria-label', fullscreenLabel);
    $('fullscreen').setAttribute('aria-pressed', String(fullscreen || expanded));
    const menuLabel = t[applicationHeader.open ? 'closeMenu' : 'openMenu'];
    $('menu-toggle').setAttribute('aria-label', menuLabel);
    $('menu-toggle').title = menuLabel;
    const { totalMs, plannedMs, adjustmentMs } = timer ? timeBudget(timer) : { totalMs: 1, plannedMs: 0, adjustmentMs: 0 };
    $('time').dataset.visualState = timer ? timeVisualState(timer, totalMs) : 'NORMAL';
    const remaining = timer ? totalMs > 0 ? Math.max(0, Math.min(1, timer.remainingMs / totalMs)) : 0 : 1;
    const nativeUnavailable = Boolean(nativeExit || (nativeRuntime && (nativeRuntime.pending || nativeRuntime.blocked)));
    $('primary').disabled = nativeUnavailable || (mode === 'quick' && timer?.status === 'READY' && timer.durationMs === 0);
    $('progress').style.setProperty('--remaining', `${remaining * 100}%`);
    document.documentElement.lang = language;
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('[data-copy]').forEach(el => { el.textContent = t[el.dataset.copy]; });
    document.querySelectorAll('[data-home-language]').forEach(el => { el.hidden = el.lang !== language; });
    document.querySelector('.duration-config').hidden = mode !== 'quick' || timer?.status !== 'READY';
    document.querySelector('.duration-adjustments').hidden = mode !== 'quick' || timer?.status === 'READY';
    $('reset-timebox').disabled = mode !== 'quick' || timer?.status !== 'READY';
    $('reset-timebox').setAttribute('aria-label', t.resetTimebox);
    $('reset-timebox').title = t.resetTimebox;
    $('adjustment-heading').textContent = t[timer?.status === 'READY' ? 'addDuration' : timer?.status === 'FINISHED' ? 'extendBudget' : 'extendRemaining'];
    document.querySelectorAll('[data-label]').forEach(el => { el.setAttribute('aria-label', t[el.dataset.label]); });
    document.querySelectorAll('button[data-theme]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
        button.setAttribute('aria-label', t[button.dataset.theme]);
        button.title = t[button.dataset.theme];
    });
    document.querySelectorAll('[data-language]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.language === language));
        button.setAttribute('aria-label', t[button.dataset.language]);
        button.title = t[button.dataset.language];
    });
    applicationHeader.renderPreferences(language, theme);
    document.querySelectorAll('[data-preset]').forEach(button => {
        const minutes = Number(button.dataset.preset) / 60000;
        button.textContent = `+${minutes} min`;
        button.setAttribute('aria-label', t.preset(minutes));
        button.title = t.preset(minutes);
        button.disabled = mode !== 'quick' || timer?.status !== 'READY';
    });
    if (pickerOpen) renderPicker();
    if (homeOpen) {
        updateClockView();
        if (document.title !== 'easyTimer') document.title = 'easyTimer';
        document.querySelector('main').removeAttribute('aria-busy');
        return;
    }
    if (!timer) {
        updateClockView();
        if (document.title !== 'easyTimer') document.title = 'easyTimer';
        document.querySelector('main').removeAttribute('aria-busy');
        return;
    }
    $('heading').textContent = session ? t.session : t.countdown;
    if (session) {
        $('workshop-name').textContent = run.name;
        const phase = run.phases[run.currentIndex];
        const phaseTitle = run.stage === 'COMPLETED' ? t.workshopComplete : phase.title;
        if ($('current-phase').textContent !== phaseTitle) $('current-phase').textContent = phaseTitle;
        $('phase-number').textContent = run.stage === 'COMPLETED' ? t.workshopComplete : t.phaseCount(run.currentIndex + 1, run.phases.length);
        $('phase-number').hidden = run.stage === 'COMPLETED';
    }
    const time = formatTimerReadout(timer);
    if ($('time').textContent !== time) $('time').textContent = time;
    $('time').style.setProperty('--clock-width', `${Math.min(28, 140 / time.length)}cqw`);
    $('time').style.setProperty('--time-length', String(Math.max(5, time.length)));
    renderTimeView();
    const overtime = formatOvertime(timer.overtimeMs);
    const isOvertime = ['FINISHED', 'OVERTIME_PAUSED', 'OVERTIME_STOPPED'].includes(timer.status);
    const paused = ['PAUSED', 'OVERTIME_PAUSED'].includes(timer.status);
    const title = timer.status === 'READY' ? 'easyTimer' : `${isOvertime ? overtime : time}${paused ? ' ⏸' : ''} · easyTimer`;
    if (document.title !== title) document.title = title;
    const overtimeLabel = session ? t[run.stage === 'COMPLETED' ? 'finalOvertime' : 'phaseOvertime'] : t.overtime;
    $('time').setAttribute('aria-label', `${isOvertime ? overtimeLabel : session ? t.session : t.countdown}: ${time}`);
    const status = session && run.stage === 'COMPLETED'
        ? `${t.workshopComplete}${paused ? ` · ${t.PAUSED}` : timer.status === 'OVERTIME_STOPPED' ? ` · ${t.overtimeStopped}` : ''}`
        : session && timer.status === 'FINISHED' ? t.phaseExpired : t[timer.status];
    if ($('status').textContent !== status) $('status').textContent = status;
    const primary = session ? (['RUNNING', 'FINISHED'].includes(timer.status) ? 'pause' : paused ? 'resume' : 'start')
        : timer.status === 'RUNNING' ? 'pause' : timer.status === 'PAUSED' ? 'resume' : timer.status === 'FINISHED' ? 'newRun' : 'start';
    $('primary').dataset.action = primary;
    $('primary').hidden = timer.status === 'OVERTIME_STOPPED';
    $('primary-label').textContent = t[primary];
    $('primary-icon').setAttribute('d', primary === 'pause' ? 'M7 4v16M17 4v16' : 'm8 4 12 8-12 8Z');
    $('primary').title = t[primary];
    $('primary').setAttribute('aria-label', t[primary]);
    $('stop').hidden = session ? !hasSessionProgress(run, timer) : timer.status === 'READY';
    $('stop').disabled = nativeUnavailable;
    const stopLabel = session ? (nativeRuntime ? t.nativeExitHeading : t.stopWorkshop) : t.stop;
    $('stop').querySelector('.action-label').textContent = stopLabel;
    $('stop').setAttribute('aria-label', stopLabel);
    $('stop').title = stopLabel;
    const automatic = session && run.transitionMode === 'automatic';
    const upcoming = session && run.stage === 'PHASE' ? run.phases[run.currentIndex + 1] : null;
    // Automatic Events offer Next to leave a phase early; their last phase still ends by itself.
    const endsAutomatically = automatic && !upcoming;
    const nextHidden = !session || endsAutomatically || run.stage === 'COMPLETED';
    // An automatic change can remove the focused button; keep keyboard focus in the controls.
    if (nextHidden && session && document.activeElement === $('next')) $('primary').focus({ preventScroll: true });
    $('next').hidden = nextHidden;
    $('next').disabled = !session || endsAutomatically || run.stage === 'COMPLETED' || nativeUnavailable
        || Boolean(nativeRuntime && activeNativeExecution()?.attempt === null);
    const nextLabel = upcoming ? `${t.upNext}: ${upcoming.title}` : t.complete;
    $('next-label').textContent = upcoming ? t.upNext : t.complete;
    $('next-phase').textContent = upcoming ? upcoming.title : '';
    $('next-phase').hidden = !upcoming;
    $('next').setAttribute('aria-label', nextLabel); $('next').title = nextLabel;
    $('next-icon').setAttribute('d', upcoming ? 'M4 12h16m-6-6 6 6-6 6' : 'm4 12 5 5L20 6');
    $('automatic-preview').hidden = !endsAutomatically || run.stage === 'COMPLETED';
    $('automatic-next-label').textContent = t.endsAutomatically;
    $('stop-overtime').hidden = !session || run.stage !== 'COMPLETED' || timer.status === 'OVERTIME_STOPPED';
    $('stop-overtime').disabled = nativeUnavailable;
    $('stop-overtime').setAttribute('aria-label', t.stopOvertime); $('stop-overtime').title = t.stopOvertime;
    document.querySelectorAll('[data-adjustment]').forEach(button => button.setAttribute('aria-label', t.addTime(Number(button.dataset.adjustment) / 1000)));
    $('adjustment-shortcut').textContent = t.adjustmentShortcut;
    const budget = session ? formatTime(sessionRemaining(run, timer))
        : `${t.total} ${formatTime(totalMs)}${adjustmentMs ? ` · ${t.planned} ${formatTime(plannedMs)} ${adjustmentMs < 0 ? '−' : '+'} ${formatTime(Math.abs(adjustmentMs))}` : ''}`;
    $('workshop-remaining-label').hidden = !session;
    $('workshop-remaining-label').textContent = session ? t.workshopRemaining : '';
    if ($('time-budget-value').textContent !== budget) $('time-budget-value').textContent = budget;
    $('time-budget').setAttribute('aria-label', session ? `${t.workshopRemaining}: ${budget}` : budget);
    const help = limitExceeded ? t[limitExceeded] : '';
    if ($('help').textContent !== help) $('help').textContent = help;
    $('help').dataset.error = String(Boolean(limitExceeded));
    updateClockView();
    $('timer-view').style.removeProperty('visibility');
    document.querySelector('main').removeAttribute('aria-busy');
}

function activatePrimary() {
    if (mode === 'session') { if (run) dispatch({ type: 'PRIMARY' }); return; }
    limitExceeded = false;
    if (timer.status === 'RUNNING') dispatch({ type: 'PAUSE' });
    else if (timer.status === 'PAUSED') dispatch({ type: 'RESUME' });
    else dispatch({ type: 'START' });
}
$('primary').addEventListener('click', () => activatePrimary());
const stopWorkshopDialog = $('stop-workshop-dialog');
let stopWorkshopReturnFocus = null;
function openStopWorkshopDialog() {
    if (!run || stopWorkshopDialog.open) return;
    stopWorkshopReturnFocus = $('stop');
    $('stop-workshop-dialog-title').textContent = copy[language].stopWorkshop;
    $('stop-workshop-dialog-message').textContent = copy[language].stopWorkshopConfirm;
    $('stop-workshop-cancel').textContent = copy[language].cancel;
    $('stop-workshop-confirm').textContent = copy[language].stopWorkshop;
    stopWorkshopDialog.returnValue = 'cancel';
    stopWorkshopDialog.showModal();
    $('stop-workshop-cancel').focus({ preventScroll: true });
}
stopWorkshopDialog.addEventListener('close', () => {
    const confirmed = stopWorkshopDialog.returnValue === 'confirm';
    if (confirmed && mode === 'session' && run) {
        dispatch({ type: 'TICK' });
        dispatch({ type: 'STOP_WORKSHOP' });
        $('primary').focus({ preventScroll: true });
    } else {
        dispatch({ type: 'TICK' });
        const target = stopWorkshopReturnFocus?.hidden ? $('primary') : stopWorkshopReturnFocus;
        target?.focus({ preventScroll: true });
    }
    stopWorkshopReturnFocus = null;
});
const nativeLifecycleDialog = $('native-lifecycle-dialog');
function openNativeLifecycleDialog() {
    const execution = activeNativeExecution();
    if (!execution || nativeExit || nativeLifecycleDialog.open) return;
    const t = copy[language];
    $('native-lifecycle-title').textContent = t.nativeExitHeading;
    for (const [id, label, help] of [
        ['native-suspend', 'suspendExecution', 'suspendHelp'],
        ['native-retain', 'retainExecution', 'retainHelp'],
        ['native-discard', 'discardExecution', 'discardHelp'],
        ['native-complete', 'archiveExecution', 'archiveHelp'],
    ]) {
        $(id).textContent = t[label]; $(`${id}-help`).textContent = t[help];
    }
    $('native-lifecycle-cancel').textContent = t.cancel;
    $('native-complete').hidden = execution.attempt === null;
    $('native-complete-help').hidden = execution.attempt === null;
    nativeLifecycleDialog.showModal();
    $('native-lifecycle-cancel').focus({ preventScroll: true });
}
async function performNativeExit(intent) {
    const execution = activeNativeExecution();
    const runtime = nativeRuntime?.record.activeRuntime;
    if (!execution || !runtime) return;
    nativeLifecycleDialog.close();
    // Suspend and Archive keep every open Panel draft in the one lifecycle write;
    // Retain Plan and Discard remove occurrence notes, drafts included.
    const workshopNotes = ['suspend', 'complete'].includes(intent)
        ? facilitatorPanel.notesForExit(execution.workshopNotes, execution.currentPlan)
        : structuredClone(execution.workshopNotes);
    const result = await exitNativeExecution({
        intent, executionId: execution.id, attemptId: runtime.attemptId,
        runtimeRunId: runtime.run.runId, workshopNotes,
    });
    if (result.status === 'exited') $('home-heading').focus({ preventScroll: true });
    else { render(); $('recovery-feedback').focus({ preventScroll: true }); }
}
$('native-suspend').addEventListener('click', () => performNativeExit('suspend'));
$('native-retain').addEventListener('click', () => performNativeExit('retainPlan'));
$('native-discard').addEventListener('click', () => performNativeExit('discard'));
$('native-complete').addEventListener('click', () => performNativeExit('complete'));
$('stop').addEventListener('click', () => {
    if (nativeExit) return;
    if (mode === 'session') {
        if (nativeRuntime) { dispatch({ type: 'TICK' }); openNativeLifecycleDialog(); return; }
        dispatch({ type: 'TICK' });
        openStopWorkshopDialog();
        return;
    }
    const restoreFocus = document.activeElement === $('stop');
    limitExceeded = false;
    timer = transition(timer, { type: 'STOP' }, Date.now());
    render();
    if (restoreFocus) $('primary').focus({ preventScroll: true });
});
$('reset-timebox').addEventListener('click', () => {
    if (mode !== 'quick' || timer?.status !== 'READY') return;
    limitExceeded = false;
    dispatch({ type: 'CONFIGURE', durationMs: DEFAULT_QUICK_DURATION });
});
function adjustQuickTimer(amountMs) {
    if (mode !== 'quick' || !timer) return;
    limitExceeded = adjustmentError(timer, amountMs);
    dispatch({ type: 'ADJUST', amountMs });
}
document.querySelectorAll('[data-preset], [data-adjustment]').forEach(button => {
    const adjust = subtract => {
        if (mode !== 'quick' || !timer || (button.hasAttribute('data-preset') !== (timer.status === 'READY'))) return;
        adjustQuickTimer(Number(button.dataset.preset ?? button.dataset.adjustment) * (subtract ? -1 : 1));
    };
    button.setAttribute('aria-describedby', 'adjustment-shortcut');
    button.addEventListener('click', event => adjust(event.shiftKey));
    button.addEventListener('keydown', event => {
        if (event.shiftKey && ['Enter', ' '].includes(event.key)) {
            event.preventDefault();
            if (!event.repeat) adjust(true);
        }
    });
});
applicationHeader.bindPreferences(next => {
    language = next; savePreference('easyTimerLanguage', language); render();
}, next => {
    theme = next; savePreference('easyTimerTheme', theme); render();
});
$('open-home').addEventListener('click', () => openHome());
applicationHeader.bindBrand(() => openHome());
$('open-session').addEventListener('click', () => switchMode('session'));
$('open-quick').addEventListener('click', () => switchMode('quick'));
$('home-quick').addEventListener('click', () => switchMode('quick'));
$('home-session').addEventListener('click', () => switchMode('session'));
$('home-editor').addEventListener('click', () => openEditor());
$('home-stopwatch').addEventListener('click', () => openStopwatch());
$('open-stopwatch').addEventListener('click', () => openStopwatch());
$('picker-back').addEventListener('click', () => switchMode('quick'));
$('reload-templates').addEventListener('click', () => {
    if (!pickerOpen || plannerOpen || pickerBusy || pickerPending) return;
    void loadNativeWorkspace();
});
$('session-template').addEventListener('change', () => {
    renderPicker();
});
$('prepare-session').addEventListener('click', async () => {
    if (mode !== 'session' || !pickerOpen || plannerOpen) return;
    const { kind, id, entity, reason } = pickerSelection($('session-template').value);
    if (!kind || !id || !pickerWorkspace || pickerPending || pickerBusy) return;
    if (!entity) return;
    if (reason !== null) { await openEditor({ edit: { kind, id } }); return; }
    if (kind === 'completed') { await openEditor({ archiveId: id }); return; }
    pickerBusy = true; render();
    try {
        const action = { template: 'launchTemplate', planned: 'activateExecution', active: 'showActive', suspended: 'resumeExecution' }[kind];
        if (!action) throw new Error('missing');
        const result = await requestNativeWorkspaceAction({ kind: action, record: pickerWorkspace, entity });
        if (result.status === 'uncertain') { pickerPending = result.ticket; pickerMessage = 'nativeActionFailed'; render(); return; }
        if (result.status === 'cancelled') { pickerMessage = ''; render(); }
        else if (result.status !== 'entered') { await loadNativeWorkspace(); pickerMessage = result.status === 'partial' ? '' : result.error?.code === 'CLOCK_ANOMALY' ? 'clockError' : result.error?.code === 'lockBusy' ? 'eventElsewhere' : 'nativeActionFailed'; render(); }
        else $('primary').focus({ preventScroll: true });
    } catch { pickerMessage = 'loadTemplatesError'; render(); }
    finally { pickerBusy = false; if (pickerOpen) render(); }
});
$('picker-recheck').addEventListener('click', async () => {
    if (!pickerPending || pickerBusy) return;
    pickerBusy = true; render();
    try {
        const result = await recheckNativeWorkspaceAction(pickerPending);
        if (result.status === 'uncertain') { pickerPending = result.ticket; pickerMessage = 'nativeActionFailed'; return; }
        pickerPending = null;
        if (result.status !== 'entered') { await loadNativeWorkspace(); pickerMessage = ''; }
    } finally { pickerBusy = false; if (pickerOpen) render(); }
});
// A click aimed at a phase that is just expiring can arrive after the automatic change.
const AUTOMATIC_NEXT_GUARD_MS = 1000;
function activateNext(restoreFocus) {
    if (mode !== 'session' || !run || run.stage !== 'PHASE') return;
    const last = run.currentIndex === run.phases.length - 1;
    if (run.transitionMode === 'automatic') {
        if (last) return;
        const current = transitionSession(run, timer, { type: 'TICK' }, Date.now());
        if (current.run.currentIndex > 0 && current.clock.status === 'RUNNING'
            && current.clock.durationMs - current.clock.remainingMs < AUTOMATIC_NEXT_GUARD_MS) {
            dispatch({ type: 'TICK' });
            return;
        }
    }
    dispatch({ type: last ? 'COMPLETE' : 'NEXT' });
    if (restoreFocus) $('primary').focus({ preventScroll: true });
}
$('next').addEventListener('click', () => activateNext(true));
$('stop-overtime').addEventListener('click', async () => {
    if (mode !== 'session' || !run) return;
    const native = Boolean(nativeRuntime);
    await dispatch({ type: 'STOP_OVERTIME' });
    $(native ? isSmartphone() ? 'menu-toggle' : 'fullscreen' : 'stop').focus({ preventScroll: true });
});
async function openEditor(options = {}) {
    if (nativeExit || pickerBusy || pickerPending) {
        render(); $('picker-recheck').focus({ preventScroll: true }); return false;
    }
    if (!plannerOpen) navigationRevision += 1;
    const openingRevision = navigationRevision;
    setMenuOpen(false);
    // Navigation invalidates fullscreen requests; returning never restores them implicitly.
    plannerOpen = true;
    document.body.classList.add('planner-open');
    $('planner').hidden = false;
    const exiting = exitPresentationForWorkspace();
    updatePresentation();
    const opening = planner.open(options, exiting);
    if (exiting) {
        await exiting;
        if (plannerOpen && navigationRevision === openingRevision) updatePresentation();
    }
    const opened = await opening;
    return opened !== false && plannerOpen && navigationRevision === openingRevision;
}
$('open-planner').addEventListener('click', () => openEditor());
$('create-rundown').addEventListener('click', () => {
    if (mode === 'session' && pickerOpen && !plannerOpen) openEditor();
});
document.addEventListener('click', event => {
    // Consume the restoring click before hidden controls can become interactive again.
    if (clockOnly) {
        event.preventDefault(); event.stopImmediatePropagation();
        setClockOnly(false);
    } else if (event.target.closest('#clock-view-toggle')) {
        event.preventDefault(); event.stopImmediatePropagation();
        setClockOnly(true);
    }
}, true);
window.addEventListener('beforeunload', event => {
    if (nativeExit || pickerBusy || pickerPending || facilitatorPanel?.hasUnsavedDrafts()) { event.preventDefault(); event.returnValue = ''; }
});
// Callbacks only refresh the display; the deadline remains authoritative.
setInterval(tickRunning, 100);
document.addEventListener('visibilitychange', () => dispatch({ type: 'TICK' }));
// A tab keeps its Quick Timer as long as it is open. Leaving is noted at once; the hourly note covers a tab
// that the browser ends without an event.
window.addEventListener('pagehide', () => recovery.touch());
document.addEventListener('visibilitychange', () => { if (document.hidden) recovery.touch(); });
setInterval(() => recovery.touch(), 60 * 60 * 1000);
scheduleCleanup();
window.addEventListener('pageshow', () => dispatch({ type: 'TICK' }));
$('fullscreen').addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', () => {
    // A delayed native request must not reopen a view the user already exited.
    if (document.fullscreenElement && !fullscreenRequested) {
        document.exitFullscreen().catch(() => {});
    }
    if (!document.fullscreenElement) fullscreenRequested = false;
    updatePresentation();
});
landscape.addEventListener('change', updatePresentation);
coarsePointer.addEventListener('change', updatePresentation);
window.addEventListener('resize', updatePresentation);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && clockOnly) {
        event.preventDefault(); event.stopImmediatePropagation();
        setClockOnly(false);
        return;
    }
    if (event.key === 'Escape' && stopWorkshopDialog.open) return;
    if (event.key === 'Escape' && document.fullscreenElement) {
        fullscreenRequestId += 1;
        fullscreenRequested = false;
        document.exitFullscreen().catch(() => {});
    }
    if (event.key === 'Escape' && expanded) {
        fullscreenRequestId += 1;
        fullscreenRequested = false;
        expanded = false;
        updatePresentation();
        $('fullscreen').focus({ preventScroll: true });
    }
    if (event.key === 'Escape') setTimeout(updatePresentation, 0);
});
facilitatorPanel = createFacilitatorPanel({
    panel: $('facilitator-panel'), tab: $('facilitator-tab'), onSaveNotes: saveFacilitatorNotes,
    onOpenChange: () => { updateClockView(); render(); },
});
nanoView = createNanoView({ button: $('nano-view'), onCommand: nanoCommand, onTick: tickRunning, onClosed: () => render() });
audienceHost = createAudienceHost({
    button: $('audience-view'), getState: audienceSnapshot, onChange: () => { if (!restoringView) render(); },
    onBlocked: () => { limitExceeded = 'audienceBlocked'; render(); },
});
// Opening or closing any modal dialog changes Nano control eligibility without a timer change, so
// READY/PAUSED would otherwise keep stale controls. Presentation only: no dispatch, no write.
new MutationObserver(records => {
    if (nanoView.isOpen && records.some(entry => entry.target instanceof HTMLDialogElement)) nanoView.update(nanoSnapshot(), language);
}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
// View state never selects a recovery candidate or changes an accessible runtime.
const returnURL = new URL(location.href);
let informationIntent = null;
if (returnURL.searchParams.get('from') === 'information') {
    const intent = returnURL.searchParams.get('open');
    if (['home', 'quick', 'session', 'editor', 'stopwatch'].includes(intent)) informationIntent = intent;
    // Consume before any asynchronous view restoration or confirmation can run.
    returnURL.searchParams.delete('open');
    try {
        const origin = JSON.parse(sessionStorage.getItem(INFORMATION_ORIGIN_KEY));
        if (['home', 'quick', 'session', 'editor', 'stopwatch'].includes(origin?.view)) savedView = origin.view;
    } catch { /* Invalid/missing navigation metadata does not affect recovery. */ }
    returnURL.searchParams.delete('from');
    history.replaceState(null, '', returnURL);
}
try { sessionStorage.removeItem(INFORMATION_ORIGIN_KEY); } catch { /* Optional navigation metadata. */ }
// A reload stays where the visitor was. A new tab always starts on Home, including a duplicated tab, which
// inherits the other tab's view but can own neither its timer nor its event.
if (recovery.duplicate || eventTabFailed) savedView = 'home';
if (!nativeRuntime && !recovery.restored && (!savedView || savedView === 'home' || savedView === 'stopwatch')) {
    homeOpen = true;
    stopwatchOpen = savedView === 'stopwatch';
} else if (savedView === 'editor') {
    await openEditor();
} else if (!nativeRuntime && savedView === 'session' && mode !== 'session' && !recovery.restored) {
    // No accessible Run: restore the existing picker, never an empty Session screen.
    mode = 'session'; pickerOpen = true; timer = null;
    await loadNativeWorkspace();
}
if (homeVisible()) { await refreshHomeTimers(); homeWasVisible = true; }
restoringView = false;
updatePresentation();
audienceHost.start({ duplicate: Boolean(recovery.duplicate || eventTabFailed) });
if (informationIntent) {
    if (informationIntent === 'home') await openHome();
    else if (informationIntent === 'stopwatch') await openStopwatch();
    else if (informationIntent === 'editor') await openEditor();
    else await switchMode(informationIntent);
}

if ('serviceWorker' in navigator && !development) {
    const register = () => navigator.serviceWorker.register('service-worker.js').catch(() => {});
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
}
