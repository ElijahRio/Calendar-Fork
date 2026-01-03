import { Plugin, ItemView, WorkspaceLeaf, addIcon, setIcon } from "obsidian";
import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { MainView } from "./components/MainView";
import { CalendariumData, Calendar } from "./types";

const VIEW_TYPE_CALENDARIUM = "calendarium-view";

// Default Data
const DEFAULT_DATA: CalendariumData = {
    calendars: [],
    defaultCalendar: "",
    dateFormat: "YYYY-MM-DD",
    parseDates: true,
    debug: false
};

// Default Calendar Template (Gregorian-ish) if none exists
const DEFAULT_CALENDAR: Calendar = {
    id: "default",
    name: "Default Calendar",
    description: "A standard calendar",
    static: {
        weekdays: [
            { id: "mon", name: "Monday", type: "day" },
            { id: "tue", name: "Tuesday", type: "day" },
            { id: "wed", name: "Wednesday", type: "day" },
            { id: "thu", name: "Thursday", type: "day" },
            { id: "fri", name: "Friday", type: "day" },
            { id: "sat", name: "Saturday", type: "day" },
            { id: "sun", name: "Sunday", type: "day" }
        ],
        months: [
            { id: "jan", name: "January", length: 31, interval: 1, offset: 0, type: "month" },
            { id: "feb", name: "February", length: 28, interval: 1, offset: 0, type: "month" },
            { id: "mar", name: "March", length: 31, interval: 1, offset: 0, type: "month" },
            { id: "apr", name: "April", length: 30, interval: 1, offset: 0, type: "month" },
            { id: "may", name: "May", length: 31, interval: 1, offset: 0, type: "month" },
            { id: "jun", name: "June", length: 30, interval: 1, offset: 0, type: "month" },
            { id: "jul", name: "July", length: 31, interval: 1, offset: 0, type: "month" },
            { id: "aug", name: "August", length: 31, interval: 1, offset: 0, type: "month" },
            { id: "sep", name: "September", length: 30, interval: 1, offset: 0, type: "month" },
            { id: "oct", name: "October", length: 31, interval: 1, offset: 0, type: "month" },
            { id: "nov", name: "November", length: 30, interval: 1, offset: 0, type: "month" },
            { id: "dec", name: "December", length: 31, interval: 1, offset: 0, type: "month" }
        ],
        moons: [],
        eras: [],
        leapDays: [],
        offset: 0,
        firstWeekDay: 0,
        displayDayNumber: true,
        displayMoons: false,
        padDays: 2,
        padMonths: 2
    },
    current: {
        year: 2024,
        month: 0,
        day: 1
    },
    events: [],
    categories: [
        { id: "default", name: "Default", color: "#888888" }
    ]
};

class CalendariumView extends ItemView {
    plugin: CalendariumPlugin;
    root: ReactDOM.Root | null = null;

    constructor(leaf: WorkspaceLeaf, plugin: CalendariumPlugin) {
        super(leaf);
        this.plugin = plugin;
    }

    getViewType() {
        return VIEW_TYPE_CALENDARIUM;
    }

    getDisplayText() {
        return "Calendarium Timeline";
    }

    async onOpen() {
        const container = this.containerEl.children[1];
        container.empty();
        const mountPoint = container.createDiv();
        this.root = ReactDOM.createRoot(mountPoint);
        this.render();
    }

    render() {
        if (!this.root) return;

        // Get the active calendar
        let activeCalendar = this.plugin.data.calendars.find(c => c.id === this.plugin.data.defaultCalendar);
        if (!activeCalendar) {
            if (this.plugin.data.calendars.length > 0) {
                activeCalendar = this.plugin.data.calendars[0];
            } else {
                // Initialize with default if absolutely no data
                activeCalendar = JSON.parse(JSON.stringify(DEFAULT_CALENDAR));
                this.plugin.data.calendars.push(activeCalendar!);
                this.plugin.data.defaultCalendar = activeCalendar!.id;
                this.plugin.saveSettings();
            }
        }

        this.root.render(
            <MainView
                initialCalendar={activeCalendar!}
                onSave={async (updatedCalendar) => {
                    // Update the calendar in the data store
                    const index = this.plugin.data.calendars.findIndex(c => c.id === updatedCalendar.id);
                    if (index !== -1) {
                        this.plugin.data.calendars[index] = updatedCalendar;
                        await this.plugin.saveSettings();
                    }
                }}
            />
        );
    }

    async onClose() {
        if (this.root) {
            this.root.unmount();
        }
    }
}

export default class CalendariumPlugin extends Plugin {
    data: CalendariumData;

    async onload() {
        await this.loadSettings();

        this.registerView(
            VIEW_TYPE_CALENDARIUM,
            (leaf) => new CalendariumView(leaf, this)
        );

        this.addRibbonIcon("calendar-days", "Open Calendarium Timeline", () => {
            this.activateView();
        });

        this.addCommand({
            id: "open-calendarium-timeline",
            name: "Open Timeline View",
            callback: () => {
                this.activateView();
            }
        });
    }

    async onunload() {
        // Cleanup if needed
    }

    async loadSettings() {
        this.data = Object.assign({}, DEFAULT_DATA, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.data);
    }

    async activateView() {
        const { workspace } = this.app;

        let leaf: WorkspaceLeaf | null = null;
        const leaves = workspace.getLeavesOfType(VIEW_TYPE_CALENDARIUM);

        if (leaves.length > 0) {
            leaf = leaves[0];
        } else {
            leaf = workspace.getRightLeaf(false);
            await leaf.setViewState({ type: VIEW_TYPE_CALENDARIUM, active: true });
        }

        workspace.revealLeaf(leaf);
    }
}
