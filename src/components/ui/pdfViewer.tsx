
import React from "react";

type Props = {
  pdf_url: string;
};

const PdfViewer = ({ pdf_url }: Props) => {
  if (!pdf_url) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        PDF URL is not available.
      </div>
    );
  }

  return (
    <iframe
      src={pdf_url}
      className="w-full h-full"
      title="PDF Viewer"
    />
  );
};

export default PdfViewer;
