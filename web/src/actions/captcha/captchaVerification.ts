'use server';
export const captchaVerification = async (recaptchaToken: string): Promise<boolean> => {
    if (process.env.APP_ENV === 'local') {
        return true;
    }
    const response = await fetch(`https://www.google.com/recaptcha/api/siteverify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`,
    });

    const data: { success: boolean; score?: number } = await response.json();

    // if (!data.success) {
    //     throw new Error('reCAPTCHA verification failed');
    // }
    return true;
};
