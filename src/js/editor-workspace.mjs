import { RUNDOWN_CATEGORIES, startEligibilityReason, summarizePhaseDurations, validatePersistedPlan } from './editor-domain.mjs';
import { createNativePhaseFields } from './editor-phase-fields.mjs';
import {
    editNativePhaseDraft,
    editNativeTemplateDraft,
    insertNativeDraftPhase,
    normalizeDraftDuration,
    removeNativeDraftPhase,
    repositionNativeDraftPhase,
} from './editor-template-draft.mjs';
import { MAX_EDITOR_PORTABILITY_BYTES, individualExportFilename, serializeEditorExecution, serializeEditorTemplate } from './editor-portability.mjs';

const fail = code => { throw new Error(code); };
const copy = {
    en: {
        heading: 'Event Editor', internal: 'Event Templates are reusable plans. Each event has its own Rundown and is stored in this browser.', back: 'Back',
        templates: 'Event Templates', events: 'Events', library: 'Library', planned: 'Planned', active: 'Active in Timer',
        previousPage: 'Previous', nextPage: 'Next', pages: 'Pages', page: (current, total) => `Page ${current} of ${total}`,
        welcome: 'Make room for your next event', welcomeHint: 'Prepare a Rundown once, then use it for events of your own.',
        emptyTemplates: 'Your next event starts here', emptyTemplatesHint: 'Create a reusable Event Template or import one to get started.',
        emptyEvents: 'Ready for your next event?', emptyEventsHint: 'Choose an Event Template to plan an independent event or open it in the Timer.',
        localHint: 'Your Event Templates and events are stored locally in this browser.', import: 'Import',
        suspended: 'Suspended', completed: 'Completed', empty: 'No entries.',
        identity: 'ID', revision: 'Revision', edit: 'Edit', create: 'New Event Template',
        moreActions: 'More actions', noAdditionalActions: 'No additional actions currently available.',
        entryInfo: 'Entry information', entryInfoTooltip: 'Show details & metadata', closeInfo: 'Close information', runtimeRevision: 'Runtime revision',
        attemptStarted: 'Attempt started', builtinSource: 'Built-in source',
        phaseCount: count => `${count} phase${count === 1 ? '' : 's'}`,
        createExecution: 'Plan Event', launchTemplate: 'Start Event', startExecution: 'Start Event',
        startWithoutPhases: 'Add at least one phase before starting.',
        startWithoutTimeboxes: count => count === 1
            ? '1 timebox missing. Set it before starting.' : `Set the ${count} missing timeboxes before starting.`,
        missingTimeboxes: count => count === 1 ? '1 timebox missing.' : `${count} timeboxes missing.`,
        startUnavailable: 'This Rundown is not ready to start.',
        emptyAgenda: 'No phases yet.',
        resumeExecution: 'Resume in Timer', openTimer: 'Back to Timer', openArchive: 'View archive', exportTemplate: 'Export (JSON)',
        suspendedExport: 'You can continue the Event on another device, but this does not synchronize simultaneous use across devices. Changes on the other device do not affect the original Event.',
        retainPlan: 'Keep Rundown and reset progress', discardExecution: 'Discard Event', completeExecution: 'Complete Event',
        importReview: 'Review import', importConfirm: 'Import item', importCopy: 'Import as a copy', importCancel: 'Cancel import',
        importAnotherFile: 'Choose another file', importNext: 'Import another item', importFilename: 'Selected file',
        importTemplateType: 'Event Template', importEventType: 'Event', importNeverStarted: 'Not started', importStarted: 'Already started',
        importCollision: 'This name already exists. The copy will use the name shown above.',
        importReading: 'Reading file…', importReadError: 'The file could not be read. Choose it again or select another file.',
        importSize: 'This file is too large. Select an individual JSON file up to 10 MiB.',
        importUnsupported: 'This document type or version is not supported. Select one Event Template or an inactive Event, not a complete-data snapshot.',
        importActive: 'Active Events cannot be imported. Suspend the source Event before exporting it.',
        importConflict: 'The Library changed after preparation. Nothing was imported. Cancel or select the file again to review a new proposal.',
        importStorage: 'The import could not be saved. The reviewed item is retained; no automatic retry was made.',
        importUncertain: 'Import confirmation is uncertain. Keep this view open. Recheck only reads storage; importing again and cancellation are blocked.',
        importUnresolved: 'The saved data does not match either known state. The import remains pending. Recheck only reads; no retry or merge was made.',
        importAbsent: 'The import was not saved. You can explicitly confirm this reviewed item again or cancel.',
        clockError: 'The device clock is earlier than the saved Event history. Check the date and time, then try again. The Event and its progress are unchanged.',
        templateEditor: 'Edit Event Template', newTemplate: 'New Event Template', executionEditor: 'Edit planned event',
        newExecution: 'New planned event', templateEntity: 'Event Template draft', executionEntity: 'Independent event draft',
        name: 'Rundown name', category: 'Rundown category', transition: 'Phase transition',
        manual: 'Manual', automatic: 'Automatic', prepared: 'Event Information',
        phases: 'Phases', rundownHelp: 'Rundown: The planned sequence of activities within an event.', addPhase: 'Add phase',
        notes: 'Phase Information', resources: 'Resource links',
        resourceLabel: 'Link label', resourceUrl: 'HTTPS or HTTP URL', addResource: 'Add resource',
        resourceLabelRequired: 'Enter a link label.', resourceUrlRequired: 'Enter an HTTP or HTTPS URL.',
        resourceUrlInvalid: 'Enter a valid HTTP or HTTPS URL.',
        removeResource: 'Remove link', openResource: 'Open link in a new tab', earlier: 'Move earlier',
        later: 'Move later', removePhase: 'Remove phase', save: 'Save', cancel: 'Cancel',
        saveBack: 'Save & Back', libraryBack: 'Back to Library', discardBack: 'Discard changes & Back', unsaved: 'Unsaved changes', notSaved: 'Not yet saved', savedStatus: 'Saved',
        discardDraft: 'Discard this unsaved draft?',
        delete: 'Delete', deleteHeading: 'Delete Event Template?', deleteBody: 'This removes only the selected Event Template. Existing events remain independent.',
        keep: 'Keep Event Template', confirmDelete: 'Delete Event Template', recheck: 'Recheck without writing',
        loading: 'Loading the Event Editor…', saved: 'Saved.', deleted: 'Event Template deleted.', imported: 'Item imported.',
        cancelled: 'Unsaved changes discarded.', invalidFile: 'Choose a valid native JSON file containing one Event Template or inactive Event.',
        creationObserved: 'The event was created. Select Save again to persist the retained plan edits.',
        uncertain: 'The write acknowledgement is uncertain. Your complete draft is retained. Recheck reads storage without retrying the write. Cancel and competing changes remain unavailable.',
        unresolved: 'Storage differs from both known states. Your draft and operation remain retained; no merge or retry was performed. Recheck is the only available operation.',
        absent: 'The write is confirmed absent. Your draft is retained; saving again is an explicit new attempt.',
        conflict: 'The data changed elsewhere. Your complete draft is retained; reload or cancel instead of overwriting it.',
        validation: 'Correct the highlighted or invalid fields. Nothing was saved.',
        storage: 'Storage could not confirm the operation. Your draft is retained.',
        recoveryWarning: 'Draft recovery could not confirm this checkpoint. Keep this editor open; later changes will not be retried automatically.',
        recoveryHeading: 'Pick up where you left off', recoveryEmptyName: 'Unnamed draft',
        recoveryAttentionHeading: 'Review local drafts', recoveryMoreOptions: 'More options',
        recoveryIntro: 'Your local drafts are here so you can continue your work.',
        recoveryRestore: 'Continue editing', recoveryPendingAction: 'Review pending save', recoveryReview: 'Recovery details', recoveryExport: 'Export recovery JSON',
        recoveryDiscard: 'Discard local draft', recoveryRetry: 'Retry loading',
        recoveryRestorable: 'Continue with your changes. Save in the Editor when you are ready.',
        recoveryPending: 'Save confirmation is pending. Recheck reads storage without writing again.',
        recoveryConflict: 'The saved library changed. This draft is read-only and cannot overwrite it.',
        recoveryCorrupt: 'A local recovery entry could not be read. It was kept unchanged.',
        recoveryLoadFailed: 'Local recovery drafts could not be read. Nothing was deleted.',
        recoveryRestoreFailed: 'This local recovery draft could not be read for restoration. It was kept unchanged.',
        recoveryDiscardConfirm: name => `Discard the local recovery copy for “${name}”? This cannot be undone.`,
        recoveryDraftDiscardConfirm: 'Discard this unsaved draft and its local recovery copy? This cannot be undone.',
        recoveryDiscardFailed: 'The local recovery copy could not be discarded. It was kept for review.',
        recoveryCleanupFailed: 'Saved successfully. The separate local recovery copy could not be cleaned up and remains available for review.',
        recoveryCleanupUncertain: 'Saved. It could not be confirmed whether the local recovery copy was removed.',
        recoverySavedReloadFailed: 'Saved successfully, but the updated library could not be loaded. Retry loading; saving again is not required.',
        recoveryRetainedReloadFailed: 'The event was created and your plan edits remain retained. The library could not be loaded; retry loading, then select Save to persist the edits.',
        recoveryRetainedCleanupFailed: 'Your plan edits remain retained. The separate old recovery copy could not be cleaned up and remains available for review.',
        recoveryRetainedCleanupUncertain: 'Your plan edits remain retained. Removal of the separate old recovery copy could not be confirmed.',
        recoverySavedRetry: 'Retry saved result', recoveryDetails: 'Recovery details',
        recoverySavedAt: 'Last confirmed checkpoint', recoveryTimeUnavailable: 'Time unavailable', recoveryCreate: 'New Event Template', recoveryUpdate: 'Edited Event Template',
        unexpected: 'The operation failed. Your draft is retained.',
        readFailed: 'The Event Editor could not load saved data.',
        lifecycleInfo: 'Lifecycle actions are intentionally unavailable until the coordinated public cutover.',
        source: 'Source Event Template', noSource: 'No source Event Template', total: 'Total', minutes: 'min',
        archive: 'Completed archive', completedAt: 'Completed', reflection: 'Reflection', workshopNotes: 'Event Notes', phaseNotes: 'Phase Notes',
        lifecycleHeading: 'Confirm event action', keepExecution: 'Keep event',
        retainConfirm: 'Keep this event and its latest Rundown as Planned? Timer progress, results and Event and Phase Notes will be discarded.',
        discardConfirm: 'Delete this event, including its Rundown, progress, results and notes? Its source Event Template is unchanged.',
        completeConfirm: 'Complete this event and keep it in a read-only archive with its results and Event and Phase Notes?',
        uncategorized: 'Uncategorized', workshop: 'Workshop', meeting: 'Meeting', training: 'Training', conference: 'Conference',
        indicators: (notes, resources) => `${notes ? 'Prepared text' : 'No prepared text'} · ${resources} link${resources === 1 ? '' : 's'}`,
    },
    de: {
        heading: 'Event-Editor', internal: 'Event-Templates sind wiederverwendbare Pläne. Jedes Event hat einen eigenen Rundown und wird in diesem Browser gespeichert.', back: 'Zurück',
        templates: 'Event-Templates', events: 'Events', library: 'Bibliothek', planned: 'Geplant', active: 'Im Timer aktiv',
        previousPage: 'Zurück', nextPage: 'Weiter', pages: 'Seiten', page: (current, total) => `Seite ${current} von ${total}`,
        welcome: 'Platz für dein nächstes Event', welcomeHint: 'Bereite einen Rundown vor und verwende ihn für deine eigenen Events.',
        emptyTemplates: 'Hier beginnt dein nächstes Event', emptyTemplatesHint: 'Erstelle ein wiederverwendbares Event-Template oder importiere eines für den Anfang.',
        emptyEvents: 'Bereit für dein nächstes Event?', emptyEventsHint: 'Wähle ein Event-Template, um ein unabhängiges Event zu planen oder im Timer zu öffnen.',
        localHint: 'Deine Event-Templates und Events werden lokal in diesem Browser gespeichert.', import: 'Importieren',
        suspended: 'Unterbrochen', completed: 'Abgeschlossen', empty: 'Keine Einträge.',
        identity: 'ID', revision: 'Revision', edit: 'Bearbeiten', create: 'Neues Event-Template',
        moreActions: 'Weitere Aktionen', noAdditionalActions: 'Aktuell sind keine weiteren Aktionen verfügbar.',
        entryInfo: 'Informationen zum Eintrag', entryInfoTooltip: 'Details & Metadaten anzeigen', closeInfo: 'Informationen schließen', runtimeRevision: 'Laufzeitrevision',
        attemptStarted: 'Durchführung gestartet', builtinSource: 'Mitgelieferte Quelle',
        phaseCount: count => `${count} ${count === 1 ? 'Phase' : 'Phasen'}`,
        createExecution: 'Event planen', launchTemplate: 'Event starten', startExecution: 'Event starten',
        startWithoutPhases: 'Zum Starten mindestens eine Phase hinzufügen.',
        startWithoutTimeboxes: count => count === 1
            ? '1 Timebox fehlt. Vor dem Start festlegen.' : `Zum Starten die ${count} fehlenden Timeboxes festlegen.`,
        missingTimeboxes: count => count === 1 ? '1 Timebox fehlt.' : `${count} Timeboxes fehlen.`,
        startUnavailable: 'Dieser Rundown ist noch nicht startbereit.',
        emptyAgenda: 'Noch keine Phasen.',
        resumeExecution: 'Im Timer fortsetzen', openTimer: 'Zurück zum Timer', openArchive: 'Archiv ansehen', exportTemplate: 'Exportieren (JSON)',
        suspendedExport: 'Du kannst das Event auf einem anderen Gerät fortsetzen, jedoch nicht gleichzeitig auf mehreren Geräten synchronisiert durchführen. Änderungen auf dem anderen Gerät haben keinen Einfluss auf das ursprüngliche Event.',
        retainPlan: 'Rundown behalten und Fortschritt zurücksetzen', discardExecution: 'Event verwerfen', completeExecution: 'Event abschließen',
        importReview: 'Import prüfen', importConfirm: 'Element importieren', importCopy: 'Als Kopie importieren', importCancel: 'Import abbrechen',
        importAnotherFile: 'Andere Datei auswählen', importNext: 'Weiteres Element importieren', importFilename: 'Ausgewählte Datei',
        importTemplateType: 'Event-Template', importEventType: 'Event', importNeverStarted: 'Noch nicht gestartet', importStarted: 'Bereits gestartet',
        importCollision: 'Dieser Name ist bereits vorhanden. Die Kopie erhält den oben angezeigten Namen.',
        importReading: 'Datei wird gelesen…', importReadError: 'Die Datei konnte nicht gelesen werden. Erneut oder eine andere Datei auswählen.',
        importSize: 'Diese Datei ist zu groß. Eine einzelne JSON-Datei mit höchstens 10 MiB auswählen.',
        importUnsupported: 'Dieser Dokumenttyp oder diese Version wird nicht unterstützt. Ein Event-Template oder inaktives Event auswählen, keinen Gesamtdatenexport.',
        importActive: 'Aktive Events können nicht importiert werden. Das ursprüngliche Event vor dem Export unterbrechen.',
        importConflict: 'Die Bibliothek hat sich seit der Vorbereitung geändert. Nichts wurde importiert. Abbrechen oder die Datei erneut auswählen und den neuen Vorschlag prüfen.',
        importStorage: 'Der Import konnte nicht gespeichert werden. Das geprüfte Element bleibt erhalten; kein automatischer Wiederholungsversuch.',
        importUncertain: 'Die Importbestätigung ist unklar. Diese Ansicht geöffnet lassen. Erneutes Prüfen liest nur den Speicher; erneuter Import und Abbruch bleiben gesperrt.',
        importUnresolved: 'Die gespeicherten Daten entsprechen keinem bekannten Zustand. Der Import bleibt ausstehend. Erneutes Prüfen liest nur; kein Wiederholungsversuch und keine Zusammenführung.',
        importAbsent: 'Der Import wurde nicht gespeichert. Das geprüfte Element kann erneut ausdrücklich bestätigt oder der Import abgebrochen werden.',
        clockError: 'Die Gerätezeit liegt vor dem gespeicherten Eventverlauf. Datum und Uhrzeit prüfen und erneut versuchen. Event und Fortschritt bleiben unverändert.',
        templateEditor: 'Event-Template bearbeiten', newTemplate: 'Neues Event-Template', executionEditor: 'Geplantes Event bearbeiten',
        newExecution: 'Neues geplantes Event', templateEntity: 'Event-Template-Entwurf', executionEntity: 'Unabhängiger Event-Entwurf',
        name: 'Rundown-Name', category: 'Rundown-Kategorie', transition: 'Phasenwechsel',
        manual: 'Manuell', automatic: 'Automatisch', prepared: 'Event-Informationen',
        phases: 'Phasen', rundownHelp: 'Rundown: Der geplante zeitliche Ablauf eines Events.', addPhase: 'Phase hinzufügen',
        notes: 'Phasen-Informationen', resources: 'Ressourcenlinks',
        resourceLabel: 'Linkbezeichnung', resourceUrl: 'HTTPS- oder HTTP-URL', addResource: 'Ressource hinzufügen',
        resourceLabelRequired: 'Eine Linkbezeichnung eingeben.', resourceUrlRequired: 'Eine HTTP- oder HTTPS-URL eingeben.',
        resourceUrlInvalid: 'Eine gültige HTTP- oder HTTPS-URL eingeben.',
        removeResource: 'Link entfernen', openResource: 'Link in neuem Tab öffnen', earlier: 'Nach vorne',
        later: 'Nach hinten', removePhase: 'Phase entfernen', save: 'Speichern', cancel: 'Abbrechen',
        saveBack: 'Speichern & zurück', libraryBack: 'Zur Übersicht', discardBack: 'Änderungen verwerfen & zurück', unsaved: 'Ungespeicherte Änderungen', notSaved: 'Noch nicht gespeichert', savedStatus: 'Gespeichert',
        discardDraft: 'Diesen ungespeicherten Entwurf verwerfen?',
        delete: 'Löschen', deleteHeading: 'Event-Template löschen?', deleteBody: 'Nur das gewählte Event-Template wird gelöscht. Bestehende Events bleiben unabhängig.',
        keep: 'Event-Template behalten', confirmDelete: 'Event-Template löschen', recheck: 'Ohne Schreiben erneut prüfen',
        loading: 'Event-Editor wird geladen…', saved: 'Gespeichert.', deleted: 'Event-Template gelöscht.', imported: 'Element importiert.',
        cancelled: 'Ungespeicherte Änderungen verworfen.', invalidFile: 'Eine gültige native JSON-Datei mit einem Event-Template oder inaktiven Event auswählen.',
        creationObserved: 'Das Event wurde erstellt. Speichern erneut wählen, um die erhaltenen Planänderungen zu sichern.',
        uncertain: 'Die Schreibbestätigung ist unklar. Der vollständige Entwurf bleibt erhalten. Die erneute Prüfung liest nur und wiederholt den Schreibvorgang nicht. Abbruch und konkurrierende Änderungen bleiben gesperrt.',
        unresolved: 'Der Speicher entspricht keinem bekannten Zustand. Entwurf und Vorgang bleiben erhalten; es wurde weder zusammengeführt noch erneut geschrieben. Nur die erneute Prüfung bleibt verfügbar.',
        absent: 'Der Schreibvorgang ist nachweislich nicht erfolgt. Der Entwurf bleibt erhalten; erneutes Speichern ist ein neuer ausdrücklicher Versuch.',
        conflict: 'Die Daten wurden anderweitig geändert. Der vollständige Entwurf bleibt erhalten; neu laden oder abbrechen statt überschreiben.',
        validation: 'Ungültige Felder korrigieren. Es wurde nichts gespeichert.',
        storage: 'Der Speicher konnte den Vorgang nicht bestätigen. Der Entwurf bleibt erhalten.',
        recoveryWarning: 'Die Entwurfswiederherstellung konnte diesen Zwischenstand nicht bestätigen. Diesen Editor geöffnet lassen; weitere Änderungen werden nicht automatisch erneut gesichert.',
        recoveryHeading: 'Mach weiter, wo du aufgehört hast', recoveryEmptyName: 'Unbenannter Entwurf',
        recoveryAttentionHeading: 'Lokale Entwürfe prüfen', recoveryMoreOptions: 'Weitere Optionen',
        recoveryIntro: 'Deine lokalen Entwürfe sind da, damit du weiterarbeiten kannst.',
        recoveryRestore: 'Weiterbearbeiten', recoveryPendingAction: 'Ausstehendes Speichern prüfen', recoveryReview: 'Wiederherstellungsdetails', recoveryExport: 'Wiederherstellungs-JSON exportieren',
        recoveryDiscard: 'Lokalen Entwurf verwerfen', recoveryRetry: 'Laden erneut versuchen',
        recoveryRestorable: 'Arbeite mit deinen Änderungen weiter. Speichere im Editor, wenn du so weit bist.',
        recoveryPending: 'Die Speicherbestätigung steht aus. Die erneute Prüfung liest nur den Speicher und schreibt nicht erneut.',
        recoveryConflict: 'Die gespeicherte Bibliothek wurde geändert. Dieser Entwurf ist schreibgeschützt und kann sie nicht überschreiben.',
        recoveryCorrupt: 'Ein lokaler Wiederherstellungseintrag konnte nicht gelesen werden. Er wurde unverändert beibehalten.',
        recoveryLoadFailed: 'Lokale Wiederherstellungsentwürfe konnten nicht gelesen werden. Es wurde nichts gelöscht.',
        recoveryRestoreFailed: 'Dieser lokale Wiederherstellungsentwurf konnte zur Wiederherstellung nicht gelesen werden. Er wurde unverändert beibehalten.',
        recoveryDiscardConfirm: name => `Die lokale Wiederherstellungskopie für „${name}“ verwerfen? Dies kann nicht rückgängig gemacht werden.`,
        recoveryDraftDiscardConfirm: 'Diesen ungespeicherten Entwurf und seine lokale Wiederherstellungskopie verwerfen? Dies kann nicht rückgängig gemacht werden.',
        recoveryDiscardFailed: 'Die lokale Wiederherstellungskopie konnte nicht verworfen werden. Sie bleibt zur Prüfung erhalten.',
        recoveryCleanupFailed: 'Erfolgreich gespeichert. Die separate lokale Wiederherstellungskopie konnte nicht bereinigt werden und bleibt zur Prüfung verfügbar.',
        recoveryCleanupUncertain: 'Gespeichert. Ob die lokale Wiederherstellungskopie entfernt wurde, konnte nicht bestätigt werden.',
        recoverySavedReloadFailed: 'Erfolgreich gespeichert, aber die aktualisierte Bibliothek konnte nicht geladen werden. Laden erneut versuchen; erneutes Speichern ist nicht erforderlich.',
        recoveryRetainedReloadFailed: 'Das Event wurde erstellt und deine Planänderungen bleiben erhalten. Die Bibliothek konnte nicht geladen werden; lade sie erneut und wähle danach Speichern, um die Änderungen zu sichern.',
        recoveryRetainedCleanupFailed: 'Deine Planänderungen bleiben erhalten. Die separate alte Wiederherstellungskopie konnte nicht bereinigt werden und bleibt zur Prüfung verfügbar.',
        recoveryRetainedCleanupUncertain: 'Deine Planänderungen bleiben erhalten. Das Entfernen der separaten alten Wiederherstellungskopie konnte nicht bestätigt werden.',
        recoverySavedRetry: 'Gespeichertes Ergebnis erneut laden', recoveryDetails: 'Wiederherstellungsdetails',
        recoverySavedAt: 'Letzter bestätigter Zwischenstand', recoveryTimeUnavailable: 'Zeitpunkt nicht darstellbar', recoveryCreate: 'Neues Event-Template', recoveryUpdate: 'Bearbeitetes Event-Template',
        unexpected: 'Der Vorgang ist fehlgeschlagen. Der Entwurf bleibt erhalten.',
        readFailed: 'Der Event-Editor konnte die gespeicherten Daten nicht laden.',
        lifecycleInfo: 'Lebenszyklusaktionen bleiben bis zur koordinierten öffentlichen Umstellung absichtlich nicht verfügbar.',
        source: 'Ursprüngliches Event-Template', noSource: 'Kein ursprüngliches Event-Template', total: 'Gesamt', minutes: 'Min.',
        archive: 'Abgeschlossenes Archiv', completedAt: 'Abgeschlossen', reflection: 'Reflexion', workshopNotes: 'Event-Notizen', phaseNotes: 'Phasen-Notizen',
        lifecycleHeading: 'Aktion für Event bestätigen', keepExecution: 'Event behalten',
        retainConfirm: 'Dieses Event mit seinem aktuellen Rundown als Geplant behalten? Timerfortschritt, Ergebnisse sowie Event- und Phasen-Notizen werden verworfen.',
        discardConfirm: 'Dieses Event samt Rundown, Fortschritt, Ergebnissen und Notizen löschen? Sein Event-Template bleibt unverändert.',
        completeConfirm: 'Dieses Event abschließen und mit seinen Ergebnissen sowie Event- und Phasen-Notizen im schreibgeschützten Archiv behalten?',
        uncategorized: 'Ohne Kategorie', workshop: 'Workshop', meeting: 'Besprechung', training: 'Training', conference: 'Konferenz',
        indicators: (notes, resources) => `${notes ? 'Vorbereiteter Text' : 'Kein vorbereiteter Text'} · ${resources} Link${resources === 1 ? '' : 's'}`,
    },
};

