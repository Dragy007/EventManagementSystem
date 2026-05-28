"use client";

import { use, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { EventService, BookingService } from "@/services/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ChatWindow from "@/components/ChatWindow";
import EventGallery from "@/components/EventGallery";

export default function EventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [event, setEvent] = useState<any>(null);
  const [existingBooking, setExistingBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const [{ data: events }, { data: bookings }] = await Promise.all([
          EventService.getApprovedEvents(),
          BookingService.getMyBookings(),
        ]);
        const found = events.find((e: any) => e._id === id);
        if (!found) {
          setError("Event not found.");
        } else {
          setEvent(found);
          const booked = bookings.find((booking: any) => booking.eventId?._id === id);
          setExistingBooking(booked || null);
        }
      } catch (err) {
        setError("Failed to fetch event details.");
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [id]);

  const handleBookEvent = async () => {
    setBookingLoading(true);
    setError("");
    try {
      await BookingService.createBooking(event._id);
      setExistingBooking({ eventId: event, paymentStatus: event.fee > 0 ? "pending" : "approved" });
      alert("Successfully booked the event!");
      router.push("/student/bookings");
    } catch (err: any) {
      setError(err.response?.data?.message || "Booking failed.");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Navigation Bar */}
        <nav className="bg-white shadow-sm px-6 py-4 flex items-center sticky top-0 z-10">
          <Link href="/student" className="text-blue-600 hover:underline flex items-center gap-2 font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Back to Catalog
          </Link>
        </nav>

        {loading ? (
          <div className="flex justify-center py-32"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
        ) : error ? (
          <div className="max-w-3xl mx-auto mt-10 bg-red-50 text-red-600 p-6 rounded-xl border border-red-100 text-center">{error}</div>
        ) : event && (
          <main className="max-w-5xl mx-auto mt-8 px-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Cover Image Area */}
              <div className="h-80 w-full bg-gray-900 relative">
                {event.coverImage ? (
                  <img src={event.coverImage} alt={event.title} className="w-full h-full object-cover opacity-90" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 font-medium">No Cover Image Available</div>
                )}
                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-8">
                  <div className="inline-block bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-bold mb-3 shadow-sm">
                    {event.category}
                  </div>
                  <h1 className="text-4xl font-extrabold text-white tracking-tight">{event.title}</h1>
                  <p className="text-gray-200 mt-2 text-lg">Hosted by <span className="font-semibold text-white">{event.organizerId?.name}</span></p>
                </div>
              </div>

              {/* Content Area */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8">
                {/* Left: Details */}
                <div className="md:col-span-2 space-y-8">
                  <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Event</h2>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{event.description}</p>
                  </section>
                </div>

                {/* Right: Action Card */}
                <div>
                  <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 sticky top-24">
                    <div className="mb-6">
                      <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Entry Fee</p>
                      <p className="text-3xl font-extrabold text-gray-900">{event.fee > 0 ? `₹${event.fee}` : 'FREE'}</p>
                    </div>

                    <div className="space-y-4 mb-8">
                      <div className="flex items-start gap-3">
                        <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                        <div>
                          <p className="text-sm font-bold text-gray-900">Date & Time</p>
                          <p className="text-sm text-gray-600">{new Date(event.startTime).toLocaleDateString()} at {new Date(event.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                          <p className="text-xs text-gray-500">to {new Date(event.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        <div>
                          <p className="text-sm font-bold text-gray-900">Location</p>
                          <p className="text-sm text-gray-600">{event.venue}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                        <div>
                          <p className="text-sm font-bold text-gray-900">Capacity</p>
                          <p className="text-sm text-gray-600">{event.capacity} total seats</p>
                        </div>
                      </div>
                    </div>

                    {existingBooking ? (
                      <>
                        <div className={`w-full text-center font-bold py-4 px-4 rounded-xl ${
                          existingBooking.paymentStatus === "approved"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {existingBooking.paymentStatus === "approved" ? "Seat Already Confirmed" : "Booking Pending Payment"}
                        </div>
                        <Link
                          href="/student/bookings"
                          className="block text-center text-sm font-medium text-blue-600 hover:text-blue-700 mt-3"
                        >
                          View My Booking
                        </Link>
                      </>
                    ) : (
                      <>
                        <button 
                          onClick={handleBookEvent}
                          disabled={bookingLoading}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl shadow-md transition-all transform hover:-translate-y-0.5 disabled:bg-gray-400 disabled:transform-none disabled:shadow-none"
                        >
                          {bookingLoading ? "Processing..." : "Book My Seat"}
                        </button>
                        <p className="text-xs text-center text-gray-400 mt-3">By booking, you agree to the event terms.</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Gallery Section */}
              <div className="border-t border-gray-100 bg-gray-50/30 p-8">
                <EventGallery eventId={event._id} />
              </div>

              {/* Chat Section */}
              {user && (
                <div className="border-t border-gray-100 p-8 bg-gray-50/50">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Event Chat & Support</h2>
                  <p className="text-sm text-gray-500 mb-6">Talk to other participants in the public chat, or DM the organizer directly if you have private questions!</p>
                  <ChatWindow 
                    eventId={event._id} 
                    currentUser={user} 
                    organizerId={event.organizerId?._id} 
                  />
                </div>
              )}
            </div>
          </main>
        )}
      </div>
    </ProtectedRoute>
  );
}
