import QRCode from "qrcode";

export const generateQRCodeWithImage = async (id: string) => {
  const redirectUrl = `${process.env.NEXTAUTH_URL}/applicant/qrCode/${id}`;
  console.log("redirectUrl", redirectUrl);
  // Generate QR code as a base64 string
  const qrCodeUrl = await QRCode.toDataURL(redirectUrl, {
    errorCorrectionLevel: "H",
    type: "image/png",
    margin: 1,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  // Return both the QR code data and the center image path
  return { qrCodeUrl };
};