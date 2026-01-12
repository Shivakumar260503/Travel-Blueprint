import { supabase } from "@/lib/supabase";
import Link from "next/link";

async function getGuides() {
  const { data, error } = await supabase.from("guides").select("*");
  if (error) {
    console.error("Error fetching guides:", error);
    return [];
  }
  return data;
}

export default async function AdminGuides() {
  const guides = await getGuides();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Guides</h1>
        <Link href="/admin/guides/new" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
          Add New Guide
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white shadow-md rounded-lg">
          <thead className="bg-gray-200">
            <tr>
              <th className="py-3 px-4 text-left">Title</th>
              <th className="py-3 px-4 text-left">Destination</th>
              <th className="py-3 px-4 text-left">Category</th>
              <th className="py-3 px-4 text-left">Price</th>
              <th className="py-3 px-4 text-left">Published</th>
              <th className="py-3 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {guides.map((guide) => (
              <tr key={guide.id} className="border-b">
                <td className="py-3 px-4">{guide.title}</td>
                <td className="py-3 px-4">{guide.destination}</td>
                <td className="py-3 px-4">{guide.category}</td>
                <td className="py-3 px-4">{guide.is_free ? 'Free' : `$${guide.price}`}</td>
                <td className="py-3 px-4">{guide.is_published ? "Yes" : "No"}</td>
                <td className="py-3 px-4">
                  <Link href={`/admin/guides/edit/${guide.id}`} className="text-indigo-600 hover:underline mr-4">
                    Edit
                  </Link>
                  {/* Add delete functionality here */}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
