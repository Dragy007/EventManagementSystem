"use client";

import { useState, useEffect } from "react";
import { GalleryService } from "@/services/api";

interface GalleryApprovalProps {
  eventId: string;
}

export default function GalleryApproval({ eventId }: GalleryApprovalProps) {
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingImages = async () => {
    try {
      const { data } = await GalleryService.getPendingGallery(eventId);
      setImages(data);
    } catch (error) {
      console.error("Failed to fetch pending gallery images", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingImages();
  }, [eventId]);

  const handleApprove = async (id: string) => {
    try {
      await GalleryService.approveImage(id);
      setImages(images.filter(img => img._id !== id));
      alert("Image approved and added to the public gallery!");
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to approve image");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this image?")) return;
    try {
      await GalleryService.deleteImage(id);
      setImages(images.filter(img => img._id !== id));
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to delete image");
    }
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading pending photos...</div>;
  if (images.length === 0) return null; // Hide the section entirely if no pending images

  return (
    <div className="mt-8 bg-white rounded-xl shadow-sm border border-orange-200 overflow-hidden">
      <div className="p-6 bg-orange-50/50 border-b border-orange-100 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-orange-900">Pending Photo Approvals</h2>
          <p className="text-sm text-orange-700">Review photos submitted by students before they appear in the public gallery.</p>
        </div>
        <span className="bg-orange-200 text-orange-800 text-xs font-bold px-3 py-1 rounded-full">{images.length} Pending</span>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img._id} className="relative rounded-lg overflow-hidden border border-gray-200 group">
              <img src={img.imageUrl} alt="Pending" className="w-full h-40 object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center gap-2 p-4">
                <p className="text-white text-xs font-bold text-center mb-2">By: {img.uploadedBy?.name}</p>
                <button 
                  onClick={() => handleApprove(img._id)}
                  className="w-full bg-green-500 text-white text-xs font-bold py-1.5 rounded hover:bg-green-600 transition-colors"
                >
                  Approve
                </button>
                <button 
                  onClick={() => handleDelete(img._id)}
                  className="w-full bg-red-500 text-white text-xs font-bold py-1.5 rounded hover:bg-red-600 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
