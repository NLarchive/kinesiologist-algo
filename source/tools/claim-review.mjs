// Shared release decision for the evidence index and task graph.
export function claimReview(claim, policy, references) {
  const status = claim.validation?.status;
  const professional = claim.clinical_review?.status;
  if (status === 'discrepancy') return { status: 'discrepancy' };
  if (professional === 'changes-requested') return { status: 'changes-requested' };
  if (status === 'design-decision' && claim.type === 'design-decision') {
    return { status: 'design-decision' };
  }
  const direct = policy.documentary_review;
  const sources = (claim.sources || []).filter((source) => {
    const reference = references.get(source.ref);
    const supportsClaim = source.role === 'primary' || source.role === 'supporting' ||
      (claim.type === 'comparator' && source.role === 'comparator');
    return supportsClaim && source.agreement === 'agrees' && source.locator?.trim() &&
      source.checked && (source.locator_url || reference?.doi || reference?.url) &&
      direct.verification.includes(source.verification) && direct.reference_types.includes(reference?.type);
  });
  if (status === 'validated' && sources.length) {
    return { status: 'documentary', sources: [...new Set(sources.map((source) => source.ref))] };
  }
  if (professional === 'approved' && claim.clinical_review.reviewer?.trim() && claim.clinical_review.date) {
    return { status: 'professional' };
  }
  return { status: 'needs-review' };
}

export function isClaimCleared(review) {
  return ['documentary', 'professional', 'design-decision'].includes(review.status);
}
