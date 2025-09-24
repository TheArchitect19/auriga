"use client";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../actions/api/client";
import AuthWrapper from "../../components/AuthWrapper";

export default function FamilyFormMobile() {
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
      {(auth) => <FamilyFormContent auth={auth} />}
    </AuthWrapper>
  );
};

const FamilyFormContent: React.FC<{ auth: ReturnType<typeof useAuth> }> = ({ auth }) => {
  const { user } = auth;
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: "",
    surname: "",
    gender: "", // 1 for male, 2 for female, 0 for other
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!user?._id) {
      setError("User not authenticated");
      setIsLoading(false);
      return;
    }

    try {
      // Create the exact payload structure expected by Gramps API
      const personData = {
        "_class": "Person",
        "primary_name": {
          "_class": "Name",
          "surname_list": [{"_class": "Surname", "surname": form.surname || "Unknown"}],
          "first_name": form.first_name
        },
        "gender": parseInt(form.gender)
      };

      // Call the API directly with the payload
      await api.post('/api/people/', personData);

      // Navigate back to home page on success
      navigate('/homepage');
    } catch (err) {
      console.error('Failed to add family member:', err);
      setError('Failed to add family member. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto h-[100dvh] max-w-[430px] bg-gray-50 px-4 py-6 overflow-y-auto">
      {/* Safe area top */}
      <div className="pt-[max(16px,env(safe-area-inset-top))]" />

      {/* Back Button */}
      <div className="mb-4">
        <button
          onClick={() => navigate('/homepage')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <span className="text-lg">←</span>
          <span className="text-sm font-medium">Back to Home</span>
        </button>
      </div>

      <h1 className="mb-6 text-center text-lg font-semibold text-gray-800">
        Add Family Member
      </h1>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-md"
      >
        {/* First Name */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            First Name
          </label>
          <input
            type="text"
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
            placeholder="Enter first name"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
            required
          />
        </div>

        {/* Surname */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Surname
          </label>
          <input
            type="text"
            name="surname"
            value={form.surname}
            onChange={handleChange}
            placeholder="Enter surname"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
            required
          />
        </div>

        {/* Gender */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Gender
          </label>
          <select
            name="gender"
            value={form.gender}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
            required
          >
            <option value="">Select Gender</option>
            <option value="1">Male</option>
            <option value="2">Female</option>
            <option value="0">Other</option>
          </select>
        </div>





        {/* Error Message */}
        {error && (
          <div className="text-red-600 text-sm font-medium text-center bg-red-50 p-2 rounded-lg">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 rounded-xl bg-blue-600 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Saving...' : 'Save Member'}
        </button>
      </form>

      {/* Safe area bottom */}
      <div className="pb-[max(16px,env(safe-area-inset-bottom))]" />
    </div>
  );
};
