<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    /**
     * Initiate bKash sandbox payment
     */
    public function initiateBkash(Request $request)
    {
        $request->validate([
            'amount'      => 'required|numeric|min:1',
            'trip_id'     => 'required|exists:trips,id',
            'seat_ids'    => 'required|array',
        ]);

        // bKash Sandbox simulation
        $transactionId = 'BKASH-' . strtoupper(uniqid());

        // In production, call bKash API here:
        // POST https://tokenized.sandbox.bka.sh/v1.2.0-beta/tokenized/checkout/create
        // with merchantInvoiceNumber, amount, currency, intent, callbackURL

        return response()->json([
            'status'         => 'initiated',
            'bkashURL'       => 'https://sandbox.bkash.com/pay?txn=' . $transactionId,
            'transaction_id' => $transactionId,
            'amount'         => $request->amount,
            'message'        => 'Redirect user to bKash payment page.',
        ]);
    }

    /**
     * Verify bKash payment (callback from bKash)
     */
    public function verifyBkash(Request $request)
    {
        $request->validate([
            'transaction_id' => 'required|string',
            'status'         => 'required|in:success,failed,cancel',
        ]);

        if ($request->status !== 'success') {
            return response()->json(['message' => 'Payment was not successful.', 'verified' => false], 422);
        }

        // In production: call bKash Execute API to confirm the payment
        return response()->json([
            'verified'       => true,
            'transaction_id' => $request->transaction_id,
            'message'        => 'Payment verified successfully.',
        ]);
    }

    /**
     * Process card payment (Stripe-style sandbox)
     */
    public function processCard(Request $request)
    {
        $request->validate([
            'amount'          => 'required|numeric|min:1',
            'card_number'     => 'required|string|size:16',
            'expiry_month'    => 'required|integer|between:1,12',
            'expiry_year'     => 'required|integer|min:' . date('Y'),
            'cvv'             => 'required|string|size:3',
            'cardholder_name' => 'required|string',
        ]);

        // Sandbox: accept any card ending in 4242 (like Stripe test cards)
        $last4 = substr($request->card_number, -4);

        if ($last4 !== '4242') {
            return response()->json([
                'success' => false,
                'message' => 'Card declined. (Use test card ending in 4242)',
            ], 422);
        }

        $transactionId = 'CARD-' . strtoupper(uniqid());

        return response()->json([
            'success'        => true,
            'transaction_id' => $transactionId,
            'message'        => 'Card payment successful.',
            'last4'          => $last4,
        ]);
    }
}
