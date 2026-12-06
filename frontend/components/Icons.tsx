/** Small stroke icons used on the home page and header. */
type IconProps = { className?: string };

function Svg({ className = "h-6 w-6", children }: IconProps & { children: React.ReactNode }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"
             strokeLinejoin="round" className={className} aria-hidden="true">
            {children}
        </svg>
    );
}

export const LogoMark = ({ className = "h-9 w-9" }: IconProps) => (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <rect width="36" height="36" rx="10" className="fill-brand-600" />
        <path d="M15 9h6v6h6v6h-6v6h-6v-6H9v-6h6z" className="fill-white" />
        <circle cx="28" cy="8" r="4" className="fill-accent-500" />
    </svg>
);

export const StethoscopeIcon = (p: IconProps) => (
    <Svg {...p}><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v3a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="12" r="2" /></Svg>
);
export const VideoIcon = (p: IconProps) => (
    <Svg {...p}><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3" /></Svg>
);
export const QueueIcon = (p: IconProps) => (
    <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>
);
export const CalendarIcon = (p: IconProps) => (
    <Svg {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></Svg>
);
export const BellIcon = (p: IconProps) => (
    <Svg {...p}><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></Svg>
);
export const MegaphoneIcon = (p: IconProps) => (
    <Svg {...p}><path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1Z" /><path d="M17 9a4 4 0 0 1 0 6" /></Svg>
);
export const UserPlusIcon = (p: IconProps) => (
    <Svg {...p}><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6" /></Svg>
);
export const ChatIcon = (p: IconProps) => (
    <Svg {...p}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></Svg>
);
export const SearchIcon = (p: IconProps) => (
    <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
);
export const MenuIcon = (p: IconProps) => (
    <Svg {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>
);
