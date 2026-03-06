// Type definitions for the voting system
type ElectionType = {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

type CandidateType = {
  id: string;
  name: string;
  description?: string;
  electionId: string;
  votesCount: number;
  createdAt: Date;
  updatedAt: Date;
};

type VoteType = {
  id: string;
  voterId: string;
  candidateId: string;
  electionId: string;
  createdAt: Date;
};
