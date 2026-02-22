// src/actions/types/pdfjs-worker.d.ts

// This file typically just exports the path to the actual worker as a string
declare module 'pdfjs-dist/legacy/build/pdf.worker.mjs' {
  const workerSrc: string;
  export default workerSrc;
}
