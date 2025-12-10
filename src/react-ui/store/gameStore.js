import { create } from "zustand";
import { DIALOGUES } from "./dialogues.js";

export const useGameStore = create((set, get) => ({
    sealedSources: 0,
    maxSources: 3,
    currentDialogKey: null,
    isDialogOpen: false,

    openDialog: dialogKey => {
        set({
            currentDialogKey: dialogKey,
            isDialogOpen: true
        });
    },

    closeDialog: () => {
        set({
            isDialogOpen: false
        });
    },

    sealSource: sourceId => {
        const current = get().sealedSources;
        const max = get().maxSources;
        if (current >= max) return;
        const newValue = current + 1;
        set({ sealedSources: newValue });
        if (newValue === 1) {
            get().openDialog("progress.1of3");
        } else if (newValue === 2) {
            get().openDialog("progress.2of3");
        } else if (newValue === 3) {
            get().openDialog("progress.3of3");
        }
    },

    getDialogText: () => {
        const key = get().currentDialogKey;
        if (!key) return "";
        return DIALOGUES[key] || "";
    }
}));
