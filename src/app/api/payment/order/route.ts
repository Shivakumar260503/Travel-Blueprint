import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
  const cookieStore = cookies();
  const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const { guideId } = await req.json();

  const { data: guide, error } = await supabase
    .from('guides')
    .select('price, title')
    .eq('id', guideId)
    .single();

  if (error || !guide || guide.price <= 0) {
    return new NextResponse('Invalid guide', { status: 400 });
  }

  const options = {
    amount: guide.price * 100, // amount in the smallest currency unit
    currency: 'INR',
    receipt: `receipt_order_${Date.now()}`,
  };

  try {
    const order = await razorpay.orders.create(options);
    
    // In a real app, you would save the order details to the 'purchases' table here.
    
    return NextResponse.json(order);
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    return new NextResponse('Could not create order', { status: 500 });
  }
}
