// import React, { useState } from "react";
// import { useToast } from "@/contexts/ToastContext";
// // import { error } from "console";

// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { Label } from "@radix-ui/react-label";

const PayTest = () => {
  //   const [phoneNumber, setPhoneNumber] = useState("254715412469");
  //   const [amount, setAmount] = useState("1");
  //   const [formData, setFormData] = useState({
  //     phone: "",
  //     amount: "",
  //   });
  //   const [loading, setLoading] = useState(false);

  //   const { showToast } = useToast();

  //   const initiatePayment = async () => {
  //     // Validate inputs first
  //     if (!phoneNumber || !amount) {
  //       showToast("Please enter both phone number and amount.", "error");
  //       return;
  //     }

  //     setLoading(true);
  //     try {
  //       const response = await fetch(
  //         "https://uncorresponding-jong-unguligrade.ngrok-free.dev/stkpush",
  //         {
  //           method: "POST",
  //           headers: {
  //             "Content-Type": "application/json",
  //           },
  //           body: JSON.stringify({
  //             phoneNumber: phoneNumber.replace("+", ""),
  //             amount,
  //           }),
  //         }
  //       );

  //       if (!response.ok) {
  //         throw new Error(`HTTP error! Status: ${response.status}`);
  //       }

  //       const data = await response.json();
  //       showToast("STK Push initiated. Check your phone.", "success");
  //       console.log(data);
  //     } catch (error) {
  //       showToast("Failed to initiate payment.", "error");
  //       console.error(error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  return (
    <></>
    // <div className="w-full flex flex-col items-center justify-center mt-20">
    //   <div className="">
    //     <h1 className="text-black">Make payment</h1>

    //     <div>
    //       <Label htmlFor="number" className="text-green-700">
    //         phone number
    //       </Label>
    //       <Input
    //         id="number"
    //         name="number"
    //         value={phoneNumber}
    //         onChange={() => setPhoneNumber}
    //         placeholder="Phone Number (e.g., 2547XXXXXXXX)"
    //         required
    //         className="border-green-200 focus:border-green-500"
    //       />
    //     </div>
    //     <div>
    //       <Label htmlFor="amount" className="text-green-700">
    //         Amount
    //       </Label>
    //       <Input
    //         id="amount"
    //         name="amount"
    //         value={amount}
    //         onChange={() => setAmount}
    //         placeholder="Amount"
    //         required
    //         className="border-green-200 focus:border-green-500"
    //       />
    //     </div>
    //     <div>
    //       <button className="py-2 px-5 outline" onClick={initiatePayment}>
    //         Pay
    //       </button>
    //     </div>
    //     {/* <div className="">
    //       <Textarea
    //         id="number"
    //         name="number"
    //         value={phoneNumber}
    //         onChange={() => setPhoneNumber}
    //         placeholder="Phone Number (e.g., 2547XXXXXXXX)"
    //       ></Textarea>
    //     </div> */}
    //   </div>
    // </div>
  );
};

export default PayTest;
