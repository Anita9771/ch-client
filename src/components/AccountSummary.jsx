import { useEffect, useState } from "react";
import axios from "../api/axios";
import {
  FiCamera,
  FiCopy,
  FiEye,
  FiEyeOff,
  FiList,
  FiRepeat,
  FiShield,
  FiTrash2,
  FiTrendingUp,
} from "react-icons/fi";

const ASSETS = [
  { key: "btc", label: "Bitcoin", ticker: "BTC", decimals: 8 },
  { key: "eth", label: "Ethereum", ticker: "ETH", decimals: 6 },
  { key: "usdt", label: "Tether", ticker: "USDT", decimals: 2 },
];

const QUICK_ACTIONS = [
  { id: "transfer", label: "Transfer", icon: FiRepeat },
  { id: "crypto", label: "Crypto", icon: FiTrendingUp },
  { id: "transactions", label: "Activity", icon: FiList },
];

const money = (value) =>
  Number(value || 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

const cryptoAmount = (value, decimals) => {
  const num = typeof value === "string" ? parseFloat(value) : Number(value);
  if (!Number.isFinite(num)) return (0).toFixed(decimals);
  return num.toFixed(decimals);
};

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const initialsFor = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "CH";

const AccountSummary = ({ activeTab, onSelectTab }) => {
  const [summary, setSummary] = useState({
    balance: 0,
    crypto: {},
    name: "",
    email: "",
  });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBalance, setShowBalance] = useState(true);
  const [avatar, setAvatar] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        };
        const [summaryRes, profileRes] = await Promise.all([
          axios.get("/api/account/summary", { headers }),
          axios.get("/api/user/profile", { headers }),
        ]);
        setSummary({
          ...summaryRes.data,
          crypto: summaryRes.data.crypto || {},
        });
        setProfile(profileRes.data);
      } catch (err) {
        console.error("Failed to fetch data", err);
        setError("We couldn't load your account. Refresh and try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const email = profile?.email || summary.email || "";
  const fullName =
    [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") ||
    summary.name ||
    "there";
  const firstName = profile?.firstName || summary.name || "there";

  useEffect(() => {
    if (!email) return;
    setAvatar(localStorage.getItem(`ch-avatar:${email}`) || "");
  }, [email]);

  const saveAvatar = (dataUrl) => {
    setAvatar(dataUrl);
    try {
      if (email) localStorage.setItem(`ch-avatar:${email}`, dataUrl);
    } catch (err) {
      setAvatarError("That photo is too large to save on this device.");
    }
  };

  const handleAvatar = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarError("Choose an image file.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setAvatarError("Use a photo smaller than 1 MB.");
      return;
    }
    setAvatarError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") saveAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    setAvatar("");
    setAvatarError("");
    if (email) localStorage.removeItem(`ch-avatar:${email}`);
  };

  const copyEmail = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      setCopied(false);
    }
  };

  const extraAssets = Object.keys(summary.crypto || {})
    .filter((key) => !ASSETS.some((asset) => asset.key === key))
    .map((key) => ({
      key,
      label: key.toUpperCase(),
      ticker: key.toUpperCase(),
      decimals: 4,
    }));
  const assets = [...ASSETS, ...extraAssets];

  if (loading) {
    return (
      <div className="animate-pulse space-y-4" aria-busy="true" aria-live="polite">
        <div className="h-16 bg-white rounded-2xl border border-gray-100" />
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-52 bg-blue-100 rounded-2xl" />
          <div className="h-52 bg-white rounded-2xl border border-gray-100" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative shrink-0">
          <div className="h-16 w-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-semibold overflow-hidden ring-4 ring-white shadow-md">
            {avatar ? (
              <img src={avatar} alt={`${fullName} profile`} className="h-full w-full object-cover" />
            ) : (
              <span aria-hidden="true">{initialsFor(fullName === "there" ? "Capital Haven" : fullName)}</span>
            )}
          </div>
          <label className="absolute -bottom-1 -right-1 bg-white border border-gray-200 rounded-full p-1.5 cursor-pointer shadow-sm hover:bg-blue-50">
            <FiCamera className="text-blue-600" size={14} />
            <span className="sr-only">Upload profile photo</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
          </label>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-blue-600 font-medium">{greeting()}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">
            Welcome, {firstName}
          </h1>
          <p className="text-sm text-gray-500 truncate">{fullName !== firstName ? fullName : email}</p>
        </div>
        {avatar && (
          <button
            type="button"
            onClick={removeAvatar}
            className="self-start sm:self-center inline-flex items-center text-sm text-gray-500 hover:text-blue-700"
          >
            <FiTrash2 className="mr-1" /> Remove photo
          </button>
        )}
      </div>
      {avatarError && <p className="text-sm text-red-600">{avatarError}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <section className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 text-white p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-blue-100 text-sm">Available balance</p>
                <p className="text-3xl sm:text-4xl font-semibold mt-1 tracking-tight">
                  {showBalance ? money(summary.balance) : "••••••"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBalance((open) => !open)}
                className="bg-white/15 hover:bg-white/25 rounded-full p-2"
                aria-label={showBalance ? "Hide balance" : "Show balance"}
              >
                {showBalance ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            <div className="mt-8 flex items-end justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-200">Capital Haven</p>
                <p className="font-medium mt-1">{fullName === "there" ? "Member" : fullName}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-100">Checking</p>
                <p className="text-xs text-blue-200 mt-1 inline-flex items-center">
                  <FiShield className="mr-1" /> Protected
                </p>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900">Crypto balances</h2>
              <button
                type="button"
                onClick={() => onSelectTab?.("crypto")}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Manage
              </button>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {assets.map((asset) => (
                <article
                  key={asset.key}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="h-9 w-9 rounded-full bg-blue-50 text-blue-700 text-xs font-bold flex items-center justify-center">
                      {asset.ticker.slice(0, 3)}
                    </span>
                    <span className="text-xs font-medium text-gray-400">{asset.ticker}</span>
                  </div>
                  <p className="mt-4 text-sm text-gray-500">{asset.label}</p>
                  <p className="text-lg font-semibold text-gray-900 break-all">
                    {showBalance
                      ? cryptoAmount(summary.crypto?.[asset.key], asset.decimals)
                      : "••••"}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Profile</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-gray-500">Name</dt>
                <dd className="font-medium text-gray-900">{fullName === "there" ? "—" : fullName}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Email</dt>
                <dd className="font-medium text-gray-900 break-all flex items-start gap-2">
                  <span className="flex-1">{email || "—"}</span>
                  {email && (
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="text-blue-600 hover:text-blue-700 shrink-0"
                      aria-label="Copy email"
                    >
                      <FiCopy />
                    </button>
                  )}
                </dd>
                {copied && <p className="text-xs text-blue-600 mt-1">Copied</p>}
              </div>
              <div>
                <dt className="text-gray-500">Member since</dt>
                <dd className="font-medium text-gray-900">
                  {profile?.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Status</dt>
                <dd>
                  <span className="inline-flex items-center rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-xs font-medium">
                    Active
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick actions</h3>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                const selected = activeTab === action.id;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => {
                      onSelectTab?.(action.id);
                      document.getElementById("account-tools")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`rounded-xl px-2 py-3 text-xs font-medium flex flex-col items-center gap-2 border ${
                      selected
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-700 border-gray-200 hover:border-blue-300 hover:text-blue-700"
                    }`}
                  >
                    <Icon size={16} />
                    {action.label}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default AccountSummary;
