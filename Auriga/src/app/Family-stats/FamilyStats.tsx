"use client";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { familyAPI } from "../../actions/api";
import AuthWrapper from "../../components/AuthWrapper";

export default function FamilyStatsMobile() {
  return (
    <AuthWrapper
      fallback={
        <div className="mx-auto h-[100dvh] max-w-[430px] bg-gray-50 px-4 py-6 flex items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      {(auth) => <FamilyStatsContent auth={auth} />}
    </AuthWrapper>
  );
}

interface FamilyStats {
  totalMembers: number;
  generations: number;
  males: number;
  females: number;
  families: number;
  orphans: number;
  averageFamilySize: number;
  largestGeneration: number;
  generationBreakdown: { generation: number; count: number }[];
}

const FamilyStatsContent: React.FC<{ auth: ReturnType<typeof useAuth> }> = ({ auth }) => {
  const { user } = auth;
  const navigate = useNavigate();

  const [stats, setStats] = useState<FamilyStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      if (!user?._id) return;

      try {
        setIsLoading(true);

        // Get basic stats
        const [membersResponse, generationsResponse] = await Promise.all([
          familyAPI.getAllFamilyMembers(),
          familyAPI.getGenerationsCount(user._id)
        ]);

        if (!membersResponse.success || !generationsResponse.success) {
          throw new Error('Failed to load family data');
        }

        const members = membersResponse.data;
        const generationsData = generationsResponse.data;

        // Calculate detailed statistics
        const males = members.filter(person =>
          person.role === 'Father' || person.role === 'Son' || person.role === 'Brother' ||
          person.role === 'Grandfather' || person.role === 'Uncle'
        ).length;

        const females = members.filter(person =>
          person.role === 'Mother' || person.role === 'Daughter' || person.role === 'Sister' ||
          person.role === 'Grandmother' || person.role === 'Aunt'
        ).length;

        // Get families count (simplified - could be enhanced)
        const familiesResponse = await familyAPI.api.get('/api/families/');
        const families = familiesResponse.data?.length || 0;

        // Calculate generation breakdown
        const generationBreakdown: { generation: number; count: number }[] = [];
        const maxGen = generationsData.generations;

        // This is a simplified breakdown - in a real app you'd analyze the actual tree structure
        for (let gen = 0; gen <= maxGen; gen++) {
          // Estimate based on typical family growth patterns
          const count = gen === 0 ? Math.max(1, Math.floor(members.length * 0.1)) :
                      gen === 1 ? Math.max(1, Math.floor(members.length * 0.2)) :
                      Math.max(1, Math.floor(members.length / Math.pow(2, gen)));
          generationBreakdown.push({ generation: gen, count });
        }

        const detailedStats: FamilyStats = {
          totalMembers: members.length,
          generations: generationsData.generations,
          males,
          females,
          families,
          orphans: Math.max(0, members.length - (families * 2)), // Rough estimate
          averageFamilySize: families > 0 ? (members.length / families).toFixed(1) as any : 0,
          largestGeneration: Math.max(...generationBreakdown.map(g => g.count)),
          generationBreakdown
        };

        setStats(detailedStats);
      } catch (err) {
        console.error('Failed to load family statistics:', err);
        setError('Failed to load family statistics');
      } finally {
        setIsLoading(false);
      }
    };

    loadStats();
  }, [user?._id]);

  if (isLoading) {
    return (
      <div className="mx-auto h-[100dvh] max-w-[430px] bg-gray-50 px-4 py-6 flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Analyzing family data...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="mx-auto h-[100dvh] max-w-[430px] bg-gray-50 px-4 py-6">
        {/* Safe area top */}
        <div className="pt-[max(16px,env(safe-area-inset-top))]" />

        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/homepage')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors mb-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </button>

          <h1 className="text-2xl font-bold text-gray-900">Family Statistics</h1>
        </div>

        <div className="text-center">
          <div className="text-red-600 text-sm font-medium bg-red-50 p-4 rounded-lg">
            {error || 'Unable to load statistics'}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto h-[100dvh] max-w-[430px] bg-gray-50 px-4 py-6 overflow-y-auto">
      {/* Safe area top */}
      <div className="pt-[max(16px,env(safe-area-inset-top))]" />

      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/homepage')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors mb-4"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Home
        </button>

        <h1 className="text-2xl font-bold text-gray-900">Family Statistics</h1>
        <p className="text-sm text-gray-600 mt-1">Insights into your family tree</p>
      </div>

      {/* Overview Cards */}
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <StatCard title="Total Members" value={stats.totalMembers.toString()} icon="👪" />
          <StatCard title="Generations" value={stats.generations.toString()} icon="📜" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <StatCard title="Males" value={stats.males.toString()} icon="👨" color="blue" />
          <StatCard title="Females" value={stats.females.toString()} icon="👩" color="pink" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <StatCard title="Families" value={stats.families.toString()} icon="🏠" />
          <StatCard title="Avg Family Size" value={stats.averageFamilySize.toString()} icon="📊" />
        </div>
      </div>

      {/* Generation Breakdown */}
      <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generation Breakdown</h3>
        <div className="space-y-3">
          {stats.generationBreakdown.map((gen) => (
            <div key={gen.generation} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-medium text-blue-700">
                  {gen.generation}
                </div>
                <span className="text-sm font-medium text-gray-700">
                  Generation {gen.generation}
                  {gen.generation === 0 && " (Ancestors)"}
                  {gen.generation === 1 && " (Parents)"}
                  {gen.generation === 2 && " (You & Siblings)"}
                </span>
              </div>
              <div className="text-sm font-semibold text-gray-900">{gen.count} members</div>
            </div>
          ))}
        </div>
      </div>

      {/* Family Health Insights */}
      <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Family Health Insights</h3>
        <div className="space-y-3">
          <InsightItem
            icon="✅"
            title="Complete Records"
            description={`${stats.totalMembers} family members documented`}
            color="green"
          />

          <InsightItem
            icon="🔗"
            title="Family Connections"
            description={`${stats.families} family units established`}
            color="blue"
          />

          {stats.orphans > 0 && (
            <InsightItem
              icon="⚠️"
              title="Potential Orphans"
              description={`${stats.orphans} members may need parental connections`}
              color="yellow"
            />
          )}

          <InsightItem
            icon="📈"
            title="Growth Potential"
            description={`Room for ${Math.max(0, stats.generations * 3 - stats.totalMembers)} more members`}
            color="purple"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={() => navigate('/familyform')}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Add New Family Member
        </button>

        <button
          onClick={() => navigate('/relationship')}
          className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          Create Family Relationship
        </button>

        <button
          onClick={() => navigate('/tree')}
          className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 transition-colors"
        >
          View Family Tree
        </button>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string;
  icon: string;
  color?: string;
}

function StatCard({ title, value, icon, color = "gray" }: StatCardProps) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    pink: "bg-pink-50 text-pink-700 border-pink-200",
    gray: "bg-gray-50 text-gray-700 border-gray-200",
    green: "bg-green-50 text-green-700 border-green-200",
    purple: "bg-purple-50 text-purple-700 border-purple-200"
  };

  return (
    <div className={`rounded-xl border p-4 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
        <span className="text-2xl font-bold">{value}</span>
      </div>
      <div className="text-sm font-medium">{title}</div>
    </div>
  );
}

interface InsightItemProps {
  icon: string;
  title: string;
  description: string;
  color: string;
}

function InsightItem({ icon, title, description, color }: InsightItemProps) {
  const colorClasses = {
    green: "text-green-600",
    blue: "text-blue-600",
    yellow: "text-yellow-600",
    purple: "text-purple-600"
  };

  return (
    <div className="flex items-start gap-3">
      <span className={`text-lg ${colorClasses[color as keyof typeof colorClasses]}`}>{icon}</span>
      <div className="flex-1">
        <div className="font-medium text-gray-900 text-sm">{title}</div>
        <div className="text-xs text-gray-600 mt-1">{description}</div>
      </div>
    </div>
  );
}
