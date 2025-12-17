export type ProvisioningStatus = "ordering" | "ordered" | "active" | "error";

export function mapTelnyxStatusToUi(status?: string): ProvisioningStatus {
  switch (status) {
    case "pending":
      return "ordered";
    case "success":
      return "active";
    case "failure":
      return "error";
    default:
      return "ordering";
  }
}

