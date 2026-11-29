interface authDataTypes {
    isLoading: boolean;
    isAuthenticated: boolean;
    user?: {
        id: number;
        userName: string;
        email: string;
        phoneNumber: string;
        authID: string;
        created_at?: string;
        updated_at?: string;
    }
};

interface ProjectCard {
  id: number;
  uuid: string;
  business_name: string;
  owner_name: string;
  website_type: string;
  project_status:
  | 'FAILED'
  | 'DRAFTED'
  | 'EXTRACTING INFO'
  | 'MERGING'
  | 'CONFLICTS'
  | 'CLARIFYING'
  | 'WAITING'
  | 'GENERATING'
  | 'SUCCESS'
  | string;
}


export type{
    authDataTypes,
    ProjectCard,
}