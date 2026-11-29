import QRCode from "qrcode";

/** Build a QR data URL for the portfolio page. No external QR service. */
export async function profilePortfolioQrDataUrl(portfolioUrl: string) {
  return QRCode.toDataURL(portfolioUrl, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 128,
    color: { dark: "#2a211c", light: "#00000000" },
  });
}
