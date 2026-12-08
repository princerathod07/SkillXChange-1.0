/**
 * Evaluates whether a user has at least one teaching skill and one learning skill
 * required to send or receive skill exchange requests.
 */
export function getSkillEligibility(user) {
  const hasTeachSkill = Array.isArray(user?.teachSkills) && user.teachSkills.length > 0;
  const hasLearnSkill = Array.isArray(user?.learnSkills) && user.learnSkills.length > 0;

  let missingReason = '';
  if (!hasTeachSkill && !hasLearnSkill) {
    missingReason = 'at least one teaching skill and one learning skill';
  } else if (!hasTeachSkill) {
    missingReason = 'at least one teaching skill';
  } else if (!hasLearnSkill) {
    missingReason = 'at least one learning skill';
  }

  return {
    eligible: hasTeachSkill && hasLearnSkill,
    hasTeachSkill,
    hasLearnSkill,
    missingReason,
  };
}
