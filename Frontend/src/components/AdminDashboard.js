import React, { useEffect, useState } from "react";

const AdminDashboard = () => {
  const stats = [
    {
      title: "Total Users",
      value: "1,234",
      change: "+12%",
      changeType: "positive",
      icon: "👥",
    },
    {
      title: "Active Events",
      value: "45",
      change: "+8%",
      changeType: "positive",
      icon: "🎉",
    },
    {
      title: "Total Revenue",
      value: "$12,450",
      change: "+23%",
      changeType: "positive",
      icon: "💰",
    },
    {
      title: "Pending Approvals",
      value: "7",
      change: "-3",
      changeType: "negative",
      icon: "⏳",
    },
  ];

  const recentActivities = [
    {
      id: 1,
      action: "New user registered",
      user: "john@example.com",
      time: "2 minutes ago",
    },
    {
      id: 2,
      action: "Event created",
      user: "Tech Conference 2024",
      time: "15 minutes ago",
    },
    { id: 3, action: "Payment processed", user: "$150.00", time: "1 hour ago" },
    {
      id: 4,
      action: "User role updated",
      user: "admin@example.com",
      time: "2 hours ago",
    },
  ];

  // --- Manage Users State ---
  const [users, setUsers] = useState({ admin: [], organizer: [], user: [] });
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    role: "organizer",
  });
  const [addStatus, setAddStatus] = useState("");
  const [addLoading, setAddLoading] = useState(false);

  // Accordion state for Manage Users modal
  const [openRole, setOpenRole] = useState("admin");

  // Fetch users function (move outside useEffect)
  const API_URL = process.env.REACT_APP_API_URL;
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/users`);
      const data = await res.json();
      if (data.success) setUsers(data.users);
    } catch (e) {}
    setLoadingUsers(false);
  };

  // Fetch users on mount and after add
  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, [addStatus]);

  // Add user handler
  const handleAddUser = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddStatus("");
    try {
      const res = await fetch(`${API_URL}/api/auth/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      const data = await res.json();
      if (data.success) {
        setAddStatus("Invite sent successfully!");
        setAddForm({ name: "", email: "", phoneNumber: "", role: "organizer" });
        setShowAddModal(false);
      } else {
        setAddStatus(data.message || "Failed to add user");
      }
    } catch (e) {
      setAddStatus("Failed to add user");
    }
    setAddLoading(false);
  };

  return (
    <div className="space-y-6 px-2 sm:px-4 md:px-8 lg:px-16 xl:px-32 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-1 sm:mb-2">
            Admin Dashboard
          </h1>
          <p className="text-slate-600 text-sm sm:text-base">
            Monitor your platform's performance and user activity
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6 hover:shadow-md transition-shadow min-w-0"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-slate-600 mb-1">
                  {stat.title}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-slate-800">
                  {stat.value}
                </p>
                <div className="flex items-center mt-2">
                  <span
                    className={`text-xs sm:text-sm font-medium ${
                      stat.changeType === "positive"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {stat.change}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-500 ml-1">
                    from last month
                  </span>
                </div>
              </div>
              <div className="text-2xl sm:text-3xl">{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-800 mb-3 sm:mb-4">
            Recent Activity
          </h2>
          <div className="space-y-3 sm:space-y-4">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 p-2 sm:p-3 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-xs sm:text-sm font-medium text-slate-800">
                    {activity.action}
                  </p>
                  <p className="text-xs text-slate-500">{activity.user}</p>
                </div>
                <span className="text-xs text-slate-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6 flex flex-col gap-2 sm:gap-3">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-800 mb-2 sm:mb-4">
            Quick Actions
          </h2>
          <button className="w-full bg-blue-600 text-white py-2 px-2 sm:px-4 rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm font-medium">
            View All Users
          </button>
          <button className="w-full bg-green-600 text-white py-2 px-2 sm:px-4 rounded-lg hover:bg-green-700 transition-colors text-xs sm:text-sm font-medium">
            Approve Events
          </button>
          <button className="w-full bg-purple-600 text-white py-2 px-2 sm:px-4 rounded-lg hover:bg-purple-700 transition-colors text-xs sm:text-sm font-medium">
            Generate Reports
          </button>
          <button className="w-full bg-slate-100 text-slate-700 py-2 px-2 sm:px-4 rounded-lg hover:bg-slate-200 transition-colors text-xs sm:text-sm font-medium">
            System Settings
          </button>
        </div>
      </div>

      {/* Manage Users Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-800">
                Manage Users
              </h2>
              <button
                className="text-slate-500 hover:text-slate-800 text-2xl font-bold"
                onClick={() => setShowAddModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="flex flex-col gap-2 mb-6">
              <div className="flex justify-end mb-2">
                <button
                  className="text-xs px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border"
                  onClick={fetchUsers}
                >
                  Refresh
                </button>
              </div>
              {["admin", "organizer", "user"].map((role) => (
                <div key={role} className="border rounded-lg mb-1">
                  <button
                    className={`w-full text-left px-4 py-2 flex items-center justify-between rounded-t-lg transition-colors duration-150 ${
                      openRole === role
                        ? "bg-blue-50 text-blue-700"
                        : "bg-slate-50 text-slate-700 hover:bg-blue-100"
                    }`}
                    onClick={() => setOpenRole(role)}
                    style={{
                      fontWeight: 500,
                      fontSize: "1rem",
                      letterSpacing: 0.2,
                    }}
                  >
                    <span className="capitalize">{role}s</span>
                    <span className="ml-2 text-base">
                      {openRole === role ? "▲" : "▼"}
                    </span>
                  </button>
                  {openRole === role && (
                    <div className="overflow-x-auto px-4 pb-2">
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="text-left py-1 px-2">Name</th>
                            <th className="text-left py-1 px-2">Email</th>
                            <th className="text-left py-1 px-2">Verified</th>
                            <th className="text-left py-1 px-2">Joined</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users[role]?.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="text-slate-400 py-2">
                                No {role}s
                              </td>
                            </tr>
                          ) : (
                            users[role].map((u) => (
                              <tr key={u._id || u.email}>
                                <td className="py-1 px-2">{u.name}</td>
                                <td className="py-1 px-2">{u.email}</td>
                                <td className="py-1 px-2">
                                  {u.isEmailVerified ? "Yes" : "No"}
                                </td>
                                <td className="py-1 px-2">
                                  {u.createdAt
                                    ? new Date(u.createdAt).toLocaleDateString()
                                    : "-"}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="border-t pt-4 mt-4">
              <h3 className="text-lg font-medium mb-4 text-slate-700">
                Add Organizer or Admin
              </h3>
              <form onSubmit={handleAddUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input
                    type="text"
                    className="w-full border rounded px-3 py-2"
                    value={addForm.name}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, name: e.target.value }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full border rounded px-3 py-2"
                    value={addForm.email}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, email: e.target.value }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    className="w-full border rounded px-3 py-2"
                    value={addForm.phoneNumber}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, phoneNumber: e.target.value }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Role</label>
                  <select
                    className="w-full border rounded px-3 py-2"
                    value={addForm.role}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, role: e.target.value }))
                    }
                    required
                  >
                    <option value="organizer">Organizer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 mt-2">
                  <button
                    type="button"
                    className="px-4 py-2 rounded bg-slate-200 text-slate-700"
                    onClick={() => setShowAddModal(false)}
                    disabled={addLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-blue-600 text-white font-medium hover:bg-blue-700"
                    disabled={addLoading}
                  >
                    {addLoading ? "Adding..." : "Add User"}
                  </button>
                </div>
                {addStatus && (
                  <div className="mt-2 text-center text-blue-600">
                    {addStatus}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
