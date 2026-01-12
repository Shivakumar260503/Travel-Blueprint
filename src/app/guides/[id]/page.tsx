import { supabase } from "@/lib/supabase";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

async function getGuide(id: string) {
  const { data, error } = await supabase
    .from("guides")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching guide:", error);
    return null;
  }
  return data;
}

export default async function GuideDetails({ params }: { params: { id: string } }) {
  const guide = await getGuide(params.id);
  const cookieStore = cookies();
  const supabase = createServerComponentClient({ cookies: () => cookieStore });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!guide) {
    return <div className="container mx-auto px-4 py-8">Guide not found.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8">
        <h1 className="text-4xl font-bold mb-4">{guide.title}</h1>
        <p className="text-xl text-gray-700 mb-2">{guide.destination}</p>
        <p className="text-lg text-gray-600 mb-6">{guide.short_description}</p>
        
        <div className="flex items-center justify-between mb-8">
          <span className={`text-2xl font-bold ${guide.is_free ? 'text-green-600' : 'text-indigo-600'}`}>
            {guide.is_free ? "Free" : `$${guide.price}`}
          </span>
        </div>

        {session && guide.is_free && (
          <a
            href={`/api/download/${guide.id}`}
            className="w-full text-center block bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 font-semibold"
          >
            Download Guide
          </a>
        )}

        {!session && guide.is_free && (
          <p className="text-center text-gray-600">
            Please <a href="/auth/signin" className="text-indigo-600 hover:underline">sign in</a> to download this free guide.
          </p>
        )}

        {!guide.is_free && (
           <button
            className="w-full text-center block bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 font-semibold"
          >
            Buy Guide (Coming Soon)
          </button>
        )}
      </div>
    </div>
  );
}
