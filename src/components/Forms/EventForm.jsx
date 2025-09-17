import React, { useState, useEffect, useMemo } from "react";
import {
  fetchCategories,
  fetchImportances,
  fetchAudiences,
  createEvent,
  updateEvent
} from "../../api/eventsAPI";

function EventForm({ onClose, onSuccess, initialData = null, mode = "create" }) {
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
    ...(initialData || {}), 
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

      let response;
      if (mode === "update") {
        response = await updateEvent(eventData); // 👈 call PUT
      } else {
        response = await createEvent(eventData); // 👈 call POST
      }

      if (response.status === "success") {
        onSuccess(true, mode === "update" ? "✅ Event updated successfully!" : "🎉 Event created successfully!");
      } else {
        onSuccess(false, response.datamessage || `Failed to ${mode} event`);
      }
    } catch (error) {
      console.error(`Failed to ${mode} event`, error);
      onSuccess(false, `Something went wrong while trying to ${mode} event`);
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
      <div className="flex items-center justify-between mb-8">
        {['Basic Info', 'Schedule', 'Categorization', 'Audience'].map((label, i) => {
          const stepNum = i + 1;
          const active = step >= stepNum;
          return (
            <div key={label} className="flex-1 flex items-center">
              <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold
                ${active ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {stepNum}
              </div>
              <span className={`ml-2 text-sm ${active ? 'text-indigo-600' : 'text-gray-400'}`}>
                {label}
              </span>
              {stepNum < 4 && <div className="flex-1 h-0.5 mx-4 bg-gray-200" />}
            </div>
          );
        })}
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
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Schedule</h3>

          <div className="grid grid-cols-2 gap-4">
            {/* Start Date */}
            <div className="flex flex-col">
              <label htmlFor="start_date" className="mb-1 text-sm font-medium text-gray-700">
                Start Date
              </label>
              <input
                id="start_date"
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
              <span className="mt-1 text-xs text-gray-500">When your event begins</span>
            </div>

            {/* End Date */}
            <div className="flex flex-col">
              <label htmlFor="end_date" className="mb-1 text-sm font-medium text-gray-700">
                End Date
              </label>
              <input
                id="end_date"
                type="date"
                name="end_date"
                value={form.end_date}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
              <span className="mt-1 text-xs text-gray-500">When your event wraps up</span>
            </div>

            {/* Start Time */}
            <div className="flex flex-col">
              <label htmlFor="start_time" className="mb-1 text-sm font-medium text-gray-700">
                Start Time
              </label>
              <input
                id="start_time"
                type="time"
                name="start_time"
                value={form.start_time}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
              <span className="mt-1 text-xs text-gray-500">Event starting time</span>
            </div>

            {/* End Time */}
            <div className="flex flex-col">
              <label htmlFor="end_time" className="mb-1 text-sm font-medium text-gray-700">
                End Time
              </label>
              <input
                id="end_time"
                type="time"
                name="end_time"
                value={form.end_time}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
              <span className="mt-1 text-xs text-gray-500">Event ending time</span>
            </div>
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
                      key={aud.id}
                      type="button"
                      onClick={() => toggleAudience(aud.id)}
                      className={`px-3 py-1 rounded-full border text-sm flex items-center gap-1 transition 
                        ${form.audience.includes(aud.id)
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                          : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                    >
                      {form.audience.includes(aud.id) ? '✔' : '+'}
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
          <button type="button" onClick={() => setStep(step - 1)} className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300">
            Back
          </button>
        )}
        {step < 4 ? (
          <button type="button" onClick={() => setStep(step + 1)} disabled={!canProceed}
            className={`ml-auto px-4 py-2 rounded-lg text-white ${
              canProceed ? "bg-indigo-600 hover:bg-indigo-700" : "bg-gray-300 cursor-not-allowed"
            }`}>
            Next
          </button>
        ) : (
          <button type="submit" disabled={!canProceed}
            className={`ml-auto px-4 py-2 rounded-lg text-white ${
              canProceed ? "bg-green-600 hover:bg-green-700" : "bg-gray-300 cursor-not-allowed"
            }`}>
            {mode === "update" ? "Update Event" : "Create Event"}
          </button>
        )}
      </div>
    </form>
  );
}

export default EventForm;
