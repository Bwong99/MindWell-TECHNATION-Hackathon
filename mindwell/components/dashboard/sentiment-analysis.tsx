"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Loader2, 
  RefreshCw, 
  ArrowRight,
  Smile,
  Meh,
  Frown,
  Brain,
  Heart,
  Wind,
  Mountain,
  Users,
  FileText,
  type LucideIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Recommendation {
  skillName: string;
  reason: string;
  route: string;
  category: string;
}

interface SentimentData {
  sentiment: "good" | "average" | "challenging";
  sentimentEmoji: string;
  summary: string;
  recommendations: Recommendation[];
  hasData: boolean;
  fallback?: boolean;
}

// Map categories to icons
const categoryIconMap: Record<string, LucideIcon> = {
  "Awareness": Brain,
  "Emotional Regulation": Heart,
  "Cognitive Restructuring": Brain,
  "Exposure": Mountain,
  "Interpersonal": Users,
  "Self-Compassion": Sparkles,
};

// Map sentiment to colors and icons
const sentimentConfig = {
  good: {
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    textColor: "text-emerald-700",
    iconColor: "text-emerald-500",
    Icon: Smile,
    label: "Having a good day"
  },
  average: {
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    textColor: "text-amber-700",
    iconColor: "text-amber-500",
    Icon: Meh,
    label: "Taking it day by day"
  },
  challenging: {
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
    textColor: "text-rose-700",
    iconColor: "text-rose-500",
    Icon: Frown,
    label: "Facing some challenges"
  }
};

export function SentimentAnalysis() {
  const [data, setData] = useState<SentimentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSentiment = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/sentiment");
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch sentiment analysis");
      }
      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error("Sentiment analysis error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSentiment();
  }, []);

  if (loading) {
    return (
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-5 w-5 text-emerald-500" />
          <h2 className="font-semibold text-gray-900">Daily Sentiment Analysis</h2>
          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">AI</span>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <span className="ml-3 text-gray-600">Analyzing your day...</span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-5 w-5 text-emerald-500" />
          <h2 className="font-semibold text-gray-900">Daily Sentiment Analysis</h2>
          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">AI</span>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">{error}</p>
          <Button 
            variant="outline" 
            onClick={fetchSentiment}
            className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </div>
      </section>
    );
  }

  if (!data) return null;

  const config = sentimentConfig[data.sentiment] || sentimentConfig.average;
  const SentimentIcon = config.Icon;

  return (
    <section className="bg-white rounded-xl border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-emerald-500" />
          <h2 className="font-semibold text-gray-900">Daily Sentiment Analysis</h2>
          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">AI</span>
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={fetchSentiment}
          disabled={loading}
          className="text-gray-500 hover:text-emerald-600"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Sentiment Card */}
      <div className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4 mb-6`}>
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-full ${config.bgColor}`}>
            <SentimentIcon className={`h-8 w-8 ${config.iconColor}`} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`font-medium ${config.textColor}`}>{config.label}</span>
              {data.sentimentEmoji && (
                <span className="text-xl">{data.sentimentEmoji}</span>
              )}
            </div>
            <p className="text-gray-700 text-sm">{data.summary}</p>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">
          Recommended for you today
        </h3>
        <div className="space-y-3">
          {data.recommendations.map((rec, index) => {
            const CategoryIcon = categoryIconMap[rec.category] || Brain;
            return (
              <Link
                key={index}
                href={rec.route}
                className="block group"
              >
                <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/50 transition-all">
                  <div className="p-2 rounded-lg bg-gray-100 group-hover:bg-emerald-100 transition-colors">
                    <CategoryIcon className="h-5 w-5 text-gray-600 group-hover:text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 group-hover:text-emerald-700 transition-colors">
                        {rec.skillName}
                      </span>
                      <span className="text-xs text-gray-400">{rec.category}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">
                      {rec.reason}
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Fallback note */}
      {data.fallback && (
        <p className="text-xs text-gray-400 mt-4 text-center">
          AI analysis powered by Gemma
        </p>
      )}
    </section>
  );
}

export default SentimentAnalysis;
