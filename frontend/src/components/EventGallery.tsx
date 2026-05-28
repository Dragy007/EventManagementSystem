"use client";

import { useState, useEffect } from "react";
import { GalleryService } from "@/services/api";
import ImageUpload from "./ImageUpload";

interface EventGalleryProps {
  eventId: string;
}

export default function EventGallery({ eventId }: EventGalleryProps) {
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const fetchImages = async () => {
    try {
      const { data } = await GalleryService.getPublicGallery(eventId);
      setImages(data);
    } catch (error) {
      console.error("Failed to fetch gallery images", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, [eventId]);

  const handleUploadSuccess = async (url: string) => {
    try {
      await GalleryService.uploadImage(eventId, url);
      alert("Image uploaded successfully! It will appear here once approved by the organizer.");
      setShowUpload(false);
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to upload image to gallery");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Event Gallery</h2>
          <p className="text-sm text-gray-500">Photos from the event shared by participants.</p>
        </div>
        <button 
          onClick={() => setShowUpload(!showUpload)}
          className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
        >
          {showUpload ? "Cancel Upload" : "Share a Photo"}
        </button>
      </div>

      {showUpload && (
        <div className="p-6 border-b border-gray-100 bg-blue-50/50">
          <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wider">Upload your memory</h3>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm max-w-md mx-auto">
             <ImageUpload 
               label="Select a photo"
               onUploadSuccess={handleUploadSuccess} 
             />
          </div>
        </div>
      )}

      <div className="p-6">
        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
        ) : images.length === 0 ? (
          <div className="text-center py-12 text-gray-500 italic">
            No photos have been approved for this event yet. Be the first to share!
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {images.map((img) => (
              <div key={img._id} className="break-inside-avoid rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group relative">
                <img src={img.imageUrl} alt="Event moment" className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-white text-xs font-medium">Shared by {img.uploadedBy?.name}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
