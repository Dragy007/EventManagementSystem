"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { EventService } from "@/services/api";
import Link from "next/link";

export default function OrganizerDashboard() {
  const { user, logout } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await EventService.getOrganizerEvents();
        setEvents(data);
      } catch (error) {
        console.error("Failed to fetch events", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">Approved</span>;
      case 'rejected': return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium">Rejected</span>;
      default: return <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-medium">Pending Review</span>;
    }
  };

  return (
    <ProtectedRoute allowedRoles={["ORGANIZER"]}>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">Organizer Portal</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
            <button 
              onClick={logout}
              className="text-sm bg-red-50 text-red-600 px-4 py-2 rounded hover:bg-red-100 transition-colors"
            >
              Logout
            </button>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-10 px-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">My Events</h2>
            <Link 
              href="/organizer/create" 
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              + Create New Event
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
          ) : events.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
              <p className="text-gray-500 mb-4">You haven't created any events yet.</p>
              <Link href="/organizer/create" className="text-blue-600 hover:underline">Draft your first event</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <div key={event._id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow">
                  {event.coverImage ? (
                    <img src={event.coverImage} alt={event.title} className="w-full h-48 object-cover" />
                  ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400">No Image</div>
                  )}
                  
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-900 truncate">{event.title}</h3>
                      {getStatusBadge(event.status)}
                    </div>
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2">{event.description}</p>
                    
                    {event.status === 'rejected' && event.adminMessage && (
                      <div className="bg-red-50 p-3 rounded-lg border border-red-100 mb-4 text-sm text-red-800">
                        <strong>Admin Feedback:</strong> {event.adminMessage}
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      {event.status === 'rejected' && (
                        <Link href={`/organizer/edit/${event._id}`} className="flex-1 bg-gray-100 text-gray-700 text-center py-2 rounded font-medium hover:bg-gray-200 transition-colors">
                          Edit & Resubmit
                        </Link>
                      )}
                      <Link href={`/organizer/events/${event._id}`} className="flex-1 bg-blue-50 text-blue-700 text-center py-2 rounded font-medium hover:bg-blue-100 transition-colors">
                        Manage Bookings
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
