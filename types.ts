
export interface UserProfile {
  faceShape: string;
  skinTone: string;
  undertone: string;
  hairTexture: string;
  bodyFrame: string;
  notableFeatures: string[];
}

export interface Recommendation {
  occasion: string;
  dress: {
    colors: string;
    styles: string;
    fit: string;
    fabric: string;
  };
  hairstyle: {
    length: string;
    cut: string;
    styling: string;
  };
  rationale: string;
  accessories: string[];
  groomingTips: string[];
}

export interface StyleAnalysis {
  userProfile: UserProfile;
  recommendations: Recommendation[];
}

export enum AppState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}
