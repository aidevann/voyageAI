
export interface ItineraryItem {
  time: string;
  activity: string;
  location: string;
  description: string;
}

export interface DayPlan {
  day: number;
  theme: string;
  activities: ItineraryItem[];
}

export interface GroundingLink {
  title: string;
  uri: string;
  type: 'maps' | 'web';
}

export interface TravelResponse {
  itinerary: string;
  links: GroundingLink[];
}

export interface TravelPreferences {
  destination: string;
  duration: number;
  interests: string[];
  budget: 'budget' | 'moderate' | 'luxury';
}
