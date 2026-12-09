import { useState, useEffect } from "react";
import "./App.css";

const TOKENS = {
  SOL: { id: "solana" },
  USDC: { id: "usd-coin" },
  JUP: { id: "jupiter-exchange-solana" },
  BONK: { id: "bonk" },
};

const FEE = 0.003;

function getProvider() {
  const p = window.phantom && window.phantom.solana;
  return p && p.isPhantom ? p : null;
}

function App() {
  const [prices, setPrices] = useState({});
  const [status, setStatus] = useState("Qiimaha waa la soo rarayaa...");
  const [from, setFrom] = useState("SOL");
  const [to, setTo] = useState("USDC");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [wallet, setWallet] = useState(null);
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const ids = Object.values(TOKENS).map((t) => t.id).join(",");
        const res = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=" + ids + "&vs_currencies=usd"
        );
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        const p = {};
        Object.keys(TOKENS).forEach((sym) => {
          p[sym] = data[TOKENS[sym].id].usd;
        });
        setPrices(p);
        setStatus("Qiimo tooska ah (CoinGecko), " + new Date().toLocaleTimeString());
      } catch (e) {
        setStatus("Qiimaha lama helin. Sug ama dib u cusboonaysii.");
      }
    };
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, []);

  const loadBalance = async (address) => {
    try {
      const res = await fetch("https://api.mainnet-beta.solana.com", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getBalance",
          params: [address],
        }),
      });
      const data = await res.json();
      setBalance(data.result.value / 1e9);
    } catch (e) {
      setBalance(null);
    }
  };

  const connect = async () => {
    const provider = getProvider();
    if (!provider) {
      setMessage("Phantom lama helin. Ka soo deji phantom.com.");
      return;
    }
    try {
      const resp = await provider.connect();
      const address = resp.publicKey.toString();
      setWallet(address);
      setMessage("");
      loadBalance(address);
    } catch (e) {
      setMessage("Wallet lama xidhin (waa la diiday).");
    }
  };

  const disconnect = async () => {
    const provider = getProvider();
    try {
      if (provider) await provider.disconnect();
    } catch (e) {}
    setWallet(null);
    setBalance(null);
  };

  const rate = prices[from] && prices[to] ? prices[from] / prices[to] : 0;
  const received = amount && rate ? Number(amount) * rate * (1 - FEE) : 0;

  const flip = () => {
    setFrom(to);
    setTo(from);
    setMessage("");
  };

  const handleFrom = (e) => {
    const v = e.target.value;
    setFrom(v);
    if (v === to) setTo(from);
  };

  const handleTo = (e) => {
    const v = e.target.value;
    setTo(v);
    if (v === from) setFrom(to);
  };

  const handleAmount = (e) => {
    const v = e.target.value;
    if (v === "" || /^\d*\.?\d*$/.test(v)) {
      setAmount(v);
      setMessage("");
    }
  };

  const swap = () => {
    if (!wallet) {
      setMessage("Marka hore xidh Phantom wallet.");
      return;
    }
    if (!rate) {
      setMessage("Qiimaha weli lama helin.");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setMessage("Geli qadar sax ah.");
      return;
    }
    setMessage(
      "Tijaabo: " + amount + " " + from + " = " + received.toFixed(6) + " " + to + ". Swap dhab ah (Jupiter) waa tallaabada xigta."
    );
  };

  const short = wallet ? wallet.slice(0, 4) + "..." + wallet.slice(-4) : "";

  return (
    <div className="app">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h1 style={{ margin: 0 }}>CryptoSwap</h1>
          {wallet ? (
            <button
              onClick={disconnect}
              style={{ background: "#293249", color: "#fff", border: "none", borderRadius: 12, padding: "8px 12px", cursor: "pointer", fontSize: 14 }}
            >
              {short}
            </button>
          ) : (
            <button
              onClick={connect}
              style={{ background: "#4c82fb", color: "#fff", border: "none", borderRadius: 12, padding: "8px 12px", cursor: "pointer", fontSize: 14, fontWeight: 600 }}
            >
              Connect Phantom
            </button>
          )}
        </div>

        {wallet && (
          <p className="msg" style={{ margin: "0 0 12px" }}>
            Balance: {balance === null ? "..." : balance.toFixed(4)} SOL
          </p>
        )}

        <div className="box">
          <label>Waxaad bixinaysaa</label>
          <div className="row">
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.0"
              value={amount}
              onChange={handleAmount}
            />
            <select value={from} onChange={handleFrom}>
              {Object.keys(TOKENS).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <button className="flip" onClick={flip}>Beddel</button>

        <div className="box">
          <label>Waxaad heleysaa</label>
          <div className="row">
            <input
              type="text"
              readOnly
              placeholder="0.0"
              value={received ? received.toFixed(6) : ""}
            />
            <select value={to} onChange={handleTo}>
              {Object.keys(TOKENS).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="info">
          <span>
            {rate
              ? "1 " + from + " = " + rate.toLocaleString(undefined, { maximumFractionDigits: 6 }) + " " + to
              : "..."}
          </span>
          <span>Khidmad: 0.3%</span>
        </div>

        <button className="swap" onClick={swap}>Swap</button>

        <p className="msg">{status}</p>
        {message && <p className="msg">{message}</p>}
      </div>
    </div>
  );
}

export default App;
