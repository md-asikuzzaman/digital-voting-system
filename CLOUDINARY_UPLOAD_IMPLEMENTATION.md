# Cloudinary Image Upload Implementation

## Overview

Implemented Cloudinary image upload functionality for candidate photos in the Digital Voting System. Admins can now upload candidate photos directly from their device, and the images are automatically optimized and stored in Cloudinary.

## Features Implemented

### 1. **Image Upload API Route** (`/app/api/upload/route.ts`)

- **Endpoint**: `POST /api/upload`
- **Authentication**: Admin-only access
- **Features**:
  - File validation (type and size)
  - Accepts: JPEG, PNG, WebP
  - Max file size: 5MB
  - Automatic image optimization:
    - Cropped to 500x500px square
    - Focused on face (gravity: face)
    - Auto-quality optimization
    - Auto-format for browser compatibility
  - Organized in Cloudinary folder: `voting-system/candidates`

### 2. **Enhanced Candidate Form** (`AddCandidateForm.tsx`)

- **Dual Input Options**:
  - Option 1: Upload photo directly from device
  - Option 2: Paste image URL (for existing images)
- **Features**:
  - Live image preview before submission
  - File validation (client-side)
  - Upload progress indication
  - Remove uploaded image option
  - Responsive design

### 3. **Automatic Image Cleanup** (`candidate.ts`)

- When a candidate is deleted:
  - Automatically removes the image from Cloudinary
  - Extracts public_id from Cloudinary URL
  - Calls `cloudinary.uploader.destroy()`
  - Prevents orphaned images in cloud storage

## How to Use

### For Admins:

#### Adding a Candidate with Photo:

1. Navigate to an election: `/admin/elections/[id]`
2. Find the "Add New Candidate" form
3. **Option A - Upload from Device**:
   - Click "Upload Photo" button
   - Select image file (JPEG, PNG, or WebP, max 5MB)
   - Image uploads automatically
   - Preview appears immediately
   - Fill in name and description
   - Click "Add Candidate"

4. **Option B - Use URL**:
   - Paste image URL in "Or paste photo URL" field
   - Fill in name and description
   - Click "Add Candidate"

#### Removing Uploaded Image:

- Click the X button on the image preview to remove it
- You can then upload a different image or use a URL

### Technical Flow:

```
1. User selects file
   ↓
2. Client validates file (type, size)
   ↓
3. Shows preview (Base64)
   ↓
4. Uploads to /api/upload
   ↓
5. Server validates authentication
   ↓
6. Server validates file again
   ↓
7. Converts to buffer
   ↓
8. Uploads to Cloudinary with transformations
   ↓
9. Returns secure URL
   ↓
10. Form submission includes Cloudinary URL
```

## Environment Variables Required

Make sure these are set in your `.env` file:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## API Response Format

### Success Response:

```json
{
  "success": true,
  "url": "https://res.cloudinary.com/..../image/upload/...",
  "publicId": "voting-system/candidates/abc123",
  "message": "Image uploaded successfully"
}
```

### Error Response:

```json
{
  "error": "Error message here"
}
```

## Security Features

1. **Authentication Check**: Only admins can upload images
2. **File Type Validation**: Only image files allowed
3. **File Size Limit**: Maximum 5MB
4. **Server-side Validation**: Double validation (client + server)
5. **Organized Storage**: Images stored in dedicated folder

## Image Optimizations

All uploaded images are automatically:

- **Resized**: 500x500px (perfect for profile photos)
- **Cropped**: Centered on face when detected
- **Optimized**: Quality adjusted for best balance
- **Formatted**: Auto-converted to best format (WebP when supported)
- **Compressed**: Reduced file size for faster loading

## Benefits

✅ **Better UX**: Upload directly instead of finding URLs  
✅ **Optimized Images**: Automatic resizing and compression  
✅ **Cloud Storage**: No server storage needed  
✅ **Fast Loading**: CDN delivery via Cloudinary  
✅ **Clean Storage**: Automatic cleanup on deletion  
✅ **Secure**: Admin-only access  
✅ **Flexible**: Still supports URL input for existing images

## Files Modified/Created

### New Files:

- `app/api/upload/route.ts` - Upload API endpoint

### Modified Files:

- `app/admin/elections/[id]/_components/AddCandidateForm.tsx` - Enhanced with file upload
- `app/actions/candidate.ts` - Added Cloudinary cleanup on delete

## Testing Checklist

- [ ] Upload JPEG image (< 5MB)
- [ ] Upload PNG image (< 5MB)
- [ ] Upload WebP image (< 5MB)
- [ ] Try uploading file > 5MB (should fail)
- [ ] Try uploading non-image file (should fail)
- [ ] Remove uploaded image and upload new one
- [ ] Submit form with uploaded image
- [ ] Submit form with URL instead
- [ ] Delete candidate with Cloudinary image (should cleanup)
- [ ] Check Cloudinary dashboard for uploaded images

## Future Enhancements

Possible improvements:

- Multiple image upload (gallery)
- Drag-and-drop support
- Image cropping tool before upload
- Progress bar for large files
- Bulk upload for multiple candidates
- Image editing tools (filters, rotation)

---

**Implementation Date**: March 7, 2026  
**Status**: ✅ Complete and Ready for Use
