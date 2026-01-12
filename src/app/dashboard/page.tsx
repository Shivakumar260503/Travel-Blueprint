import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

async function getDownloadedGuides(userId: string) {
  // This is a placeholder. In the future, this would query the 'purchases' table.
  // For Phase 1, we can't really track "downloads" of free guides without more schema changes.
  // We will simulate this by showing all free guides as "downloadable".
  const { data, error } = await supabase
    .from("guides")
    .select("*")
    .eq("is_free", true)
    .eq("is_published", true);

  if (error) {
    console.error("Error fetching guides:", error);
    return [];
  }
  return data;
}

export default async function Dashboard() {
  const cookieStore = cookies();
  const supabase = createServerComponentClient({ cookies: () => cookieStore });
  const { data: { session } } = await supabase.auth.getSession();

  const downloadedGuides = await getDownloadedGuides(session!.user.id);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Dashboard</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4">Profile Details</h2>
        <p><strong>Email:</strong> {session?.user.email}</p>
        {/* Add a sign out button */}
        <form action="/auth/signout" method="post">
          <button type="submit" className="mt-4 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600">
            Sign Out
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">My Downloaded Guides</h2>
        {downloadedGuides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {downloadedGuides.map((guide) => (
              <div key={guide.id} className="border rounded-lg p-4">
                <h3 className="text-xl font-semibold">{guide.title}</h3>
                <p className="text-gray-600 mb-4">{guide.destination}</p>
                <Link href={`/api/download/${guide.id}`} className="text-indigo-600 hover:underline">
                  Download Again
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p>You haven't downloaded any guides yet.</p>
        )}
      </div>
    </div>
  );
}