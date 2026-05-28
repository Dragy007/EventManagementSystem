import { useState } from "react";
import ImageUpload from "./ImageUpload";
import { EventService } from "@/services/api";
import { useRouter } from "next/navigation";

interface EventFormProps {
  initialData?: any;
}

export default function EventForm({ initialData }: EventFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    venue: initialData?.venue || "",
    category: initialData?.category || "Workshop",
    fee: initialData?.fee || 0,
    capacity: initialData?.capacity || 50,
    startTime: initialData?.startTime ? new Date(initialData.startTime).toISOString().slice(0,16) : "",
    endTime: initialData?.endTime ? new Date(initialData.endTime).toISOString().slice(0,16) : "",
    coverImage: initialData?.coverImage || "",
    paymentQR: initialData?.paymentQR || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (initialData?._id) {
        // Edit mode
        // We explicitly omit 'fee' for edits, as backend ignores it anyway
        await EventService.updateEvent(initialData._id, formData);
      } else {
        // Create mode
        await EventService.createEvent(formData);
      }
      router.push("/organizer");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex flex-col gap-6">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Event Title</label>
            <input required type="text" name="title" value={formData.title} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
            <textarea required name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Category</label>
              <select name="category" value={formData.category} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="Workshop">Workshop</option>
                <option value="Seminar">Seminar</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Cultural">Cultural</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Venue</label>
              <input required type="text" name="venue" value={formData.venue} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Start Time</label>
              <input required type="datetime-local" name="startTime" value={formData.startTime} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">End Time</label>
              <input required type="datetime-local" name="endTime" value={formData.endTime} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Entry Fee (₹)</label>
              <input required type="number" min="0" name="fee" value={formData.fee} onChange={handleChange} disabled={!!initialData} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100" />
              {initialData && <span className="text-xs text-gray-500">Fee cannot be changed after creation.</span>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Capacity</label>
              <input required type="number" min="1" name="capacity" value={formData.capacity} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <ImageUpload 
            label="Event Cover Image" 
            onUploadSuccess={(url) => setFormData({...formData, coverImage: url})} 
          />
          
          {Number(formData.fee) > 0 && (
            <ImageUpload 
              label="Payment QR Code (Required for paid events)" 
              onUploadSuccess={(url) => setFormData({...formData, paymentQR: url})} 
            />
          )}
        </div>
      </div>

      <div className="flex justify-end border-t pt-6 mt-2">
        <button 
          type="submit" 
          disabled={loading || (Number(formData.fee) > 0 && !formData.paymentQR)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors disabled:bg-blue-300"
        >
          {loading ? "Saving..." : (initialData ? "Save Changes" : "Submit for Approval")}
        </button>
      </div>
    </form>
  );
}
