export const NOTE_COLORS = {
    default: {
        label: "Default",
        accent: "#667eea",
        lightBg: "#ffffff",
        darkBg: "#1e293b",
    },
    blue: {
        label: "Ocean",
        accent: "#3b82f6",
        lightBg: "#eff6ff",
        darkBg: "#172554",
    },
    purple: {
        label: "Lavender",
        accent: "#8b5cf6",
        lightBg: "#f5f3ff",
        darkBg: "#2e1065",
    },
    green: {
        label: "Mint",
        accent: "#10b981",
        lightBg: "#ecfdf5",
        darkBg: "#064e3b",
    },
    amber: {
        label: "Amber",
        accent: "#f59e0b",
        lightBg: "#fffbeb",
        darkBg: "#451a03",
    },
    rose: {
        label: "Rose",
        accent: "#f43f5e",
        lightBg: "#fff1f2",
        darkBg: "#4c0519",
    },
};

export const QUICK_TAGS = ["Work", "Personal", "Ideas", "Urgent", "Study"];

export const getNoteColorStyle = (colorKey, darkMode) => {
    const config = NOTE_COLORS[colorKey] || NOTE_COLORS.default;
    return {
        accent: config.accent,
        backgroundColor: darkMode ? config.darkBg : config.lightBg,
    };
};
