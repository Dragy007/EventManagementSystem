"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { BookingService, PaymentService } from "@/services/api";
import Link from "next/link";
import ImageUpload from "@/components/ImageUpload";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingBookingId, setUploadingBookingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const { data } = await BookingService.getMyBookings();
      setBookings(data);
    } catch (error) {
      console.error("Failed to fetch bookings", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleProofUpload = async (bookingId: string, url: string) => {
    try {
      await PaymentService.uploadProof(bookingId, url);
      alert("Payment proof submitted successfully! Waiting for organizer approval.");
      fetchBookings(); // Refresh to show the status change if applicable
      setUploadingBookingId(null);
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to submit proof");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full">Seat Confirmed</span>;
      case 'pending': return <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full">Payment Required</span>;
      case 'rejected': return <span className="bg-red-100 text-red-800 text-xs font-bold px-3 py-1 rounded-full">Payment Rejected</span>;
      default: return <span className="bg-gray-100 text-gray-800 text-xs font-bold px-3 py-1 rounded-full">{status}</span>;
    }
  };

  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <div className="min-h-screen bg-gray-50 py-10 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
              <Link href="/student" className="text-blue-600 hover:underline flex items-center gap-1 font-medium">
                &larr; Back to Catalog
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 border-l-2 border-gray-300 pl-4">My Bookings</h1>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
          ) : bookings.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <div className="mx-auto h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No bookings yet</h3>
              <p className="text-gray-500 mb-6">You haven't booked any events. Discover and book your first event today!</p>
              <Link href="/student" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-full transition-colors">
                Browse Events
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {bookings.map((booking) => (
                <div key={booking._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row">
                  {/* Event Info Left Side */}
                  <div className="p-6 flex-grow border-b md:border-b-0 md:border-r border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-1">{booking.eventId?.title || "Deleted Event"}</h2>
                        <p className="text-sm text-gray-500">{new Date(booking.eventId?.startTime).toLocaleString()} - {booking.eventId?.venue}</p>
                      </div>
                      {getStatusBadge(booking.paymentStatus)}
                    </div>
                    
                    <div className="flex gap-4 mt-6">
                      <div className="bg-gray-50 px-4 py-2 rounded-lg border border-gray-100">
                        <span className="block text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Fee</span>
                        <span className="font-bold text-gray-900">{booking.eventId?.fee > 0 ? `₹${booking.eventId.fee}` : 'Free'}</span>
                      </div>
                      <div className="bg-gray-50 px-4 py-2 rounded-lg border border-gray-100">
                        <span className="block text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Booking ID</span>
                        <span className="font-mono text-sm text-gray-900">{booking._id.slice(-6).toUpperCase()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment Action Right Side */}
                  <div className="p-6 md:w-80 bg-gray-50 flex flex-col justify-center items-center text-center">
                    {booking.paymentStatus === 'approved' ? (
                      <div className="text-green-600 flex flex-col items-center">
                        <svg className="w-12 h-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        <p className="font-bold">You're all set!</p>
                        <p className="text-sm text-gray-500 mt-1">We'll see you at the event.</p>
                      </div>
                    ) : booking.paymentStatus === 'pending' ? (
                      <div className="w-full">
                        {uploadingBookingId === booking._id ? (
                          <div className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <p className="text-xs font-bold text-gray-500 mb-3 uppercase">Organizer's QR Code</p>
                            {booking.eventId?.paymentQR ? (
                              <img src={booking.eventId.paymentQR} alt="QR Code" className="w-32 h-32 mx-auto mb-4 border rounded" />
                            ) : (
                              <p className="text-xs text-red-500 mb-4">No QR code provided by organizer. Please contact them.</p>
                            )}
                            <ImageUpload 
                              label="Upload Payment Screenshot"
                              onUploadSuccess={(url) => handleProofUpload(booking._id, url)}
                            />
                            <button 
                              onClick={() => setUploadingBookingId(null)}
                              className="mt-3 text-xs text-gray-500 hover:underline w-full"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <p className="text-sm text-gray-600 mb-4">Complete your payment to confirm your seat.</p>
                            <button 
                              onClick={() => setUploadingBookingId(booking._id)}
                              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-sm"
                            >
                              Upload Payment Proof
                            </button>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="text-red-600">
                        <p className="font-bold">Payment Rejected</p>
                        <p className="text-sm text-gray-500 mt-1">Your booking has been cancelled. Please book again.</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
