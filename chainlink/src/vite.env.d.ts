/// <reference types="vite/client" />

interface EthereumRequestArgs {
    method: string;
    params?: unknown[] | Record<string, unknown>;
}

interface EthereumProvider {
    request(args: EthereumRequestArgs): Promise<unknown>;
    on(event: "accountsChanged", listener: (accounts: string[]) => void): void;
    removeListener(event: "accountsChanged", listener: (accounts: string[]) => void): void;
}

interface Window {
    ethereum?: EthereumProvider;
}
