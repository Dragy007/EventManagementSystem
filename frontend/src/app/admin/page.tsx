"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { AdminService, EventService } from "@/services/api";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"events" | "users">("events");
  
  // Data states
  const [events, setEvents] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "events") {
        const { data } = await EventService.getAdminEvents();
        setEvents(data);
      } else {
        const { data } = await AdminService.getUsers();
        setUsers(data);
      }
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Event Handlers
  const handleEventStatus = async (eventId: string, status: string) => {
    let adminMessage = "";
    if (status === "rejected") {
      const msg = window.prompt("Reason for rejection:");
      if (msg === null) return; // Cancelled
      adminMessage = msg;
    }

    try {
      await EventService.updateEventStatus(eventId, { status, adminMessage });
      fetchData(); // Refresh the list
    } catch (error: any) {
      alert(error.response?.data?.message || "Action failed");
    }
  };

  // User Handlers
  const handleToggleBan = async (userId: string) => {
    if (!window.confirm("Are you sure you want to toggle ban status for this user?")) return;
    try {
      await AdminService.toggleBanUser(userId);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to toggle ban");
    }
  };

  const handleChangeRole = async (userId: string, newRole: string) => {
    try {
      await AdminService.changeUserRole(userId, newRole);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to change role");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">APPROVED</span>;
      case 'rejected': return <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">REJECTED</span>;
      default: return <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">PENDING</span>;
    }
  };

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-gray-900 text-white shadow-sm px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-wider">SYSTEM ADMIN</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-300">{user?.name}</span>
            <button onClick={logout} className="text-sm bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors">
              Logout
            </button>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-8 px-6">
          {/* Tabs */}
          <div className="flex space-x-2 border-b border-gray-200 mb-8">
            <button 
              onClick={() => setActiveTab("events")}
              className={`py-3 px-6 text-sm font-medium border-b-2 transition-colors ${activeTab === 'events' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              Event Approvals
            </button>
            <button 
              onClick={() => setActiveTab("users")}
              className={`py-3 px-6 text-sm font-medium border-b-2 transition-colors ${activeTab === 'users' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              User Management
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {loading ? (
              <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
            ) : activeTab === "events" ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
                    <tr>
                      <th className="px-6 py-4">Event Details</th>
                      <th className="px-6 py-4">Organizer</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map(event => (
                      <tr key={event._id} className="border-b align-top hover:bg-gray-50">
                        <td className="px-6 py-5 min-w-[520px]">
                          <div className="flex gap-4">
                            <div className="h-24 w-36 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                              {event.coverImage ? (
                                <img src={event.coverImage} alt={event.title} className="h-full w-full object-cover" />
                              ) : (
                                <div className="flex h-full items-center justify-center text-xs font-medium text-gray-400">No image</div>
                              )}
                            </div>
                            <div className="space-y-3">
                              <div>
                                <p className="font-bold text-gray-900">{event.title}</p>
                                <p className="mt-1 max-w-xl whitespace-pre-wrap text-sm leading-5 text-gray-600">{event.description}</p>
                              </div>
                              <div className="grid grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-2">
                                <span><strong className="text-gray-800">Venue:</strong> {event.venue}</span>
                                <span><strong className="text-gray-800">Category:</strong> {event.category}</span>
                                <span><strong className="text-gray-800">Fee:</strong> ₹{event.fee}</span>
                                <span><strong className="text-gray-800">Capacity:</strong> {event.capacity} seats</span>
                                <span><strong className="text-gray-800">Starts:</strong> {new Date(event.startTime).toLocaleString()}</span>
                                <span><strong className="text-gray-800">Ends:</strong> {new Date(event.endTime).toLocaleString()}</span>
                              </div>
                              <div className="flex flex-wrap gap-3 text-xs">
                                {event.coverImage && (
                                  <a href={event.coverImage} target="_blank" rel="noreferrer" className="font-medium text-blue-600 hover:text-blue-800">
                                    View cover image
                                  </a>
                                )}
                                {event.paymentQR && (
                                  <a href={event.paymentQR} target="_blank" rel="noreferrer" className="font-medium text-blue-600 hover:text-blue-800">
                                    View payment QR
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <p className="font-medium text-gray-900">{event.organizerId?.name}</p>
                          <p className="text-xs text-gray-500">{event.organizerId?.email}</p>
                        </td>
                        <td className="px-6 py-5">
                          {getStatusBadge(event.status)}
                          {event.adminMessage && <p className="mt-2 max-w-[220px] text-xs leading-5 text-red-500">Note: {event.adminMessage}</p>}
                        </td>
                        <td className="px-6 py-5 text-right space-x-2 whitespace-nowrap">
                          {event.status !== 'approved' && (
                            <button onClick={() => handleEventStatus(event._id, 'approved')} className="text-green-600 hover:text-green-800 font-medium text-sm">Approve</button>
                          )}
                          {event.status !== 'rejected' && (
                            <button onClick={() => handleEventStatus(event._id, 'rejected')} className="text-red-600 hover:text-red-800 font-medium text-sm ml-3">Reject</button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {events.length === 0 && <tr><td colSpan={4} className="text-center py-8 text-gray-500">No events found</td></tr>}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
                    <tr>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id} className="border-b hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <select 
                            value={u.role} 
                            onChange={(e) => handleChangeRole(u._id, e.target.value)}
                            disabled={u.role === 'ADMIN'}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded focus:ring-blue-500 focus:border-blue-500 block w-full p-1.5 disabled:opacity-50"
                          >
                            <option value="STUDENT">STUDENT</option>
                            <option value="ORGANIZER">ORGANIZER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          {u.isBanned ? (
                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">BANNED</span>
                          ) : (
                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">ACTIVE</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => handleToggleBan(u._id)} 
                            disabled={u.role === 'ADMIN'}
                            className={`font-medium text-sm ${u.isBanned ? 'text-green-600 hover:text-green-800' : 'text-red-600 hover:text-red-800'} disabled:opacity-30`}
                          >
                            {u.isBanned ? 'Unban User' : 'Ban User'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
