"use client";

import { use, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import EventForm from "@/components/EventForm";
import Link from "next/link";
import { EventService } from "@/services/api";

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [initialData, setInitialData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        // Since we don't have a specific getEventById route, we fetch organizer events and filter
        const { data } = await EventService.getOrganizerEvents();
        const event = data.find((e: any) => e._id === id);
        
        if (!event) {
          setError("Event not found or unauthorized");
        } else if (event.status !== 'rejected') {
          setError("Only rejected events can be edited");
        } else {
          setInitialData(event);
        }
      } catch (err) {
        setError("Failed to fetch event details");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  return (
    <ProtectedRoute allowedRoles={["ORGANIZER"]}>
      <div className="min-h-screen bg-gray-50 py-10 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/organizer" className="text-blue-600 hover:underline flex items-center gap-1">
              &larr; Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">Edit Rejected Event</h1>
          </div>
          
          {loading ? (
             <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
          ) : error ? (
            <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-100">{error}</div>
          ) : (
            <>
              {initialData?.adminMessage && (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl mb-6">
                  <h3 className="font-bold text-yellow-800 mb-1">Admin Feedback:</h3>
                  <p className="text-yellow-700">{initialData.adminMessage}</p>
                  <p className="text-sm text-yellow-600 mt-2 italic">Please fix these issues and resubmit.</p>
                </div>
              )}
              <EventForm initialData={initialData} />
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
