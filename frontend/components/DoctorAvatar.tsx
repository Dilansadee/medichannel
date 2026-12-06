/** Initials in a circle, since doctors have no photo. "Dr. Nimal Perera" -> "NP". */
export default function DoctorAvatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
    const initials =
        name
            .replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "")
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase())
            .join("") || "?";

    const box = size === "lg" ? "h-20 w-20 text-2xl" : "h-14 w-14 text-lg";
    return (
        <span
            className={`${box} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-bold text-white ring-4 ring-brand-50`}
            aria-hidden="true"
        >
            {initials}
        </span>
    );
}
