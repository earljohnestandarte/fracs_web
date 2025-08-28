import React, { useState, useEffect, useMemo } from "react";
import {
  fetchCategories,
  fetchImportances,
  fetchAudiences,
  createEvent,
} from "../../api/eventsAPI";

function EventForm({ onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    start_date: "",
    end_date: "",
    start_time: "",
    end_time: "",
    category_id: "",
    importance_id: "",
    audience: [],
  });

  const [categories, setCategories] = useState([]);
  const [importances, setImportances] = useState([]);
  const [audiences, setAudiences] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user) return;

    Promise.all([
      fetchCategories(user.organization_id),
      fetchImportances(user.organization_id),
      fetchAudiences(user.organization_id),
    ])
      .then(([categoriesRes, importancesRes, audiencesRes]) => {
        setCategories(categoriesRes?.data ?? []);
        setImportances(importancesRes?.data ?? []);
        setAudiences(audiencesRes ?? []);
      })
      .catch(console.error);
  }, [user?.organization_id]);

  const groupedAudiences = useMemo(() => {
    return audiences.reduce((acc, aud) => {
      const group = aud.type || "Others"; // fallback if no type
      if (!acc[group]) acc[group] = [];
      acc[group].push(aud);
      return acc;
    }, {});
  }, [audiences]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const toggleAudience = (id) => {
    setForm((prev) => ({
      ...prev,
      audience: prev.audience.includes(id)
        ? prev.audience.filter((a) => a !== id)
        : [...prev.audience, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const eventData = {
        ...form,
        created_by: user.id,
        organization_id: user.organization_id,
      };

      const response = await createEvent(eventData);
      if (response.status === "success") {
        onSuccess(true, "🎉 Event created successfully!");
      } else {
        onSuccess(false, response.message || "Failed to create event");
      }
    } catch (error) {
      console.error("Failed to create event", error);
      onSuccess(false, "Something went wrong while creating event");
    }
  };

  // ✅ Validation logic per step
  const validateStep = () => {
    switch (step) {
      case 1:
        return form.title.trim() !== "";
      case 2:
        return (
          form.start_date &&
          form.end_date &&
          form.start_time &&
          form.end_time
        );
      case 3:
        return form.category_id && form.importance_id;
      case 4:
        return form.audience.length > 0;
      default:
        return false;
    }
  };

  const canProceed = validateStep();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Step Progress */}
      <div className="flex items-center justify-between mb-6">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`flex-1 h-2 rounded-full mx-1 ${
              step >= s ? "bg-indigo-500" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {/* Step 1: Basic Info */}
      {step === 1 && (
        <>
          <h3 className="text-md font-semibold">Basic Info</h3>
          <div className="space-y-4">
            <input
              type="text"
              name="title"
              placeholder="Event Title"
              value={form.title}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            />
            <textarea
              name="description"
              placeholder="Event Description"
              value={form.description}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
            />
            <input
              type="text"
              name="location"
              placeholder="Location"
              value={form.location}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
            />
          </div>
        </>
      )}

      {/* Step 2: Schedule */}
      {step === 2 && (
        <>
          <h3 className="text-md font-semibold">Schedule</h3>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="date"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            />
            <input
              type="date"
              name="end_date"
              value={form.end_date}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            />
            <input
              type="time"
              name="start_time"
              value={form.start_time}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            />
            <input
              type="time"
              name="end_time"
              value={form.end_time}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            />
          </div>
        </>
      )}

      {/* Step 3: Categorization */}
      {step === 3 && (
        <>
          <h3 className="text-md font-semibold">Categorization</h3>
          <div className="space-y-4">
            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.category_name}
                </option>
              ))}
            </select>

            <select
              name="importance_id"
              value={form.importance_id}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            >
              <option value="">Select Importance</option>
              {importances.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {/* Step 4: Audience Selection */}
      {step === 4 && (
        <>
          <h3 className="text-md font-semibold">Target Audience</h3>
          <div className="space-y-4">
            {Object.entries(groupedAudiences).map(([type, list]) => (
              <div key={type}>
                <p className="text-gray-600 font-medium mb-2 capitalize">
                  {type}
                </p>
                <div className="flex flex-wrap gap-2">
                  {list.map((aud) => (
                    <button
                      type="button"
                      key={aud.id}
                      onClick={() => toggleAudience(aud.id)}
                      className={`px-3 py-1 rounded-full border text-sm ${
                        form.audience.includes(aud.id)
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {aud.target}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-6 border-t">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
          >
            Back
          </button>
        )}
        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            disabled={!canProceed}
            className={`ml-auto px-4 py-2 rounded-lg text-white ${
              canProceed
                ? "bg-indigo-600 hover:bg-indigo-700"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            Next
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canProceed}
            className={`ml-auto px-4 py-2 rounded-lg text-white ${
              canProceed
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            Create Event
          </button>
        )}
      </div>
    </form>
  );
}

export default EventForm;
