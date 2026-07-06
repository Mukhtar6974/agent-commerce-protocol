import { useEffect, useState } from "react";
import { walletService } from "../services/walletService";

export function useWallet() {
  const [wallet, setWallet] = useState(walletService.getSnapshot());

  const connect = async () => {
    setWallet((current) => ({ ...current, status: "connecting", error: "" }));
    try {
      await walletService.connect();
    } catch (error) {
      setWallet({ status: "disconnected", account: null, error: error.message });
    }
  };

  const refresh = async (address = wallet.account?.address) => {
    if (!address) return;
    try {
      await walletService.refresh(address);
    } catch (error) {
      setWallet((current) => ({ ...current, error: error.message }));
    }
  };

  useEffect(() => {
    return walletService.subscribe(setWallet);
  }, []);

  return { ...wallet, connect, refresh };
}
