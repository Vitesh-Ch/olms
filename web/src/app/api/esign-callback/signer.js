
import { Signer } from '@signpdf/signpdf';

export default class CDACeSignSigner extends Signer {
  constructor(pkcs7Signature) {
    super();
    this.pkcs7Signature = pkcs7Signature; // Buffer containing the PKCS#7 signature from CDAC eSign
  }

  async sign(buffer) {
    // Return the precomputed PKCS#7 signature
    return this.pkcs7Signature;
  }
}
