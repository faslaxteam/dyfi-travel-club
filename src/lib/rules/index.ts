export const ADULT_AGE = 18;

export type Limits = {
  infantMaxAge: number;
  upperAgeLimit: number;
  maxInfantsPerAdult: number;
};

export const DEFAULT_LIMITS: Limits = {
  infantMaxAge: 6,
  upperAgeLimit: 65,
  maxInfantsPerAdult: 1,
};

export type PartySummary = {
  seatsNeeded: number;
  infants: number;
  adults: number;
  headcount: number;
  overAge: boolean;
};

export function summarizeParty(ages: (number | null)[], limits: Limits): PartySummary {
  let seatsNeeded = 0;
  let infants = 0;
  let adults = 0;
  let headcount = 0;
  let overAge = false;

  for (const a of ages) {
    if (a === null || Number.isNaN(a)) continue;
    headcount++;
    if (a > limits.upperAgeLimit) {
      overAge = true;
    } else if (a <= limits.infantMaxAge) {
      infants++;
    } else {
      seatsNeeded++;
      if (a >= ADULT_AGE) adults++;
    }
  }
  return { seatsNeeded, infants, adults, headcount, overAge };
}

export type PartyProblem =
  | 'over_age'
  | 'infant_without_adult'
  | 'too_many_infants'
  | 'not_enough_seats';

export function partyProblem(
  s: PartySummary,
  limits: Limits,
  seatsLeft: number,
): PartyProblem | null {
  if (s.overAge) return 'over_age';
  if (s.infants > 0 && s.adults === 0) return 'infant_without_adult';
  if (s.infants > s.adults * limits.maxInfantsPerAdult) return 'too_many_infants';
  if (s.seatsNeeded > seatsLeft) return 'not_enough_seats';
  return null;
}