import React from "react";

const UsersBalance = () => {
    return (
        <div className="bg-card border border-border rounded-2xl glow-card">
            <div className="rounded-xl border border-border overflow-hidden bg-input/50">
                <div className="overflow-x-auto overflow-y-auto simple-scrollbar max-h-[500px]">
                    <table className="min-w-full divide-y divide-border">
                        {/* Header */}
                        <thead className="bg-input/70">
                            <tr>
                                {["Chain", "Hash"].map((heading) => (
                                    <th
                                        key={heading}
                                        className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        {/* Body */}
                        <tbody className="divide-y divide-border">
                            {isLoading ? (
                                <tr>
                                    <td
                                        colSpan={2}
                                        className="px-6 py-10 text-sm text-gray-400">
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
                                            <span>
                                                Loading transaction history...
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((tx) => (
                                    <tr
                                        key={tx.key}
                                        className="hover:bg-white/5 transition-colors duration-200">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-xs text-slate-300">
                                                {CHAIN_CONFIG[tx.chain].label}
                                            </span>
                                        </td>

                                        {/* Hash */}
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <a
                                                href={tx.txLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-emerald-400 hover:text-emerald-300 font-mono text-xs flex items-center gap-1 transition-colors">
                                                {`${tx.txHash}`}
                                                <svg
                                                    className="w-3 h-3"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M14 4h6m0 0v6m0-6L10 14M5 10v10a2 2 0 002 2h10"
                                                    />
                                                </svg>
                                            </a>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Empty State */}
                {!isLoading && transactions.length === 0 && (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 mx-auto mb-4 bg-emerald-500/10 rounded-full flex items-center justify-center">
                            <svg
                                className="w-8 h-8 text-emerald-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-200 mb-1">
                            No transactions found
                        </h3>
                        <p className="text-sm text-gray-500">
                            Try adjusting your filters
                        </p>
                    </div>
                )}

                {errorMessage && (
                    <div className="px-6 py-4 border-t border-border text-sm text-red-400">
                        {errorMessage}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UsersBalance;
