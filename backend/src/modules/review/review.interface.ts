export interface CreateReviewInput {
  rating: number;
  title?: string;
  comment: string;
  applicationId?: string;
}

export interface UpdateReviewInput {
  rating?: number;
  title?: string;
  comment?: string;
}

export interface AgencyResponseInput {
  message: string;
}
