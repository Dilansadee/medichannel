export type Specialisation = {
    id: number;
    name: string;
};

export type Doctor = {
    id: number;
    fullName: string;
    specialisation: string | null;
    qualifications: string;
    fee: number;
    bio: string | null;
};

export type ClinicSession = {
    id: number;
    doctorId: number;
    doctorName: string;
    specialisation: string | null;
    roomName: string | null;
    sessionDate: string;
    startTime: string;
    endTime: string;
    type: "PHYSICAL" | "ONLINE";
    maxPatients: number;
    minutesPerPatient: number;
    fee: number;
    status: string;
    delayMinutes: number;
    currentNumber: number;
    numbersLeft: number;
};

export type Notice = {
    id: number;
    title: string;
    body: string;
    published: boolean;
    createdAt: string;
};

export type Review = {
    id: number;
    doctorName: string;
    rating: number;
    comment: string | null;
    createdAt: string;
};

export type DoctorFeedback = {
    averageRating: number;
    count: number;
    reviews: Review[];
};