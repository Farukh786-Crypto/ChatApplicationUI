export interface Post {
    id: number;
    displayName: string;
    country: string;
    conflictZone: string;
    message: string;
    consent: boolean;
    isApproved: boolean;
    createdAt: string
}

export interface addPost {
    displayName: string;
    country: string;
    conflictZone: string;
    message: string;
    consent: string;
}