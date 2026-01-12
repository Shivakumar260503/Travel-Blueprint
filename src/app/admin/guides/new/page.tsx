"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewGuide() {
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("Famous");
  const [category, setCategory] = useState("Famous");
  const [price, setPrice] = useState("0");
  const [shortDescription, setShortDescription] = useState("");
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    setError(null);

    try {
      if (!coverImage || !pdf) {
        throw new Error("Cover image and PDF file are required.");
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("destination", destination);
      formData.append("category", category);
      formData.append("price", price);
      formData.append("shortDescription", shortDescription);
      formData.append("coverImage", coverImage);
      formData.append("pdf", pdf);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to create guide');
      }

      router.push("/admin/guides");
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Add New Guide</h1>
      <form onSubmit={handleCreate} className="space-y-6 max-w-lg mx-auto">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
          <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"/>
        </div>
        <div>
          <label htmlFor="destination" className="block text-sm font-medium text-gray-700">Destination</label>
          <input type="text" id="destination" value={destination} onChange={(e) => setDestination(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"/>
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
            <option>Famous</option>
            <option>Hidden</option>
            <option>Budget</option>
            <option>Weekend</option>
          </select>
        </div>
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price (0 for FREE)</label>
          <input type="number" id="price" value={price} onChange={(e) => setPrice(e.target.value)} required min="0" step="0.01" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"/>
        </div>
        <div>
          <label htmlFor="shortDescription" className="block text-sm font-medium text-gray-700">Short Description</label>
          <textarea id="shortDescription" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"></textarea>
        </div>
        <div>
          <label htmlFor="coverImage" className="block text-sm font-medium text-gray-700">Cover Image</label>
          <input type="file" id="coverImage" onChange={(e) => setCoverImage(e.target.files ? e.target.files[0] : null)} required accept="image/*" className="mt-1 block w-full"/>
        </div>
        <div>
          <label htmlFor="pdf" className="block text-sm font-medium text-gray-700">Guide PDF</label>
          <input type="file" id="pdf" onChange={(e) => setPdf(e.target.files ? e.target.files[0] : null)} required accept=".pdf" className="mt-1 block w-full"/>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={isUploading} className="w-full justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
          {isUploading ? "Uploading..." : "Create Guide"}
        </button>
      </form>
    </div>
  );
}