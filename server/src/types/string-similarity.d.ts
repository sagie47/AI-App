declare module "string-similarity" {
  type Match = {
    target: string;
    rating: number;
  };

  export function compareTwoStrings(first: string, second: string): number;
  export function findBestMatch(mainString: string, targetStrings: string[]): {
    ratings: Match[];
    bestMatch: Match;
    bestMatchIndex: number;
  };
}

