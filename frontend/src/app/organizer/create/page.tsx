"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import EventForm from "@/components/EventForm";
import Link from "next/link";

export default function CreateEventPage() {
  return (
    <ProtectedRoute allowedRoles={["ORGANIZER"]}>
      <div className="min-h-screen bg-gray-50 py-10 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/organizer" className="text-blue-600 hover:underline flex items-center gap-1">
              &larr; Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">Create New Event</h1>
          </div>
          
          <EventForm />
        </div>
      </div>
    </ProtectedRoute>
  );
}
