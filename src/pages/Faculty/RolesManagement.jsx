import React, { useEffect, useState, useCallback } from "react";
import { fetchUsersByOrganization, fetchRoles, updateUserRole } from "../../api/usersApi";
import Snackbar from "../../components/Snackbars/Snackbar";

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
    } catch (err) {
      console.error("Error fetching users:", err);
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
    } catch (err) {
      console.error("Error fetching roles:", err);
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
    } catch (err) {
      console.error("Failed to update role:", err);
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

  // ✅ Apply both search and role filter
  const filteredUsers = users
    .filter((u) =>
      (u.name || u.email).toLowerCase().includes(search.toLowerCase())
    )
    .filter((u) => roleFilter === "All" || getRoleNameById(u.role_id) === roleFilter);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Roles Management</h1>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <input
          type="text"
          placeholder="Search users by name or email..."
          className="flex-1 p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="All">All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.role}>
              {r.role}
            </option>
          ))}
        </select>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="3" className="text-center py-6 text-gray-500 italic">
                  Loading users...
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="3" className="text-center py-6 text-gray-500 italic">
                  No users found.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => {
                const selectedRoleId = selectedRoles[u.id];
                const roleName = getRoleNameById(selectedRoleId);
                const isUpdating = updatingUserIds.includes(u.id);
                const hasChanged = selectedRoleId !== u.role_id;

                return (
                  <tr key={u.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${getRoleBadgeClasses(
                          roleName
                        )}`}
                      >
                        {roleName}
                      </span>
                      <select
                        value={selectedRoleId}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="p-1 border rounded-md focus:ring-2 focus:ring-blue-500"
                        disabled={isUpdating}
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.role}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleUpdateRole(u.id)}
                        disabled={!hasChanged || isUpdating}
                        className={`px-3 py-1 rounded-md text-white transition ${
                          !hasChanged || isUpdating
                            ? "bg-gray-300 cursor-not-allowed"
                            : "bg-gradient-to-r from-indigo-500 to-purple-600 hover:bg-blue-700"
                        }`}
                      >
                        {isUpdating ? "Updating..." : "Update"}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Snackbar */}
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
