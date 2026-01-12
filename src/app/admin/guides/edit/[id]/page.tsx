"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function EditGuide({ params }: { params: { id: string } }) {
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [category, setCategory] = useState("Famous");
  const [price, setPrice] = useState("0");
  const [shortDescription, setShortDescription] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { id } = params;

  useEffect(() => {
    const fetchGuide = async () => {
      const { data, error } = await supabase
        .from("guides")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        setError("Could not fetch guide data.");
        setIsLoading(false);
        return;
      }

      setTitle(data.title);
      setDestination(data.destination);
      setCategory(data.category);
      setPrice(data.price.toString());
      setShortDescription(data.short_description || "");
      setIsPublished(data.is_published);
      setIsLoading(false);
    };

    if (id) {
      fetchGuide();
    }
  }, [id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const { error } = await supabase
        .from("guides")
        .update({
          title,
          destination,
          category,
          price: parseFloat(price),
          short_description: shortDescription,
          is_published: isPublished,
        })
        .eq("id", id);

      if (error) {
        throw error;
      }

      router.push("/admin/guides");
    } catch (error: any) {
      setError(error.message);
    }
  };
  
    const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this guide?")) {
      try {
        const { error } = await supabase.from("guides").delete().eq("id", id);
        if (error) throw error;
        router.push("/admin/guides");
      } catch (error: any) {
        setError(error.message);
      }
    }
  };


  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Edit Guide</h1>
      <form onSubmit={handleUpdate} className="space-y-6 max-w-lg mx-auto">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
          <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
        </div>
        <div>
          <label htmlFor="destination" className="block text-sm font-medium text-gray-700">Destination</label>
          <input type="text" id="destination" value={destination} onChange={(e) => setDestination(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
            <option>Famous</option>
            <option>Hidden</option>
            <option>Budget</option>
            <option>Weekend</option>
          </select>
        </div>
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price</label>
          <input type="number" id="price" value={price} onChange={(e) => setPrice(e.target.value)} required min="0" step="0.01" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"/>
        </div>
        <div>
          <label htmlFor="shortDescription" className="block text-sm font-medium text-gray-700">Short Description</label>
          <textarea id="shortDescription" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"></textarea>
        </div>
        <div className="flex items-center">
          <input type="checkbox" id="isPublished" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="h-4 w-4 text-indigo-600 border-gray-300 rounded"/>
          <label htmlFor="isPublished" className="ml-2 block text-sm text-gray-900">Published</label>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-between">
          <button type="submit" className="justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
            Update Guide
          </button>
          <button type="button" onClick={handleDelete} className="justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700">
            Delete Guide
          </button>
        </div>
      </form>
    </div>
  );
}
