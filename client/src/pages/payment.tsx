import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, CreditCard, Smartphone } from "lucide-react";
import Navbar from "@/components/layout/navbar";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY!);

const PaymentForm = ({ orderId, amount, method }: { orderId: string; amount: number; method: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/payment/success?order=${orderId}`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          {method === "mpesa" ? (
            <Smartphone className="w-5 h-5 text-green-600" />
          ) : (
            <CreditCard className="w-5 h-5 text-blue-600" />
          )}
          <span className="font-medium">
            {method === "mpesa" ? "M-Pesa Payment" : "Card Payment"}
          </span>
        </div>
        <p className="text-sm text-gray-600">
          Amount: <span className="font-semibold">KSh {amount.toFixed(2)}</span>
        </p>
      </div>

      <PaymentElement />

      <Button
        type="submit"
        className="w-full"
        disabled={!stripe || isProcessing}
      >
        {isProcessing ? "Processing..." : `Pay KSh ${amount.toFixed(2)}`}
      </Button>
    </form>
  );
};

export default function Payment() {
  const [location] = useLocation();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [paymentData, setPaymentData] = useState<any>(null);

  useEffect(() => {
    // Get payment data from URL params
    const urlParams = new URLSearchParams(location.split('?')[1] || '');
    const orderId = urlParams.get('order');
    const amount = parseFloat(urlParams.get('amount') || '0');
    const method = urlParams.get('method') || 'card';

    if (!orderId || !amount) {
      toast({
        title: "Invalid Payment",
        description: "Missing payment information. Redirecting to home...",
        variant: "destructive",
      });
      setTimeout(() => window.location.href = "/", 2000);
      return;
    }

    setPaymentData({ orderId, amount, method });

    // Create payment intent
    apiRequest("POST", "/api/create-payment-intent", {
      orderId,
      amount,
      method,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        } else {
          throw new Error("Failed to create payment intent");
        }
      })
      .catch((error) => {
        toast({
          title: "Payment Setup Failed",
          description: error.message || "Could not initialize payment",
          variant: "destructive",
        });
      });
  }, [location, toast]);

  if (!paymentData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-12 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading payment...</p>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-12">
          <Card>
            <CardContent className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold mb-2">Setting up payment...</h2>
              <p className="text-gray-600">Please wait while we prepare your payment</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const options = {
    clientSecret,
    appearance: {
      theme: 'stripe' as const,
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Complete Payment</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Payment Details</CardTitle>
            <p className="text-gray-600">Order #{paymentData.orderId}</p>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={options}>
              <PaymentForm
                orderId={paymentData.orderId}
                amount={paymentData.amount}
                method={paymentData.method}
              />
            </Elements>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Your payment is secured by Stripe</p>
        </div>
      </div>
    </div>
  );
}