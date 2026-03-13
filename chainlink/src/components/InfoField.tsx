import { toast } from "@/hooks/use-toast";

interface InfoFieldProps {
    label: string;
    value: string;
    className?: string;
    copyable?: boolean;
}

const InfoField = ({
    label,
    value,
    className = "",
    copyable = false,
}: InfoFieldProps) => {
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            toast({
                title: "Value copied",
                description: `${value} copied to clipboard.`,
            });
        } catch {
            toast({
                variant: "destructive",
                title: "Copy failed",
                description: "Could not copy value to clipboard.",
            });
        }
    };

    return (
        <div className={`space-y-1.5 ${className}`}>
            <label className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                {label}
            </label>
            <div className="flex items-center gap-2">
                <div className="bg-input border border-border rounded-lg px-4 py-2.5 font-mono text-sm text-foreground truncate flex-1">
                    {value}
                </div>
                {copyable && (
                    <button
                        onClick={handleCopy}
                        className="shrink-0 bg-secondary hover:bg-primary/30 text-secondary-foreground border border-border rounded-lg p-2.5 transition-colors"
                        title="Copy">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round">
                            <rect
                                width="14"
                                height="14"
                                x="8"
                                y="8"
                                rx="2"
                                ry="2"
                            />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
};

export default InfoField;
