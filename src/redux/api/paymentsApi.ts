import { createApi } from "@/redux/utils/createApi";
import type { ApiResponse } from "./apiResponse";
import { baseQueryWithReauth } from "./baseQueryWithReauth";

export interface PaymentLead {
  buildingType?: string;
  location?: string;
}

export interface InvoiceAddress {
  companyName?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  lines?: string[];
}

export interface InvoiceBankDetails {
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  routingNumber?: string;
  swiftCode?: string;
  iban?: string;
  branchAddress?: string;
  paymentInstructions?: string;
}

export interface PaymentLineItem {
  images?: string[];
  description?: string;
  items?: string[];
  rate?: number;
  markup?: number;
  markupType?: string;
  quantity?: number;
  tax?: number;
  taxType?: string;
  effectiveRate?: number;
  markupAmount?: number;
  taxAmount?: number;
  total?: number;
  _id?: string;
}

export interface PaymentProofDetail {
  status?: string;
  files?: PaymentProofFile[];
  transactionId?: string;
  paymentDate?: string;
  amount?: number;
  notes?: string;
  submittedAt?: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNotes?: string;
}

export interface PaymentItemDetail {
  _id: string;
  leadId: string;
  customerId: string;
  quotationId: string | null;
  invoiceNumber: string;
  description?: string;
  invoiceType?: string;
  date: string;
  paymentScheduleId: string | null;
  paymentScheduleStageId?: string | null;
  daysToPay: number | null;
  dueDate?: string | null;
  poNumber: string;
  billingAddress?: InvoiceAddress;
  recipientAddress?: InvoiceAddress;
  shipToAddress?: InvoiceAddress;
  bankDetails?: InvoiceBankDetails;
  subtotal: number;
  markupTotal: number;
  tax?: number;
  taxableSales?: number;
  taxCollected?: number;
  discount: number;
  depositAmount: number;
  totalAmount: number;
  status: string;
  sentAt: string | null;
  paidAt: string | null;
  paymentMethod?: string | null;
  createdAt: string;
  updatedAt: string;
  lead?: PaymentLead;
  lineItems?: PaymentLineItem[];
  paymentProof?: PaymentProofDetail;
}

export interface PaymentsResponseData {
  upcoming: PaymentItemDetail[];
  overdue: PaymentItemDetail[];
  paid: PaymentItemDetail[];
}

export type GetPaymentsApiResponse = ApiResponse<PaymentsResponseData>;

export interface InvoiceProjectLead {
  _id: string;
  buildingType?: string;
  location?: string;
  lifecycleStatus?: string;
}

export interface InvoiceLineItem {
  images?: string[];
  items?: string[];
  rate: number;
  markup: number;
  quantity: number;
  tax: number;
  total: number;
  _id: string;
  effectiveRate?: number;
  markupAmount?: number;
  taxAmount?: number;
}

export interface InvoiceDetail {
  _id: string;
  leadId: string;
  customerId:
    | string
    | {
        _id?: string;
        firstName?: string;
        lastName?: string;
        email?: string;
        phone?: string;
      };
  quotationId: string | null;
  invoiceNumber: string;
  companyBrand?: "SBD" | "SM" | null;
  company?: {
    key: "SBD" | "SM";
    name: string;
    addressLines?: string[];
    email?: string;
    website?: string;
    logoUrl?: string;
  } | null;
  date: string;
  paymentScheduleId: string | null;
  paymentScheduleStageId?: string | null;
  daysToPay: number;
  dueDate: string;
  poNumber: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  markupTotal: number;
  discount: number;
  depositAmount: number;
  totalAmount: number;
  status: string;
  sentAt: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  paymentProof?: PaymentProofDetail;
  billingAddress?: InvoiceAddress | null;
  recipientAddress?: InvoiceAddress | null;
  bankDetails?: InvoiceBankDetails | null;
  customer?: {
    _id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  } | null;
}

export interface PaymentScheduleStage {
  _id?: string;
  stageName?: string | null;
  amount?: number | null;
  amountType?: "percentage" | "fixed" | string | null;
  dueDate?: string | null;
  status?: string | null;
  invoiceId?: string | null;
}

export interface PaymentScheduleDocument {
  _id: string;
  leadId?: string | null;
  customerId?: string | null;
  totalAmount?: number | null;
  stages?: PaymentScheduleStage[] | null;
}

export interface InvoiceDetailResponseData {
  invoice: InvoiceDetail;
  paymentSchedule?: PaymentScheduleDocument | null;
}

