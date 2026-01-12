import { supabase } from "@/lib/supabase";
import Link from "next/link";

async function getGuides() {
  const { data, error } = await supabase
    .from("guides")
    .select("*")
    .eq("is_published", true);

  if (error) {
    console.error("Error fetching guides:", error);
    return [];
  }
  return data;
}

export default async function Home() {
  const guides = await getGuides();

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-extrabold text-gray-900">TravelBlueprint</h1>
        <p className="text-xl text-gray-600 mt-2">Your blueprint for unforgettable journeys in India.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {guides.map((guide) => (
          <div key={guide.id} className="bg-white rounded-lg shadow-md overflow-hidden transform hover:scale-105 transition-transform duration-300">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-2">{guide.title}</h2>
              <p className="text-gray-700 mb-4">{guide.destination}</p>
              <p className="text-gray-600 mb-4">{guide.short_description}</p>
              <div className="flex justify-between items-center">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  guide.is_free ? 'bg-green-200 text-green-800' : 'bg-indigo-200 text-indigo-800'
                }`}>
                  {guide.is_free ? "Free" : `$${guide.price}`}
                </span>
                <Link href={`/guides/${guide.id}`} className="text-indigo-600 hover:underline font-semibold">
                  View Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}