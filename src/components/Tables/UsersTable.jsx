import React, { useEffect, useState } from "react";
import { fetchUsersByOrganization } from "../../api/usersApi";

function UsersTable() {
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [roleFilter, setRoleFilter] = useState("All");
  const [programFilter, setProgramFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const organizationId = user?.organization_id;

        if (!organizationId) return;

        const res = await fetchUsersByOrganization(organizationId);
        if (res?.data) {
          setStudents(res.data);
          setFiltered(res.data);
        }
      } catch (err) {
        console.error("Error fetching users by organization:", err);
      }
    };

    loadData();
  }, []);

  // Apply filters
  useEffect(() => {
    let data = [...students];
    if (roleFilter !== "All") data = data.filter((s) => s.role === roleFilter);
    if (programFilter !== "All") data = data.filter((s) => s.program === programFilter);
    if (yearFilter !== "All") data = data.filter((s) => s.year_level === yearFilter);
    setFiltered(data);
  }, [roleFilter, programFilter, yearFilter, students]);

  // Unique filter values
  const roles = ["All", ...new Set(students.map((s) => s.role))];
  const programs = ["All", ...new Set(students.map((s) => s.program || "N/A"))];
  const years = ["All", ...new Set(students.map((s) => s.year_level))];

  return (
    <>
      <h1 className="text-2xl font-semibold">Users</h1>
      <div className="bg-white rounded-2xl shadow-lg p-6">
        {/* FILTERS */}
        <div className="flex flex-wrap gap-6 mb-6">
          {/* Role */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
              Role
            </label>
            <div className="flex flex-wrap gap-2">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                    roleFilter === role
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Program */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
              Program
            </label>
            <div className="flex flex-wrap gap-2">
              {programs.map((program) => (
                <button
                  key={program}
                  onClick={() => setProgramFilter(program)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                    programFilter === program
                      ? "bg-purple-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {program}
                </button>
              ))}
            </div>
          </div>

          {/* Year */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
              Year Level
            </label>
            <div className="flex flex-wrap gap-2">
              {years.map((year) => (
                <button
                  key={year}
                  onClick={() => setYearFilter(year)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                    yearFilter === year
                      ? "bg-green-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Program</th>
                <th className="px-4 py-3 text-left">Year</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Organization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-900">{s.id}</td>
                  <td className="px-4 py-3 text-gray-700">{s.email}</td>
                  <td className="px-4 py-3 text-gray-700">{s.program || "—"}</td>
                  <td className="px-4 py-3 text-gray-700">{s.year_level}</td>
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
                  <td className="px-4 py-3 text-gray-700">
                    {s.organization_name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* EMPTY STATE */}
        {filtered.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            <p className="text-sm">No users found for the selected filters.</p>
          </div>
        )}
      </div>
    </>
    
  );
}

export default UsersTable;
