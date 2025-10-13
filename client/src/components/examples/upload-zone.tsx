import { UploadZone } from "../upload-zone";

export default function UploadZoneExample() {
  return (
    <div className="p-6">
      <UploadZone onUpload={(file) => console.log("File uploaded:", file.name)} />
    </div>
  );
}
