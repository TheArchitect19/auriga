import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import collageBg from "../../assets/Loginbg.png";   // your blurred collage image
import logo from "../../assets/logo.png";        // your round Vansh Vriksh logo
import { useAuth } from "../../contexts/AuthContext";
import { familyAPI } from "../../actions/api";

// Stats will be dynamically loaded

export default function FamilyDashboard(){
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState([
    { value: "0", labelTop: "Total Family", labelBottom: "Members" },
    { value: "0", labelTop: "Total", labelBottom: "Generations" },
    { value: "899", labelTop: "Total", labelBottom: "Media Files" },
  ]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Fetch family members count when component mounts
  useEffect(() => {
    fetchFamilyStats();
  }, [user?._id]);

  // Refresh stats when window regains focus (useful when returning from adding family members)
  useEffect(() => {
    const handleFocus = () => {
      // Only refresh if we're not currently loading
      if (!isLoadingStats) {
        fetchFamilyStats();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [isLoadingStats, user?._id]);

  const fetchFamilyStats = async () => {
    if (!user?._id) return;

    setIsLoadingStats(true);
    try {
      // Fetch both family members count and generations count
      const [membersResponse, generationsResponse] = await Promise.all([
        familyAPI.getFamilyMembersByUserId(user._id),
        familyAPI.getGenerationsCount(user._id)
      ]);

      const newStats = [...stats];

      // Update family members count
      if (membersResponse.success && membersResponse.data) {
        const familyMembersCount = membersResponse.data.length;
        newStats[0] = { ...newStats[0], value: familyMembersCount.toString() };
      }

      // Update generations count
      if (generationsResponse.success && generationsResponse.data) {
        const generationsCount = generationsResponse.data.generations;
        newStats[1] = { ...newStats[1], value: generationsCount.toString().padStart(2, '0') };
      }

      setStats(newStats);
    } catch (error) {
      console.error('Failed to fetch family stats:', error);
      // Keep the previous stats if network fails
    } finally {
      setIsLoadingStats(false);
    }
  };

  // Function to refresh stats (can be called when user adds new family members)
  const refreshStats = () => {
    fetchFamilyStats();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="relative mx-auto h-[100dvh] w-full max-w-[430px] overflow-hidden bg-white text-[#111]">
      {/* Background collage */}
      <img
        src={collageBg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-90"
        draggable={false}
      />
      {/* Light veil to keep text crisp */}
      <div className="pointer-events-none absolute inset-0 bg-white/70" />

      {/* Content scroll (mobile only) */}
      <div className="relative h-full overflow-y-auto">
        {/* Safe area top */}
        <div className="pt-[max(12px,env(safe-area-inset-top))]" />

        {/* Header: logo + byline */}
        <header className="px-6">
          <div className="flex items-center justify-between">
            <img src={logo} alt="Vansh Vriksh" className="h-14 w-14 rounded-full border border-[#cbb88f] bg-white p-1" />
            <div className="flex items-center gap-2">
              <span className="text-sm text-neutral-700">by</span>
              <span className="text-[22px] font-semibold tracking-[0.02em] text-neutral-900">AURIGA</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-2 flex justify-end gap-2">
            <button
              onClick={refreshStats}
              disabled={isLoadingStats}
              className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 active:scale-[.98] disabled:opacity-50"
            >
              {isLoadingStats ? '...' : '🔄'}
            </button>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100 active:scale-[.98]"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Intro copy */}
        <section className="px-6 mt-6 text-center">
          <h1 className="text-[20px] font-semibold">
            Welcome{user ? `, ${user.name}` : ''} to Mangal Family
          </h1>
          <p className="mt-1 text-[12px] text-neutral-600">
            The Lineage & Heritage of Mangal Family Forever…
          </p>
        </section>

        {/* Stats card */}
        <section className="px-5 mt-4">
          <div className="rounded-2xl border border-[#cbb88f] bg-white/90 shadow-[0_6px_20px_rgba(0,0,0,0.08)]">
            <div className="grid grid-cols-3">
              {stats.map((s, i) => (
                <div key={i} className="relative flex flex-col items-center py-4">
                  {i < 2 && (
                    <div className="absolute right-0 top-1/2 h-10 -translate-y-1/2 border-r border-[#cbb88f]/70" />
                  )}
                  <div className="text-[34px] font-semibold leading-none tracking-wide">
                    {isLoadingStats ? "..." : s.value}
                  </div>
                  <div className="mt-1 text-[12px] text-neutral-700">
                    {s.labelTop}
                    <br />
                    {s.labelBottom}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Actions header */}
        <h2 className="px-6 mt-6 text-center text-[18px] font-semibold">Family Tree Actions</h2>

        {/* Actions card */}
        <section className="px-5 mt-3">
          <div className="rounded-2xl border border-[#cbb88f] bg-white/90 shadow-[0_6px_20px_rgba(0,0,0,0.08)]">
            <div className="grid grid-cols-2 gap-4 p-4">
              <ActionButton to="/familyform" icon="👪" labelTop="Add" labelBottom="Relative" />
              <ActionButton to="/relationship" icon="🔗" labelTop="Create" labelBottom="Relationship" />
              <ActionButton to="/tree" icon={<img src={logo} alt="" className="h-7 w-7" />} labelTop="View" labelBottom="Family Tree" />
              <ActionButton to="/family-stats" icon="📊" labelTop="Family" labelBottom="Statistics" />
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="px-5 mt-4">
          <div className="rounded-2xl border border-[#cbb88f] bg-white/90 shadow-[0_6px_20px_rgba(0,0,0,0.08)] p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3 text-center">Quick Actions</h3>
            <div className="grid grid-cols-3 gap-3">
              <QuickActionButton onClick={refreshStats} icon="🔄" label="Refresh Stats" />
              <QuickActionButton onClick={() => navigate('/familyform')} icon="➕" label="Add Person" />
              <QuickActionButton onClick={() => navigate('/relationship')} icon="👨‍👩‍👧‍👦" label="Link Family" />
            </div>
          </div>
        </section>

        {/* Quick view pills */}
        <section className="px-5 mt-5 flex items-center justify-between">
          <LinkPill to="/my-info" label="MY INFO VIEW" />
          <LinkPill to="/relations" label="RELATIONS VIEW" />
          <LinkPill to="/tree" label="TREE VIEW" />
        </section>

        {/* Bottom spacer for tabbar */}
        <div className="h-24" />
      </div>

      {/* Bottom tab bar */}
      <nav className="pointer-events-auto fixed inset-x-0 bottom-0 z-20">
        <div className="mx-auto mb-[max(6px,calc(env(safe-area-inset-bottom)-4px))] flex w-full max-w-[430px] items-end justify-between px-8">
          <TabIcon to="/home" label=""  glyph="🏠" />
          <TabIcon to="/relatives" label="" glyph="👨‍👩‍👧‍👦" />

          {/* Center FAB */}
          <Link to="/familyform" className="grid place-items-center">
            <div className="h-12 w-24 rounded-full bg-black text-white shadow-[0_10px_24px_rgba(0,0,0,0.35)]">
              <div className="flex h-full items-center justify-center text-xl font-semibold">+</div>
            </div>
          </Link>

          <TabIcon to="/alerts" label="" glyph="🔔" />
          <TabIcon to="/profile" label="" glyph="👤" />
        </div>
        {/* iOS home indicator spacer */}
        
        <div className="pb-[max(8px,env(safe-area-inset-bottom))]" />
      </nav>
    </div>
  );
}

function ActionButton({
  to,
  icon,
  labelTop,
  labelBottom,
}: {
  to: string;
  icon: React.ReactNode | string;
  labelTop: string;
  labelBottom: string;
}) {
  return (
    <Link to={to} className="flex flex-col items-center justify-center py-5 active:opacity-90">
      <div className="grid h-12 w-12 place-items-center rounded-full border border-[#cbb88f] bg-white text-[20px]">
        {typeof icon === "string" ? <span>{icon}</span> : icon}
      </div>
      <div className="mt-2 text-center text-[12px] text-neutral-800">
        {labelTop}
        <br />
        {labelBottom}
      </div>
    </Link>
  );
}

function LinkPill({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="rounded-xl border border-[#cbb88f] bg-white/95 px-3 py-2 text-[11px] font-medium text-neutral-900 shadow-sm active:scale-[.98]"
    >
      {label}
    </Link>
  );
}

function QuickActionButton({ onClick, icon, label }: { onClick: () => void; icon: string; label: string }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center p-3 rounded-lg border border-[#cbb88f]/50 bg-white/80 hover:bg-white active:scale-[.98] transition-all"
    >
      <div className="text-lg mb-1">{icon}</div>
      <div className="text-xs font-medium text-gray-700 text-center">{label}</div>
    </button>
  );
}

function TabIcon({ to, glyph }: { to: string; label?: string; glyph: string }) {
  return (
    <Link to={to} className="grid place-items-center active:opacity-90">
      <div className="text-[22px]">{glyph}</div>
    </Link>
  );
}
