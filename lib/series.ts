import type { LevelId } from "@/content/types";

export interface SeriesCard<Level extends string = LevelId> {
  id: string;
  num: string;
  title: string;
  short?: string;
  subtitle: string;
  levels: Level[];
  minutes: number;
}

export interface SeriesPart<Level extends string = LevelId> {
  level: Level;
  title: string;
  blurb?: string;
}

export interface CoverCard extends SeriesCard<LevelId> {
  ready: boolean;
  exercises: number;
}