const uncertainCodes = new Set(['storageUnconfirmed', 'storageReadback', 'lockRequest']);
const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
};
const button = (text, action, className) => {
    const node = el('button', text, className); node.type = 'button'; node.addEventListener('click', action); return node;
};

// UX-001 §4 vocabulary, with UX-002 §3's later neutral tag for uncategorized.
// Rundown categories are distinct from Phase categories; no category colors.
const libraryIconPaths = {
    uncategorized: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8M7 7h.01',
    workshop: 'M6 15c0-2-3-3.5-3-7a6 6 0 0 1 12 0c0 2-1 3.5-2 4M6 17h5M7 20h3M8 14V9l3-2M16.5 13.5h2l.3 1.2.9.5 1.2-.3 1 1.7-.9.9v1l.9.9-1 1.7-1.2-.3-.9.5-.3 1.2h-2l-.3-1.2-.9-.5-1.2.3-1-1.7.9-.9v-1l-.9-.9 1-1.7 1.2.3.9-.5zM16.1 17.85a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0',
    meeting: 'M18 21a8 8 0 0 0-16 0M10 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10M22 20a8 8 0 0 0-4-6.93M17 3.9a5 5 0 0 1 0 8.2',
    training: 'M2 9l10-6 10 6-10 6zM6 11.4V17c4 3 8 3 12 0v-5.6M22 9v8',
    conference: 'M3 4h18v13H3zM8 21l4-4 4 4',
    edit: 'M16 3l5 5M14 5l5 5-11 11H3v-5z',
    more: 'M12 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M12 18a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
    export: 'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
    delete: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
    retain: 'M3 10a9 9 0 1 1 2 8M3 3v7h7',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l3 2',
    list: 'M4 6h1M9 6h11M4 12h1M9 12h11M4 18h1M9 18h11',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 11v6M12 7h.01',
};
function libraryIcon(name) {
    const namespace = 'http://www.w3.org/2000/svg';
    const icon = document.createElementNS(namespace, 'svg');
    icon.setAttribute('viewBox', '0 0 24 24'); icon.setAttribute('aria-hidden', 'true'); icon.setAttribute('focusable', 'false');
    const path = document.createElementNS(namespace, 'path'); path.setAttribute('d', libraryIconPaths[name]);
    icon.append(path); return icon;
}
export function startUnavailableMessage(language, reason, plan) {
    if (reason === 'missingPhaseDuration') {
        const { missing } = summarizePhaseDurations(plan.phases.map(phase => phase.durationSeconds));
        return copy[language].startWithoutTimeboxes(missing);
    }
    return copy[language][reason === 'phasesRequired' ? 'startWithoutPhases' : 'startUnavailable'];
}

export function libraryTemplates(templates, language) {
    const collator = new Intl.Collator(language, { usage: 'sort', sensitivity: 'base' });
    const compareId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    return [...templates].sort((a, b) => collator.compare(a.plan.name, b.plan.name) || compareId(a, b));
}

export function libraryEvents(executions, lifecycle) {
    // Supported creation appends; all updates/recovery retain positions. See Package 04's ordering contract.
    return executions.filter(entry => entry.execution.lifecycle === lifecycle).reverse();
}

const LIBRARY_PAGE_SIZE = 5;
export function libraryPage(entries, requestedPage = 0) {
    const pageCount = Math.max(1, Math.ceil(entries.length / LIBRARY_PAGE_SIZE));
    const page = Math.max(0, Math.min(requestedPage, pageCount - 1));
    return { page, pageCount, entries: entries.slice(page * LIBRARY_PAGE_SIZE, (page + 1) * LIBRARY_PAGE_SIZE) };
}

function startUnavailableHint(language, reason, plan) {
    const hint = el('p', undefined, 'planner-hint start-unavailable');
    const namespace = 'http://www.w3.org/2000/svg';
    const icon = document.createElementNS(namespace, 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', 'M10 2h4m-2 0v3m-5 2a8 8 0 0 1 10 12m-3 2A8 8 0 0 1 4 11M3 3l18 18');
    icon.append(path);
    hint.append(icon, startUnavailableMessage(language, reason, plan));
    return hint;
}
const safeLink = value => {
    try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; }
    catch { return null; }
};

