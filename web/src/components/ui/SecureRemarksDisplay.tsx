'use client';

import React, { useEffect, useRef } from 'react';
import { encodeRemarks } from '@/utils/remarksEncoder';

interface SecureRemarksDisplayProps {
    decodedText: string;
    className?: string;
}

export function SecureRemarksDisplay({ decodedText, className }: SecureRemarksDisplayProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Get computed styles to match the surrounding text
        const computedStyle = window.getComputedStyle(container);
        const fontSize = parseInt(computedStyle.fontSize, 10) || 14;
        const fontFamily = computedStyle.fontFamily || 'sans-serif';
        const lineHeight = parseInt(computedStyle.lineHeight, 10) || (fontSize * 1.5);
        const color = computedStyle.color || '#000000';
        
        // High DPI scaling
        const dpr = window.devicePixelRatio || 1;
        
        // Setup font for measurement
        const fontSetting = `${fontSize}px ${fontFamily}`;
        ctx.font = fontSetting;

        // Text Wrapping Logic
        const maxWidth = container.clientWidth || 300; // Default width if measuring fails
        const words = decodedText.split(' ');
        const lines = [];
        let currentLine = words[0];

        for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const width = ctx.measureText(currentLine + " " + word).width;
            if (width < maxWidth) {
                currentLine += " " + word;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        }
        lines.push(currentLine);

        // Adjust Canvas Size based on content
        const totalHeight = lines.length * lineHeight;
        
        canvas.width = maxWidth * dpr;
        canvas.height = totalHeight * dpr;
        
        // Scale down with CSS for display size
        canvas.style.width = `${maxWidth}px`;
        canvas.style.height = `${totalHeight}px`;

        // Scale context for drawing
        ctx.scale(dpr, dpr);
        ctx.font = fontSetting;
        ctx.fillStyle = color;
        ctx.textBaseline = 'top';

        // Draw Text
        lines.forEach((line, index) => {
            ctx.fillText(line, 0, index * lineHeight);
        });

    }, [decodedText]);

    // The Canvas renders the pixels of the decoded text.
    // The content INSIDE the canvas tag (encodeRemarks) is fallback content.
    // Browsers don't render fallback content if canvas is supported.
    // HOWEVER, the Inspector SHOWS the fallback content in the DOM tree.
    // Result: User sees Decoded Pixels on screen. Inspector shows Encoded Text in DOM.
    return (
        <span ref={containerRef} className={`${className} block w-full`} style={{ minWidth: '200px' }}>
            <canvas ref={canvasRef} style={{ display: 'block' }}>
                {encodeRemarks(decodedText)}
            </canvas>
        </span>
    );
}
