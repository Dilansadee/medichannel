import { SearchIcon } from "@/components/Icons";
import type { Specialisation } from "@/lib/types";

type Props = {
    specialisations: Specialisation[];
    name?: string;
    specialisationId?: string;
    date?: string;
    type?: string;
};

const field = "mt-1.5 w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-slate-900 outline-none ring-2 ring-transparent focus:ring-accent-500";

/** The blue search panel used on the home page and the doctor list. A plain GET form to /doctors. */
export default function DoctorSearch({ specialisations, name = "", specialisationId = "", date = "", type = "" }: Props) {
    return (
        <form
            action="/doctors"
            method="get"
            className="grid gap-4 rounded-3xl bg-brand-600 p-6 text-white shadow-lg sm:grid-cols-2 lg:grid-cols-[2fr_2fr_1.3fr_1.3fr_auto] lg:items-end"
        >
            <label className="text-sm font-medium">
                Doctor name
                <input name="name" defaultValue={name} placeholder="Search doctor name" className={field} />
            </label>
            <label className="text-sm font-medium">
                Specialisation
                <select name="specialisationId" defaultValue={specialisationId} className={field}>
                    <option value="">All specialisations</option>
                    {specialisations.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name}
                        </option>
                    ))}
                </select>
            </label>
            <label className="text-sm font-medium">
                Date
                <input type="date" name="date" defaultValue={date} className={field} />
            </label>
            <label className="text-sm font-medium">
                Type
                <select name="type" defaultValue={type} className={field}>
                    <option value="">Any</option>
                    <option value="PHYSICAL">At the hospital</option>
                    <option value="ONLINE">Online</option>
                </select>
            </label>
            <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white shadow hover:bg-accent-600 sm:col-span-2 lg:col-span-1"
            >
                <SearchIcon className="h-5 w-5" />
                Search
            </button>
        </form>
    );
}
