export interface UserResponse {
    success: boolean;
    accessToken: string;
    refreshToken: string;
    userId: string;
    role: string;
    txn?: string;
    aadharNumber?:string
}