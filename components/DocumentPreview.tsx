"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DocumentPreviewProps {
  label: string;
  url?: string | null;
  completed?: boolean;
}

export default function DocumentPreview({
  label,
  url,
  completed,
}: DocumentPreviewProps) {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const hasDoc = Boolean(url) && !broken;

  return (
    <>
      <div className="rounded-xl border border-gray-100 bg-white p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-gray-600">{label}</p>
          {completed !== undefined && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-medium ${
                completed ? "text-[#328420]" : "text-gray-400"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  completed ? "bg-[#1FA84A]" : "bg-gray-300"
                }`}
              />
              {completed ? "Uploaded" : "Not uploaded"}
            </span>
          )}
        </div>

        {hasDoc ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative w-full h-28 rounded-lg overflow-hidden bg-gray-100 group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url!}
              alt={label}
              className="w-full h-full object-cover"
              onError={() => setBroken(true)}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 text-white text-xs font-medium">
                View
              </span>
            </div>
          </button>
        ) : (
          <div className="w-full h-28 rounded-lg bg-gray-50 border border-dashed border-gray-200 flex flex-col items-center justify-center gap-1 text-gray-400">
            <FileText className="h-5 w-5" />
            <p className="text-[10px]">No document uploaded</p>
          </div>
        )}
      </div>

      {hasDoc && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-4xl p-0 overflow-hidden">
            <DialogHeader className="flex flex-row items-center justify-between space-y-0 px-4 pt-4 pb-3 border-b">
              <DialogTitle className="text-base font-semibold">
                {label}
              </DialogTitle>
              <a
                href={url!}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 mr-8"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </DialogHeader>
            <div className="max-h-[75vh] overflow-auto bg-gray-50 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url!}
                alt={label}
                className="w-full h-auto rounded-lg"
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
