import { supabase } from "@/utils/api";
import QRCode from "qrcode";

export const generateTicketQR = async (ticketData: object) => {
  try {
    const qrString = JSON.stringify(ticketData);
    const qrBase64 = await QRCode.toDataURL(qrString);
    return qrBase64; // base64 string image (e.g. data:image/png;base64,...)
  } catch (error) {
    console.error("QR generation error:", error);
    return null;
  }
};

export const uploadQRToDb = async (
  base64Data: string,
  ticketNumber: string
) => {
  try {
    // Convert Base64 string to binary
    const base64 = base64Data.split(",")[1];
    const blob = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

    const { data, error } = await supabase.storage
      .from("ticket-qrs")
      .upload(`qr_${ticketNumber}.png`, blob, {
        contentType: "image/png",
        upsert: true,
      });

    console.log("data: ", data);

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from("ticket-qrs")
      .getPublicUrl(`qr_${ticketNumber}.png`);

    return publicUrl.publicUrl;
  } catch (error) {
    console.error("QR upload failed:", error);
    return null;
  }
};