export function createNativeEditorWorkspace({
    root, plannerService, plannedExecutionService, launchService, importService,
    readNavigationWorkspace = () => plannerService.loadWorkspace(),
    templateRecovery = null, eventRecovery = null,
    language = 'en', createPhaseId = () => crypto.randomUUID(),
    onClose = () => {}, onRequest = async () => ({ status: 'error' }),
    onRecheck = async () => ({ status: 'error' }), onRecord = () => {},
    downloadTemplate = ({ name, text }) => {
        const link = document.createElement('a');
        link.download = name; link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        link.click(); URL.revokeObjectURL(link.href);
    },
} = {}) {
    if (!(root instanceof HTMLElement) || !copy[language]
        || !plannerService || !plannedExecutionService || !launchService || !importService
        || (templateRecovery !== null && ['begin', 'checkpoint', 'list', 'adopt', 'checkpointPending',
            'resolveAbsent', 'current', 'discard', 'discardCurrent', 'cleanup', 'deactivate']
            .some(method => typeof templateRecovery[method] !== 'function'))
        || typeof readNavigationWorkspace !== 'function'
        || typeof createPhaseId !== 'function' || typeof downloadTemplate !== 'function'
        || typeof onClose !== 'function' || typeof onRequest !== 'function'
        || typeof onRecheck !== 'function' || typeof onRecord !== 'function') fail('invalidWorkspace');
    if (eventRecovery !== null && ['begin', 'checkpoint', 'list', 'adopt', 'checkpointPending',
        'resolveAbsent', 'current', 'discard', 'discardCurrent', 'cleanup', 'deactivate']
        .some(method => typeof eventRecovery[method] !== 'function')) fail('invalidWorkspace');
    const recoveryFor = kind => kind === 'template' ? templateRecovery : eventRecovery;
    const currentRecovery = () => recoveryFor(editorKind);
    let active = false; let openGeneration = 0; let workspace = null; let draft = null; let editorKind = null;
    let baseline = null; let feedbackCode = null; let feedbackError = false;
    let pending = null; let mutationBusy = false;
    let importCandidate = null; let deleteTarget = null; let deleteTrigger = null;
    let lifecycleRequest = null; let archiveId = null; let editTarget = null; let closeAfterMutation = null;
    let fileReadId = 0; let resourceErrors = new Map();
    let phaseDragCleanup = null; let phaseDragToken = 0;
    let phaseDragAnnouncement = '';
    let recoveryWarning = false;
    let recoveryCandidates = []; let recoveryErrors = []; let recoveryLoadError = null;
    let recoveryDetailId = null; let recoveryNotice = null; let workspaceLoadFailed = false;
    const recoveryOptionsExpanded = new Set();
    let templateCompletion = null;
    let saveDestination = null;
    let libraryFocusTarget;
    let draftLoading = false; let presentationBarrier = null;
    let actionLayoutFrame = null;
    let libraryTab = 'templates';
    let libraryGroups = { planned: true, active: true, suspended: true, completed: false };
    let libraryPages = { templates: 0, planned: 0, active: 0, suspended: 0, completed: 0 };
    let importView = false; let importFilename = ''; let importReading = false;
    let importConfirmable = true; let importFollowUp = false; let importReturn = 'entry';
    let libraryPopoverClose = null; let libraryInfoId = 0;
    const t = () => copy[language];
    const library = () => ({ revision: workspace.revision, templates: workspace.templates });
    const currentPlan = (source = draft) => { const { id, ...plan } = source.template; return plan; };
    const dirty = () => draft !== null && JSON.stringify(draft) !== baseline;
    const needsSave = () => draft !== null && (dirty() || (editorKind === 'template'
        ? draft.mode === 'create' : editorKind === 'newExecution'));
    function syncSaveButton() {
        const button = root.querySelector('[data-native-save]');
        if (button) button.disabled = mutationBlocked() || !needsSave();
        const secondary = root.querySelector('[data-native-save-back]');
        if (secondary) {
            secondary.textContent = needsSave() ? t().saveBack : t().libraryBack;
            secondary.classList.toggle('primary', !needsSave());
            secondary.disabled = mutationBlocked();
        }
        const discard = root.querySelector('[data-native-discard]');
        if (discard) { discard.hidden = !needsSave(); discard.disabled = mutationBlocked(); }
        const status = root.querySelector('[data-native-draft-status]');
        if (status) status.textContent = dirty() ? t().unsaved : needsSave() ? t().notSaved : t().savedStatus;
    }
    const setFeedback = (code, error = true) => { feedbackCode = code; feedbackError = error; };
    const feedbackText = () => feedbackCode ? (t()[feedbackCode] || t().unexpected) : '';
    const resultCode = result => result.error?.code === 'CLOCK_ANOMALY' ? 'clockError'
        : result.error?.type === 'conflict' ? 'conflict'
        : result.error?.type === 'validation' ? 'validation'
            : result.error?.type === 'storage' || uncertainCodes.has(result.error?.code) ? 'storage' : 'unexpected';

    function syncRecoveryWarning() {
        const warning = root.querySelector('[data-template-recovery-warning]');
        if (!warning) return;
        warning.hidden = !recoveryWarning;
        warning.textContent = recoveryWarning ? t().recoveryWarning : '';
    }

    function checkpointTemplateDraft(next) {
        draft = next;
        if (feedbackCode === 'saved' && dirty()) {
            setFeedback(null, false);
            const feedback = root.querySelector('.planner-feedback[role="status"]');
            if (feedback) feedback.textContent = '';
        }
        updateDurationSummary();
        syncSaveButton();
        if (!currentRecovery()) return;
        try {
            const result = currentRecovery().checkpoint(draft);
            if (!['success', 'ready'].includes(result?.status)) recoveryWarning = true;
        } catch { recoveryWarning = true; }
        syncRecoveryWarning();
    }

    function refreshRecoveryCandidates() {
        const services = [templateRecovery, eventRecovery].filter(Boolean);
        recoveryCandidates = []; recoveryErrors = []; recoveryLoadError = null;
        if (!workspace) return true;
        for (const service of services) {
            const result = service.list(workspace);
            if (result.status !== 'success') { recoveryLoadError = result.error; return false; }
            recoveryCandidates.push(...result.candidates);
            for (const error of result.errors) {
                if (!recoveryErrors.some(item => item.key === error.key)) recoveryErrors.push(error);
            }
        }
        recoveryCandidates.sort((a, b) => b.record.savedAt - a.record.savedAt);
        return true;
    }

    async function loadWorkspace({ completion = false, navigation = false, current = () => true } = {}) {
        const generation = openGeneration;
        const isCurrent = () => active && generation === openGeneration && current();
        const result = await (navigation ? readNavigationWorkspace(isCurrent) : plannerService.loadWorkspace());
        if (!isCurrent()) return false;
        const completionFailure = templateCompletion === 'creationObserved' ? 'recoveryRetainedReloadFailed' : 'recoverySavedReloadFailed';
        if (result.status !== 'success') {
            try { onRecord(null); } catch { /* Host remains fail-closed. */ }
            workspaceLoadFailed = true;
            setFeedback(completion ? completionFailure : 'readFailed', !completion); return false;
        }
        workspace = result.workspace; workspaceLoadFailed = false;
        try { onRecord(structuredClone(workspace)); }
        catch {
            workspaceLoadFailed = true;
            setFeedback(completion ? completionFailure : 'unexpected', !completion);
            return false;
        }
        refreshRecoveryCandidates();
        return true;
    }
    const mutationBlocked = () => mutationBusy || pending !== null || templateCompletion !== null;
    function clearEditor({ clearPending = false, clearCompletion = true } = {}) {
        destroyPhaseDragging();
        templateRecovery?.deactivate(); eventRecovery?.deactivate(); recoveryWarning = false;
        draft = null; editorKind = null; baseline = null; resourceErrors = new Map();
        saveDestination = null; libraryFocusTarget = undefined;
        if (clearPending) pending = null;
        if (clearCompletion) templateCompletion = null;
    }
    function lockRenderedControls() {
        if (!mutationBlocked()) return;
        destroyPhaseDragging();
        root.querySelectorAll('button, input, select, textarea').forEach(control => { control.disabled = true; });
        if (!mutationBusy) {
            const recheck = root.querySelector('[data-native-recheck]');
            if (recheck) recheck.disabled = false;
            const retry = root.querySelector('[data-template-save-retry]');
            if (retry) retry.disabled = false;
        }
    }
    async function runMutation(operation, { allowPending = false, allowCompletion = false, preserveEditor = false } = {}) {
        if (mutationBusy || (pending && !allowPending) || (templateCompletion && !allowCompletion)) return false;
        const presentation = preserveEditor && draft ? savePresentation() : null;
        mutationBusy = true; lockRenderedControls();
        try { await operation(); }
        catch { setFeedback('unexpected'); }
        finally {
            mutationBusy = false;
            if (closeAfterMutation) {
                const focus = closeAfterMutation; closeAfterMutation = null;
                deactivate();
                onClose({ focus });
            } else {
                render();
                if (presentation && draft) restoreSavePresentation(presentation);
                else if (libraryFocusTarget !== undefined) { focusLibraryRecord(libraryFocusTarget); libraryFocusTarget = undefined; }
                else if (importView) focusImport();
            }
        }
        return true;
    }

    function deactivate() {
        libraryPopoverClose?.();
        destroyPhaseDragging();
        active = false; openGeneration += 1; fileReadId += 1; window.removeEventListener('beforeunload', beforeUnload);
        window.removeEventListener('resize', scheduleActionLayout);
        window.visualViewport?.removeEventListener('resize', scheduleActionLayout);
        root.removeEventListener('focusin', scheduleActionLayout);
        root.removeEventListener('focusout', scheduleActionLayout);
        if (actionLayoutFrame !== null) cancelAnimationFrame(actionLayoutFrame);
        actionLayoutFrame = null;
        clearEditor(); workspace = null; importView = false; importReading = false; importFollowUp = false; importCandidate = null; deleteTarget = null; lifecycleRequest = null;
        archiveId = null; editTarget = null; draftLoading = false; presentationBarrier = null;
        root.replaceChildren(); root.classList.remove('planner', 'native-editor-workspace', 'native-editing-viewport'); delete root.dataset.nativeEditorWorkspace;
    }
    function confirmDraftDiscard() {
        return !dirty() || window.confirm(t()[editorKind === 'template' ? 'recoveryDraftDiscardConfirm' : 'discardDraft']);
    }
    function discardDraftChanges({ confirmed = false } = {}) {
        if (!confirmed && !confirmDraftDiscard()) return false;
        const current = currentRecovery()?.current();
        if (!current?.persisted && !current?.blocked) return true;
        const result = currentRecovery().discardCurrent();
        if (result.status === 'success') { recoveryNotice = null; refreshRecoveryCandidates(); return true; }
        recoveryWarning = true; recoveryNotice = 'recoveryDiscardFailed'; render(); return false;
    }
    function close() {
        if (!canLeaveDraft()) return false;
        deactivate();
        return true;
    }
    function canLeaveDraft() {
        if (mutationBlocked()) {
            render(); root.querySelector('[data-native-recheck], [data-template-save-retry]')?.focus({ preventScroll: true }); return false;
        }
        return discardDraftChanges();
    }
    function draftRecordTarget() {
        if (!draft || editorKind === 'newExecution' || (editorKind === 'template' && draft.mode === 'create')) return null;
        return { kind: editorKind === 'template' ? 'template' : 'execution', id: draft.template.id };
    }
    function showLibrary(target, message = null) {
        clearEditor(); revealLibraryTarget(target); setFeedback(message, false); render();
        if (mutationBusy) libraryFocusTarget = target;
        else focusLibraryRecord(target);
    }
    function revealLibraryTarget(target) {
        if (target?.kind === 'template') {
            const index = libraryTemplates(workspace.templates, language).findIndex(item => item.id === target.id);
            if (index !== -1) { libraryTab = 'templates'; libraryPages.templates = Math.floor(index / LIBRARY_PAGE_SIZE); }
        }
        if (target?.kind === 'execution') {
            const execution = workspace?.executions.find(entry => entry.execution.id === target.id)?.execution;
            if (execution) {
                libraryTab = 'events'; libraryGroups[execution.lifecycle] = true;
                const index = libraryEvents(workspace.executions, execution.lifecycle).findIndex(item => item.execution.id === target.id);
                libraryPages[execution.lifecycle] = Math.floor(index / LIBRARY_PAGE_SIZE);
            }
        }
    }
    function focusLibraryElement(node) {
        node.focus({ preventScroll: true });
        const bounds = node.getBoundingClientRect();
        if (bounds.top < 0 || bounds.bottom > window.innerHeight) node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    function focusLibraryRecord(target) {
        const row = target && [...root.querySelectorAll('[data-native-record-id]')]
            .find(item => item.dataset.nativeRecordId === target.id && item.dataset.nativeRecordKind === target.kind);
        const title = row?.querySelector('h3');
        if (title) { title.tabIndex = -1; focusLibraryElement(title); }
        else focusHeading();
    }
    function backToLibrary() {
        const target = draftRecordTarget(); const changed = dirty();
        if (mutationBlocked()) { canLeaveDraft(); return false; }
        if (!confirmDraftDiscard()) return false;
        return returnToLibrary(target, changed ? 'cancelled' : null, true);
    }
    async function returnToLibrary(target, message = null, leaveDraft = false) {
        const result = await runMutation(async () => {
            if (!await loadWorkspace()) return;
            if (leaveDraft && !discardDraftChanges({ confirmed: true })) return;
            archiveId = null; showLibrary(target, message);
        }, { preserveEditor: true });
        if (archiveId && !mutationBlocked()) focusHeading();
        return result;
    }
    async function finishWrite(message) {
        if (!await loadWorkspace()) { render(); return; }
        clearEditor({ clearPending: true }); importCandidate = null; setFeedback(message, false); render(); focusHeading();
    }
    function beginDraft(next, kind) {
        templateRecovery?.deactivate(); eventRecovery?.deactivate(); recoveryWarning = false;
        draft = structuredClone(next); editorKind = kind; baseline = JSON.stringify(draft);
        pending = null; saveDestination = null; setFeedback(null, false);
        if (currentRecovery()) {
            try {
                const result = currentRecovery().begin(draft, kind);
                if (!['success', 'ready'].includes(result?.status)) recoveryWarning = true;
            } catch { recoveryWarning = true; }
        }
        render();
        root.querySelector('[data-field="name"]')?.focus({ preventScroll: true });
    }
    function beginTemplate(templateId = null) {
        if (mutationBlocked()) return;
        const result = templateId === null
            ? plannerService.prepareNewDraft(library()) : plannerService.prepareEditDraft(library(), templateId);
        if (result.status === 'success') beginDraft(result.draft, 'template');
        else { setFeedback(resultCode(result)); render(); }
    }
    const recoveryName = record => record.draft.template.name.trim() || t().recoveryEmptyName;
    function exportRecovery(record) {
        downloadTemplate({
            name: `easytimer-recovery-${record.recoveryId}.json`,
            text: JSON.stringify(record, null, 2) + '\n',
            recoveryId: record.recoveryId,
        });
    }
    async function loadVisibleWorkspace(afterPresentation = presentationBarrier) {
        const generation = openGeneration;
        if (afterPresentation) await afterPresentation;
        if (!active || generation !== openGeneration) return false;
        const loaded = await loadWorkspace({ navigation: true });
        if (!active || generation !== openGeneration) return false;
        if (loaded && editTarget) {
            const { kind, id } = editTarget;
            editTarget = null;
            if (kind === 'template') beginTemplate(id);
            else if (kind === 'planned') beginPlannedDraft(plannedExecutionService.prepareDraft(workspace, id));
            if (draft) return true;
        }
        render(); focusHeading(); return true;
    }
    function retryWorkspaceLoad() {
        workspaceLoadFailed = false; setFeedback(null, false); render();
        focusHeading();
        return loadVisibleWorkspace();
    }
    function retryRecoveryLoad() {
        refreshRecoveryCandidates(); render();
        root.querySelector('[data-recovery-heading]')?.focus({ preventScroll: true });
    }
    async function restoreRecovery(candidate) {
        if (mutationBlocked()) return;
        const selected = structuredClone(candidate.record);
        await runMutation(async () => {
            if (!await loadWorkspace()) return;
            const result = recoveryFor(selected.editorKind).adopt({
                recoveryId: selected.recoveryId,
                expectedSavedAt: selected.savedAt,
                workspace,
            });
            if (!['success', 'pending'].includes(result.status)) {
                recoveryNotice = result.status === 'conflict' ? 'recoveryConflict' : 'recoveryRestoreFailed';
                recoveryDetailId = null;
                refreshRecoveryCandidates(); return;
            }
            draft = structuredClone(result.record.draft); editorKind = result.record.editorKind;
            saveDestination = null;
            baseline = JSON.stringify(result.record.baseline); pending = result.record.pending
                ? structuredClone(result.record.pending) : null;
            recoveryWarning = false; recoveryNotice = null; recoveryDetailId = null; setFeedback(pending ? 'uncertain' : null, Boolean(pending));
        });
        (pending ? root.querySelector('[data-native-recheck]') : root.querySelector('[data-field="name"]'))
            ?.focus({ preventScroll: true });
    }
    function discardRecovery(candidate) {
        if (mutationBlocked()) return;
        const record = candidate.record;
        if (!window.confirm(t().recoveryDiscardConfirm(recoveryName(record)))) return;
        const result = recoveryFor(record.editorKind).discard(record.recoveryId, record.savedAt);
        if (result.status !== 'success') recoveryNotice = 'recoveryDiscardFailed';
        else { recoveryNotice = null; if (recoveryDetailId === record.recoveryId) recoveryDetailId = null; }
        refreshRecoveryCandidates(); render();
        root.querySelector('[data-recovery-heading]')?.focus({ preventScroll: true });
    }
    async function beginExecution(executionId) {
        if (mutationBlocked()) return false;
        const generation = ++openGeneration;
        clearEditor(); draftLoading = true; setFeedback(null, false);
        render(); focusHeading();
        let result;
        try { result = await plannedExecutionService.loadDraft(executionId); }
        catch { result = { status: 'error' }; }
        // A cancelled or superseded read must not alter presentation, recovery or focus.
        if (!active || generation !== openGeneration || mutationBlocked()) return false;
        draftLoading = false;
        beginPlannedDraft(result);
        return true;
    }
    function beginPlannedDraft(result) {
        if (result.status === 'success') beginDraft(result.draft, 'execution');
        else { setFeedback(resultCode(result)); render(); }
    }
    function beginNewExecution(template) {
        if (mutationBlocked()) return;
        beginDraft({
            executionId: null,
            expectedAggregateRevision: workspace.revision,
            expectedExecutionRevision: null,
            template: { id: 'unpersisted-execution', ...structuredClone(template.plan) },
            sourceTemplateId: template.id,
        }, 'newExecution');
    }
    function actualExecutionDraft(record, executionId, retainedPlan) {
        const entry = record.executions.find(item => item.execution.id === executionId);
        if (!entry || entry.execution.lifecycle !== 'planned') fail('invalidPlanningResult');
        const { id: ignored, ...plan } = retainedPlan;
        return {
            executionId,
            expectedAggregateRevision: record.revision,
            expectedExecutionRevision: entry.execution.revision,
            template: { id: executionId, ...plan },
        };
    }
    function persistedExecutionDraft(record, executionId) {
        const entry = record.executions.find(item => item.execution.id === executionId);
        if (!entry) fail('invalidPlanningResult');
        return actualExecutionDraft(record, executionId, { id: executionId, ...entry.execution.currentPlan });
    }
    function checkpointEventPending(kind, ticket) {
        const candidate = { kind, ticket };
        if (eventRecovery) {
            const recovery = eventRecovery.checkpointPending(candidate);
            if (recovery.status !== 'success') {
                recoveryWarning = true;
                fail('recoveryCheckpointFailed');
            }
        }
    }
    function resolveEventAbsent() {
        if (!eventRecovery) return true;
        const result = eventRecovery.resolveAbsent();
        if (result.status !== 'success') { recoveryWarning = true; return false; }
        return true;
    }
    async function saveEventDraft(saveDraft, creating) {
        // Protect the complete raw draft before preparing a Store operation.
        if (eventRecovery && eventRecovery.checkpoint(draft).status !== 'success') {
            recoveryWarning = true; setFeedback('recoveryWarning'); return;
        }
        const kind = creating ? 'executionCreate' : 'executionSave';
        const result = await plannedExecutionService[creating ? 'saveNewDraft' : 'saveDraft'](saveDraft, {
            beforeWrite: ticket => checkpointEventPending(kind, ticket),
        });
        if (result.status === 'success') {
            await acceptSavedDraft(persistedExecutionDraft(result.record, creating ? result.executionId : saveDraft.executionId));
            return;
        }
        if (result.status === 'uncertain') {
            pending = { kind, ticket: result.reconciliation };
            setFeedback('uncertain');
        } else {
            // A rejected mutation is never retried. A failed checkpoint stays protected.
            if (eventRecovery?.current().record?.state === 'pending' && !resolveEventAbsent()) {
                pending = structuredClone(eventRecovery.current().record.pending);
                setFeedback('unresolved');
            } else setFeedback(resultCode(result));
        }
        render();
    }
    async function saveNewExecution(saveDraft) {
        await saveEventDraft(saveDraft, true);
    }
    async function saveExistingExecution(saveDraft = draft) {
        await saveEventDraft(saveDraft, false);
    }
    async function completeTemplateWrite() {
        if (!templateCompletion) return;
        if (!await loadWorkspace({ completion: true })) return;
        const message = typeof templateCompletion === 'string' ? templateCompletion : 'saved';
        templateCompletion = null;
        setFeedback(message, false);
        if (message === 'saved' && saveDestination === 'library') showLibrary(draftRecordTarget());
    }
    async function acceptSavedDraft(next) {
        const recovery = currentRecovery();
        editorKind = editorKind === 'newExecution' ? 'execution' : editorKind;
        draft = next;
        baseline = JSON.stringify(next);
        pending = null;
        templateCompletion = true;
        recoveryNotice = null;
        resourceErrors = new Map();
        if (recovery) {
            try {
                const cleanup = recovery.cleanup();
                recoveryNotice = cleanup.status === 'success' ? null
                    : cleanup.status === 'uncertain' ? 'recoveryCleanupUncertain' : 'recoveryCleanupFailed';
            } catch { recoveryNotice = 'recoveryCleanupFailed'; }
            try { recoveryWarning = recovery.begin(next, editorKind).status !== 'ready'; }
            catch { recoveryWarning = true; }
        }
        setFeedback('saved', false);
        await completeTemplateWrite();
    }
    async function acceptSavedTemplate(result, templateId) {
        const next = plannerService.prepareEditDraft(result.library, templateId);
        if (next.status !== 'success') fail('invalidSaveResult');
        await acceptSavedDraft(next.draft);
    }
    function retryTemplateCompletion() {
        return runMutation(completeTemplateWrite, { allowCompletion: true, preserveEditor: true });
    }
    async function saveTemplate(saveDraft) {
        const result = await plannerService.saveDraft(saveDraft);
        if (result.status === 'success') {
            await acceptSavedTemplate(result, saveDraft.template.id); return;
        }
        if (result.status === 'uncertain') {
            pending = { kind: 'templateSave', ticket: result.reconciliation };
            const recovery = templateRecovery?.checkpointPending(pending);
            if (recovery && recovery.status !== 'success') recoveryWarning = true;
            setFeedback('uncertain');
        }
        else setFeedback(resultCode(result));
        render();
    }
    function resourceSaveSnapshot() {
        const snapshot = structuredClone(draft); const issues = [];
        for (const phase of snapshot.template.phases) {
            phase.durationSeconds = normalizeDraftDuration(phase.durationSeconds);
            phase.resources = phase.resources.filter((resource, index) => {
                const label = resource.label.trim(); const url = resource.url.trim();
                if (!label && !url) return false;
                if (!label) issues.push({ phaseId: phase.id, index, field: 'label', code: 'resourceLabelRequired' });
                else if (!url) issues.push({ phaseId: phase.id, index, field: 'url', code: 'resourceUrlRequired' });
                else if (!safeLink(url)) issues.push({ phaseId: phase.id, index, field: 'url', code: 'resourceUrlInvalid' });
                return true;
            });
        }
        return { snapshot, issues };
    }
    function showResourceValidation(issues) {
        resourceErrors = new Map(issues.map(issue => [`${issue.phaseId}:${issue.index}:${issue.field}`, issue.code]));
        setFeedback('validation');
        const expanded = expandedPhaseIds(); expanded.add(issues[0].phaseId);
        render(); restorePhaseDisclosures(expanded);
        const field = root.querySelector(`[data-native-phase-id="${CSS.escape(issues[0].phaseId)}"]`
            + ` [data-resource-index="${issues[0].index}"] [data-resource-field="${issues[0].field}"]`);
        field?.focus({ preventScroll: true }); field?.scrollIntoView({ block: 'center', inline: 'nearest' });
    }
    function save(destination = null) {
        if (mutationBlocked() || !needsSave()) return Promise.resolve(false);
        const prepared = resourceSaveSnapshot();
        if (prepared.issues.length) { showResourceValidation(prepared.issues); return Promise.resolve(false); }
        saveDestination = destination;
        resourceErrors = new Map();
        return runMutation(async () => {
            if (editorKind === 'template') await saveTemplate(prepared.snapshot);
            else if (editorKind === 'newExecution') await saveNewExecution(prepared.snapshot);
            else await saveExistingExecution(prepared.snapshot);
        }, { preserveEditor: true });
    }
    function recheck() {
        if (!pending) return Promise.resolve(false);
        return runMutation(async () => {
            let result;
            if (pending.kind === 'host') {
                result = await onRecheck(structuredClone(pending.ticket));
                if (result.status === 'entered') {
                    pending = null; closeAfterMutation = 'timer'; return;
                }
                if (result.status === 'home') {
                    pending = null; closeAfterMutation = 'home'; return;
                }
                if (['success', 'confirmed', 'partial', 'source'].includes(result.status)) {
                    pending = null; await finishWrite(result.status === 'partial' ? 'creationObserved' : 'saved'); return;
                }
                if (result.status === 'uncertain') {
                    pending = { kind: 'host', ticket: structuredClone(result.ticket ?? pending.ticket) };
                    setFeedback('unresolved'); render(); return;
                }
                setFeedback(resultCode(result)); render(); return;
            }
            if (pending.kind === 'plan') {
                const ticket = pending.ticket ?? pending;
                result = await launchService.observeExecution(ticket.executionId);
                const observed = result.execution;
                const exactCreatedExecution = result.status === 'observed' && result.lifecycle === 'planned'
                    && observed.revision === 1 && observed.runtimeRevision === 0
                    && observed.source?.kind === 'template' && observed.source.id === ticket.sourceTemplateId
                    && observed.attempt === null
                    && JSON.stringify(observed.currentPlan) === JSON.stringify(ticket.expectedPlan)
                    && JSON.stringify(observed.workshopNotes) === JSON.stringify({ rundown: '', phases: [] });
                if (exactCreatedExecution) {
                    const next = actualExecutionDraft(result.record, result.executionId, ticket.retained);
                    const persisted = persistedExecutionDraft(result.record, result.executionId);
                    const replacement = eventRecovery?.rolloverLegacyPlan(persisted, next);
                    if (replacement?.status !== 'success') {
                        recoveryWarning = true; setFeedback('unresolved'); render(); return;
                    }
                    draft = structuredClone(replacement.record.draft); editorKind = 'execution';
                    baseline = JSON.stringify(replacement.record.baseline); pending = null;
                    recoveryWarning = false;
                    recoveryNotice = replacement.cleanup.status === 'success' ? null
                        : replacement.cleanup.status === 'uncertain' ? 'recoveryRetainedCleanupUncertain' : 'recoveryRetainedCleanupFailed';
                    resourceErrors = new Map(); templateCompletion = 'creationObserved';
                    setFeedback('creationObserved', false);
                    await completeTemplateWrite(); render(); return;
                }
                setFeedback('unresolved'); render(); return;
            }
            const pendingKind = pending.kind;
            if (pendingKind === 'templateSave') result = await plannerService.reconcileSave(pending.ticket);
            else if (pending.kind === 'executionCreate') result = await plannedExecutionService.reconcileNewSave(pending.ticket);
            else if (pending.kind === 'executionSave') result = await plannedExecutionService.reconcileSave(pending.ticket);
            else if (pending.kind === 'delete') result = await plannerService.reconcileDelete(pending.ticket);
            else result = await importService.reconcileImport(pending.ticket);
            if (result.status === 'confirmed') {
                if (pendingKind === 'templateSave') {
                    await acceptSavedTemplate(result, draft.template.id); return;
                }
                if (pendingKind === 'executionSave' || pendingKind === 'executionCreate') {
                    await acceptSavedDraft(persistedExecutionDraft(result.record, pendingKind === 'executionCreate' ? result.executionId : draft.executionId)); return;
                }
                if (pendingKind === 'import') { finishImport(result); return; }
                await finishWrite(pendingKind === 'delete' ? 'deleted' : 'saved'); return;
            }
            if (result.status === 'absent') {
                saveDestination = null;
                if (pendingKind === 'templateSave') {
                    const recovery = templateRecovery.resolveAbsent();
                    if (recovery.status !== 'success') {
                        recoveryWarning = true; setFeedback('unresolved'); render(); return;
                    }
                    draft = structuredClone(recovery.record.draft); baseline = JSON.stringify(recovery.record.baseline);
                }
                if (['executionCreate', 'executionSave'].includes(pendingKind) && !resolveEventAbsent()) {
                    setFeedback('unresolved'); render(); return;
                }
                pending = null; setFeedback(pendingKind === 'import' ? 'importAbsent' : 'absent'); render(); return;
            }
            setFeedback(pendingKind === 'import' ? 'importUnresolved' : 'unresolved'); render();
        }, { allowPending: true, preserveEditor: true });
    }
    function confirmDelete() {
        if (!deleteTarget) return Promise.resolve(false);
        return runMutation(async () => {
            const target = deleteTarget; closeDeleteDialog(false);
            const result = await plannerService.deleteTemplate({
                templateId: target.id,
                expectedAggregateRevision: workspace.revision,
                expectedTemplateRevision: target.revision,
            });
            if (result.status === 'success') { await finishWrite('deleted'); return; }
            if (result.status === 'uncertain') { pending = { kind: 'delete', ticket: result.reconciliation }; setFeedback('uncertain'); }
            else setFeedback(resultCode(result));
            render();
        });
    }
    function openDeleteDialog(template, trigger) {
        if (mutationBlocked()) return;
        deleteTarget = template; deleteTrigger = trigger; renderDeleteDialog();
        const dialog = root.querySelector('[data-native-dialog]'); dialog.showModal();
        dialog.querySelector('[data-action="keep"]')?.focus();
    }
    function closeDeleteDialog(restore = true) {
        root.querySelector('[data-native-dialog]')?.close(); deleteTarget = null;
        if (restore && deleteTrigger?.isConnected) deleteTrigger.focus({ preventScroll: true });
        deleteTrigger = null;
    }
    function openLifecycleDialog(kind, entry, trigger) {
        if (mutationBlocked()) return;
        lifecycleRequest = { kind, entry: structuredClone(entry), trigger };
        renderLifecycleDialog();
        const dialog = root.querySelector('[data-native-lifecycle-dialog]'); dialog.showModal();
        dialog.querySelector('[data-action="keep"]')?.focus();
    }
    function closeLifecycleDialog(restore = true) {
        root.querySelector('[data-native-lifecycle-dialog]')?.close();
        const trigger = lifecycleRequest?.trigger; lifecycleRequest = null;
        if (restore && trigger?.isConnected) trigger.focus({ preventScroll: true });
    }
    function confirmLifecycle() {
        if (!lifecycleRequest) return Promise.resolve(false);
        const { kind, entry } = lifecycleRequest; closeLifecycleDialog(false);
        return requestHost(kind, entry);
    }
    function renderLifecycleDialog() {
        root.querySelector('[data-native-lifecycle-dialog]')?.remove();
        if (!lifecycleRequest) return;
        const dialog = el('dialog', undefined, 'confirmation-dialog'); dialog.dataset.nativeLifecycleDialog = '';
        const form = el('form'); form.method = 'dialog'; form.addEventListener('submit', event => event.preventDefault());
        const key = lifecycleRequest.kind === 'retainPlan' ? 'retainConfirm'
            : lifecycleRequest.kind === 'completeExecution' ? 'completeConfirm' : 'discardConfirm';
        form.append(el('h2', t().lifecycleHeading), el('p', t()[key]));
        const actions = el('div', undefined, 'confirmation-dialog-actions');
        const keep = button(t().keepExecution, () => closeLifecycleDialog()); keep.dataset.action = 'keep';
        const confirm = button(t()[lifecycleRequest.kind], confirmLifecycle, 'confirm-stop');
        actions.append(keep, confirm); form.append(actions); dialog.append(form);
        dialog.addEventListener('cancel', event => { event.preventDefault(); closeLifecycleDialog(); }); root.append(dialog);
    }
    function renderArchive() {
        const entry = workspace.executions.find(item => item.execution.id === archiveId);
        if (!entry || entry.execution.lifecycle !== 'completed') { archiveId = null; renderLibrary(); return; }
        const execution = entry.execution; const section = el('section'); heading(section); renderFeedback(section);
        section.append(el('h2', t().archive), el('h3', execution.currentPlan.name),
            el('p', entityMeta(execution)),
            el('p', `${t().completedAt}: ${new Date(execution.completion.completedAt).toLocaleString(language)}`),
            el('h3', t().workshopNotes), el('p', execution.workshopNotes.rundown || '—'));
        const phases = el('ol', undefined, 'phase-list');
        execution.currentPlan.phases.forEach(phase => {
            const outcome = execution.phaseOutcomes.find(item => item.phaseId === phase.id);
            const item = el('li'); item.append(el('h3', phase.title),
                el('p', `${Math.round(phase.durationSeconds / 60)} ${t().minutes}`),
                el('p', outcome?.conducted ? `${Math.round(outcome.activeMs / 1000)} s` : '—'));
            // Phase Notes written in the Facilitator Panel are archived with the Event.
            const note = execution.workshopNotes.phases.find(entry => entry.phaseId === phase.id)?.text;
            if (note) item.append(el('h4', t().phaseNotes), el('p', note, 'archive-phase-note'));
            phases.append(item);
        });
        section.append(phases, el('h3', t().reflection), el('p', execution.reflection || '—'));
        root.replaceChildren(section); renderLifecycleDialog();
    }
    function focusImport() {
        const control = root.querySelector('[data-native-recheck]:enabled')
            ?? root.querySelector('[data-import-feedback]')
            ?? root.querySelector('[data-action="confirm-import"]:enabled')
            ?? root.querySelector('[data-import-heading]');
        if (control) focusLibraryElement(control);
    }
    function importError(result) {
        const code = result.error?.code;
        if (code === 'portabilitySize') return 'importSize';
        if (code === 'unsupportedImportLifecycle') return 'importActive';
        if (['unsupportedImportKind', 'portabilityKind', 'portabilityVersion'].includes(code)) return 'importUnsupported';
        return 'invalidFile';
    }
    async function prepareImport(file) {
        if (mutationBlocked()) return;
        const id = ++fileReadId; importCandidate = null; importView = true;
        importFilename = file.name; importReading = true; importConfirmable = true;
        setFeedback('importReading', false); render(); focusImport();
        try {
            if (file.size > MAX_EDITOR_PORTABILITY_BYTES) {
                setFeedback('importSize'); return;
            }
            const text = await file.text();
            if (id !== fileReadId) return;
            // Refresh the complete snapshot for this explicit new preparation only.
            // Confirmation never refreshes/rebases an already reviewed candidate.
            if (!await loadWorkspace({ current: () => id === fileReadId }) || id !== fileReadId) return;
            const result = importService.prepareImport(text, workspace);
            if (result.status !== 'prepared') { setFeedback(importError(result)); return; }
            importCandidate = result.candidate; setFeedback(null, false);
        } catch { if (id === fileReadId) setFeedback('importReadError'); }
        finally {
            if (id === fileReadId) { importReading = false; render(); focusImport(); }
        }
    }
    function finishImport(result) {
        // Confirmed Writer readback/reconciliation is the authoritative snapshot.
        workspace = result.record; pending = null; importCandidate = null;
        importView = false; importFilename = ''; importFollowUp = true;
        onRecord(structuredClone(workspace)); refreshRecoveryCandidates();
        showLibrary(result.templateId ? { kind: 'template', id: result.templateId }
            : { kind: 'execution', id: result.executionId }, 'imported');
    }
    function persistImport() {
        if (!importCandidate || !importConfirmable || importReading) return Promise.resolve(false);
        return runMutation(async () => {
            const result = await importService.persistImport(importCandidate);
            if (result.status === 'confirmed') { finishImport(result); return; }
            if (result.status === 'uncertain') {
                pending = { kind: 'import', ticket: result.reconciliation }; setFeedback('importUncertain');
            } else if (result.error?.type === 'conflict') {
                importConfirmable = false; setFeedback('importConflict');
            } else setFeedback('importStorage');
            render();
        });
    }
    async function exportItem(kind, id) {
        const generation = openGeneration;
        await runMutation(async () => {
            // Read the current validated source, never the Card's older snapshot.
            // No Writer mutation or runtime ownership operation is involved.
            const result = await plannerService.loadWorkspace();
            if (!active || generation !== openGeneration) return;
            if (result.status !== 'success') { setFeedback('readFailed'); return; }
            const template = kind === 'template' ? result.workspace.templates.find(item => item.id === id) : null;
            const entry = kind === 'event' ? result.workspace.executions.find(item => item.execution.id === id) : null;
            if ((!template && !entry) || entry?.execution.lifecycle === 'active') { setFeedback('conflict'); return; }
            downloadTemplate({
                name: individualExportFilename(kind, template ? template.plan.name : entry.execution.currentPlan.name),
                text: template ? serializeEditorTemplate(template) : serializeEditorExecution(entry),
                ...(template ? { templateId: id } : { executionId: id }),
            });
        });
        if (active && generation === openGeneration) {
            [...root.querySelectorAll('[data-native-record-id]')].find(row => row.dataset.nativeRecordId === id
                && row.dataset.nativeRecordKind === (kind === 'template' ? 'template' : 'execution'))
                ?.querySelector('.native-entry-overflow')?.focus({ preventScroll: true });
        }
    }
    function requestHost(kind, entity) {
        return runMutation(async () => {
            const result = await onRequest({ kind, record: structuredClone(workspace), entity: structuredClone(entity) });
            if (result.status === 'cancelled') return;
            if (result.status === 'entered') { closeAfterMutation = 'timer'; return; }
            if (result.status === 'home') { closeAfterMutation = 'home'; return; }
            if (result.status === 'uncertain') {
                pending = { kind: 'host', ticket: structuredClone(result.ticket) }; setFeedback('uncertain'); render(); return;
            }
            if (['success', 'confirmed', 'partial', 'source'].includes(result.status)) {
                await finishWrite(result.status === 'partial' ? 'creationObserved' : 'saved'); return;
            }
            setFeedback(resultCode(result)); render();
        });
    }

    function renderFeedback(container, { editorActions = false } = {}) {
        const line = el('p', editorActions && feedbackCode === 'saved' ? '' : feedbackText(), 'planner-feedback'); line.dataset.error = String(feedbackError);
        line.hidden = editorActions && (!feedbackCode || feedbackCode === 'saved');
        line.setAttribute('role', 'status'); line.setAttribute('aria-live', 'polite'); container.append(line);
        if (recoveryNotice && (draft || archiveId)) {
            const notice = el('p', t()[recoveryNotice], 'planner-feedback'); notice.dataset.error = 'true';
            notice.setAttribute('role', 'alert'); container.append(notice);
        }
        if (pending) {
            const control = button(t().recheck, recheck, 'primary'); control.dataset.nativeRecheck = '';
            container.append(control);
        }
        if (templateCompletion) {
            const retry = button(templateCompletion === 'creationObserved' ? t().recoveryRetry : t().recoverySavedRetry, retryTemplateCompletion, 'primary');
            retry.dataset.templateSaveRetry = ''; container.append(retry);
        }
    }
    function heading(container) {
        const top = el('div', undefined, 'planner-top');
        const block = el('div'); const title = el('h1', t().heading); title.tabIndex = -1;
        block.append(title, el('p', t().internal, 'planner-hint'));
        const back = button(t().back, () => {
            if (archiveId) {
                returnToLibrary({ kind: 'execution', id: archiveId }); return;
            }
            if (!close()) return;
            onClose({ focus: 'menu' });
        }, 'planner-back');
        top.append(block, back); container.append(top);
    }
    function entityMeta(entity) {
        return `${t().identity}: ${entity.id} · ${t().revision}: ${entity.revision}`;
    }
    function bindLibraryPopover(control, panel, onOpen) {
        const tooltip = control.getAttribute('title');
        control.setAttribute('aria-expanded', 'false'); control.setAttribute('aria-controls', panel.id);
        control.setAttribute('popovertarget', panel.id); panel.setAttribute('popover', 'auto');
        let open = false; let positionFrame;
        function position(event) {
            if (!open || !panel.matches(':popover-open')) return;
            // Scrolling a tall menu must retain its internal scroll position.
            // Re-measuring its natural height would clamp scrollTop back to zero.
            if (event?.type === 'scroll' && event.target instanceof Node && panel.contains(event.target)) return;
            const viewport = window.visualViewport;
            const left = viewport?.offsetLeft ?? 0; const top = viewport?.offsetTop ?? 0;
            const width = viewport?.width ?? window.innerWidth; const height = viewport?.height ?? window.innerHeight;
            panel.style.maxWidth = `${Math.max(0, width - 16)}px`;
            panel.style.maxHeight = `${Math.max(0, height - 16)}px`;
            const anchor = control.getBoundingClientRect();
            const natural = panel.getBoundingClientRect();
            const belowSpace = Math.max(0, top + height - 8 - anchor.bottom - 6);
            const aboveSpace = Math.max(0, anchor.top - 6 - top - 8);
            const below = natural.height <= belowSpace || belowSpace >= aboveSpace;
            const space = below ? belowSpace : aboveSpace;
            // Scroll tall metadata on the roomier side instead of covering its invoker.
            if (space >= 44) panel.style.maxHeight = `${Math.min(height - 16, space)}px`;
            const box = panel.getBoundingClientRect();
            panel.style.left = `${Math.max(left + 8, Math.min(anchor.right - box.width, left + width - box.width - 8))}px`;
            panel.style.top = `${Math.max(top + 8, Math.min(below ? anchor.bottom + 6 : anchor.top - box.height - 6,
                top + height - box.height - 8))}px`;
        }
        function close(restore = false, nativeClosing = false) {
            if (!open) return;
            open = false; libraryPopoverClose = null;
            cancelAnimationFrame(positionFrame);
            if (tooltip === null) control.removeAttribute('title'); else control.title = tooltip;
            control.setAttribute('aria-expanded', 'false');
            window.removeEventListener('resize', position); window.removeEventListener('scroll', position, true);
            window.visualViewport?.removeEventListener('resize', position);
            window.visualViewport?.removeEventListener('scroll', position);
            document.removeEventListener('keydown', escape, true);
            const returnFocus = restore || panel.contains(document.activeElement);
            if (!nativeClosing && panel.matches(':popover-open')) panel.hidePopover();
            if (returnFocus && control.isConnected) control.focus({ preventScroll: true });
        }
        function escape(event) {
            if (event.key !== 'Escape') return;
            event.preventDefault(); event.stopPropagation(); close(true);
        }
        function opening() {
            libraryPopoverClose?.(); open = true; libraryPopoverClose = close;
            control.setAttribute('aria-expanded', 'true');
            // A real native activation checkpoints microtasks before showPopover finishes.
            // Measure after opening, before paint; toggle also covers programmatic activation.
            control.removeAttribute('title');
            positionFrame = requestAnimationFrame(() => { position(); if (open) onOpen?.(); });
            window.addEventListener('resize', position); window.addEventListener('scroll', position, true);
            window.visualViewport?.addEventListener('resize', position);
            window.visualViewport?.addEventListener('scroll', position);
            document.addEventListener('keydown', escape, true);
        }
        // Native popovertarget owns click/tap/Enter/Space toggling and light dismissal.
        panel.addEventListener('beforetoggle', event => {
            if (event.newState === 'closed') close(false, true);
            else opening();
        });
        panel.addEventListener('toggle', event => { if (event.newState === 'open') position(); });
        return close;
    }
    function entryInfo(entity, plan) {
        const control = el('button', undefined, 'native-entry-info'); control.type = 'button';
        control.append(libraryIcon('info'));
        control.setAttribute('aria-label', `${t().entryInfo}: ${plan.name}`);
        control.title = t().entryInfoTooltip;
        control.setAttribute('aria-haspopup', 'dialog'); control.setAttribute('aria-expanded', 'false');
        const panel = el('div', undefined, 'native-entry-popover'); panel.setAttribute('popover', 'auto');
        panel.id = `${root.id}-entry-info-${++libraryInfoId}`; panel.setAttribute('role', 'dialog');
        control.setAttribute('aria-controls', panel.id);
        // Retain the native invoker association for dismissal/focus semantics.
        control.setAttribute('popovertarget', panel.id);
        const title = el('h4', plan.name); title.id = `${panel.id}-title`;
        panel.setAttribute('aria-labelledby', title.id);
        const dismiss = button(t().closeInfo, () => close(true));
        const metadata = el('dl');
        const detail = (label, value) => metadata.append(el('dt', label), el('dd', value));
        detail(t().identity, entity.id); detail(t().revision, entity.revision);
        if (entity.kind === 'execution') {
            detail(t().runtimeRevision, entity.runtimeRevision);
            if (entity.source) detail(entity.source.kind === 'template' ? t().source : t().builtinSource, entity.source.id);
            else detail(t().source, t().noSource);
            const date = (label, timestamp) => {
                const value = new Date(timestamp);
                detail(label, Number.isNaN(value.getTime()) ? t().recoveryTimeUnavailable : value.toLocaleString(language));
            };
            if (entity.attempt) date(t().attemptStarted, entity.attempt.startedAt);
            if (entity.completion) date(t().completedAt, entity.completion.completedAt);
        }
        panel.append(title, metadata, dismiss);
        const close = bindLibraryPopover(control, panel);
        return { control, panel };
    }
    function entryOverflow(plan, items) {
        const control = el('button', undefined, 'native-entry-overflow'); control.type = 'button';
        control.append(libraryIcon('more')); control.setAttribute('aria-label', `${t().moreActions}: ${plan.name}`);
        control.title = t().moreActions;
        const panel = el('div', undefined, 'native-entry-popover phase-category-popover native-entry-menu');
        panel.id = `${root.id}-entry-menu-${++libraryInfoId}`;
        panel.setAttribute('role', items.length ? 'menu' : 'dialog');
        panel.setAttribute('aria-label', `${t().moreActions}: ${plan.name}`);
        control.setAttribute('aria-haspopup', items.length ? 'menu' : 'dialog');
        let initial = 0;
        const options = items.map(item => {
            const option = button('', () => { close(true); item.action(control); });
            if (item.description) {
                const description = el('p', item.description, 'native-menu-explanation');
                description.id = `${panel.id}-${item.key}-description`; description.setAttribute('role', 'none');
                option.setAttribute('aria-describedby', description.id); panel.append(description);
            }
            option.append(libraryIcon(item.icon), el('span', item.label));
            option.setAttribute('role', 'menuitem'); option.tabIndex = -1;
            option.dataset.libraryAction = item.key;
            if (item.destructive) option.classList.add('native-menu-destructive');
            panel.append(option); return option;
        });
        if (!items.length) {
            panel.tabIndex = -1; panel.append(el('p', t().noAdditionalActions, 'native-menu-empty'));
        }
        const close = bindLibraryPopover(control, panel, () => (options[initial] ?? panel).focus({ preventScroll: true }));
        control.addEventListener('keydown', event => {
            if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
            event.preventDefault(); initial = event.key === 'ArrowUp' ? Math.max(0, options.length - 1) : 0;
            if (!panel.matches(':popover-open')) control.click();
            else (options[initial] ?? panel).focus({ preventScroll: true });
        });
        // Native Tab leaves from the invoker; menu arrows/Home/End operate its available items.
        panel.addEventListener('keydown', event => {
            if (event.key === 'Tab') { close(true); return; }
            if (!options.length || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const index = options.indexOf(document.activeElement);
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
                : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
            options[next].focus({ preventScroll: true });
        });
        panel.addEventListener('beforetoggle', event => { if (event.newState === 'closed') initial = 0; });
        return { control, panel };
    }
    function libraryCard(entity, plan, kind) {
        const row = el('li', undefined, 'native-library-card'); const info = el('div', undefined, 'native-entry-content');
        row.dataset.nativeRecordId = entity.id; row.dataset.nativeRecordKind = kind;
        if (entity.lifecycle === 'active') row.classList.add('native-library-card-active');
        const header = el('div', undefined, 'native-entry-header');
        const category = el('span', undefined, 'native-entry-category');
        category.setAttribute('role', 'img'); category.setAttribute('aria-label', `${t().category}: ${t()[plan.category]}`);
        category.append(libraryIcon(plan.category));
        const { control, panel } = entryInfo(entity, plan);
        header.append(category, el('h3', plan.name), control, panel);
        const metadata = el('div', undefined, 'native-entry-summary');
        const { totalSeconds, missing } = summarizePhaseDurations(plan.phases.map(phase => phase.durationSeconds));
        const duration = el('span'); duration.append(libraryIcon('clock'), `${totalSeconds / 60} ${t().minutes}`);
        duration.setAttribute('aria-label', `${t().total}: ${totalSeconds / 60} ${t().minutes}`);
        const phases = el('span'); phases.append(libraryIcon('list'), t().phaseCount(plan.phases.length));
        metadata.append(duration, phases);
        // Eligibility hints below carry the concrete missing-timebox reason where Start is offered.
        if (missing && !['template', 'planned'].includes(entity.lifecycle ?? kind)) metadata.append(el('span', t().missingTimeboxes(missing)));
        header.append(metadata); info.append(header);
        const actions = el('div', undefined, 'planner-actions rundown-actions native-entry-actions');
        row.append(info, actions); return { row, info, actions, header };
    }
    function templateRow(template) {
        const { row, info, actions, header } = libraryCard(template, template.plan, 'template');
        const reason = startEligibilityReason(template.plan);
        const edit = () => beginTemplate(template.id);
        if (reason !== null) {
            info.append(startUnavailableHint(language, reason, template.plan));
            actions.append(button(t().edit, edit, 'rundown-launch'));
        } else {
            actions.append(button(t().launchTemplate, () => requestHost('launchTemplate', template), 'rundown-launch'));
            const pencil = button('', edit, 'native-entry-edit'); pencil.append(libraryIcon('edit'));
            pencil.dataset.libraryAction = 'edit'; pencil.setAttribute('aria-label', `${t().edit}: ${template.plan.name}`); pencil.title = t().edit;
            header.append(pencil);
        }
        actions.append(button(t().createExecution, () => beginNewExecution(template), 'rundown-launch'));
        const menu = entryOverflow(template.plan, [
            { key: 'export', label: t().exportTemplate, icon: 'export', action: () => exportItem('template', template.id) },
            { key: 'delete', label: t().delete, icon: 'delete', destructive: true, action: trigger => openDeleteDialog(template, trigger) },
        ]);
        header.append(menu.control, menu.panel); return row;
    }
    function executionRow(entry) {
        const execution = entry.execution;
        const { row, info, actions, header } = libraryCard(execution, execution.currentPlan, 'execution');
        const items = [];
        if (execution.lifecycle === 'planned') {
            const reason = startEligibilityReason(execution.currentPlan);
            if (reason !== null) info.append(startUnavailableHint(language, reason, execution.currentPlan));
            else actions.append(button(t().startExecution, () => requestHost('activateExecution', entry), 'rundown-launch'));
            actions.append(button(t().edit, () => beginExecution(execution.id), reason !== null ? 'rundown-launch' : undefined));
            items.push({ key: 'export', label: t().exportTemplate, icon: 'export', action: () => exportItem('event', execution.id) });
        } else if (execution.lifecycle === 'active') {
            actions.append(button(t().openTimer, () => requestHost('showActive', entry), 'rundown-launch'));
        } else if (execution.lifecycle === 'suspended') {
            actions.append(button(t().resumeExecution, () => requestHost('resumeExecution', entry), 'rundown-launch'));
            if (execution.attempt !== null) actions.append(button(t().completeExecution,
                event => openLifecycleDialog('completeExecution', entry, event.currentTarget)));
            items.push(
                { key: 'export', label: t().exportTemplate, icon: 'export', description: t().suspendedExport,
                    action: () => exportItem('event', execution.id) },
                { key: 'retain', label: t().retainPlan, icon: 'retain', action: trigger => openLifecycleDialog('retainPlan', entry, trigger) },
                { key: 'discard', label: t().discardExecution, icon: 'delete', destructive: true,
                    action: trigger => openLifecycleDialog('discardExecution', entry, trigger) },
            );
        } else {
            actions.append(button(t().openArchive, () => { archiveId = execution.id; render(); }, 'rundown-launch'));
            items.push({ key: 'export', label: t().exportTemplate, icon: 'export', action: () => exportItem('event', execution.id) });
        }
        const menu = entryOverflow(execution.currentPlan, items); header.append(menu.control, menu.panel);
        return row;
    }
    function renderLibraryCollection(container, key, entries, row) {
        const body = el('div'); body.dataset.libraryCollection = key; body.id = `${root.id}-library-${key}`;
        function renderPage() {
            libraryPopoverClose?.();
            const page = libraryPage(entries, libraryPages[key]); libraryPages[key] = page.page;
            const list = el('ul', undefined, 'template-library'); list.id = `${body.id}-list`;
            page.entries.forEach(entry => list.append(row(entry))); body.replaceChildren(list);
            if (page.pageCount === 1) return;
            const nav = el('nav', undefined, 'native-library-pagination'); nav.dataset.libraryPagination = key;
            nav.setAttribute('aria-label', `${t()[key]} · ${t().pages}`);
            const info = el('span', t().page(page.page + 1, page.pageCount)); info.dataset.libraryPageInfo = '';
            info.id = `${body.id}-page-info`;
            info.tabIndex = -1; info.setAttribute('role', 'status'); info.setAttribute('aria-live', 'polite'); info.setAttribute('aria-atomic', 'true');
            const move = direction => {
                if (mutationBlocked()) return;
                libraryPages[key] = page.page + (direction === 'next' ? 1 : -1); renderPage();
                const control = body.querySelector(`[data-library-page-action="${direction}"]`);
                focusLibraryElement(control.disabled ? body.querySelector('[data-library-page-info]') : control);
            };
            const previous = button(t().previousPage, () => move('previous'));
            const next = button(t().nextPage, () => move('next'));
            for (const [control, action, label] of [[previous, 'previous', t().previousPage], [next, 'next', t().nextPage]]) {
                control.dataset.libraryPageAction = action;
                control.setAttribute('aria-label', `${t()[key]} · ${t().pages} · ${label}`); control.setAttribute('aria-controls', list.id);
                control.setAttribute('aria-describedby', info.id);
            }
            previous.disabled = page.page === 0; next.disabled = page.page === page.pageCount - 1;
            nav.append(previous, info, next); body.append(nav);
        }
        renderPage(); container.append(body); return body;
    }
    function group(container, lifecycle) {
        const entries = libraryEvents(workspace.executions, lifecycle);
        if (!entries.length) return;
        const section = el('section', undefined, 'native-library-group'); section.dataset.libraryGroup = lifecycle;
        const title = el('h2', undefined, 'rundown-list-heading');
        const body = renderLibraryCollection(section, lifecycle, entries, executionRow);
        body.hidden = !libraryGroups[lifecycle];
        const control = button('', () => {
            libraryPopoverClose?.();
            libraryGroups[lifecycle] = !libraryGroups[lifecycle];
            body.hidden = !libraryGroups[lifecycle];
            control.setAttribute('aria-expanded', String(libraryGroups[lifecycle]));
        }, 'native-library-disclosure');
        control.dataset.libraryDisclosure = lifecycle;
        control.setAttribute('aria-expanded', String(libraryGroups[lifecycle])); control.setAttribute('aria-controls', body.id);
        const chevron = el('span', '›', 'native-library-chevron'); chevron.setAttribute('aria-hidden', 'true');
        control.append(chevron, el('span', t()[lifecycle]), el('span', String(entries.length), 'native-library-count'));
        title.append(control); section.prepend(title); container.append(section);
    }
    function selectLibraryTab(tab, focus = false) {
        libraryPopoverClose?.();
        libraryTab = tab;
        for (const control of root.querySelectorAll('[data-library-tab]')) {
            const selected = control.dataset.libraryTab === tab;
            control.setAttribute('aria-selected', String(selected)); control.tabIndex = selected ? 0 : -1;
            if (selected && focus) control.focus({ preventScroll: true });
        }
        for (const panel of root.querySelectorAll('[data-library-panel]')) panel.hidden = panel.dataset.libraryPanel !== tab;
    }
    function renderLibraryTabs(container) {
        const tabs = el('div', undefined, 'native-library-tabs'); tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', t().library);
        for (const key of ['templates', 'events']) {
            const tab = button(t()[key], () => selectLibraryTab(key)); tab.dataset.libraryTab = key;
            tab.id = `${root.id}-library-tab-${key}`; tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', `${root.id}-library-panel-${key}`);
            tab.setAttribute('aria-selected', String(libraryTab === key)); tab.tabIndex = libraryTab === key ? 0 : -1;
            tab.addEventListener('keydown', event => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                event.preventDefault();
                selectLibraryTab(event.key === 'Home' ? 'templates' : event.key === 'End' ? 'events'
                    : libraryTab === 'templates' ? 'events' : 'templates', true);
            });
            tabs.append(tab);
        }
        container.append(tabs);
    }
    function openImport(event) {
        if (mutationBlocked()) return;
        if (!importView) importReturn = event?.currentTarget?.hasAttribute('data-import-next') ? 'next' : 'entry';
        const input = root.querySelector('[data-native-import-file]');
        // Reset before activation permits reliable same-file reselection. Cancellation
        // changes neither candidate, Library state, feedback nor persistent content.
        input.value = ''; input.click();
    }
    function importPicker(container) {
        const input = el('input'); input.type = 'file'; input.accept = 'application/json,.json';
        input.hidden = true; input.dataset.nativeImportFile = ''; input.setAttribute('aria-label', t().import);
        input.addEventListener('change', () => { if (input.files[0]) void prepareImport(input.files[0]); });
        input.addEventListener('cancel', () => {
            const selector = importView ? '[data-import-file-change]' : importReturn === 'next' ? '[data-import-next]' : `[data-library-panel="${libraryTab}"] [data-import-entry]`;
            root.querySelector(selector)?.focus({ preventScroll: true });
        });
        container.append(input);
    }
    function cancelImport() {
        if (mutationBlocked()) return;
        fileReadId++; importView = false; importCandidate = null; importReading = false; importFilename = '';
        setFeedback(null, false); render();
        root.querySelector(`[data-library-panel="${libraryTab}"] [data-import-entry]`)?.focus({ preventScroll: true });
    }
    function libraryActions(container) {
        const actions = el('div', undefined, 'planner-actions native-library-actions');
        const entry = button(t().import, openImport); entry.dataset.importEntry = '';
        actions.append(button(t().create, () => beginTemplate(), 'primary'));
        // A successful import temporarily replaces the regular entry with its follow-up.
        if (!(importFollowUp && feedbackCode === 'imported')) actions.append(entry);
        container.append(actions);
    }
    function libraryEmpty(container, templates) {
        const empty = el('div', undefined, 'native-library-empty');
        const fullyEmpty = !workspace.templates.length && !workspace.executions.length;
        empty.append(el('h2', templates ? fullyEmpty ? t().welcome : t().emptyTemplates : t().emptyEvents),
            el('p', templates ? fullyEmpty ? t().welcomeHint : t().emptyTemplatesHint : t().emptyEventsHint));
        libraryActions(empty);
        if (!templates && workspace.templates.length) empty.append(button(t().templates, () => selectLibraryTab('templates', true)));
        empty.append(el('p', t().localHint, 'planner-hint')); container.append(empty);
    }
    function renderImportReview() {
        const section = el('section', undefined, 'native-import-review'); section.dataset.importReview = '';
        const title = el('h1', t().importReview); title.tabIndex = -1; title.dataset.importHeading = '';
        section.append(title);
        const filename = el('p', `${t().importFilename}: ${importFilename}`, 'planner-hint'); section.append(filename);
        renderFeedback(section);
        if (feedbackCode) {
            const message = section.querySelector('.planner-feedback'); message.tabIndex = -1; message.dataset.importFeedback = '';
        }
        if (importCandidate) {
            const template = importCandidate.template;
            const entity = template ?? importCandidate.entry.execution;
            const plan = template ? template.plan : entity.currentPlan;
            const list = el('ul', undefined, 'template-library');
            const { row, actions } = libraryCard(entity, plan, template ? 'template' : 'execution');
            actions.remove(); row.dataset.importPreview = '';
            const type = template ? t().importTemplateType : `${t().importEventType} · ${t()[entity.lifecycle]}`
                + (entity.lifecycle === 'suspended' ? ` · ${t()[entity.attempt ? 'importStarted' : 'importNeverStarted']}` : '');
            row.append(el('p', type, 'planner-hint')); list.append(row); section.append(list);
            if (importCandidate.naming.originalName !== importCandidate.naming.proposedName) {
                const collision = el('p', t().importCollision, 'planner-hint'); collision.dataset.importCollision = ''; section.append(collision);
            }
        }
        const actions = el('div', undefined, 'planner-actions native-import-actions');
        if (importCandidate) {
            const collision = importCandidate.naming.originalName !== importCandidate.naming.proposedName;
            const confirm = button(t()[collision ? 'importCopy' : 'importConfirm'], persistImport, 'primary');
            confirm.dataset.action = 'confirm-import'; confirm.disabled = !importConfirmable || importReading;
            actions.append(confirm);
        }
        const another = button(t().importAnotherFile, openImport); another.dataset.importFileChange = '';
        const cancel = button(t().importCancel, cancelImport); cancel.dataset.importCancel = '';
        actions.append(another, cancel); section.append(actions); importPicker(section); root.replaceChildren(section);
    }
    function renderRecoveries(container) {
        if (!recoveryNotice && !recoveryLoadError && !recoveryCandidates.length && !recoveryErrors.length) return;
        const section = el('section', undefined, 'native-library-recovery'); section.dataset.templateRecoveries = '';
        const hasRestorable = !recoveryLoadError && recoveryCandidates.some(candidate => candidate.status === 'restorable');
        const title = el('h2', t()[hasRestorable ? 'recoveryHeading' : 'recoveryAttentionHeading']);
        title.tabIndex = -1; title.dataset.recoveryHeading = ''; section.append(title);
        section.setAttribute('aria-labelledby', title.id = `${root.id}-recovery-heading`);
        if (hasRestorable) section.append(el('p', t().recoveryIntro, 'planner-hint'));
        if (recoveryNotice) {
            const notice = el('p', t()[recoveryNotice], 'planner-feedback'); notice.dataset.error = 'true';
            notice.setAttribute('role', 'alert'); section.append(notice);
        }
        if (recoveryLoadError) {
            const error = el('p', t().recoveryLoadFailed, 'planner-feedback'); error.dataset.error = 'true'; error.setAttribute('role', 'alert');
            section.append(error, button(t().recoveryRetry, retryRecoveryLoad, 'primary')); container.append(section); return;
        }
        const list = el('ul', undefined, 'native-recovery-list');
        for (const candidate of recoveryCandidates) {
            const { record, status } = candidate; const row = el('li', undefined, 'native-recovery-card');
            row.dataset.recoveryId = record.recoveryId; row.dataset.recoveryStatus = status;
            const detailId = `native-recovery-detail-${record.recoveryId}`;
            const detailsOpen = recoveryDetailId === record.recoveryId;
            const info = el('div', undefined, 'native-recovery-info');
            info.append(el('p', record.editorKind === 'template' ? t().templateEntity : t().executionEntity, 'native-recovery-kind'),
                el('h3', recoveryName(record)));
            info.append(el('p', t()[status === 'restorable' ? 'recoveryRestorable'
                : status === 'pending' ? 'recoveryPending' : 'recoveryConflict'], 'planner-feedback'));
            const savedAt = el('p', `${t().recoverySavedAt}: `, 'planner-hint');
            const checkpoint = new Date(record.savedAt);
            if (Number.isFinite(checkpoint.getTime())) {
                const time = el('time', checkpoint.toLocaleString(language, { dateStyle: 'medium', timeStyle: 'short' }));
                time.dateTime = checkpoint.toISOString(); savedAt.append(time);
            } else savedAt.append(el('span', t().recoveryTimeUnavailable));
            info.append(savedAt);
            row.append(info);
            if (status !== 'conflict') {
                const continueEditing = button(t()[status === 'pending' ? 'recoveryPendingAction' : 'recoveryRestore'],
                    () => restoreRecovery(candidate), 'primary native-recovery-continue');
                row.append(continueEditing);
            }
            const actions = el('div', undefined, 'planner-actions native-recovery-secondary');
            const review = button(t().recoveryReview, () => {
                const open = recoveryDetailId !== record.recoveryId;
                recoveryDetailId = open ? record.recoveryId : null; render();
                const rendered = root.querySelector(`[data-recovery-id="${CSS.escape(record.recoveryId)}"]`);
                (open ? rendered?.querySelector('textarea') : rendered?.querySelector('[data-recovery-review]'))
                    ?.focus({ preventScroll: true });
            });
            review.dataset.recoveryReview = '';
            review.setAttribute('aria-expanded', String(detailsOpen));
            review.setAttribute('aria-controls', detailId);
            actions.append(review, button(t().recoveryExport, () => exportRecovery(record)));
            if (record.editorKind === 'template' || record.state !== 'pending') {
                actions.append(button(t().recoveryDiscard, () => discardRecovery(candidate)));
            }
            const detail = el('section', undefined, 'native-recovery-detail'); detail.id = detailId; detail.hidden = !detailsOpen;
            detail.append(el('h4', t().recoveryDetails));
            const json = el('textarea'); json.rows = 8; json.readOnly = true; json.value = JSON.stringify(record, null, 2);
            json.setAttribute('aria-label', t().recoveryDetails); detail.append(json);
            if (status === 'restorable') {
                const options = el('details', undefined, 'native-recovery-options'); options.dataset.recoveryOptions = '';
                options.open = recoveryOptionsExpanded.has(record.recoveryId);
                const rememberOptions = open => {
                    if (open) recoveryOptionsExpanded.add(record.recoveryId);
                    else recoveryOptionsExpanded.delete(record.recoveryId);
                };
                options.addEventListener('toggle', () => {
                    if (!options.isConnected) return;
                    rememberOptions(options.open);
                });
                const summary = el('summary', t().recoveryMoreOptions);
                summary.setAttribute('aria-label', `${t().recoveryMoreOptions}: ${recoveryName(record)}`);
                // Remember activation before a following action can rerender; native toggle is deferred.
                summary.addEventListener('click', () => rememberOptions(!options.open));
                options.append(summary, actions, detail); row.append(options);
            } else row.append(actions, detail);
            list.append(row);
        }
        for (const item of recoveryErrors) {
            const row = el('li', undefined, 'native-recovery-card'); const error = el('p', t().recoveryCorrupt, 'planner-feedback');
            error.dataset.error = 'true'; error.setAttribute('role', 'alert');
            const details = el('details', undefined, 'native-recovery-detail'); details.append(el('summary', t().recoveryDetails),
                el('p', `${item.code} · ${item.key}`, 'planner-hint'));
            row.append(error, details); list.append(row);
        }
        section.append(list); container.append(section);
    }
    function renderLibrary() {
        libraryPages.templates = libraryPage(workspace.templates, libraryPages.templates).page;
        for (const lifecycle of ['planned', 'active', 'suspended', 'completed']) {
            libraryPages[lifecycle] = libraryPage(libraryEvents(workspace.executions, lifecycle), libraryPages[lifecycle]).page;
        }
        const section = el('section'); heading(section);
        renderFeedback(section);
        if (importFollowUp && feedbackCode === 'imported') {
            const next = button(t().importNext, openImport); next.dataset.importNext = ''; section.append(next);
        }
        renderRecoveries(section);
        renderLibraryTabs(section);
        for (const key of ['templates', 'events']) {
            const panel = el('section', undefined, 'native-library-panel'); panel.dataset.libraryPanel = key;
            panel.id = `${root.id}-library-panel-${key}`; panel.setAttribute('role', 'tabpanel');
            panel.setAttribute('aria-labelledby', `${root.id}-library-tab-${key}`); panel.tabIndex = 0;
            panel.hidden = libraryTab !== key;
            const entries = key === 'templates' ? workspace.templates : workspace.executions;
            if (!entries.length) libraryEmpty(panel, key === 'templates');
            else {
                libraryActions(panel);
                if (key === 'templates') {
                    renderLibraryCollection(panel, 'templates', libraryTemplates(workspace.templates, language), templateRow);
                } else for (const lifecycle of ['planned', 'active', 'suspended', 'completed']) group(panel, lifecycle);
            }
            section.append(panel);
        }
        importPicker(section);
        root.replaceChildren(section); renderDeleteDialog();
    }
    function controlLabel(text, control) { const label = el('label'); label.append(el('span', text), control); return label; }
    function editTemplate(changes) { checkpointTemplateDraft(editNativeTemplateDraft(draft, changes)); }
    function expandedPhaseIds() {
        return new Set([...root.querySelectorAll('[data-native-phase-id]')]
            .filter(row => row.querySelector('[data-action="details"]')?.getAttribute('aria-expanded') === 'true')
            .map(row => row.dataset.nativePhaseId));
    }
    function restorePhaseDisclosures(ids) {
        for (const phaseId of ids) {
            const row = root.querySelector(`[data-native-phase-id="${CSS.escape(phaseId)}"]`);
            const disclosure = row?.querySelector('[data-action="details"]');
            const details = row?.querySelector('.native-phase-details');
            if (!disclosure || !details) continue;
            details.hidden = false; disclosure.setAttribute('aria-expanded', 'true');
        }
    }
    function savePresentation() {
        const field = document.activeElement;
        return {
            expanded: expandedPhaseIds(),
            scroll: [window.scrollX, window.scrollY],
            field: root.contains(field) ? field.dataset.field : null,
            phaseId: field?.closest('[data-native-phase-id]')?.dataset.nativePhaseId,
            selection: field?.selectionStart == null ? null : [field.selectionStart, field.selectionEnd],
        };
    }
    function restoreSavePresentation({ expanded, scroll, field, phaseId, selection }) {
        restorePhaseDisclosures(expanded);
        if (field) {
            const scope = phaseId ? root.querySelector(`[data-native-phase-id="${CSS.escape(phaseId)}"]`) : root;
            const control = scope?.querySelector(`[data-field="${CSS.escape(field)}"]`);
            control?.focus({ preventScroll: true });
            if (selection) control?.setSelectionRange?.(...selection);
        } else {
            root.querySelector('[data-native-recheck], [data-template-save-retry], [data-field="name"]')
                ?.focus({ preventScroll: true });
        }
        window.scrollTo(...scroll);
    }
    function scheduleActionLayout() {
        if (!active || actionLayoutFrame !== null) return;
        actionLayoutFrame = requestAnimationFrame(() => { actionLayoutFrame = null; updateActionLayout(); });
    }
    function updateActionLayout() {
        if (!active) return;
        const field = document.activeElement;
        const editing = root.contains(field) && field.matches('input, textarea, select');
        // Read only the browser viewport, never action-bar/field geometry. Layout
        // writes and scroll corrections here can feed iOS viewport events back
        // into themselves while its keyboard is opening or panning.
        const height = window.visualViewport?.height ?? window.innerHeight;
        root.classList.toggle('native-editing-viewport', Boolean(editing
            && Math.ceil(height) < document.documentElement.clientHeight));
    }
    function destroyPhaseDragging() {
        phaseDragToken += 1;
        phaseDragCleanup?.(); phaseDragCleanup = null;
    }
    function focusAddedPhaseTitle(phaseId) {
        // Synchronous focus preserves the user gesture needed by iOS keyboards;
        // the browser owns revealing the field, including keyboard animation.
        root.querySelector(`[data-native-phase-id="${CSS.escape(phaseId)}"] [data-field="title"]`)?.focus();
    }
    function repositionPhase(phaseId, position, focus = 'position', announcement = '') {
        const expanded = expandedPhaseIds();
        const scroll = { x: window.scrollX, y: window.scrollY };
        checkpointTemplateDraft(repositionNativeDraftPhase(draft, phaseId, position));
        phaseDragAnnouncement = announcement;
        render(); restorePhaseDisclosures(expanded);
        const action = focus === 'drag' ? 'drag' : 'position';
        const trigger = root.querySelector(`[data-native-phase-id="${CSS.escape(phaseId)}"] [data-action="${action}"]`);
        trigger?.focus({ preventScroll: true });
        window.scrollTo(scroll.x, scroll.y);
        if (trigger) {
            const bounds = trigger.getBoundingClientRect();
            const viewportHeight = window.visualViewport?.height || window.innerHeight;
            if (bounds.top < 0 || bounds.bottom > viewportHeight) {
                trigger.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }
        }
    }
    function renderResourceMutation(phaseId, focusSelector, focusOptions) {
        const expanded = expandedPhaseIds(); expanded.add(phaseId); resourceErrors = new Map();
        render(); restorePhaseDisclosures(expanded);
        root.querySelector(`[data-native-phase-id="${CSS.escape(phaseId)}"] ${focusSelector}`)
            ?.focus(focusOptions);
    }
    const emptyResource = resource => !resource.label.trim() && !resource.url.trim();
    function renderResources(details, phase) {
        details.append(el('h3', t().resources));
        phase.resources.forEach((resource, index) => {
            const row = el('div', undefined, 'native-workspace-resource');
            row.dataset.resourceIndex = String(index);
            const label = el('input'); label.type = 'text'; label.value = resource.label;
            label.dataset.resourceField = 'label';
            const labelError = resourceErrors.get(`${phase.id}:${index}:label`);
            label.setAttribute('aria-label', t().resourceLabel); label.addEventListener('input', () => {
                const current = draft.template.phases.find(item => item.id === phase.id);
                const resources = structuredClone(current.resources); resources[index].label = label.value;
                checkpointTemplateDraft(editNativePhaseDraft(draft, phase.id, { resources }));
                resourceErrors.delete(`${phase.id}:${index}:label`);
                label.removeAttribute('aria-invalid'); label.removeAttribute('aria-describedby');
                label.parentElement?.querySelector('.native-resource-error')?.remove();
            });
            const url = el('input'); url.type = 'text'; url.value = resource.url; url.inputMode = 'url';
            url.dataset.resourceField = 'url';
            const urlError = resourceErrors.get(`${phase.id}:${index}:url`);
            url.setAttribute('aria-label', t().resourceUrl); url.addEventListener('input', () => {
                const current = draft.template.phases.find(item => item.id === phase.id);
                const resources = structuredClone(current.resources); resources[index].url = url.value;
                checkpointTemplateDraft(editNativePhaseDraft(draft, phase.id, { resources }));
                const href = safeLink(url.value); preview.hidden = !href; if (href) preview.href = href;
                resourceErrors.delete(`${phase.id}:${index}:url`);
                url.removeAttribute('aria-invalid'); url.removeAttribute('aria-describedby');
                url.parentElement?.querySelector('.native-resource-error')?.remove();
            });
            const preview = el('a', t().openResource); preview.target = '_blank'; preview.rel = 'noopener noreferrer';
            const href = safeLink(resource.url); preview.hidden = !href; if (href) preview.href = href;
            const remove = button(t().removeResource, () => {
                const resources = structuredClone(draft.template.phases.find(item => item.id === phase.id).resources);
                resources.splice(index, 1); checkpointTemplateDraft(editNativePhaseDraft(draft, phase.id, { resources }));
                const focusIndex = Math.min(index, resources.length - 1);
                renderResourceMutation(phase.id, focusIndex >= 0
                    ? `[data-resource-index="${focusIndex}"] [data-resource-field="label"]`
                    : '[data-action="add-resource"]', { preventScroll: true });
            });
            const labelControl = controlLabel(t().resourceLabel, label);
            const urlControl = controlLabel(t().resourceUrl, url);
            for (const [control, controlLabelElement, code] of [[label, labelControl, labelError], [url, urlControl, urlError]]) {
                if (!code) continue;
                const error = el('span', t()[code], 'planner-feedback native-resource-error');
                error.id = `native-resource-error-${crypto.randomUUID()}`; error.dataset.error = 'true';
                control.setAttribute('aria-invalid', 'true'); control.setAttribute('aria-describedby', error.id);
                controlLabelElement.append(error);
            }
            row.append(labelControl, urlControl, preview, remove); details.append(row);
        });
        const add = button(t().addResource, () => {
            const current = draft.template.phases.find(item => item.id === phase.id);
            const index = current.resources.length;
            checkpointTemplateDraft(editNativePhaseDraft(draft, phase.id, { resources: [...current.resources, { label: '', url: '' }] }));
            renderResourceMutation(phase.id, `[data-resource-index="${index}"] [data-resource-field="label"]`);
        });
        add.dataset.action = 'add-resource'; details.append(add);
    }
    function renderPhase(phase, index, list) {
        const fields = createNativePhaseFields({
            getDraft: () => draft, onDraftChange: checkpointTemplateDraft, phaseId: phase.id, language,
            onReposition: repositionPhase,
        });
        const details = fields.element.querySelector('.native-phase-details');
        details.prepend(el('p', t().indicators(Boolean(phase.notes.trim()), phase.resources.filter(resource => !emptyResource(resource)).length), 'planner-hint'));
        const notes = el('textarea'); notes.rows = 4; notes.value = phase.notes; notes.dataset.field = 'notes';
        notes.addEventListener('input', () => checkpointTemplateDraft(editNativePhaseDraft(draft, phase.id, { notes: notes.value })));
        details.append(controlLabel(t().notes, notes)); renderResources(details, phase);
        const actions = el('div', undefined, 'planner-actions native-workspace-phase-actions');
        const structural = (label, operation, focusId = phase.id) => button(label, () => {
            checkpointTemplateDraft(operation()); render();
            const focus = draft.template.phases.length
                ? root.querySelector(`[data-native-phase-id="${CSS.escape(focusId)}"] [data-action="details"]`)
                : root.querySelector('.add-phase');
            focus?.focus({ preventScroll: true });
        });
        const earlier = button(t().earlier, () => repositionPhase(phase.id, index)); earlier.disabled = index === 0;
        const later = button(t().later, () => repositionPhase(phase.id, index + 2)); later.disabled = index === draft.template.phases.length - 1;
        const fallback = draft.template.phases[index + 1]?.id || draft.template.phases[index - 1]?.id;
        actions.append(earlier, later, structural(t().removePhase, () => removeNativeDraftPhase(draft, phase.id), fallback));
        details.append(actions); list.append(fields.element);
    }
    function updateDurationSummary() {
        const total = root.querySelector('[data-duration-total]');
        if (!total) return;
        const missingNotice = root.querySelector('[data-duration-missing]');
        const { totalSeconds, missing } = summarizePhaseDurations(
            draft.template.phases.map(phase => normalizeDraftDuration(phase.durationSeconds)),
        );
        const totalText = `${t().total}: ${totalSeconds / 60} ${t().minutes}`;
        const missingText = missing ? t().missingTimeboxes(missing) : '';
        if (total.textContent !== totalText) total.textContent = totalText;
        if (missingNotice.textContent !== missingText) missingNotice.textContent = missingText;
        missingNotice.hidden = !missing;
    }
    function renderEditor() {
        destroyPhaseDragging();
        const section = el('section'); heading(section);
        const form = el('form', undefined, 'native-workspace-editor');
        form.addEventListener('submit', event => { event.preventDefault(); save(); });
        const title = editorKind === 'template' ? (draft.mode === 'create' ? t().newTemplate : t().templateEditor)
            : editorKind === 'newExecution' ? t().newExecution : t().executionEditor;
        form.append(el('h2', title), el('p', editorKind === 'template' ? t().templateEntity : t().executionEntity, 'planner-hint'));
        const recovery = el('p', recoveryWarning ? t().recoveryWarning : '', 'planner-feedback');
        recovery.dataset.templateRecoveryWarning = ''; recovery.dataset.error = 'true'; recovery.setAttribute('role', 'alert');
        recovery.hidden = !recoveryWarning;
        const metadata = el('div', undefined, 'planner-metadata');
        const name = el('input'); name.type = 'text'; name.required = true; name.maxLength = 120; name.value = draft.template.name; name.dataset.field = 'name';
        name.addEventListener('input', () => editTemplate({ name: name.value })); metadata.append(controlLabel(t().name, name));
        // Reuse Phase category button/group vocabulary and native button keyboard semantics.
        // Rundown options use the same SVG mapping as Library, with their distinct taxonomy.
        const category = el('div', undefined, 'phase-category-control native-rundown-category');
        const categoryLabel = el('span', t().category); categoryLabel.id = `${root.id}-rundown-category-label`;
        const categoryButton = el('button', undefined, 'phase-category-button native-rundown-category-button');
        categoryButton.type = 'button'; categoryButton.dataset.action = 'rundown-category';
        const categoryPanel = el('div', undefined, 'phase-category-popover'); categoryPanel.hidden = true;
        categoryPanel.id = `${root.id}-rundown-category-options`; categoryPanel.setAttribute('role', 'group');
        categoryPanel.setAttribute('aria-labelledby', categoryLabel.id);
        categoryButton.setAttribute('aria-controls', categoryPanel.id); categoryButton.setAttribute('aria-expanded', 'false');
        const categoryOptions = new Map();
        function refreshCategory() {
            const selected = draft.template.category;
            categoryButton.replaceChildren(libraryIcon(selected), el('span', t()[selected]));
            categoryButton.setAttribute('aria-label', `${t().category}: ${t()[selected]}`);
            categoryButton.title = t()[selected];
            for (const [value, option] of categoryOptions) option.setAttribute('aria-pressed', String(value === selected));
        }
        function closeCategory(restore = false) {
            categoryPanel.hidden = true; categoryButton.setAttribute('aria-expanded', 'false');
            if (restore) categoryButton.focus({ preventScroll: true });
        }
        categoryButton.addEventListener('click', () => {
            if (!categoryPanel.hidden) { closeCategory(true); return; }
            refreshCategory(); categoryPanel.hidden = false; categoryButton.setAttribute('aria-expanded', 'true');
            categoryOptions.get(draft.template.category)?.focus({ preventScroll: true });
        });
        for (const value of RUNDOWN_CATEGORIES) {
            const option = button('', () => {
                editTemplate({ category: value }); refreshCategory(); closeCategory(true);
            });
            option.dataset.rundownCategory = value; option.append(libraryIcon(value), el('span', t()[value]));
            categoryOptions.set(value, option); categoryPanel.append(option);
        }
        categoryPanel.append(button(t().cancel, () => closeCategory(true)));
        category.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || categoryPanel.hidden) return;
            event.preventDefault(); event.stopPropagation(); closeCategory(true);
        });
        category.append(categoryLabel, categoryButton, categoryPanel); refreshCategory();
        metadata.append(category); form.append(metadata);
        const transition = el('fieldset', undefined, 'transition-choice-group'); transition.append(el('legend', t().transition));
        const choices = el('div', undefined, 'transition-options');
        for (const value of ['manual', 'automatic']) {
            const label = el('label', undefined, 'transition-choice'); const input = el('input'); input.type = 'radio'; input.name = 'native-transition'; input.value = value;
            input.checked = draft.template.transitionMode === value; input.addEventListener('change', () => editTemplate({ transitionMode: value }));
            label.append(input, el('span', t()[value])); choices.append(label);
        }
        transition.append(choices); form.append(transition);
        const prepared = el('textarea'); prepared.rows = 5; prepared.value = draft.template.preparedInformation;
        prepared.dataset.field = 'prepared'; prepared.addEventListener('input', () => editTemplate({ preparedInformation: prepared.value }));
        form.append(controlLabel(t().prepared, prepared), el('h2', t().phases),
            el('p', t().rundownHelp, 'planner-hint'));
        const dragStatus = el('p', phaseDragAnnouncement, 'visually-hidden native-phase-drag-status');
        phaseDragAnnouncement = '';
        dragStatus.setAttribute('role', 'status'); dragStatus.setAttribute('aria-live', 'polite');
        const list = el('ol', undefined, 'phase-list'); draft.template.phases.forEach((phase, index) => renderPhase(phase, index, list));
        form.append(dragStatus, list);
        if (!draft.template.phases.length) form.append(el('p', t().emptyAgenda, 'planner-hint'));
        form.append(button(t().addPhase, () => {
            const phaseId = createPhaseId(); checkpointTemplateDraft(insertNativeDraftPhase(draft, { phaseId })); render();
            focusAddedPhaseTitle(phaseId);
        }, 'add-phase'));
        const total = el('p', undefined, 'planner-hint'); total.dataset.durationTotal = '';
        const missing = el('p', undefined, 'planner-hint'); missing.dataset.durationMissing = '';
        missing.setAttribute('role', 'status');
        form.append(total, missing);
        const actions = el('div', undefined, 'planner-actions native-workspace-save-actions');
        actions.setAttribute('role', 'group'); actions.setAttribute('aria-label', title);
        const status = el('p', undefined, 'native-draft-status'); status.dataset.nativeDraftStatus = '';
        status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
        actions.append(status, recovery); renderFeedback(actions, { editorActions: true });
        const saveButton = el('button', t().save, 'primary'); saveButton.type = 'submit';
        saveButton.dataset.nativeSave = ''; saveButton.disabled = mutationBlocked() || !needsSave();
        const saveBack = button(t().saveBack, () => {
            if (mutationBlocked()) return;
            if (!needsSave()) backToLibrary();
            else if (form.reportValidity()) save('library');
        }); saveBack.dataset.nativeSaveBack = '';
        const discard = button(t().discardBack, backToLibrary); discard.dataset.nativeDiscard = '';
        actions.append(saveButton, saveBack, discard);
        form.append(actions); section.append(form); root.replaceChildren(section); updateDurationSummary(); syncSaveButton(); renderDeleteDialog();
        scheduleActionLayout();
        if (!mutationBlocked()) {
            const token = ++phaseDragToken;
            import('./editor-phase-drag.mjs').then(({ createNativePhaseDragging }) => {
                if (!active || token !== phaseDragToken || !list.isConnected || mutationBlocked()) return;
                phaseDragCleanup = createNativePhaseDragging({
                    list, getDraft: () => draft, onReposition: repositionPhase, language,
                    announce: message => { if (dragStatus.isConnected) dragStatus.textContent = message; },
                });
            }).catch(() => { if (dragStatus.isConnected) dragStatus.textContent = ''; });
        }
    }
    function renderDeleteDialog() {
        root.querySelector('[data-native-dialog]')?.remove();
        const dialog = el('dialog', undefined, 'confirmation-dialog'); dialog.dataset.nativeDialog = '';
        const form = el('form'); form.method = 'dialog'; form.addEventListener('submit', event => event.preventDefault());
        form.append(el('h2', t().deleteHeading), el('p', t().deleteBody));
        const actions = el('div', undefined, 'confirmation-dialog-actions');
        const keep = button(t().keep, () => closeDeleteDialog()); keep.dataset.action = 'keep';
        const remove = button(t().confirmDelete, confirmDelete, 'confirm-stop'); actions.append(keep, remove); form.append(actions); dialog.append(form);
        dialog.addEventListener('cancel', event => { event.preventDefault(); closeDeleteDialog(); }); root.append(dialog);
    }
    function renderWorkspaceLoadError() {
        const section = el('section'); heading(section); renderFeedback(section);
        section.append(button(t().recoveryRetry, retryWorkspaceLoad, 'primary')); root.replaceChildren(section);
    }
    function render() {
        if (!active) return;
        libraryPopoverClose?.();
        root.className = 'planner native-editor-workspace'; root.dataset.nativeEditorWorkspace = '';
        if (!workspace || draftLoading) {
            if (workspaceLoadFailed && !draftLoading) renderWorkspaceLoadError();
            else {
                const loading = el('p', t().loading);
                loading.tabIndex = -1; loading.dataset.workspaceLoading = '';
                root.replaceChildren(loading);
            }
            return;
        }
        if (importView) renderImportReview(); else if (draft) renderEditor(); else if (archiveId) renderArchive(); else renderLibrary();
        renderLifecycleDialog();
        lockRenderedControls();
    }
    function focusHeading() { root.querySelector('h1, [data-workspace-loading]')?.focus({ preventScroll: true }); }
    const beforeUnload = event => {
        if (dirty() || mutationBlocked()) { event.preventDefault(); event.returnValue = ''; }
    };

    return Object.freeze({
        async open(options = {}, afterPresentation = null) {
            const requestedArchive = options?.archiveId ?? null;
            if (active) {
                if (requestedArchive || options?.edit) {
                    if (!canLeaveDraft()) return false;
                    const generation = ++openGeneration;
                    clearEditor(); draftLoading = false; archiveId = requestedArchive;
                    editTarget = options?.edit ?? null;
                    if (afterPresentation) presentationBarrier = Promise.all([presentationBarrier, afterPresentation]);
                    if (!workspace) {
                        workspaceLoadFailed = false; setFeedback(null, false); render(); focusHeading();
                        return loadVisibleWorkspace();
                    }
                    editTarget = null;
                    if (options?.edit?.kind === 'template') beginTemplate(options.edit.id);
                    else if (options?.edit?.kind === 'planned') return beginExecution(options.edit.id);
                    else render();
                    if (!active || generation !== openGeneration) return false;
                }
                focusHeading(); return true;
            }
            active = true; archiveId = requestedArchive; editTarget = options?.edit ?? null; workspaceLoadFailed = false;
            libraryTab = 'templates'; libraryGroups = { planned: true, active: true, suspended: true, completed: false };
            libraryPages = { templates: 0, planned: 0, active: 0, suspended: 0, completed: 0 };
            importView = false; importFollowUp = false;
            recoveryOptionsExpanded.clear(); recoveryDetailId = null;
            presentationBarrier = afterPresentation;
            window.addEventListener('beforeunload', beforeUnload); render();
            window.addEventListener('resize', scheduleActionLayout);
            window.visualViewport?.addEventListener('resize', scheduleActionLayout);
            root.addEventListener('focusin', scheduleActionLayout);
            root.addEventListener('focusout', scheduleActionLayout);
            focusHeading();
            return loadVisibleWorkspace();
        },
        close,
        canChangeAccount: () => !draft && !draftLoading && (!active || workspace !== null) && !importView && !mutationBlocked(),
        setLanguage(next) {
            if (!copy[next]) fail('invalidLanguage');
            if (language === next) return;
            language = next; render(); focusHeading();
        },
    });
}
