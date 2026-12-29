export const parseSubscribers = (str: string): number => {
    if (!str) return 0;
    const s = String(str).toLowerCase().replace(/[\s\u00a0]/g, '').replace(/,/g, '.');
    if (s.includes("млн")) return parseFloat(s) * 1_000_000;
    if (s.includes("к") || s.includes("k")) return parseFloat(s) * 1_000;
    return parseFloat(s) || 0;
};