export interface SubcultureFeedback {
	subcultureId: string;
	accuracyRating: number; // 1-5
	isRealWorldMatch: boolean;
	comment?: string;
}

export interface FeedbackData {
	entryId: string;
	timestamp: string;
	subcultures: SubcultureFeedback[];
	overallAccuracy: number; // 1-5
	additionalComments?: string;
}

export interface FeedbackStats {
	totalFeedback: number;
	averageAccuracy: number;
	subcultureStats: Record<string, {
		count: number;
		averageRating: number;
		realWorldMatchRate: number;
	}>;
	recentFeedback: FeedbackData[];
}

export interface WeightUpdate {
	subcultureId: string;
	traitKey: string;
	oldWeight: number;
	newWeight: number;
	change: number;
	confidence: number;
	sampleSize: number;
	timestamp: string;
}

export interface WeightHistory {
	updates: WeightUpdate[];
	lastUpdated: string;
	totalUpdates: number;
}

export interface ChartDataPoint {
	timestamp: string;
	value: number;
	confidence: number;
}

export interface WeightChartData {
	subcultureId: string;
	traitKey: string;
	data: ChartDataPoint[];
	currentWeight: number;
	trend: 'increasing' | 'decreasing' | 'stable';
}
