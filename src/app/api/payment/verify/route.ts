import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: Request) {
  const cookieStore = cookies();
  const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const { orderId, paymentId, signature, guideId } = await req.json();
  const userId = session.user.id;

  const generated_signature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(orderId + '|' + paymentId)
    .digest('hex');

  if (generated_signature === signature) {
    // Payment is successful.
    // In a real app, you would update the 'purchases' table with the payment details.
    
    const { error } = await supabase.from('purchases').insert({
        user_id: userId,
        guide_id: guideId,
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
    });

    if (error) {
        // Handle cases where the purchase already exists (duplicate webhook call, etc.)
        if (error.code === '23505') { // unique_violation
            return NextResponse.json({ success: true, message: "Purchase already recorded." });
        }
        return new NextResponse('Could not record purchase.', { status: 500 });
    }

    return NextResponse.json({ success: true });
  } else {
    return new NextResponse('Payment verification failed', { status: 400 });
  }
}
