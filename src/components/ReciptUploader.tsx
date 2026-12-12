import axios from "axios";
import { useState } from "react";
// import type { Bill } from "../types/bill";



const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL_FOR_FILE_UPLOAD = `${API_BASE_URL}/upload`;



export default function UploadRepeiptManager() {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {

    // 1. Grab the first selected file safely
    const file = e.target.files?.[0];
    if (!file) return;

    // 2. Pack the file into FormData (built-in DOM type)
    const payload = new FormData();
    // "uploadedFile" must match the field name your backend expects
    payload.append("file", file);

    try {
      setIsUploading(true);
      // 3. Send the POST request (Axios automatically sets multipart/form-data headers)
      const response = await axios.post<string>(API_BASE_URL_FOR_FILE_UPLOAD, payload);
      console.log("Upload success:", response.data);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsUploading(false);
    }

  };

  return (
    <>
      <input
        type="file"
        name="uploadedFile"
        onChange={handleFileChange}
        disabled={isUploading}
      />
      {isUploading && <p>Uploading...</p>}
    </>
  );
}
