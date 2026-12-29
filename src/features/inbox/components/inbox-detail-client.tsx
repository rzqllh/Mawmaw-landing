"use client";

import { useEffect } from "react";
import { updateSubmissionStatus } from "../api/inbox-actions";
import type { ContactStatus } from "@/shared/db-types";

export function InboxDetailClient({ id, status }: { id: string, status: ContactStatus }) {
  useEffect(() => {
    // Auto-mark as read when viewed if it was NEW
    if (status === "NEW") {
      updateSubmissionStatus(id, "READ").then(result => {
        if (!result.success) console.error(result.error);
      }).catch(console.error);
    }
  }, [id, status]);

  return null;
}
