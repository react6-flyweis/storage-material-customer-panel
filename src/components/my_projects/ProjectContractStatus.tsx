import { useState, type ReactNode } from "react";
import { CheckCircle2, Download, FileSignature, Mail, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useGetProjectContractQuery,
  type ContractSignatureStatus,
} from "@/redux/api/projectsApi";

const OPEN_STATUSES: ContractSignatureStatus[] = ["sent", "delivered", "viewed"];
const POLL_MS = 60_000;

const isOpenStatus = (status?: ContractSignatureStatus) =>
  Boolean(status && OPEN_STATUSES.includes(status));

function formatDate(value?: string | null) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString(undefined, { dateStyle: "medium" });
}

type ProjectContractStatusProps = {
  leadId: string;
};

/**
 * Read-only DocuSign status for the customer. Signing happens from the DocuSign email,
 * never inside this app. Renders nothing until a contract has been sent.
 */
const ProjectContractStatus = ({ leadId }: ProjectContractStatusProps) => {
  const [shouldPoll, setShouldPoll] = useState(false);
  const { data: signature } = useGetProjectContractQuery(leadId, {
    skip: !leadId,
    // The API refreshes open envelopes from DocuSign on each GET, so keep checking while unsigned.
    pollingInterval: shouldPoll ? POLL_MS : 0,
    refetchOnFocus: true,
  });
  const isOpen = isOpenStatus(signature?.status);
  if (isOpen !== shouldPoll) setShouldPoll(isOpen);

  if (!signature || signature.status === "not_sent") return null;

  const documentName = signature.documentName || "Fabrication & Supply Agreement";

  if (signature.status === "completed") {
    const signedOn = formatDate(signature.completedAt);
    return (
      <Card tone="success" icon={<CheckCircle2 className="h-5 w-5" />}>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">{documentName} signed</p>
          <p className="mt-0.5 text-xs text-gray-600">
            {signedOn ? `Signed on ${signedOn}.` : "All parties have signed."}
          </p>
        </div>
        {signature.canDownload && signature.signedPdfUrl && (
          <Button asChild size="sm" variant="outline" className="gap-2 shrink-0">
            <a href={signature.signedPdfUrl} target="_blank" rel="noreferrer">
              <Download className="h-4 w-4" />
              Download signed PDF
            </a>
          </Button>
        )}
      </Card>
    );
  }

  if (isOpen) {
    const sentOn = formatDate(signature.sentAt);
    return (
      <Card tone="info" icon={<Mail className="h-5 w-5" />}>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">
            Your {documentName} is ready to sign
          </p>
          <p className="mt-0.5 text-xs text-gray-600">
            Check your email from DocuSign to sign
            {signature.signerEmail ? (
              <>
                {" "}(sent to <span className="font-medium text-gray-800">{signature.signerEmail}</span>
                {sentOn ? ` on ${sentOn}` : ""})
              </>
            ) : null}
            . Can't find it? Look in your spam folder or ask your sales rep to resend it.
          </p>
        </div>
      </Card>
    );
  }

  if (signature.status === "declined") {
    return (
      <Card tone="danger" icon={<XCircle className="h-5 w-5" />}>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">You declined the {documentName}</p>
          <p className="mt-0.5 text-xs text-gray-600">
            {signature.declineReason ? `Reason: “${signature.declineReason}”. ` : ""}
            Your sales rep will follow up with you.
          </p>
        </div>
      </Card>
    );
  }

  // voided / expired
  return (
    <Card tone="muted" icon={<FileSignature className="h-5 w-5" />}>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gray-900">
          {signature.status === "expired"
            ? "Your signing link has expired"
            : "This signing request was cancelled"}
        </p>
        <p className="mt-0.5 text-xs text-gray-600">
          Your sales rep will send you a new agreement by email.
        </p>
      </div>
    </Card>
  );
};

const TONES = {
  success: "border-green-200 bg-green-50/60 [&>[data-icon]]:bg-green-100 [&>[data-icon]]:text-green-700",
  info: "border-blue-200 bg-blue-50/60 [&>[data-icon]]:bg-blue-100 [&>[data-icon]]:text-blue-700",
  danger: "border-red-200 bg-red-50/60 [&>[data-icon]]:bg-red-100 [&>[data-icon]]:text-red-700",
  muted: "border-gray-200 bg-gray-50 [&>[data-icon]]:bg-gray-100 [&>[data-icon]]:text-gray-600",
} as const;

function Card({
  tone,
  icon,
  children,
}: {
  tone: keyof typeof TONES;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center",
        TONES[tone],
      )}
    >
      <div data-icon className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
        {icon}
      </div>
      {children}
    </div>
  );
}

export default ProjectContractStatus;
