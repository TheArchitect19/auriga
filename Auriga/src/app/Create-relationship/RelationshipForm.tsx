"use client";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { familyAPI } from "../../actions/api";
import AuthWrapper from "../../components/AuthWrapper";

export default function RelationshipFormMobile() {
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
      {(auth) => <RelationshipFormContent auth={auth} />}
    </AuthWrapper>
  );
}

interface Person {
  _id: string;
  name: string;
  role: string;
  age: number;
  bloodGroup: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

const RelationshipFormContent: React.FC<{ auth: ReturnType<typeof useAuth> }> = ({ auth }) => {
  const { user } = auth;
  const navigate = useNavigate();

  const [people, setPeople] = useState<Person[]>([]);
  const [selectedFather, setSelectedFather] = useState<string>("");
  const [selectedMother, setSelectedMother] = useState<string>("");
  const [selectedChildren, setSelectedChildren] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load existing people when component mounts
  useEffect(() => {
    const loadPeople = async () => {
      if (!user?._id) return;

      try {
        const response = await familyAPI.getAllFamilyMembers();
        if (response.success && response.data) {
          setPeople(response.data);
        }
      } catch (err) {
        console.error("Failed to load people:", err);
      }
    };

    loadPeople();
  }, [user?._id]);

  const handleChildToggle = (personId: string) => {
    setSelectedChildren(prev =>
      prev.includes(personId)
        ? prev.filter(id => id !== personId)
        : [...prev, personId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    if (!user?._id) {
      setError("User not authenticated");
      setIsLoading(false);
      return;
    }

    // Validate that we have at least one parent and one child
    if (!selectedFather && !selectedMother) {
      setError("Please select at least one parent (father or mother)");
      setIsLoading(false);
      return;
    }

    if (selectedChildren.length === 0) {
      setError("Please select at least one child");
      setIsLoading(false);
      return;
    }

    try {
      const familyData = {
        fatherHandle: selectedFather || null,
        motherHandle: selectedMother || null,
        childHandles: selectedChildren
      };

      const response = await familyAPI.createFamily(familyData);

      if (response.success) {
        setSuccess("Family relationship created successfully!");
        // Reset form
        setSelectedFather("");
        setSelectedMother("");
        setSelectedChildren([]);
        // Navigate back to home after a short delay
        setTimeout(() => {
          navigate('/homepage');
        }, 2000);
      } else {
        setError(response.error || 'Failed to create family relationship');
      }
    } catch (err) {
      console.error('Failed to create family relationship:', err);
      setError('Failed to create family relationship. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter people by gender for parent selection
  const malePeople = people.filter(person => person.role === 'Father' || person.role === 'Son' || person.role === 'Brother' || person.role === 'Grandfather' || person.role === 'Uncle');
  const femalePeople = people.filter(person => person.role === 'Mother' || person.role === 'Daughter' || person.role === 'Sister' || person.role === 'Grandmother' || person.role === 'Aunt');
  const childPeople = people.filter(person => person.role === 'Son' || person.role === 'Daughter' || person.role === 'Child');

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

        <h1 className="text-2xl font-bold text-gray-900">Create Family Relationship</h1>
        <p className="text-sm text-gray-600 mt-1">Connect family members to build your family tree</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 rounded-xl bg-white p-5 shadow-md">
        {/* Father Selection */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Father (Optional)
          </label>
          <select
            value={selectedFather}
            onChange={(e) => setSelectedFather(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
          >
            <option value="">Select Father</option>
            {malePeople.map(person => (
              <option key={person._id} value={person._id}>
                {person.name}
              </option>
            ))}
          </select>
        </div>

        {/* Mother Selection */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Mother (Optional)
          </label>
          <select
            value={selectedMother}
            onChange={(e) => setSelectedMother(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
          >
            <option value="">Select Mother</option>
            {femalePeople.map(person => (
              <option key={person._id} value={person._id}>
                {person.name}
              </option>
            ))}
          </select>
        </div>

        {/* Children Selection */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Children
          </label>
          <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
            {childPeople.length === 0 ? (
              <p className="text-sm text-gray-500">No children available. Add family members first.</p>
            ) : (
              childPeople.map(person => (
                <label key={person._id} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
                  <input
                    type="checkbox"
                    checked={selectedChildren.includes(person._id)}
                    onChange={() => handleChildToggle(person._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">{person.name}</div>
                    <div className="text-xs text-gray-500">{person.role}</div>
                  </div>
                </label>
              ))
            )}
          </div>
          {selectedChildren.length > 0 && (
            <p className="mt-2 text-sm text-gray-600">
              {selectedChildren.length} child{selectedChildren.length > 1 ? 'ren' : ''} selected
            </p>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-red-600 text-sm font-medium text-center bg-red-50 p-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="text-green-600 text-sm font-medium text-center bg-green-50 p-3 rounded-lg">
            {success}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || people.length === 0}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Creating Relationship...
            </div>
          ) : (
            'Create Family Relationship'
          )}
        </button>
      </form>
    </div>
  );
};
