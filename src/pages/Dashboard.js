import { useState } from "react";
import { AccountSummary, TransactionsTab, TransferTab, CryptoTab } from "../components";
import { FiList, FiRepeat, FiTrendingUp } from "react-icons/fi";

const tabs = [
  { id: "transfer", label: "Transfer", icon: FiRepeat },
  { id: "crypto", label: "Crypto", icon: FiTrendingUp },
  { id: "transactions", label: "Activity", icon: FiList },
];

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("transfer");

  return (
    <div className="bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <AccountSummary activeTab={activeTab} onSelectTab={setActiveTab} />

        <section id="account-tools" className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="flex gap-2 overflow-x-auto px-4 pt-4" role="tablist" aria-label="Account tools">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
                    selected ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="p-4 sm:p-6" role="tabpanel">
            {activeTab === "transfer" && <TransferTab />}
            {activeTab === "crypto" && <CryptoTab />}
            {activeTab === "transactions" && <TransactionsTab />}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
