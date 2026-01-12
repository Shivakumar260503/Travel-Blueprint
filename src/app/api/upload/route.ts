import { NextResponse } from 'next/server';
import { cloudinary } from '@/lib/cloudinary';
import { supabase } from '@/lib/supabase';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { Readable } from 'stream';

async function uploadToCloudinary(file: File, folder: string): Promise<string> {
  const buffer = await file.arrayBuffer();
  const readable = new Readable();
  readable._read = () => {};
  readable.push(Buffer.from(buffer));
  readable.push(null);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result!.secure_url);
      }
    );
    readable.pipe(stream);
  });
}

export async function POST(req: Request) {
  const cookieStore = cookies();
  const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('id', session?.user?.id)
    .single();

  if (!session || user?.role !== 'admin') {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const formData = await req.formData();

  const title = formData.get('title') as string;
  const destination = formData.get('destination') as string;
  const category = formData.get('category') as string;
  const price = formData.get('price') as string;
  const short_description = formData.get('shortDescription') as string;
  const coverImage = formData.get('coverImage') as File;
  const pdf = formData.get('pdf') as File;


  if (!coverImage || !pdf || !title || !destination || !category || !price) {
    return new NextResponse('Missing fields', { status: 400 });
  }

  try {
    const [coverImageUrl, pdfUrl] = await Promise.all([
      uploadToCloudinary(coverImage, 'travelblueprint_covers'),
      uploadToCloudinary(pdf, 'travelblueprint_pdfs'),
    ]);

    const { data, error } = await supabase.from("guides").insert({
        title,
        destination,
        category,
        price: parseFloat(price),
        short_description: short_description,
        cover_image: coverImageUrl,
        pdf_url: pdfUrl,
        is_published: false,
      }).select().single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}