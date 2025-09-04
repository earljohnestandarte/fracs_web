import React, { useEffect, useState } from "react";
import { fetchUsersByOrganization } from "../../api/usersApi";
import { Search } from "lucide-react";

function UsersTable() {
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [roleFilter, setRoleFilter] = useState("All");
  const [programFilter, setProgramFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const orgId = user?.organization_id;
        if (!orgId) return;
        const res = await fetchUsersByOrganization(orgId);
        if (res?.data) {
          setStudents(res.data);
          setFiltered(res.data);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    let data = [...students];
    if (roleFilter !== "All") data = data.filter((s) => s.role === roleFilter);
    if (programFilter !== "All") data = data.filter((s) => s.program === programFilter);
    if (yearFilter !== "All") data = data.filter((s) => s.year_level === yearFilter);

    if (searchTerm.trim() !== "") {
      data = data.filter((s) =>
        `${s.name || ""} ${s.email || ""}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      );
    }

    setFiltered(data);
  }, [roleFilter, programFilter, yearFilter, searchTerm, students]);

  const roles = ["All", ...new Set(students.map((s) => s.role))];
  const programs = ["All", ...new Set(students.map((s) => s.program || "N/A"))];
  const years = ["All", ...new Set(students.map((s) => s.year_level))];

  const FilterGroup = ({ label, options, active, setActive, activeColor }) => (
    <div className="flex flex-col">
      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => setActive(opt)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition
              ${active === opt
                ? `bg-${activeColor}-600 text-white`
                : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-100"}`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <h1 className="text-2xl font-bold mb-4 text-gray-800">Users</h1>

      {/* Filter + Search Bar */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-end gap-4 w-full">
          {/* Search */}
          <div className="flex-1 relative">
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Filters */}
          <FilterGroup label="Role" options={roles} active={roleFilter} setActive={setRoleFilter} activeColor="indigo" />
          <FilterGroup label="Program" options={programs} active={programFilter} setActive={setProgramFilter} activeColor="purple" />
          <FilterGroup label="Year Level" options={years} active={yearFilter} setActive={setYearFilter} activeColor="green" />

          {/* Reset */}
          <button
            onClick={() => {
              setRoleFilter("All");
              setProgramFilter("All");
              setYearFilter("All");
              setSearchTerm("");
            }}
            className="text-sm px-3 py-2 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 transition"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-gray-700 text-xs uppercase sticky top-0 z-10">
            <tr>
              {["ID", "Email", "Program", "Year", "Role", "Attendance"].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filtered.map((s, idx) => (
              <tr
                key={s.id}
                className={`${idx % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-indigo-50 transition`}
              >
                <td className="px-4 py-3 font-medium">{s.id}</td>
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3">{s.program || "—"}</td>
                <td className="px-4 py-3">{s.year_level}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      s.role.includes("Faculty")
                        ? "bg-purple-100 text-purple-700"
                        : s.role.includes("Admin")
                        ? "bg-red-100 text-red-700"
                        : s.role.includes("Officer")
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {s.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    className={`px-3 py-1 rounded-md text-white font-medium transition bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700`}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-sm">No users match your current search or filters.</p>
          <button
            onClick={() => {
              setRoleFilter("All");
              setProgramFilter("All");
              setYearFilter("All");
              setSearchTerm("");
            }}
            className="mt-3 px-4 py-2 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700 transition"
          >
            Reset
          </button>
        </div>
      )}
    </>
  );
}

export default UsersTable;