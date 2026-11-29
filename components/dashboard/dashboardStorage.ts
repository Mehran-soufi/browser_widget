
export const DASHBOARD_STORAGE_KEYS = {
    tasks: "vaghtnegar-tasks",
    habits: "vaghtnegar-habits",
    notes: "vaghtnegar-notes",
} as const;

const DASHBOARD_DATA_EVENT = "vaghtnegar:data-updated";

export function notifyDashboardDataChanged() {
    window.dispatchEvent(new Event(DASHBOARD_DATA_EVENT));
}

export function subscribeToDashboardData(
    callback: () => void,
) {
    window.addEventListener(DASHBOARD_DATA_EVENT, callback);

    // تغییرات احتمالی در تب‌های دیگر
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener(DASHBOARD_DATA_EVENT, callback);
        window.removeEventListener("storage", callback);
    };
}

export function readDashboardData<T>(
    key: string,
    fallback: T,
): T {
    try {
        const saved = localStorage.getItem(key);

        if (!saved) return fallback;

        return JSON.parse(saved) as T;
    } catch {
        return fallback;
    }
}
