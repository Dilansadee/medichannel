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
export type Appointment = {
    id: number;
    bookingRef: string;
    sessionId: number;
    appointmentNumber: number;
    sessionDate: string;
    estimatedTime: string;
    type: "PHYSICAL" | "ONLINE";
    doctorName: string;
    roomName: string | null;
    status: string;
    paymentStatus: string;
    reason: string;
    nowServing: number;
};

export type PatientSummary = {
    upcoming: number;
    completed: number;
    cancelled: number;
    unreadNotifications: number;
};
export type QueueItem = {
    appointmentId: number;
    appointmentNumber: number;
    bookingRef: string;
    status: string;
    paymentStatus: string;
    reason: string;
};

export type DoctorSummary = {
    sessionsToday: number;
    patientsServed: number;
    averageRating: number;
};
export type Consultation = {
    id: number;
    appointmentId: number;
    status: string;
    diagnosis: string | null;
    advice: string | null;
    prescription: string | null;
    startedAt: string | null;
    endedAt: string | null;
};

export type ChatMessage = {
    id: number;
    consultationId: number;
    senderId: number;
    senderRole: string;
    content: string;
    sentAt: string;
};