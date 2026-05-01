"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createCandidate } from "@/app/actions/candidate";
import { Upload, X } from "lucide-react";
import Image from "next/image";

interface AddCandidateFormProps {
  electionId: string;
  disabled?: boolean;
}

export function AddCandidateForm({
  electionId,
  disabled = false,
}: AddCandidateFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("Invalid file type. Please upload JPEG, PNG, or WebP.");
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("File size too large. Maximum size is 5MB.");
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload to Cloudinary
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setImageUrl(data.url);
        toast.success("Image uploaded successfully!");
      } else {
        toast.error(data.error || "Failed to upload image");
        setImagePreview("");
      }
    } catch (error) {
      toast.error("Failed to upload image. Please try again.");
      setImagePreview("");
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  }

  function handleRemoveImage() {
    setImageUrl("");
    setImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const result = await createCandidate({
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        imageUrl: imageUrl, // Only use uploaded image URL
        electionId,
      });

      if (result.success) {
        toast.success(result.message);
        (e.target as HTMLFormElement).reset();
        handleRemoveImage();
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div className="space-y-2">
        <Label htmlFor="name">Candidate Name *</Label>
        <Input
          id="name"
          name="name"
          placeholder="e.g., John Doe"
          required
          minLength={2}
          disabled={isLoading || disabled}
        />
      </div>

      {/* Image Upload Section */}
      <div className="space-y-2">
        <Label>Candidate Photo*</Label>
        <div className="flex flex-col gap-3">
          {/* Upload Button */}
          {!imagePreview && (
            <div className="flex flex-col gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/webp"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                disabled={isLoading || isUploading || disabled}
              />
              <label htmlFor="file-upload">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full cursor-pointer"
                  disabled={isLoading || isUploading || disabled}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {isUploading ? "Uploading..." : "Upload Photo"}
                </Button>
              </label>
              <p className="text-xs text-muted-foreground">
                Max 5MB. JPEG, PNG, or WebP format.
              </p>
            </div>
          )}

          {/* Image Preview */}
          {imagePreview && (
            <div className="relative w-32 h-32 border rounded-lg overflow-hidden">
              <Image
                src={imagePreview}
                alt="Preview"
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                disabled={isLoading}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (optional)</Label>
        <Input
          id="description"
          name="description"
          placeholder="Brief description or bio of the candidate"
          disabled={isLoading || disabled}
        />
      </div>

      <Button type="submit" disabled={isLoading || isUploading || disabled}>
        {isLoading ? "Adding..." : "Add Candidate"}
      </Button>
    </form>
  );
}
