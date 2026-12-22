export const NOTE_COLORS = {
    default: {
        label: "Paper",
        accent: "#78716c",
        lightBg: "#ffffff",
        lightBorder: "#e7e2da",
        darkBg: "#1c1a18",
        darkBorder: "#2e2a26",
    },
    blue: {
        label: "Sky",
        accent: "#3b82f6",
        lightBg: "#eff6ff",
        lightBorder: "#bfdbfe",
        darkBg: "#132238",
        darkBorder: "#1e3a5f",
    },
    rose: {
        label: "Blush",
        accent: "#f43f5e",
        lightBg: "#fff1f2",
        lightBorder: "#fecdd3",
        darkBg: "#2d141c",
        darkBorder: "#53212e",
    },
    amber: {
        label: "Sand",
        accent: "#f59e0b",
        lightBg: "#fffbeb",
        lightBorder: "#fde68a",
        darkBg: "#2b2110",
        darkBorder: "#523e1b",
    },
    green: {
        label: "Sage",
        accent: "#10b981",
        lightBg: "#ecfdf5",
        lightBorder: "#a7f3d0",
        darkBg: "#0f2920",
        darkBorder: "#1d4d3c",
    },
    purple: {
        label: "Iris",
        accent: "#8b5cf6",
        lightBg: "#f5f3ff",
        lightBorder: "#ddd6fe",
        darkBg: "#221836",
        darkBorder: "#412d66",
    },
};

export const QUICK_TAGS = ["Work", "Personal", "Ideas", "Urgent", "Study"];

export const getNoteColorStyle = (colorKey, darkMode) => {
    const config = NOTE_COLORS[colorKey] || NOTE_COLORS.default;
    return {
        accent: config.accent,
        backgroundColor: darkMode ? config.darkBg : config.lightBg,
        borderColor: darkMode ? config.darkBorder : config.lightBorder,
    };
};
