import React, { useRef, useState } from "react";
import { Plus, Search, FileUp, Download, Eye, Layers, ShieldCheck } from "lucide-react";
import { FileAsset } from "../types";

interface FilesBrowserProps {
  files: FileAsset[];
  onUploadFile: (file: File) => Promise<void>;
  onDownloadFile?: (file: FileAsset) => Promise<void>;
}

const acceptedTypes = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const maxBytes = 10 * 1024 * 1024;

export default function FilesBrowser({ files, onUploadFile, onDownloadFile }: FilesBrowserProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!acceptedTypes.includes(file.type)) {
      setError("Unsupported file type. Upload PDF, PNG, JPG, JPEG, or WEBP files.");
      return;
    }
    if (file.size > maxBytes) {
      setError("File size exceeds 10MB limit.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      await onUploadFile(file);
    } catch (e: any) {
      setError(e.message || "Upload aborted");
    } finally {
      setUploading(false);
    }
  };

  const filtered = files.filter(f => f.fileName.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      
      {/* Action panel header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">System Elevation Drawings &amp; Blueprints</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Contextual asset storage directory. Browse structural sketches or rendering designs.</p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
          onChange={handleFileSelected}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2.5 bg-[#1E3A8A] text-white hover:bg-blue-800 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shrink-0 self-start cursor-pointer"
        >
          <FileUp size={14} />
          <span>{uploading ? "Uploading Blueprint Document..." : "Upload Site Sketch Drawing"}</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
          {error}
        </div>
      )}

      {/* Real-time search entry bar */}
      <div className="max-w-md bg-white border border-slate-200 rounded-lg relative overflow-hidden">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter saved sketch files..."
          className="w-full bg-transparent border-none py-2 pl-9 pr-4 text-xs font-semibold outline-none text-slate-700"
        />
      </div>

      {/* Grid of Drawing files preview cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((file) => (
          <div 
            key={file.id} 
            className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div className="space-y-4">
              {/* Fake visual thumbnail background illustration representing modern blue grid architectural blueprints! */}
              <div className="h-32 rounded-xl bg-gradient-to-br from-blue-900 to-slate-900 overflow-hidden border border-slate-800 relative flex items-center justify-center">
                
                {/* Simulated grid paper */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:10px_10px]" />
                <div className="absolute inset-0 bg-radial-gradient-illustration opacity-20"></div>

                <div className="z-10 text-center space-y-1">
                  <span className="font-mono text-[9px] font-bold text-amber-400 uppercase tracking-widest block">
                    {file.fileName.split('.').pop()?.toUpperCase() || "DWG"} PLAN
                  </span>
                  <span className="text-[10px] text-white font-extrabold px-2 truncate max-w-xs block leading-tight">
                    {file.fileName}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-extrabold text-xs text-slate-900 line-clamp-1 group-hover:text-[#1E3A8A] transition-colors">
                  {file.fileName}
                </h4>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold mt-1 uppercase">
                  <span>File weight: {file.fileSize}</span>
                  <span>By {file.uploadedBy}</span>
                </div>
              </div>
            </div>

            {/* Actions list */}
            <div className="flex gap-2.5 mt-5 pt-3.5 border-t border-slate-100">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await onDownloadFile?.(file);
                  } catch (e: any) {
                    setError(e.message || "Could not download file");
                  }
                }}
                className="flex-1 py-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-600 rounded-lg text-[10px] font-bold text-center flex items-center justify-center gap-1 transition-all"
              >
                <Download size={11} />
                <span>Download File</span>
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
