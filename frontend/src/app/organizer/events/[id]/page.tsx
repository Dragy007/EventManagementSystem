"use client";

import { use, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { PaymentService } from "@/services/api";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ChatWindow from "@/components/ChatWindow";
import GalleryApproval from "@/components/GalleryApproval";

export default function ManageEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [proofs, setProofs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProofs = async () => {
    try {
      const { data } = await PaymentService.getPendingProofs(id);
      setProofs(data);
    } catch (error) {
      console.error("Failed to fetch payment proofs", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProofs();
  }, [id]);

  const handleVerify = async (proofId: string, status: string) => {
    try {
      await PaymentService.verifyProof(proofId, status);
      // Remove from UI after verification
      setProofs(proofs.filter(p => p._id !== proofId));
      alert(`Payment ${status} successfully!`);
    } catch (error: any) {
      alert(error.response?.data?.message || "Verification failed");
    }
  };

  return (
    <ProtectedRoute allowedRoles={["ORGANIZER"]}>
      <div className="min-h-screen bg-gray-50 py-10 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/organizer" className="text-blue-600 hover:underline flex items-center gap-1">
              &larr; Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">Manage Event Bookings</h1>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h2 className="font-bold text-gray-800">Pending Payment Verifications</h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{proofs.length} Pending</span>
            </div>

            {loading ? (
               <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
            ) : proofs.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                No pending payments to verify right now.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-500">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                      <th className="px-6 py-3">Student Name</th>
                      <th className="px-6 py-3">Student Email</th>
                      <th className="px-6 py-3">Screenshot</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {proofs.map((proof) => (
                      <tr key={proof._id} className="bg-white border-b hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">{proof.bookingId.studentId.name}</td>
                        <td className="px-6 py-4">{proof.bookingId.studentId.email}</td>
                        <td className="px-6 py-4">
                          <a href={proof.screenshot} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                            View Proof
                          </a>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button 
                            onClick={() => handleVerify(proof._id, 'approved')}
                            className="text-white bg-green-600 hover:bg-green-700 font-medium rounded-lg text-xs px-3 py-1.5 transition-colors"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => handleVerify(proof._id, 'rejected')}
                            className="text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-xs px-3 py-1.5 transition-colors"
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Organizer Chat Section (Public Event Chat) */}
          {user && (
            <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Public Event Chat</h2>
                <p className="text-sm text-gray-500 mb-4">Engage with all participants in the public room.</p>
                {/* Note: Organizer doesn't pass organizerId here because they are the organizer.
                    If we want them to DM students, we'd need a separate UI list, 
                    but for MVP, Public Chat access is provided here. */}
                <ChatWindow eventId={id} currentUser={user} />
              </div>
            </div>
          )}

          {/* Organizer Gallery Approval Section */}
          <GalleryApproval eventId={id} />

        </div>
      </div>
    </ProtectedRoute>
  );
}
