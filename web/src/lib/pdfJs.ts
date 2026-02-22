// src/lib/pdfJs.ts

// --- APPLYING POLYFILL FIRST, LOCALLY, AS A WORKAROUND ---
console.log("(Local Polyfill Attempt) Checking Promise.withResolvers before anything else...");
if (typeof Promise.withResolvers === 'undefined') {
  console.log("(Local Polyfill Attempt) Applying polyfill locally...");
  (Promise as any).withResolvers = function <T>() {
    let resolve: (value: T | PromiseLike<T>) => void = () => { };
    let reject: (reason?: any) => void = () => { };
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    console.log('LAST RESORT LOCAL: Promise.withResolvers polyfill applied inside pdfJs.ts');
    return { promise, resolve, reject };
  };
} else {
  console.log("(Local Polyfill Attempt) Promise.withResolvers already exists locally.");
}

console.log("pdfJs.ts module evaluated, but pdfjsLib import delayed.");

let _pdfjsLib: any | null = null;

export const getPdfJsLib = async () => {
  if (_pdfjsLib) {
    console.log("(Lazy Load) Returning cached pdfjsLib");
    return _pdfjsLib;
  }

  console.log("(Lazy Load) Checking Promise.withResolvers before importing pdfjsLib...");

  // --- Import the library and worker using legacy paths ---
  // This is the recommended way for Node.js/RSC environments
  console.log("(Lazy Load) Dynamically importing pdfjsLib (legacy main)...");
  const pdfjsLibModule = await import('pdfjs-dist/legacy/build/pdf.mjs'); // Import main lib

  console.log("(Lazy Load) Dynamically importing bundled worker...");
  // Importing the worker module itself. This ensures it's bundled.
  // pdfjs-dist should handle linking the worker internally when using legacy builds.
  await import('pdfjs-dist/legacy/build/pdf.worker.mjs'); // Import worker (side-effect)

  _pdfjsLib = pdfjsLibModule;

  console.log("(Lazy Load) pdfjsLib and bundled worker imported and configured (implicitly).");
  return _pdfjsLib;
};