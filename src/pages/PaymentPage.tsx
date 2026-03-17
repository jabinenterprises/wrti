import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, User, Banknote, Lock, UserPlus, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/contexts/ToastContext";
import { useToast as useToaster } from "@/components/hook/use-toast";
import {
  handleBypassTriggerTap,
  isBypassUnlocked,
  generateBypassTicket,
  isBypassEnabled,
} from "@/utils/paymentBypass";
import { addTicketsLocally } from "@/utils/ticketStorage";

import type { Attendee } from "@/types/types";

import { fetchTicketPrices, formatPrice } from "@/services/mysqlService";
import type { Price } from "@/services/mysqlService";

interface PaymentState {
  type: "entry" | "event";
  eventId?: string;
  amount: number;
}

const PaymentPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showDialog, setShowDialog] = useState(false);
  const [erroDialog, setErroDialog] = useState(false);
  const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);
  // const [count, setCount] = useState(1);
  // const [prices, setPrices] = useState<Price[] | null>([]);
  const [adultPrices, setAdultPrices] = useState<Price[]>([]);
  const [childPrices, setChildPrices] = useState<Price[]>([]);
  const [processing, setProcessing] = useState(false);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [bypassUnlocked, setBypassUnlocked] = useState(false);
  // const [formData, setFormData] = useState({
  //   name: "",
  //   email: "",
  //   phone: "",
  // });
  const [attendees, setAttendees] = useState<Attendee[]>([
    { name: "", email: "", phone: "", type: "" },
  ]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const { toast } = useToaster();

  const paymentState = location.state as PaymentState;

  // const phonePattern = /^\d{10}$/;

  // const price = 100;
  const getSpecificPrices = async () => {
    const { adult, child } = await fetchTicketPrices();
    return {
      adults: adult,
      kids: child,
    };
  };

  useEffect(() => {
    const fetchPrices = async () => {
      setLoadingPrices(true);
      setPriceError(null);
      try {
        const { adults, kids } = await getSpecificPrices();

        if (!adults || !kids || adults.length === 0 || kids.length === 0) {
          throw new Error("Pricing data is incomplete");
        }

        setAdultPrices(adults);
        setChildPrices(kids);
        console.log(
          "Prices loaded - Adult:",
          adults[0]?.amount,
          "Child:",
          kids[0]?.amount,
        );
      } catch (error) {
        console.error("Failed to load prices:", error);
        setPriceError("Failed to load ticket prices. Please refresh the page.");
        showToast("Failed to load ticket prices", "error");
      } finally {
        setLoadingPrices(false);
      }
    };

    fetchPrices();
  }, []);

  // ------------------------------------------------------------------
  const handleCheckout = () => {
    // Validate all attendees have required info
    const allValid = attendees.every((att, index) => {
      const basicValid = att.name.trim();
      // First attendee needs phone, others need type
      if (index === 0) {
        return basicValid && att.phone?.trim();
      } else {
        return basicValid && att.type;
      }
    });

    if (!allValid) {
      toast({
        title: "Missing information",
        description: "Please fill in all attendee details.",
        variant: "destructive",
      });
      return;
    }

    setShowCheckoutDialog(true);
    console.log("attendees", attendees);
  };
  // ------------------------------------------------------------------

  useEffect(() => {
    if (!paymentState) {
      navigate("/");
    }
  }, [paymentState, navigate]);

  // const increment = () => {
  //   setCount((prevCount) => prevCount + 1);
  // };

  // const decrement = () => {
  //   setCount((prevCount) => Math.max(1, prevCount - 1));
  // };

  // const validateForm = () => {
  //   let isValid = true;

  //   if (!formData.name || !formData.phone) {
  //     isValid = false;
  //   }

  //   return isValid;
  // };

  // const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   setFormData((prev) => ({
  //     ...prev,
  //     [e.target.name]: e.target.value,
  //   }));
  // };

  // const handleDigitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const input = e.target.value;

  //   const digitsOnly = input.replace(/\D/g, "");

  //   if (digitsOnly.length <= 10) {
  //     setFormData((prev) => ({
  //       ...prev,
  //       phone: digitsOnly,
  //     }));
  //   }

  //   // phonePattern.test()
  // };

  // const pay = async () => {
  //   if (!formData.name || !formData.phone) {
  //     // toast.error("Please fill in all required fields");
  //     showToast("Please fill in all required fields", "error");
  //     console.log("Please fill in all required fields");
  //     return;
  //   }

  //   setProcessing(true);

  //   // handleOpenDialog();

  //   try {
  //     // Simulate API call delay
  //     await new Promise((resolve) => setTimeout(resolve, 1000));

  //     // // Create user record
  //     // const { data: userData, error: userError } = await supabase
  //     //   .from("users")
  //     //   .upsert({
  //     //     name: formData.name,
  //     //     email: formData.email,
  //     //     payment_status: "pending",
  //     //   })
  //     //   .select()
  //     //   .single();

  //     // if (userError) throw userError;

  //     // // Create payment record
  //     // const { error: paymentError } = await supabase.from("payments").insert({
  //     //   user_id: userData.id,
  //     //   amount: paymentState.amount,
  //     //   purpose: paymentState.type,
  //     //   status: "pending",
  //     // });

  //     // if (paymentError) throw paymentError;

  //     // // Update user payment status
  //     // await supabase
  //     //   .from("users")
  //     //   .update({ payment_status: "paid" })
  //     //   .eq("id", userData.id);

  //     // toast.success("Payment successful! Redirecting to map...");
  //     showToast("Payment successful! Welcome to the forest's map.", "success");

  //     // Simulate successful payment and redirect
  //     // setTimeout(() => {
  //     //   navigate("/map", {
  //     //     state: {
  //     //       paymentType: paymentState.type,
  //     //     },
  //     //   });
  //     // }, 2000);
  //   } catch (error) {
  //     console.error("Payment error:", error);
  //     // toast.error("Payment failed. Please try again.");
  //     showToast("Payment failed. Please try again.", "error");
  //   } finally {
  //     setProcessing(false);
  //   }
  // };

  // const processPayment = () => {
  //   if (validateForm()) {
  //     setShowDialog(true);
  //   } else {
  //     showToast("Please fill in all required fields", "error");
  //     setShowDialog(false);
  //   }
  // };

  const paymentSuccess = async () => {
    setProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 3000));

      showToast("Payment successful! Welcome to WRTI.", "success");
      setTimeout(() => {
        navigate("/payment-successful");
      }, 1000);
    } catch (error) {
      showToast("Payment failed. Please try again.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const paymentFailed = async () => {
    setProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 3000));

      showToast("Payment failed. Please try again.", "error");
    } catch (error) {
      showToast("Payment successful! Welcome to WRTI.", "success");
    } finally {
      setProcessing(false);
      setShowDialog(false);
      setErroDialog(true);
    }
  };

  // Bypass trigger handler
  const handleLogoTap = () => {
    if (!isBypassEnabled()) return;

    const unlocked = handleBypassTriggerTap();
    if (unlocked) {
      setBypassUnlocked(true);
      toast({
        title: "Demo Mode Unlocked",
        description: "Payment bypass is now available",
      });
    }
  };

  // Bypass payment flow
  const handleBypassPayment = async () => {
    if (!isBypassUnlocked()) {
      showToast("Bypass not unlocked", "error");
      return;
    }

    // Validate that first attendee has a name
    if (!attendees[0]?.name) {
      showToast("Please enter your name", "error");
      return;
    }

    setProcessing(true);
    try {
      const tickets = await generateBypassTicket(
        attendees[0].name,
        attendees,
        totalPrice,
      );

      showToast("Demo tickets generated successfully!", "success");

      setTimeout(() => {
        navigate("/payment-successful", {
          state: { tickets },
        });
      }, 1000);
    } catch (error) {
      console.error("Bypass failed:", error);
      showToast("Failed to generate demo tickets", "error");
    } finally {
      setProcessing(false);
    }
  };

  // const handleOpenDialog = () => {
  //   const isValid = validateForm();

  //   if (isValid) {
  //     setShowDialog(true);
  //   } else {
  //     setShowDialog(false);
  //   }
  // };

  const handleAddAttendee = () => {
    setAttendees([...attendees, { name: "", email: "", phone: "", type: "" }]);
  };

  const handleRemoveAttendee = (index: number) => {
    if (attendees.length > 1) {
      setAttendees(attendees.filter((_, i) => i !== index));
    }
  };

  const handleAttendeeChange = (
    index: number,
    field: keyof Attendee,
    value: string | "adult" | "child",
  ) => {
    const newAttendees = [...attendees];
    newAttendees[index][field] = value as any;
    setAttendees(newAttendees);
  };

  // const handlePaymentSuccess = () => {
  //   const purchaseData = {
  //     attendees,
  //     totalPrice,
  //     purchaseDate: new Date().toISOString(),
  //   };

  //   localStorage.setItem("lastPurchase", JSON.stringify(purchaseData));
  //   navigate("/success");
  // }

  // ===============================================================================
  const initiatePayment = async () => {
    if (!phoneNumber || !totalPrice) {
      showToast(
        "Please check that you've entered correct phone number.",
        "error",
      );
      return;
    }

    // const amount = totalPrice;

    setLoading(true);
    try {
      const response = await fetch("https://stk-backend.vercel.app/stkpush", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber: phoneNumber.replace("+", ""),
          amount: totalPrice,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setShowCheckoutDialog(false);
      showToast("STK Push initiated. Check your phone.", "success");
      setTimeout(() => {
        setProcessing(true);
      }, 1000);

      console.log("Payment data: ", data);

      if (data.ResponseCode === "0") {
        navigate("/welcome");
      }

      // if(response.)

      if (loading) {
        console.log("Loading...");
      }
      console.log(data);
    } catch (error) {
      showToast("Failed to initiate payment.", "error");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  // ===============================================================================

  // const totalPrice = price * attendees.length;

  const totalPrice = attendees.reduce((total, attendee, index) => {
    // First attendee always pays full price
    if (index === 0) return total + (adultPrices[0]?.amount || 0);
    // Additional attendees: child = half price, adult = full price
    return (
      total +
      (attendee.type === "child"
        ? childPrices[0]?.amount || 0
        : adultPrices[0]?.amount || 0)
    );
  }, 0);

  if (!paymentState) return null;

  // Show loading state while prices are being fetched
  if (loadingPrices) {
    return (
      <div className="min-h-screen pt-5 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-green-700 font-medium">Loading ticket prices...</p>
        </div>
      </div>
    );
  }

  // Show error state if prices failed to load
  if (priceError) {
    return (
      <div className="min-h-screen pt-5 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4">
          <Card className="bg-white/90 backdrop-blur-sm border-red-200">
            <CardContent className="pt-6 text-center">
              <div className="text-red-500 mb-4">
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Failed to Load Prices
              </h3>
              <p className="text-gray-600 mb-4">{priceError}</p>
              <Button
                onClick={() => window.location.reload()}
                className="w-full"
              >
                Retry
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate("/")}
                className="w-full mt-2"
              >
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-5 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="flex flex-col items-start mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="pb-5"
            >
              <ArrowLeft className="h-4 w-4" /> <p>Back to Home</p>
            </Button>

            {/* Logo with bypass trigger */}
            <div
              className="w-full flex justify-center py-4"
              onClick={handleLogoTap}
              style={{ cursor: isBypassEnabled() ? "pointer" : "default" }}
            >
              <img src="/wrti.svg" alt="WRTI Logo" className="h-16" />
            </div>

            {/* Bypass button (only visible when unlocked) */}
            {bypassUnlocked && (
              <div className="w-full mb-4">
                <Button
                  onClick={handleBypassPayment}
                  disabled={processing || !attendees[0]?.name}
                  variant="outline"
                  className="w-full border-orange-300 bg-orange-50 hover:bg-orange-100 text-orange-700"
                >
                  {processing
                    ? "Processing..."
                    : "🎭 Demo Bypass (Testing Only)"}
                </Button>
              </div>
            )}
          </div>

          {/* Payment Summary */}
          <Card className="mb-6 bg-white/90 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-green-800 flex items-center">
                <Banknote className="mr-2" />
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-green-700 flex flex-col">
                    {paymentState.type === "entry"
                      ? "Park Entry Fee"
                      : "Event Ticket"}
                    <span className="text-muted-foreground text-xs">
                      (price per ticket)
                    </span>
                  </span>
                  <span className="font-semibold text-green-800">
                    KSH {adultPrices[0]?.amount.toFixed(2)}
                  </span>
                </div>
                {/* <div className="flex justify-between text-sm text-green-600">
                  <span>
                    {count} ticket{count <= 1 ? "" : "s"}
                  </span>
                </div> */}
                {/* <div className="flex quantity-ctrl">
                  <button
                    className="flex items-center justify-center w-8 h-8 bg-gray-200 rounded-full"
                    onClick={decrement}
                    disabled={count <= 1}
                    aria-label="Decrease value"
                  >
                    <Minus className="w-5" />
                  </button>
                  <div className="counter-value flex items-center justify-center text-center w-10 bg-white border-none">
                    <span>{count}</span>
                  </div>
                  <button
                    className="flex items-center justify-center w-8 h-8 bg-gray-200 rounded-full"
                    onClick={increment}
                    aria-label="Increase value"
                  >
                    <Plus className="w-5" />
                  </button>
                </div> */}
                {/* <hr className="border-green-200" />
                <div className="flex justify-between font-bold text-green-800">
                  <span>Total</span>
                  <span>
                    KES {((paymentState.amount / 10) * count).toFixed(2)}
                  </span>
                </div> */}
              </div>
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card className="mb-6 bg-white/90 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-green-800 flex items-center">
                <User className="mr-2" />
                Customer Information
              </CardTitle>
              <CardDescription>
                Please provide your details to complete the purchase
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm text-muted-foreground">
                    Attendee Details
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {attendees.length} ticket{attendees.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="space-y-6">
                  {attendees.map((attendee, index) => (
                    <div
                      key={index}
                      className="border border-gray-300 rounded-lg p-4 space-y-3"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold">Attendee {index + 1}</h4>
                        {attendees.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveAttendee(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div>
                        <Label
                          htmlFor={`name-${index}`}
                          className="text-green-700"
                        >
                          Full Name *
                        </Label>
                        <Input
                          id={`name-${index}`}
                          type="text"
                          name="name"
                          value={attendee.name}
                          onChange={(e) =>
                            handleAttendeeChange(index, "name", e.target.value)
                          }
                          placeholder="Enter full name like John Kamau"
                          required
                          className="border-green-200 focus:border-green-500"
                        />
                      </div>
                      <div>
                        <Label
                          htmlFor={`email-${index}`}
                          className="text-green-700"
                        >
                          Email Address{" "}
                          <span className="font-light">(Optional)</span>
                        </Label>
                        <Input
                          id={`email-${index}`}
                          name="email"
                          type="email"
                          value={attendee.email}
                          onChange={(e) =>
                            handleAttendeeChange(index, "email", e.target.value)
                          }
                          placeholder="john@example.com"
                          className="border-green-200 focus:border-green-500"
                        />
                      </div>
                      {index === 0 ? (
                        <>
                          <div>
                            <Label
                              htmlFor={`phone-${index}`}
                              className="text-green-700"
                            >
                              Phone No *{" "}
                              <span className="font-light">
                                (M-Pesa number)
                              </span>
                            </Label>
                            <Input
                              id={`phone-${index}`}
                              name="phone"
                              type="number"
                              value={attendee.phone}
                              onChange={(e) => {
                                handleAttendeeChange(
                                  index,
                                  "phone",
                                  e.target.value,
                                );
                                setPhoneNumber(attendee.phone);
                              }}
                              placeholder="Enter mpesa number .e.g 0712345678"
                              pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}"
                              maxLength={12}
                              required
                              className="border-green-200 focus:border-green-500"
                            />
                          </div>
                        </>
                      ) : (
                        <div>
                          <Label htmlFor={`type-${index}`}>Adult/Child *</Label>
                          <Select
                            value={attendee.type}
                            onValueChange={(value) =>
                              handleAttendeeChange(
                                index,
                                "type",
                                value as "adult" | "child",
                              )
                            }
                          >
                            <SelectTrigger id={`type-${index}`}>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="adult">Adult</SelectItem>
                              <SelectItem value="child">Child</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={handleAddAttendee}
                >
                  <UserPlus className="mr-2 h-4 w-4" />
                  Pay for another
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button
            onClick={handleCheckout}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3"
          >
            Complete Payment - <span>KSH {totalPrice.toFixed(2)}</span>
          </Button>
          <div className=""></div>

          <p className="flex items-center justify-center text-xs text-green-600 text-center mt-4">
            <Lock className="w-4 h-auto" /> Secure payment processing
          </p>

          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogContent className="max-w-xs">
              <DialogHeader>
                <DialogTitle>Confirm Payment</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col lg:flex-row items-center justify-center gap-2">
                <Button
                  className="w-full bg-green-700 focus:bg-green-500"
                  onClick={paymentSuccess}
                >
                  Pay
                </Button>
                <Button className="w-full" onClick={paymentFailed}>
                  Cancel Payment
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={erroDialog} onOpenChange={setErroDialog}>
            <DialogContent className="max-w-xs">
              <DialogHeader>
                <DialogTitle>Error</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col w-full">
                <DotLottieReact
                  src="https://lottie.host/4d93441b-3778-4481-8922-b85c25f0d368/UKjxhp66Pc.lottie"
                  loop={false}
                  autoplay
                />
                <p>An error occured, your payment could not be processed.</p>
              </div>
              <div className="flex flex-col lg:flex-row items-center justify-center gap-2">
                <Button className="w-full" onClick={() => setErroDialog(false)}>
                  Try Again
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog
            open={showCheckoutDialog}
            onOpenChange={setShowCheckoutDialog}
          >
            <DialogContent className="max-w-xs max-h-[500px]">
              <DialogHeader>Payment Summary</DialogHeader>

              <div className="relative h-full">
                <div className="flex justify-between items-center">
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">
                      Number of tickets:
                    </span>
                    <span className="font-semibold text-muted-foreground">
                      {attendees.length}
                    </span>
                  </div>

                  <div className="flex flex-col text-lg">
                    <span className="font-semibold">Total</span>
                    <span className="text-primary font-bold">
                      {totalPrice} KSH
                    </span>
                  </div>
                </div>

                <div className="flex flex-col border-b mb-5">
                  <h3 className="text-base">Payment number: </h3>
                  <p className="font-semibold">{phoneNumber}</p>
                </div>

                <div
                  className="relative overflow-y-hidden h-[200px] mb-5 transition-all duration-300 ease-out"
                  // style={{ maxHeight: "300px" }}
                >
                  <div
                    className="overflow-y-auto pb-5 space-y-4 bg-gray-0"
                    style={{ maxHeight: "100%" }}
                  >
                    {attendees.map((attendee: Attendee, index: number) => (
                      <div
                        key={index}
                        className="pb-4 border-b border-gray-400 last:border-b-0"
                      >
                        <h4 className="font-semibold mb-2">
                          Attendee {index + 1}
                        </h4>
                        <div className="text-sm space-y-1">
                          <p>
                            <span className="text-muted-foreground">Name:</span>{" "}
                            {attendee.name}
                          </p>
                          <p>
                            <span className="text-muted-foreground">
                              Email:
                            </span>{" "}
                            {attendee.email}
                          </p>
                          <p>
                            <span className="text-muted-foreground">
                              Phone:
                            </span>{" "}
                            {attendee.phone}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col lg:flex-row items-center justify-center gap-2">
                  <Button
                    variant="default"
                    className="w-full bg-green-600"
                    onClick={initiatePayment}
                  >
                    Complete Purchase
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {processing ? (
            <div className="">
              <div
                data-state="open"
                className="flex flex-col items-center justify-center fixed inset-0 z-[100] bg-black/85 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
                data-aria-hidden="true"
                aria-hidden="true"
              >
                <div className="lds-default">
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
                <h3 className="text-white">Processing...</h3>
              </div>
            </div>
          ) : (
            ""
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
