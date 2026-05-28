import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="text-center space-y-6 max-w-2xl px-4">
        <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight">
          Event Management <span className="text-blue-600">System</span>
        </h1>
        <p className="text-lg text-gray-600">
          A complete platform for students to discover events, and organizers to manage them seamlessly.
        </p>
        
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link 
            href="/login" 
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-md"
          >
            Login
          </Link>
          <Link 
            href="/register" 
            className="px-8 py-3 bg-white text-blue-600 border border-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors shadow-sm"
          >
            Register
          </Link>
        </div>
      </div>
    </main>
  );
}
