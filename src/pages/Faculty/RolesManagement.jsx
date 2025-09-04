import React, { useEffect, useState, useCallback } from "react";
import { fetchUsersByOrganization, fetchRoles, updateUserRole } from "../../api/usersApi";
import Snackbar from "../../components/Snackbars/Snackbar";
import { Search } from "lucide-react";

function RolesManagement() {
  const user = JSON.parse(localStorage.getItem("user"));
  const organizationId = user?.organization_id;

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState({});
  const [roleFilter, setRoleFilter] = useState("All");
  const [updatingUserIds, setUpdatingUserIds] = useState([]);
  const [snackbar, setSnackbar] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchUsersByOrganization(organizationId);
      const usersData = res?.data || [];
      setUsers(usersData);
      const rolesMap = {};
      usersData.forEach((u) => (rolesMap[u.id] = u.role_id));
      setSelectedRoles(rolesMap);
    } catch {
      setUsers([]);
      setSnackbar({ message: "Failed to fetch users.", type: "error" });
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  const loadRoles = useCallback(async () => {
    try {
      const res = await fetchRoles();
      setRoles(res || []);
    } catch {
      setSnackbar({ message: "Failed to fetch roles.", type: "error" });
    }
  }, []);

  useEffect(() => {
    if (organizationId) {
      loadUsers();
      loadRoles();
    }
  }, [organizationId, loadUsers, loadRoles]);

  const handleRoleChange = (userId, roleId) => {
    setSelectedRoles((prev) => ({ ...prev, [userId]: parseInt(roleId) }));
  };

  const handleUpdateRole = async (userId) => {
    const newRoleId = selectedRoles[userId];
    setUpdatingUserIds((prev) => [...prev, userId]);
    try {
      await updateUserRole(userId, newRoleId);
      setSnackbar({ message: "Role updated successfully!", type: "success" });
      await loadUsers();
    } catch {
      setSnackbar({ message: "Failed to update role.", type: "error" });
    } finally {
      setUpdatingUserIds((prev) => prev.filter((id) => id !== userId));
    }
  };

  const getRoleBadgeClasses = (roleName) => {
    switch (roleName?.toLowerCase()) {
      case "admin":
        return "bg-red-100 text-red-700";
      case "faculty - adviser":
        return "bg-purple-100 text-purple-700";
      case "student officer":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-green-100 text-green-700";
    }
  };

  const getRoleNameById = (roleId) => roles.find((r) => r.id === roleId)?.role || "Unknown";

  const filteredUsers = users
    .filter((u) => (u.name || u.email).toLowerCase().includes(search.toLowerCase()))
    .filter((u) => roleFilter === "All" || getRoleNameById(u.role_id) === roleFilter);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Roles Management</h1>
        <p className="text-gray-500">View and update user roles for your organization</p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="flex items-center flex-1 relative">
          <Search className="absolute left-3 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search users by name or email..."
            className="flex-1 pl-9 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
        >
          <option value="All">All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.role}>{r.role}</option>
          ))}
        </select>
      </div>

      {/* Table for md+ screens */}
      <div className="hidden md:block overflow-x-auto bg-white rounded-xl shadow-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {filteredUsers.map((u) => {
              const selectedRoleId = selectedRoles[u.id];
              const roleName = getRoleNameById(selectedRoleId);
              const isUpdating = updatingUserIds.includes(u.id);
              const hasChanged = selectedRoleId !== u.role_id;
              return (
                <tr key={u.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 max-w-xs break-words">{u.email}</td> {/* wrap long email */}
                  <td className="px-4 py-3 flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRoleBadgeClasses(roleName)}`}>
                      {roleName}
                    </span>
                    <select
                      value={selectedRoleId}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="p-1 border rounded-md focus:ring-2 focus:ring-indigo-500 max-w-[150px]" // limit width
                      disabled={isUpdating}
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>{r.role}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleUpdateRole(u.id)}
                      disabled={!hasChanged || isUpdating}
                      className={`px-3 py-1 rounded-md text-white font-medium transition 
                        ${!hasChanged || isUpdating ? "bg-gray-300 cursor-not-allowed" : "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"}`}
                    >
                      {isUpdating ? "Updating…" : "Update"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Card list for small screens */}
      <div className="md:hidden space-y-4">
        {filteredUsers.map((u) => {
          const selectedRoleId = selectedRoles[u.id];
          const roleName = getRoleNameById(selectedRoleId);
          const isUpdating = updatingUserIds.includes(u.id);
          const hasChanged = selectedRoleId !== u.role_id;
          return (
            <div key={u.id} className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 space-y-2">
              <div className="flex justify-between items-start">
                <p className="text-gray-800 font-medium break-words max-w-[70%]">{u.email}</p> {/* wrap email */}
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRoleBadgeClasses(roleName)}`}>
                  {roleName}
                </span>
              </div>
              <select
                value={selectedRoleId}
                onChange={(e) => handleRoleChange(u.id, e.target.value)}
                className="w-full md:w-auto p-2 border rounded-md focus:ring-2 focus:ring-indigo-500"
                disabled={isUpdating}
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.role}</option>
                ))}
              </select>
              <button
                onClick={() => handleUpdateRole(u.id)}
                disabled={!hasChanged || isUpdating}
                className={`w-full px-3 py-2 rounded-md text-white font-medium transition 
                  ${!hasChanged || isUpdating ? "bg-gray-300 cursor-not-allowed" : "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"}`}
              >
                {isUpdating ? "Updating…" : "Update"}
              </button>
            </div>
          );
        })}
      </div>



      {snackbar && (
        <Snackbar
          message={snackbar.message}
          type={snackbar.type}
          onClose={() => setSnackbar(null)}
        />
      )}
    </div>
  );
}

export default RolesManagement;