import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  MessageSquareText,
  Gem,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { adminApi } from '@/services/api/admin.api';
import { enquiriesApi } from '@/services/api/enquiries.api';
import { formatPaiseToInr } from '@/utils/currency';
import { formatDate, getRelativeTime } from '@/utils/date';
import { getAdminCustomerWhatsAppUrl } from '@/utils/whatsapp';

export const DashboardOverviewPage: React.FC = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: adminApi.getDashboardStats,
  });

  const { data: enquiriesData, refetch: refetchEnquiries } = useQuery({
    queryKey: ['admin', 'recent-enquiries'],
    queryFn: () => enquiriesApi.adminGetEnquiries({ limit: 5 }),
  });

  const handleStatusChange = async (enquiryId: string, newStatus: any) => {
    try {
      await enquiriesApi.adminUpdateStatus(enquiryId, newStatus);
      refetchEnquiries();
    } catch {
      alert('Failed to update enquiry status.');
    }
  };

  const recentEnquiries = enquiriesData?.enquiries || [];

  return (
    <div className="space-y-5 sm:space-y-7 font-sans">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-[22px] sm:text-2xl md:text-3xl font-bold text-burgundy-950 leading-tight">
            Executive Operations Dashboard
          </h1>
          <p className="text-[13px] sm:text-sm text-stone-600 mt-1 leading-snug">
            Sri Ramas Jewellery (Estd. 1987) · Overview of bullion, inventory, and customer leads.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
          <Link
            to="/admin/enquiries"
            className="min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl bg-burgundy-900 text-gold-200 text-[13px] font-semibold hover:bg-burgundy-800 transition-colors flex items-center justify-center text-center shadow-sm"
          >
            Enquiry CRM
          </Link>
          <Link
            to="/admin/rates"
            className="min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl border border-gold-600 bg-white text-burgundy-900 text-[13px] font-semibold hover:bg-gold-50 transition-colors flex items-center justify-center text-center shadow-sm"
          >
            Update Rates
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid (2-per-row on mobile >= 320px, 4-col on xl) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        {/* Bullion 22K Rate */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-3.5 sm:p-5 border border-gold-400/70 shadow-xs space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex justify-between items-start gap-1.5">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-stone-600 leading-tight">
              Gold 22K (916)
            </span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-gold-100 text-gold-800 shrink-0">
              <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-serif font-bold text-burgundy-950 tabular-nums break-words">
            {statsLoading ? (
              <span className="text-stone-400 animate-pulse text-sm sm:text-lg">Loading...</span>
            ) : stats?.currentRates?.gold?.['22K'] && stats.currentRates.gold['22K'] > 0 ? (
              <>
                {formatPaiseToInr(stats.currentRates.gold['22K'])}
                <span className="text-[11px] sm:text-xs font-sans font-normal text-stone-600 block sm:inline sm:ml-1">
                  / gram
                </span>
              </>
            ) : (
              <span className="text-stone-500 text-sm sm:text-lg">Not published</span>
            )}
          </div>
          <p className="text-[12px] text-stone-600 hidden sm:block">
            Standard jewellery hallmark benchmark
          </p>
        </div>

        {/* Active Enquiries */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-3.5 sm:p-5 border border-stone-200 shadow-xs space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex justify-between items-start gap-1.5">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-stone-600 leading-tight">
              Active Leads
            </span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-blue-50 text-blue-700 shrink-0">
              <MessageSquareText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-serif font-bold text-burgundy-950 tabular-nums">
            {statsLoading ? (
              <span className="text-stone-400 animate-pulse text-sm sm:text-lg">...</span>
            ) : (
              stats?.activeEnquiries ?? 0
            )}
          </div>
          <p className="text-[12px] text-stone-600 leading-snug">
            Pending follow-up
          </p>
        </div>

        {/* Total Showcase Products */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-3.5 sm:p-5 border border-stone-200 shadow-xs space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex justify-between items-start gap-1.5">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-stone-600 leading-tight">
              Catalogue
            </span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-purple-50 text-purple-700 shrink-0">
              <Gem className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-serif font-bold text-burgundy-950 tabular-nums">
            {statsLoading ? (
              <span className="text-stone-400 animate-pulse text-sm sm:text-lg">...</span>
            ) : (
              stats?.totalProducts ?? 0
            )}
          </div>
          <p className="text-[12px] text-stone-600 leading-snug">
            Active jewellery pieces
          </p>
        </div>

        {/* New Today */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-3.5 sm:p-5 border border-stone-200 shadow-xs space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex justify-between items-start gap-1.5">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-stone-600 leading-tight">
              New Today
            </span>
            <div className="p-1.5 sm:p-2 rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-serif font-bold text-burgundy-950 tabular-nums">
            {statsLoading ? (
              <span className="text-stone-400 animate-pulse text-sm sm:text-lg">...</span>
            ) : (
              stats?.newEnquiriesToday ?? 0
            )}
          </div>
          <p className="text-[12px] text-stone-600 leading-snug">
            Enquiries today
          </p>
        </div>
      </div>

      {/* Recent Enquiries CRM Table (Unwrapped native mobile cards, bordered desktop table) */}
      <div className="md:bg-white md:rounded-2xl md:border md:border-stone-200 md:shadow-sm md:overflow-hidden space-y-3 md:space-y-0">
        <div className="flex flex-wrap items-center justify-between gap-2 md:p-5 md:border-b md:border-stone-200">
          <div>
            <h2 className="font-serif font-bold text-[18px] sm:text-lg text-burgundy-950">
              Recent Customer Enquiries
            </h2>
            <p className="text-[13px] text-stone-600">
              Follow up with customers via phone, email or WhatsApp.
            </p>
          </div>
          <Link
            to="/admin/enquiries"
            className="text-[13px] font-bold text-burgundy-900 hover:text-burgundy-700 flex items-center gap-1 shrink-0"
          >
            <span>View All Leads</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Desktop Table Presentation */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase font-semibold">
              <tr>
                <th className="p-4">Ref #</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Enquiry Type</th>
                <th className="p-4">Preferred Mode</th>
                <th className="p-4">Status</th>
                <th className="p-4">Received</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {recentEnquiries.length > 0 ? (
                recentEnquiries.map((enquiry) => (
                  <tr key={enquiry._id} className="hover:bg-stone-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-burgundy-900">
                      {enquiry.enquiryNumber}
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-stone-900 block">{enquiry.customerName}</span>
                      <span className="text-[11px] text-stone-500 font-mono">{enquiry.customerPhone}</span>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full bg-stone-100 font-semibold text-[10px] uppercase text-stone-700">
                        {enquiry.enquiryType}
                      </span>
                    </td>
                    <td className="p-4 text-stone-600 font-medium">
                      {enquiry.preferredContactMethod || 'WHATSAPP'}
                    </td>
                    <td className="p-4">
                      <select
                        value={enquiry.status}
                        onChange={(e) => handleStatusChange(enquiry._id, e.target.value)}
                        className={`text-[11px] font-bold px-2 py-1 rounded-md border outline-none ${
                          enquiry.status === 'NEW'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : enquiry.status === 'CONTACTED'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : enquiry.status === 'RESOLVED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-stone-50 text-stone-700 border-stone-200'
                        }`}
                      >
                        <option value="NEW">NEW</option>
                        <option value="CONTACTED">CONTACTED</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="RESOLVED">RESOLVED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </td>
                    <td className="p-4 text-stone-500">
                      {getRelativeTime(enquiry.createdAt)}
                    </td>
                    <td className="p-4 text-right">
                      {(() => {
                        const targetPhone = (enquiry as any).customerMobile || (enquiry as any).customerPhone;
                        const chatUrl = getAdminCustomerWhatsAppUrl({
                          customerPhone: targetPhone,
                          customerName: enquiry.customerName,
                          enquiryNumber: enquiry.enquiryNumber,
                          enquiryType: enquiry.enquiryType,
                        });

                        return chatUrl ? (
                          <a
                            href={chatUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-[11px]"
                          >
                            <span>WhatsApp</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-[11px] text-stone-400 italic">No WhatsApp</span>
                        );
                      })()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-stone-400">
                    No customer enquiries registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile App-Style Compact Recent Enquiry Cards (< md) */}
        <div className="block md:hidden space-y-2.5">
          {recentEnquiries.length > 0 ? (
            recentEnquiries.map((enquiry) => {
              const targetPhone = (enquiry as any).customerMobile || (enquiry as any).customerPhone;
              const chatUrl = getAdminCustomerWhatsAppUrl({
                customerPhone: targetPhone,
                customerName: enquiry.customerName,
                enquiryNumber: enquiry.enquiryNumber,
                enquiryType: enquiry.enquiryType,
              });

              return (
                <div
                  key={enquiry._id}
                  className="bg-white border border-stone-200 rounded-xl p-3 space-y-2 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-[15px] text-burgundy-950 block leading-snug">
                        {enquiry.customerName}
                      </span>
                      <div className="text-[12px] text-stone-600 mt-0.5">
                        {enquiry.enquiryNumber} · {enquiry.enquiryType.replace(/_/g, ' ')}
                      </div>
                      {targetPhone && (
                        <a
                          href={`tel:${targetPhone}`}
                          className="text-[12.5px] text-stone-700 font-medium hover:text-burgundy-900 inline-block mt-0.5"
                        >
                          {targetPhone}
                        </a>
                      )}
                    </div>
                    <span className="text-[11.5px] text-stone-500 shrink-0">
                      {getRelativeTime(enquiry.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                    <select
                      value={enquiry.status}
                      onChange={(e) => handleStatusChange(enquiry._id, e.target.value)}
                      className={`min-h-[34px] text-xs font-semibold px-2.5 py-1 rounded-lg border outline-none ${
                        enquiry.status === 'NEW'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : enquiry.status === 'CONTACTED'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : enquiry.status === 'RESOLVED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="IN_PROGRESS">IN PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>

                    {chatUrl ? (
                      <a
                        href={chatUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                      >
                        <span>WhatsApp</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-stone-500">No WhatsApp</span>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-white rounded-xl border border-stone-200 p-6 text-center text-stone-600 text-sm">
              No customer enquiries registered yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
