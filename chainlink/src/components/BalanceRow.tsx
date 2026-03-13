interface BalanceRowProps {
  label: string;
  amount: string;
  valuation: string;
  icon?: string;
}

const BalanceRow = ({ label, amount, valuation, icon = "◆" }: BalanceRowProps) => (
  <div className="bg-input/50 border border-border rounded-xl p-5 hover:border-primary/20 transition-colors group">
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2.5">
        <span className="text-primary text-lg">{icon}</span>
        <span className="text-muted-foreground text-sm font-medium">{label}</span>
      </div>
    </div>
    <div className="flex items-end justify-between">
      <span className="font-mono text-xl font-semibold text-foreground group-hover:text-primary transition-colors">{amount}</span>
      <span className="font-mono text-sm text-muted-foreground">{valuation}</span>
    </div>
  </div>
);

export default BalanceRow;
