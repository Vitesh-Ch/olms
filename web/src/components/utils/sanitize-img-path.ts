'use client';

import { ImageLoader } from "next/image";

export const secureImageLoader: ImageLoader = ({ src, width }) => {
  const filename = src.split("/").pop() || "";
  const validPattern = /^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|gif)$/;
  const sanitized = validPattern.test(filename) ? filename : null;
  if (!sanitized) {
    return `/assets/default.png?w=${width}`;
  }
  return `/assets/${sanitized}?w=${width}`;
};