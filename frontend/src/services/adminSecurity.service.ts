import { api } from "./api";

export interface AllowedAdminEmailEntry {
  id: string;
  email: string;
  status: "active";
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  creatorName: string;
}

export interface AllowedAdminEmailsResponse {
  items: AllowedAdminEmailEntry[];
  total: number;
  isRecoveryProtected: boolean;
}

export const adminSecurityService = {
  async listAllowedEmails(): Promise<AllowedAdminEmailsResponse> {
    return api.get<AllowedAdminEmailsResponse>("/admin/security/allowed-emails");
  },

  async addAllowedEmail(email: string): Promise<{ item: AllowedAdminEmailEntry }> {
    return api.post<{ item: AllowedAdminEmailEntry }>("/admin/security/allowed-emails", { email });
  },

  async removeAllowedEmail(id: string): Promise<{ id: string; removed: boolean }> {
    return api.delete<{ id: string; removed: boolean }>(`/admin/security/allowed-emails/${id}`);
  },
};
