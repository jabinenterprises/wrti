import React from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  Ticket as TicketIcon,
} from "lucide-react";
import type { Ticket } from "@/services/mysqlService";

interface TicketCardProps {
  ticket: Ticket;
  className?: string;
}

const TicketCard: React.FC<TicketCardProps> = ({ ticket, className = "" }) => {
  const purchaseDate = new Date(ticket.valid_from);
  const formattedDate = purchaseDate.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const formattedTime = purchaseDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <div
      className={`bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200 ${className}`}
    >
      {/* Header Section */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
              <img src="/wrti.svg" alt="WRTI Logo" className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">WRTI Park</h3>
              <p className="text-green-100 text-sm">
                {ticket.ticketType?.name ?? `Ticket Type #${ticket.ticket_type_id}`}
              </p>
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1">
            <span className="text-white text-xs font-semibold uppercase">
              {ticket.status}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Ticket Holder Info */}
        <div className="mb-6">
          <h4 className="text-gray-700 font-semibold mb-3 flex items-center gap-2">
            <TicketIcon className="w-4 h-4" />
            Ticket Holder
          </h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Name</p>
                <p className="font-medium text-gray-800">
                  {ticket.visitor_name ?? "—"}
                </p>
              </div>
            </div>

            {ticket.visitor_email && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Mail className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium text-gray-800 text-sm">
                    {ticket.visitor_email}
                  </p>
                </div>
              </div>
            )}

            {ticket.visitor_phone && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Phone className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-medium text-gray-800">
                    {ticket.visitor_phone}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Date & Time */}
        <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">Date</p>
              <p className="font-semibold text-gray-800">{formattedDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">Time</p>
              <p className="font-semibold text-gray-800">{formattedTime}</p>
            </div>
          </div>
        </div>

        {/* QR Code Section */}
        <div className="flex flex-col items-center">
          <div className="bg-white p-4 rounded-xl border-2 border-gray-200 shadow-sm">
            <QRCodeSVG
              value={ticket.qr_code_data || ticket.ticket_number}
              size={180}
              level="H"
              includeMargin={false}
            />
          </div>
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Ticket ID</p>
            <p className="font-mono font-bold text-sm text-gray-800 bg-gray-100 px-4 py-2 rounded-lg">
              {ticket.ticket_number}
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Amount Paid</span>
          <span className="font-bold text-green-600">
            {ticket.currency ?? "KES"} {Number(ticket.price_paid ?? 0).toFixed(2)}
          </span>
        </div>
        {ticket.payment_source === "bypass" && (
          <div className="mt-2 text-center">
            <span className="text-xs text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
              Demo Ticket
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketCard;
