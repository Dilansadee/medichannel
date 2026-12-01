export function formatTime(t: string): string {
    return t.slice(0, 5);
}

export function formatDate(d: string): string {
    return new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export function formatMoney(v: number): string {
    return `Rs. ${v.toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}