export type InvoiceDetailApiResponse = ApiResponse<InvoiceDetailResponseData>;

export interface InvoiceProject {
  lead?: InvoiceProjectLead;
  invoices: InvoiceDetail[];
  projectTotal: number;
  projectPaid: number;
  projectPending: number;
}

export interface InvoicesResponseData {
  projects: InvoiceProject[];
}

export type GetInvoicesApiResponse = ApiResponse<InvoicesResponseData>;

export interface UpcomingInvoiceDue {
  _id: string;
  totalAmount: number;
  dueDate: string;
  status: string;
}

export interface InvoiceStatsBreakdown {
  totalInvoiced: number;
  paid: number;
  pending: number;
  overdue: number;
  invoiceCount: number;
}

export interface InvoiceStatsResponseData {
  totalProjectValue: number;
  pendingAmount: number;
  amountPaid: number;
  upcomingInvoiceDue: UpcomingInvoiceDue | null;
  breakdown: InvoiceStatsBreakdown;
}

export type GetInvoiceStatsApiResponse = ApiResponse<InvoiceStatsResponseData>;

export interface PaymentProofFile {
  url: string;
  name: string;
}

export interface SubmitPaymentProofPayload {
  files: PaymentProofFile[];
  transactionId: string;
  paymentDate: string;
  amount: number;
  notes?: string;
}

export interface SubmitPaymentProofRequest {
  invoiceId: string;
  body: SubmitPaymentProofPayload;
}

export const paymentsApi = createApi({
  reducerPath: "paymentsApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Payments", "Invoices", "InvoiceDetail", "InvoiceStats", "TaxReport"],
  endpoints: (builder) => ({
    getPayments: builder.query<PaymentsResponseData, void>({
      query: () => ({
        url: "/api/customer/payments",
        method: "GET",
      }),
      providesTags: ["Payments"],
      transformResponse: (response: GetPaymentsApiResponse) =>
        response.data as PaymentsResponseData,
    }),
    getInvoices: builder.query<InvoicesResponseData, void>({
      query: () => ({
        url: "/api/customer/payments/invoices",
        method: "GET",
      }),
      providesTags: ["Invoices"],
      transformResponse: (response: GetInvoicesApiResponse) =>
        response.data as InvoicesResponseData,
    }),
    getInvoiceDetail: builder.query<InvoiceDetailResponseData, string>({
      query: (invoiceId) => ({
        url: `/api/customer/payments/invoices/${invoiceId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, invoiceId) => [{ type: "InvoiceDetail", id: invoiceId }],
      transformResponse: (response: InvoiceDetailApiResponse) =>
        response.data as InvoiceDetailResponseData,
    }),
    getInvoiceStats: builder.query<InvoiceStatsResponseData, void>({
      query: () => ({
        url: "/api/customer/payments/invoice-stats",
        method: "GET",
      }),
      providesTags: ["InvoiceStats"],
      transformResponse: (response: GetInvoiceStatsApiResponse) =>
        response.data as InvoiceStatsResponseData,
    }),
    getTaxReport: builder.query<TaxReportResponseData, void>({
      query: () => ({
        url: "/api/customer/payments/tax-report",
        method: "GET",
      }),
      providesTags: ["TaxReport"],
      transformResponse: (response: GetTaxReportApiResponse) =>
        response.data as TaxReportResponseData,
    }),
    submitPaymentProof: builder.mutation<
      ApiResponse<unknown>,
      { invoiceId: string; body: SubmitPaymentProofPayload }
    >({
      query: ({ invoiceId, body }) => ({
        url: `/api/customer/payments/invoices/${invoiceId}/payment-proof`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Payments", "Invoices", "InvoiceDetail", "InvoiceStats"],
    }),
  }),
});

export interface TaxReportRow {
  date: string;
  invoiceNumber: string;
  projectId: string;
  projectName: string;
  buildingType: string;
  location: string;
  contractAmount: number;
  taxRate: number;
  taxDue: number;
  status: string;
}

export interface TaxReportSummary {
  totalContractAmount: number;
  totalTaxDue: number;
}

export interface TaxReportResponseData {
  rows: TaxReportRow[];
  summary: TaxReportSummary;
}

export type GetTaxReportApiResponse = ApiResponse<TaxReportResponseData>;

export const {
  useGetPaymentsQuery,
  useGetInvoicesQuery,
  useGetInvoiceDetailQuery,
  useGetInvoiceStatsQuery,
  useGetTaxReportQuery,
  useSubmitPaymentProofMutation,
} = paymentsApi;




