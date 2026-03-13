interface AddressActionRowProps {
    label: string;
    address: string;
    onPurchase: () => void;
    onExchange: () => void;
    exchangeLabel: string;
}

const AddressActionRow = ({
    label,
    address,
    onPurchase,
    onExchange,
    exchangeLabel,
}: AddressActionRowProps) => (
    <div className="bg-input/50 border border-border rounded-xl p-5 space-y-4">
        <div className="space-y-1.5">
            <label className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                {label}
            </label>
            <div className="bg-background border border-border rounded-lg px-4 py-2.5 font-mono text-xs text-foreground truncate">
                {address}
            </div>
        </div>
        <div className="flex gap-3">
            <button
                onClick={onPurchase}
                className="flex-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border rounded-lg px-4 py-2.5 text-sm font-medium transition-colors">
                Purchase NLT
            </button>
            <button
                onClick={onExchange}
                className="flex-1 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors glow-primary">
                {exchangeLabel}
            </button>
        </div>
    </div>
);

export default AddressActionRow;
